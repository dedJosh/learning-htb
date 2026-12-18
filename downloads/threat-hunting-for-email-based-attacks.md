<!-- htb-academy-module: 423 -->

# Introduction
---

Email-based attacks are one of the most common and effective methods used by cybercriminals to carry out malicious activities. These attacks are designed to steal sensitive information, distribute malware, conduct phishing attacks, and perform other harmful activities. Email is a communication tool used by nearly every organization and individual, making it an attractive attack vector for cybercriminals.

Email-based threats can cause significant damage to an organization's reputation, financial stability, and business continuity. For example, if a phishing attack is successful, attackers can infiltrate corporate networks, steal sensitive information, and lay the groundwork for more advanced attacks. In addition, an email containing malware can infect devices within an organization, creating a widespread threat across the network. Since email-based attacks often rely on social engineering tactics to deceive employees, they are typically more difficult to detect than other types of attacks.

Threat hunting plays a critical role in defending against email-based attacks. Threat hunters continuously analyze an organization's email traffic, detect suspicious activities, and proactively hunt for potential threats. This process involves a detailed examination of incoming and outgoing emails, monitoring for abnormal behavior, and identifying attacks in their early stages.

Threat hunters use a variety of techniques to detect email-based threats. These techniques include content filtering, spam analysis, domain reputation checks, and behavioral analysis. For example, unusual email traffic, messages from unknown senders, or unexpected attachments can alert a threat hunter. In addition, threat intelligence data can be used to analyze known indicators of compromise (IOCs), such as malicious IP addresses or domains, to detect threats earlier.

This section has provided an introduction to the topic. The next section will cover `Understanding Common Email Attack Vectors`.


# Understanding Common Email Attack Vectors
---

Email remains an attractive target for cybercriminals because it is used by nearly every organization and individual. Email-based attacks often rely on social engineering techniques to capture users' attention and persuade them to take specific actions. Below are some of the most common email attack vectors and how they work.


---
## Phishing

- `Phishing Attacks:` Phishing is one of the most common email attack vectors. Attackers often impersonate legitimate organizations to trick victims into revealing sensitive information, such as passwords or credit card numbers. These emails typically contain urgent messages, such as a security alert about an account or a fake prize notification, to pressure the victim into acting quickly.

- `Spear Phishing:` Spear phishing is a targeted phishing attack aimed at a specific individual or organization. Attackers gather information about the target in advance to make the email more convincing. For example, a spear phishing email sent to a company CEO might be tailored to match their business approach.

A threat hunter detects phishing attacks by analyzing email server logs and monitoring user behavior. Machine learning algorithms can identify indicators such as anomalous email traffic, fake domains, or unusual language. In addition, users' interactions with incoming emails, such as clicking on suspicious links or opening attachments, should be closely monitored. Phishing simulations can also be run periodically to assess how employees respond to such attacks.


![](images/module-423-005.png)

( Image Source : https://www.cloudflare.com/learning/access-management/phishing-attack/ )


---
## Business Email Compromise (BEC)

- `Business Email Compromise (BEC):` BEC is a sophisticated email attack vector that often results in significant financial losses for businesses. Attackers typically impersonate high-level executives or business partners to trick victims into making fraudulent payments or sharing sensitive information. These attacks often involve compromising a target's email account or using a fake email address.

- `CEO Fraud:` CEO fraud is a subtype of BEC. In these attacks, cybercriminals compromise the email account of a CEO or another high-level executive to request large money transfers from the accounting department or other employees.

To detect BEC attacks, threat hunters analyze email logs for unusual requests from high-ranking executives or suspicious payment transfers. They examine email headers to determine if sender information is fake. In addition, they monitor abnormal login attempts or password changes on targeted user accounts, which is critical to preventing BEC attacks.


![](images/module-423-004.png)

( Image Source : https://cybermate.com.au/2022/04/30/what-is-a-business-email-compromise-bec-attack-a-step-by-step-165k-example/ )


---
## Malware Distribution via Email

- `Malware Distribution:` Email is a common tool for malware distribution. Attackers often send malicious attachments or links. When the victim opens the attachment or clicks on the link, malware is installed on their system. Common types of malware include ransomware, trojans, keyloggers, and spyware.

- `Macro-Based Attacks:` Attacks using macros in Microsoft Office files (Word, Excel, etc.) are particularly common. A macro is a script that executes malicious software when opened. These attacks often convince users to execute macros.

To detect malware distribution emails, threat hunters analyze email attachments and links in detail. They closely examine suspicious attachments and emails from unknown sources or that contain malicious code. In addition, logs from email security gateways (SEGs) can help identify the initial points of malware infection. In addition, a rapid incident response process should be in place to prevent malware from spreading across the network.


---
## Email Spoofing

- `Email Spoofing` : Email spoofing is a technique where attackers forge the sender's information to make the email appear legitimate, tricking the recipient into believing the email is from a trusted source. Spoofing is commonly used in phishing and BEC attacks.

- `DMARC, DKIM and SPF` : Technologies like DMARC (Domain-based Message Authentication, Reporting & Conformance), DKIM (DomainKeys Identified Mail), and SPF (Sender Policy Framework) are used to prevent email spoofing. These protocols verify the authenticity of an email, but improper implementation can still allow spoofing attacks.

To hunt for email spoofing attacks, threat hunters check whether authentication mechanisms like DMARC, DKIM, and SPF are properly implemented. These mechanisms help detect and block fake emails. Additionally, focusing on abnormal sender information or emails from unexpected IP addresses can help identify spoofing attempts. Continuous log analysis and email traffic monitoring are essential for early detection of spoofing.


![](images/module-423-003.png)

( Image Source : https://www.techtarget.com )


---
## Email Attachment Exploits

- `Attachment Exploits:` Email attachments can contain malicious software or exploits targeting system vulnerabilities. Attackers disguise these files as legitimate documents to trick victims into opening them. Common file formats like PDF, ZIP, and Office documents are frequently used in such attacks.

To hunt for attachment exploits, threat hunters scan and analyze email attachments for malicious code. They focus on commonly opened file types and check for known malware signatures. Suspicious attachments can also be isolated and executed in a sandbox environment to detect malicious behavior.


![](images/module-423-002.png)

( Image Source : https://blogs.juniper.net/en-us/threat-research/uncovering-the-dark-side-of-email-traffic )


---
## Email Link Exploits

- `Link-Based Attacks:` Malicious links in emails are used to redirect users to harmful websites. These links can lead to malware downloads, phishing sites, or browser exploits. Attackers often craft these links to appear legitimate, tricking users into clicking them without suspicion.

- `URL Shortening and Cloaking` : To hide malicious links, attackers often use URL shortening services or create URLs that appear legitimate. These techniques hide the true destination of the link, making it difficult for users to recognize the threat. For example, a shortened URL might redirect to a phishing site designed to steal login credentials or deliver malware.

To hunt for malicious links in email, threat hunters verify the legitimacy of URLs by analyzing their destinations. They use web security services to identify potential phishing sites and other malicious domains. Links that use URL shorteners or cloaking techniques receive special attention, as these are often indicators of malicious intent. In addition, threat hunters monitor whether users click on these links and implement proactive defenses to alert users when suspicious activity is detected.


![](images/module-423-001.png)

( Image Source : https://www.helpnetsecurity.com/2021/05/10/exploiting-url-redirection-methods/ )


---
## Summary

Understanding email-based attack vectors is critical to developing effective defenses against cyber threats. These vectors must be examined in detail to understand how cybercriminals execute their attacks and deceive their victims. The insights gained contribute to threat hunting and cybersecurity strategies, helping companies build resilience against email-based attacks.

This section has discussed email attack vectors. The next section will cover `Threat Hunting Techniques Against Email Attacks`.


# Threat Hunting Techniques Against Email Attacks
---

## Email Log Analysis: Examining Email Server Logs and Identifying Suspicious Activities

Email server logs are a critical source of data that allows organizations to closely monitor email traffic and user activity. Log analysis is used to detect suspicious activity on email servers and identify early signs of attacks. These logs contain timestamps of sent and received emails, sender and recipient email addresses, IP addresses, email sizes, and many other details. Log analysis identifies email from unexpected IP addresses, large email transmissions at unusual times, or unusual error messages.

- `Threat Hunting Techniques:` Threat hunters regularly scan and analyze email server logs. They focus on abnormal activity, such as email traffic from suspicious IP addresses or activity that occurs at unexpected times. These anomalies may indicate a potential attack, and a detailed investigation can be initiated to identify the source of the attack. In addition, logs can be used to investigate past attack attempts and their possible connections.


---
## Anomaly Detection: Techniques for Identifying Deviations from Normal Email Traffic

Anomaly detection is a technique used to identify deviations from normal email traffic. It works by learning the patterns that become normalized over time within an organization's email traffic and identifying activities that deviate from those norms. For example, a user who does not normally receive email at certain times may suddenly receive a large volume of email or email from an unexpected geographic location. Anomaly detection is a crucial technique for identifying both known and emerging threats.

- `Threat Hunting Techniques` : Threat hunters use anomaly detection systems to identify unusual activities in email traffic. These systems learn normal email behavior and detect suspicious activities. Threat hunters investigate the causes of these suspicious behaviors to detect potential attacks early and take necessary actions. To prevent recurring threats, the sources of detected anomalies are analyzed.


![](images/module-423-007.png)

( Image Source : https://abusix.com/blog/email-security/comprehensive-email-security-guide/ )


---
## Email Header Analysis: Detailed Examination of Email Headers and Detection of Spoofing

Email headers contain critical information such as the source of the email, the servers it passed through, and the time it was sent. Email header analysis is used to detect spoofed emails, phishing attacks, and email spoofing. For example, a spoofed email may appear to come from a legitimate source, but there may be inconsistencies in the email header. Analyzing details such as sender IP addresses, mail servers, and SPF and DKIM validation results is essential to verifying the authenticity of an email. Header analysis can also reveal whether an email has been redirected through another server or is coming from a spoofed address.

- `Threat Hunting Techniques` : Threat hunters examine email headers in detail to detect fake emails. During this examination, signs of spoofing, such as abnormal IP addresses, misconfigured SPF and DKIM records, or unusual "Reply-To" addresses, are sought. This technique plays a critical role in identifying the source of an attack and understanding the methods used by attackers. Later, the information gathered can be used to enhance the organization's email security and prevent future attacks.


![](images/module-423-006.png)

( Image Source : https://www.vicarius.io/vsociety/posts/gone-phishing-email-header-and-body-analysis )


---
## Endpoint Detection and Response (EDR): Endpoint Security Against Malicious Attachments and Links

Endpoint Detection and Response (EDR) is a security solution that monitors user devices and their activities. EDR protects against email-borne malware, phishing links, and malicious attachments. These systems analyze attachments and links that users receive via email and detect suspicious activity. EDR can prevent malicious software from running on a device, stop suspicious processes, and provide detailed logs for post-incident analysis.

- `Threat Hunting Techniques` : Threat hunters review alerts from EDR systems to detect threats that are distributed via email. EDR monitors abnormal file executions, clicks on unknown links, and suspicious behavior on user devices. Threat hunters analyze this data to identify email-based attacks and take rapid action to prevent the distribution of malware. They also leverage EDR data to understand attackers' techniques and strengthen the organization's overall security posture.


---
## Threat Intelligence Integration

Threat intelligence provides information on known indicators of compromise (IoCs) and threat actor tactics, which is critical for detecting email attacks. The integration empowers blue teams to compare current email traffic with known threats to identify suspicious activity. It also facilitates proactive measures against new and emerging threats.

- `Threat Hunting Techniques` : Threat hunters use threat intelligence databases to compare email traffic against known IoCs, which is an effective way to identify known threats such as suspicious domains, IP addresses, or malware signatures. Threat hunters use this intelligence to learn about new tactics and tools being used by attackers and apply this knowledge to strengthen the organization's cyber defense.

This section discussed threat hunting techniques for combating email attacks. The next section will focus on `Suspicious Email Traffic Hypothesis` ."


# Suspicious Email Traffic Hypothesis
---

## Hypothesis

A sudden increase in email sending activity from a specific user account, along with inconsistencies in email headers, may indicate suspicious behavior.


---
## Data Sources

- `Email Server Logs:`Timestamps of sent and received emails, sender and recipient email addresses, IP addresses, and email headers.

- `SIEM Logs:`Centralized collection and correlation analysis of email server logs integrated into a SIEM platform.

- `Endpoint Detection and Response (EDR) Data:`Execution of email attachments and detection of suspicious activities on user devices.

- `Threat Intelligence Feeds:`Data from known malicious domains, IP addresses, and email templates.


---
## Analysis Steps

- Transfer email server logs to a centralized log management system or SIEM solution.

- Record and analyze all email traffic over a specific period.

- Clarify normal email sending volumes and email headers.

- Identify deviations from normal email sending volumes and suspicious headers.

- Identify user accounts sending an abnormal number of emails.

- Analyze inconsistencies in email headers, such as domain/IP address mismatches.

- Evaluate whether email attachments and links are malicious using EDR systems.

- Compare email server logs with SIEM, EDR, and threat intelligence data.

- Perform correlation analysis and pattern recognition on detected anomalous email activity.

- Collect additional data to confirm suspicious email sending activity and assess the severity of the incident.

- Take necessary security measures to stop the spread of suspicious emails.


---
## Expected Results

- Anomalous email sending activity from a specific user account is detected in email server logs.

- Inconsistencies and potential signs of spoofing are identified in the headers of the emails that are being sent.

- EDR data and threat intelligence can be used to determine if these emails are associated with malware distribution or phishing attacks.

- Correlation analysis with SIEM logs determines if this activity is indicative of a potential attack.


---
## Summary

These analysis steps provide strategies for detecting a sudden increase in email sending activity from a specific user account and identifying suspicious email headers. Email server logs are a critical data source for monitoring and detecting such anomalous activity. Detected anomalies enable early identification of potential attacks and rapid implementation of necessary response measures. This process plays a critical role in ensuring email security and proactively managing email-based threats to the organization.


# Practical Lab
---

## Hypothesis

`Note`: The questions in this section are prepared for Threat Hunting based on the following hypothesis:

`Hypothesis:`Attackers may use anonymous email services to conceal their identities, cover their tracks, and send threatening messages to organization employees in order to blackmail them for cryptocurrency.


---
## Threat Hunting Lab Environment

- `Organization Name`: Nebula Core Dynamics

- `Organization Domain`: nebulacore.io

- Email Security (Trendmicro DDEI)

- SIEM (Wazuh)

- CTI Events ([Threat Intel LetsDefend Platform](https://app.letsdefend.io/threat-intelligence-feed))

- EDR Events (Sysmon)


---
## Lab Notes

- Analyze the logs between "Aug 19, 2024 00:00 - Aug 23, 2024 00:00" to answer the questions below.

- Subsequent questions require correct answers from previous ones. Answer all questions strictly in the order they appear.


# Threat Hunting for Email-Based Attacks
---

<div style="width:100%;display:flex;flex-direction:column;gap:8px;min-height:635px;"><iframe src="https://app.letsdefend.io/gtbiodrbmpsl/quiz/threat-hunting-for-email-based-attacks"style="flex:1;" frameBorder="0" allowfullscreen></iframe></div>


