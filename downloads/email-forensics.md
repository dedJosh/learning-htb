<!-- htb-academy-module: 524 -->

# Introduction to Email Forensics
---

Email is an indispensable part of our daily communication, but it can also be used to commit crimes and illegal activities such as fraud. Therefore, cybersecurity professionals, legal professionals, and those working in IT must be proficient in email forensics. Starting with how email systems work, this Email Forensics module is designed to teach you how to detect and analyze potential threats.


---
## Content of the module

`Understanding Email Protocols`: The focus of this section is the operation of protocols such as SMTP, IMAP, and POP, which are the foundation of e-mail communication, and their security vulnerabilities. There will be a discussion of the basic principles of the protocols, their role in the exchange of e-mail, and their security vulnerabilities.

`Email Forensics Tools`: The tools, software, and techniques used to analyze email will be examined in this section. It will focus on how forensic processes use and apply these tools.

`Email Header Analysis`: This section will discuss how to analyze email headers to obtain information such as sender, recipient, date, and IP address and how to use this information in criminal investigations.

`Email Body Analysis`: This section will cover how to examine email body content, email body text, HTML content, and embedded elements, including email body language, link security, deceptive language, and malicious scripts. Methods for detecting social engineering tactics and content spoofing attempts will also be provided.

`Email Attachment Analysis`: Analyzing email attachments and detecting malware and other dangerous content is the objective of this section. It will focus on how to safely analyze attachments, which tools to use, and how to quarantine potentially harmful attachments. Contextual analysis of attachments and behavioral analysis techniques will also be covered.

`Identifying and Analyzing Email Threats`: In this section, you will learn how to identify and analyze phishing, spam, and other malicious e-mail threats. It will identify common attack tactics, threat vectors, and defense mechanisms against these attacks.

The objective of this module is to provide students with an in-depth understanding of e-mail communications and the ability to effectively use the methods and tools of forensic investigation. Email analysis plays a critical role in the collection and evaluation of digital evidence. Knowledge and skills in this area are essential for anyone who wants to specialize in cybersecurity.


# Understanding Email Protocols
---

Understanding email protocols is essential in email forensics, criminal, and security breach investigations. In this section, we will discuss in detail the basic email protocols, how they work, and how they can be used in email forensic investigations.

Email is an integral part of our daily communication and email protocols such as SMTP, POP3, and IMAP are the foundation of that communication. To meet users' messaging needs securely and effectively, these protocols define how email is sent, received, and managed. Each protocol presents different security challenges and solutions while addressing different needs.


---
## SMTP (Simple Mail Transfer Protocol)

SMTP (Simple Mail Transfer Protocol) is a basic protocol for sending email over the Internet. SMTP rules govern how an email message is sent and delivered. This protocol is often referred to as a "push" protocol because the messages are sent directly from the sender's e-mail server to the recipient's e-mail server.

`SMTP Operation Process` : When a user sends an email, their email client (such as Outlook or Gmail) uses SMTP to send the message to the email server. The sender's email server then connects to the recipient's email server, forwarding the message using SMTP commands and responses.

`Security and Vulnerabilities` : One of the disadvantages of SMTP from a security point of view is that it does not encrypt the contents of the message by default (unencrypted), which leaves the contents of the message vulnerable to interception or modification. However, with additional security measures such as TLS (Transport Layer Security), these weaknesses can be minimized.


![](images/module-524-004.png)

( Image Source : https://www.afternerd.com/blog/smtp/ )


Below is an explanation of the e-mail traffic in the image above:

Let's follow the flow of the email as it goes from Bob to Alice.

`Step-1` : Bob opens his email application, enters Alice's email address (Alice@yahoo.com), types his message, and sends it.

`Step-2` : The email application communicates with Bob's email server and forwards Bob's typed email to Bob's email server, where it is stored for later delivery to the email address 'Alice@yahoo.com'.

`Step-3` : Bob's email server sees a message waiting to be sent to "Alice@yahoo.com". To send this message, it contacts the 'yahoo.com' mail server. This is where SMTP comes in. SMTP is the protocol that is in charge of the communication between these two e-mail servers. In this scenario, Bob's email server acts as an SMTP client and Alice's email server as an SMTP server.

`Step-4` : After the initial SMTP handshake between the Gmail and Yahoo mail servers, the SMTP client sends Bob's message to Alice's mail server.

`Step-5` : Alice's mail server receives the message and stores it in Alice's mailbox so that Alice can read it later.

`Step-6` : Alice uses Microsoft Outlook to retrieve the messages from her mailbox and reads the message that Bob has sent to her by e-mail.

The flowchart of this email traffic when everything works correctly is as follows:


![](images/module-524-003.png)

( Image Source : https://www.afternerd.com/blog/smtp/ )


SMTP is a text-based protocol of commands and responses.

The SMTP client (Bob's email server in the example above) sends SMTP commands, while the SMTP server (Alice's email server in the example above) responds to these commands with numeric codes.

Some of the commands used in the SMTP protocol are 'EHLO', 'MAIL FROM', 'RCPT TO', 'DATA' and 'QUIT' and their descriptions are as follows:

`EHLO` : Used by the SMTP client to authenticate itself during communication with the server and to obtain a list of commands supported by the server.

`MAIL FROM` : Used to identify the sender's email address. It shows who is sending the email.

`RCPT TO` : Used to identify the recipient email address, indicating to whom the email is being sent.

`DATA` : Specifies the start of the header and body of the email and contains the text data to be sent after this command.

`QUIT` : Used to end the SMTP client's communication with the server and close the connection.


---
## Differences between SMTP Port 25 and Port 587

The ports used for the SMTP protocol may vary depending on the purpose and are essential for sending mail. The differences between port 25 and port 587 are due to the intended use of these ports and the security features of these ports.


#### Port 25

`Purpose` : Port 25 is the default and oldest port of SMTP and is usually used for relay, i.e. communication between email servers. Basically, it is used for one email server to send email to another email server.

`Security` : Many Internet Service Providers (ISPs) restrict or block this port because sending email through port 25 can be a route for spam and fraud. In addition, port 25 generally supports unencrypted communication, which presents some security risks.


#### Port 587

`Purpose` : Port 587 is specifically designed to allow e-mail clients (the e-mail programs used by users) to send e-mail messages to their own e-mail server. In other words, this port allows users to send mail. This port is used specifically to provide a secure way for users to connect to their own e-mail server.

`Security` : Port 587 is the preferred port for sending email in the modern era because it usually requires the use of encryption (SSL or TLS) to initiate messages, which provides an extra layer of security for user authentication and data integrity.


#### Comparison

`Usage in real life` : Port 25 is typically used for server-to-server communication, while port 587 allows users to connect to an email server and send email.

`Security Protocols` : Port 587 is considered superior in terms of security because it typically requires encryption in communications, which protects user data.

Therefore, if a user or organization wants to send a secure email, using port 587 is more appropriate and secure. Port 25 is generally used for communicating between servers in large and controlled networks.


![](images/module-524-002.png)

( Image Source : https://mailtrap.io/blog/smtp-ports-25-465-587-used-for/ )


---
## IMAP and POP3

IMAP (Internet Message Access Protocol) and POP3 (Post Office Protocol version 3) are two different protocols for receiving email from email servers. Depending on the scenario, both protocols offer different methods of managing email.


#### IMAP

`Features` : IMAP manages emails on the server and allows users to access email across multiple devices. When users read emails, these changes are synchronized across all their devices.

`Security` : IMAP requires a persistent server connection and is usually encrypted with SSL/TLS. However, it is recommended that strong authentication and encryption methods are used, as there is a risk of credentials being transmitted in clear text.


#### IMAP Ports

`Port 143` : This is the standard unencrypted port for the IMAP protocol. In modern use, however, this port is usually encrypted (STARTTLS).

`Port 993` : This is the port that provides a secure connection for IMAP and is used for TLS/SSL encrypted communications. It is generally preferred by modern email services as it provides security by encrypting email traffic.


#### POP3

`Features` : POP3 downloads emails from the server and stores them locally, allowing access to emails without an Internet connection. However, messages are only viewable on the device they were downloaded.

`Security` : POP3 is usually encrypted with SSL/TLS, but is not as flexible as IMAP. If no local backups are made, the risk of data loss can increase.


#### POP3 Ports

`Port 110` : This is the standard unencrypted port for the POP3 protocol. However, it is also possible to have secure communication on this port through the use of STARTTLS.

`Port 995` : This port provides a secure connection for POP3 and is used for TLS/SSL encrypted communications. It is recommended for secure email reception as it provides security by encrypting email communication.


#### Comparison and Usage Scenarios

IMAP is more suitable for situations requiring constant synchronization and email access on multiple devices.

POP3 is ideal for users who have simple email needs and who usually use a single device to manage their email on a day-to-day basis.

Let’s consider the email traffic between Bob and Alice mentioned in the SMTP topic above;

In our scenario, we know that Bob uses the application to send his email to his email server. We also know that Alice receives Bob's email using her own application.

Let's first look at Bob's process of sending the email message to the email server in Gmail:

Bob's email application can also send Bob's message to his email server using SMTP protocol.

It is the same process, except that the SMTP client is the one Bob is using and Bob's mail server is acting as the SMTP server.

For Alice, however, the situation is a bit different. Alice does not want to send an email to her email server. What she wants to do is to receive and read messages that are already stored in her Yahoo mailbox. There are two common protocols the application can use: 'POP' and 'IMAP'.

Of course, apart from these protocols, there are other ways of reading our emails on the 'SMTP server'. Nowadays, most of the email applications we use are browsers. (We visit yahoo.com or gmail.com from our browsers to send/read our emails). Protocols such as SMTP or POP/IMAP never come into play because our browsers send and receive HTTP messages. However, as mentioned above, the SMTP protocol is still used to communicate between the Gmail mail server and the Yahoo mail server.


![](images/module-524-001.png)

( Image Source : https://help.bizagi.com/bpm-suite/en/11.2.4.2x/index.html?using_an_smtp_server.htm )


Understanding how these logs work and potential security issues in email forensics investigations requires this information. For evidence collection and evaluation in forensic investigations, detailed analysis of email logs is critical.


---
## Conclusion

The email protocols SMTP, IMAP, and POP3 are the cornerstones of today's digital communications infrastructure. They play a critical role in sending, receiving, and managing email. IMAP and POP3 offer different benefits depending on how users receive and manage messages, while SMTP is used to send messages securely. A thorough knowledge of these protocols is essential to identify and address potential security breaches. By closing the security gaps in these protocols, training, and awareness help to create more secure digital communication environments. Professionals who are equipped with this knowledge can effectively carry out critical tasks such as the collection and evaluation of evidence in forensic IT processes.


# Email Forensics Tools
---

Email forensics tools are used to obtain information that can be used as evidence in legal proceedings by analyzing email traffic and content. These tools can examine email headers, bodies, attachments, and even metadata like timestamps and IP addresses. Some popular tools that are often used in email forensic investigations are detailed below:


---
## Wireshark

`Overview:` Wireshark is a powerful, industry-recognized tool for capturing and analyzing network traffic. It supports email protocols (SMTP, IMAP, POP3) and can examine the data passing over these protocols in detail.

`Email forensics use:` It can be used to observe how email is sent and received across the network, detecting protocol errors and security vulnerabilities.

You can use the 'smtp' filter to filter and examine only network traffic belonging to the SMTP protocol when analyzing traffic on Wireshark.


![](images/module-524-014.png)


Right-click and select 'Follow TCP Stream' to see the SMTP traffic from start to finish.


![](images/module-524-013.png)


---
## NetworkMiner

`Overview:` NetworkMiner is a passive network monitoring and forensic analysis tool. It can analyze network traffic and extract data such as email messages.

`Email forensics use:` It can be used to examine email communications and file transfers from network traffic.

You can analyze the 'SMTP' protocol in network traffic with the Network Miner application. In the "Session" tab, you can examine the sessions set up and identify possible e-mail traffic.


![](images/module-524-012.png)


You can enter keywords for network traffic analysis and reporting in the Keywords tab.


![](images/module-524-011.png)


You can also view and analyze detailed information about the hosts you are in contact with from the 'Hosts' tab.


![](images/module-524-010.png)


Following the steps above, the network will be examined and the analysis will be expanded.


---
## The Sleuth Kit (with Autopsy)

`Overview` : The Sleuth Kit, when used with Autopsy, provides a set of tools for digital forensic investigations and a user-friendly graphical interface.

`Email Forensics use` : It can be used to extract email data from disc images, and examine and report on email archives.

Autopsy's Email Parser module recognizes MBOX, EML, and PST format files based on file signatures, extracts emails from them, and creates a blackboard for each of them. This module skips known files and creates a whiteboard artifact for each message. It adds email attachments as derived files.

To perform email forensics operations with Autopsy, we will add the '.eml' file from the 'Add a data source' section. Then select 'Generate new hostname based on data source name' and continue with 'Next'.


![](images/module-524-009.png)


Select “Logical Files” as the data source then click “Next”.


![](images/module-524-008.png)


Select “.eml” files with “Add” then continue by clicking “Next”.


![](images/module-524-007.png)


In the 'Configure Ingest' step, select the modules and tools to be used for data source processing. Ensure that 'Email Parser' is selected here.


![](images/module-524-006.png)


Then click on “Finish” and start the analysis process.

You can find and examine details in the analysis report.


![](images/module-524-005.png)


Among the details obtained from the analysis results, those directly related to 'e-mail forensics' and worth prioritizing include the following:


#### Data Artifacts

`Forensic analysis perspective` : Every finding and piece of data should be considered as potential evidence. Information from email accounts may contain metadata that can be linked to a crime or that can verify the identity of the user.

`How to analyze` : Each relevant piece of data must be analyzed in the context of the people the user was interacting with, the timeline, and the content of the email.


#### Communication Accounts

`Forensic analysis perspective` : Communication accounts can reveal links to individuals or groups that may be particularly relevant to criminal activity. They can also reveal the use of multiple accounts or suspicious activity.

`How to analyze` : Analyze contact accounts for patterns of use and associated email addresses. Anomalous activity or suspicious accounts may require further investigation.


#### Email

`Forensic analysis perspective` : All emails found and processed on the system may reveal information about a crime or malicious activity.

`How to analyze` : Analyze each email's sender and recipient information, subject lines, and message content to identify any malicious content or deceptive links.


#### E-Mail Messages

`Forensic analysis perspective` : Email messages extracted from the investigated system play a key role in understanding the chronology of the incident and the nature of the crime.

`How to analyze` : Analyze each message in detail, focusing on technical details such as unusual text patterns, hidden messages, or email headers.


#### Metadata

`Forensic analysis perspective` : Metadata contains information such as file creation and modification dates, which is essential for placing file accesses on a timeline.

`How to analyze` : Compare file creation and modification times, file ownership, and access times to the crime timeline.


#### Analysis Results

`Forensic analysis perspective` : The analysis results provide an overview of the case under investigation and highlight important data.

`How to analyze` : Examine the results of the analysis modules and interpret the findings.


#### Keyword Hits

`Forensic analysis perspective` : Keyword scans help to quickly identify important information through specific terms or phrases.

`How to analyze:` Evaluate matches found in keyword scans in terms of the context and significance of the relevant content and, if appropriate, include them as potential evidence.

All the analysis points we have covered address different aspects of email forensics, providing critical information for the investigator to gain a comprehensive view of the case.

Autopsy presents the processed data in a variety of views and reports. These reports can include file characteristics, keywords found, emails detected, websites visited, and other forensic findings. You can effectively review this data and identify key information about the case using Autopsy's user interface.


# Email Header Analysis
---

Email header analysis, as the name suggests, is the analysis of the information in the header of an email message. Email headers contain information such as where the message came from, how it was routed, and which servers were involved in the transmission process. Therefore, the information gained can be used to verify the email, detect spam, and investigate security breaches.


---
## What are the Components of Email Headers?

Email headers contain a range of technical parameters and metadata:


#### From

This field shows who sent the email message. It is usually in the form of an email address and plays a key role in identifying the sender.

`Significance:` It is a critical element in authenticating and assessing the trustworthiness of the sender.

It is often tampered with during spoofing or phishing attacks.

`Attack Vector Analysis` : The 'From' field is examined to detect any forgery of the sender's identity.

Verifying the legitimacy of an email address is a critical step in identifying phishing and spoofing attacks.


#### To

This field shows the recipient(s) to whom the message was sent. There can be more than one recipient, and each recipient is separated from the others by a comma.

`Significance:` Identifies recipients and describes who the message is for, also used for group communications or distribution lists.

`Attack Vector Analysis:` The 'To' field specifies the target users or groups. This insight is particularly important for spear-phishing or targeted attacks. If the recipients are unexpected or irrelevant groups, it may raise suspicion.


#### Subject Line

It is a short text that contains the topic of the email and allows recipients to get an idea of the content of the message at first sight.

`Significance:` The subject line is an important factor in attracting the recipient's attention and prioritizing the message. Spam filters scan subject lines to evaluate the content.

`Attack vector analysis:` The subject field often contains deceptive messages. Subject lines that are provocative or require immediate action, used in fraud or social engineering attempts, can be easily not recognized by examination.


#### Date

This field contains the date and time at which the message was sent. The format is generally following the RFC 2822 standard.

`Significance:` Timestamps are used to verify that the message arrived on time and to list events chronologically

`Attack vector analysis:` The Date field provides the time the email was sent, and this information can be used to detect time-based attack patterns or spam campaigns. In addition, timestamp tampering is also considered a sign of fraud.


#### Received

It contains the address of each server through which the email passes and the date and time of the operation on those servers.

For each pass, there is a "Received" line.

`Significance` : It is used to trace the routing path of the email and to identify servers that may be suspicious. Forensically, this information is valuable to verify the origin of emails and to investigate security breaches.

`Attack Vector Analysis` : The "Received" section contains a sequential list of the servers the email has passed through, which is used to determine if the email has passed through potentially suspicious or malicious servers. It can also help identify cases where the message is routed in unexpected ways.


#### MIME-Version

It specifies the version of the Multipurpose Internet Mail Extensions (MIME) used by the e-mail message.

`Significance` : It defines how email content is formatted and encoded, ensuring that multi-part messages and non-text content are handled correctly.

`Attack Vector Analysis` : "MIME version specifies the MIME standard used; outdated or incompatible versions can increase the likelihood of malicious content. This field is particularly important when analyzing complex malicious email content.


#### Content-Type

It provides information about the content of the email body, e.g., and can take values like "text/plain", "text/html" or the more complex "multipart/mixed".

`Significance:` It instructs the recipient's email client on how to display the message.

HTML content, images, and other media types are handled this way.

`Attack Vector Analysis:` The "content-type" information is used to evaluate which content is safe and which is not, by specifying the type of content.

For example, "text/html" might contain malicious HTML scripts or hidden iframes.


#### Message-ID

It is a unique identifier generated for each email that identifies the message, usually containing a complex sequence and the @ character.

`Significance:` It is used to track email traffic, refer to specific messages, and organize email conversations, also utilized by spam detection systems.

`Attack Vector Analysis:` Since Message-ID provides a unique identifier, if these identifiers do not match the expected format, this may indicate forgery or spamming.

It is also used to help understand the relationship between email chains.

These details provide a better understanding of email headers and how they can be used in security, organization, and contact management.


---
## Email Header Analysis

Email header analysis is an important process for understanding the source and direction of email, security threat identification, and general email traffic management.


#### How to collect Email Header metadata?

It is usually the email client or server that collects email header metadata. Email clients (Outlook, Apple Mail, Gmail, etc.) usually offer users the header details.

Steps to collect header information may include:


#### Using the email client to view header information

- Most email clients give the user an option to 'View Header Information' or similar. This option will show all the details in the header of the email.


#### Store header information

- Header information can be saved, usually in plain text format. This is useful for later analysis.


#### Automatic collection tools

- In a large-scale or enterprise environment, header information can be collected utilizing automated tools and software. These systems collect the header information of all incoming and outgoing emails systematically.

You can access an email's header information in O365 by:

- To access an email's header information in O365

- Click the "..." button on the email or right-click the email.

- Then click View -> View Message Source.

- The section that opens will show all the details of the email.


![](images/module-524-018.png)


![](images/module-524-017.png)


#### How to analyze E-mail Header Info

Email header analysis is the process of examining and evaluating received data in detail. This process can include:


#### Timestamp and Path Analysis

- Each 'Received' line needs to be analyzed because these lines contain the servers through which the email has passed and the timestamp details marked on each server. This analysis will therefore give an idea of the path that the email has taken and the times at which it arrived.


![](images/module-524-016.png)


#### Verification of sender and recipient information

- Fields such as 'From', 'To', and 'CC' reveal the parties involved in the communication. These fields can be critical in identifying email attacks such as email spoofing or phishing.

- Note that the 'display name' shown in the email application may not be the same as the real name.


![](images/module-524-015.png)


#### Examination of Technical Parameters

- Fields such as 'MIME-Version' and 'Content-Type' indicate how and in what format the message is being sent. For messages with embedded malware or links, this information is particularly important. For example, in emails containing malware, the MIME version should be checked to ensure that the malicious attachment has been processed correctly.

- Mismatched or outdated MIME versions can be an indicator of malicious activity. Spam and scam emails often use complex content types (e.g. multipart/related). The content-type field can provide clues to help investigate these emails further.


---
## Conclusion

In conclusion, email header analysis is a crucial part of email security and a valuable skill for information security professionals. It is critical for email incident response, threat detection and prevention, and evidence gathering in forensic investigations. In addition, email header analysis can help organizations and individuals to strengthen their defenses against attacks via email.


# Email Body Analysis
---

As the name suggests, email body analysis is the process of analyzing the main content of an email message, including text and rich text formats such as HTML, images, links, and other media types contained in the sent message. The purpose of the analysis is to ensure the security of the information in the body and to identify any malicious or suspicious content.

Analysis of the information in the "message body" is fundamental in email forensics.

This section outlines what you need to know to understand the information in the message body and identify potential threats.


---
## Content Extraction

`What to look for:` All text, images, HTML, and other multimedia should be removed from the body of the email. All of this content should be in an accessible and processable format for further analysis `.`

`Main Objective:` To securely isolate all email content and make it available for analysis.

`Note:` Email attachments can also be exported.

The items extracted from a sample .eml file analyzed with Autopsy are as follows:


![](images/module-524-028.png)


Under the 'Communication accounts' tab, you will find your email accounts.


![](images/module-524-027.png)


The Metadata tab contains metadata information about the .eml file.


![](images/module-524-026.png)


Under the 'Keyword Hits' tab, you can see how often each email address appears.


![](images/module-524-025.png)


In addition, by using Autopsy's Score feature, you can identify and investigate in detail whether the .eml file you're scanning contains a "bad" or "suspicious" element.


![](images/module-524-024.png)


The Autopsy tool is a great help for "Content Extraction" as part of "Email Forensics" as seen above.


---
## Text Analysis

`What to look for:` The linguistic structure of the email text, the phrases used, keywords, and anomalies in the use of language should be examined as they are important in identifying attempted fraud such as social engineering or phishing attacks.

`Objective:` To verify the information given in the text and determine if it contains any misleading or deceptive information.


#### Text Analysis Steps


#### Linguistic structure analysis

`Language and tone:` Is the language used formal or boring and inaccurate? The use of informal, imprecise language is a common feature of phishing emails.

`Urgency:` Does the email request urgent action? Phishing emails often use phrases that force the recipient to take immediate action.


#### Phrases and keywords

`Threatening phrases:` Does the message contain threatening phrases, such as account suspension? Such phrases are designed to provoke an emotional response from the recipient, causing them to act impulsively.

`Keywords:` Words and phrases such as "verification", "urgent",and "will be suspended" should be monitored.


#### Anomalies in language use

`Grammatical errors:` Does the email contain grammar mistakes? Phishing emails often do not fully adhere to grammar rules.

`Analysis of links:` Does the link sent take you to a reliable source? Is the URL that appears when you hover your mouse over the link the same as the URL that is clicked on? This is an often-used method used to redirect people to malicious sites.


#### General assessment

`The sender's email address:` Does the email come from an expected and recognizable address? Could it be a fraudulent address?

`Context evaluation:` Is the message consistent with the status or past activities of the recipient? For example, a verification request from a service the receiver has not used may raise suspicion.

Consider the following email example:


![](images/module-524-023.png)


`Subject title:` Note that "Account Need Update" is grammatically incorrect. The grammatically correct phrase would be "Account Needs Update". In English, verbs with a singular subject usually take the suffix "-s". Such mistakes can indicate that the message is not from an official source.

`Greeting:`Dear user" is usually informal and very general. More formal and credible emails usually use the recipient's name ("Dear [first name],").

`Threatening language:`Your account will be temporarily suspended" is often used in phishing emails to put pressure on the recipient. Formal and trustworthy messages usually use clear and non-threatening language about what the recipient needs to do.

`Grammar and structure:` The grammatical structure of the content is inadequate and incorrect. In particular, the phrase "Due to update in systems" is grammatically incorrect.

A more correct use of the phrase should be "Due to an update in our systems,".

`Link text:` Link text such as "[Verify Account]" does not give the user clear information about where they are being directed. Trustworthy email typically uses clear and comprehensible link text (such as "Click here to verify your account on our official website").

This is a good example of how email text should not be constructed. Linguistic and structural issues can help recipients spot fake emails, which are often used in phishing and other scams.


---
## Link Analysis

`What to look for:` Evaluate the security status of all body URLs. Check whether these URLs lead to malicious or fraudulent websites.

The true destinations of shortened links should be clarified.

`Objective:` To detect potentially malicious links and to protect users from links that lead to malicious websites. You can use the Keyword Search feature to extract all URLs in .eml with Autopsy.

The following figure shows how to find URLs in .eml.


![](images/module-524-022.png)


Once the URLs are detected, IoCs are obtained as a result of the analysis performed specifically for the relevant URLs.


---
## HTML and Embedded Code Analysis

`What to look for:` Embedded JavaScript, CSS, and other active codes in HTML content should be carefully examined, as these pieces of code may contain malicious scripts or be designed to collect user information.

`Objective:` To determine whether embedded codes and scripts are malicious or not, and to assess whether the email content is safe for users.

If we take a look at an example of an email attachment, we can see that it is encoded using base64.

Encoded data like this needs to be decoded first.


![](images/module-524-021.png)


The decoded version of the encoded data can be displayed by Autopsy. Alternatively, you can use online tools to decode Base64 encoded data. Click on the appropriate .eml file and you will find attachments in the Attachments tab.


![](images/module-524-020.png)


Right-click on the attachment and select 'View file in directory' or select the appropriate .eml file under 'LogicalFileSet' to list the files it contains. Here you can view and export the files directly as text.


![](images/module-524-019.png)


In this way, we learned how to analyze the data encoded in an e-mail and what to do in the "e-mail forensics" process.


---
## Conclusion

These procedures provide a detailed understanding of email content and identify potential threats during forensic analysis. Each phase is important to detect and prevent email attacks effectively.

In the next section, we will discuss `Email Attachment Analysis` .


# Email Attachment Analysis
---

Email Attachment Analysis is the process of detecting security threats and malicious content by examining the attachments of inbound and outbound email messages. This process is particularly important for large organizations and enterprises because email attachments are often used to hide/deliver malware and cause data leaks.

As a result, the analysis of email attachments is an important part of the email forensics process and plays a crucial role in the detection of malicious content, fraud attempts, and security breaches.

This analysis consists of three main phases: static analysis, dynamic analysis, and signature-based detection.


---
## Static Analysis

Static analysis examines the basic characteristics of email attachments. To determine whether a file is suspicious or malicious, static details such as file type, size, and metadata are evaluated.

`File types:` Certain file types (e.g. .exe, .scr, .rar) are common carriers of malware. These types are automatically flagged for further investigation.

`File sizes:` Abnormally large or small file sizes might indicate the presence of hidden content.

`Metadata:` Metadata, such as file creation and modification dates and author information, provides important clues about the file's origin and history.

In previous sections, we learned how to export email attachments with Autopsy and how to decode them if necessary.


#### Sample Scenario

Let's say you received a PDF file by email. The source of the file is suspicious because it was received unexpectedly.

The analysis is carried out in the following steps:


#### Check the file signature and type

The file's MIME type and signature are checked to determine what type of file it really is.

Note that this step is necessary as, for example, a file ending in "exe" may be masked as ".pdf".


#### Compare hash values

The hash value of the file is obtained and compared with hash values in various malware databases.


#### Content analysis

With the help of PDF reader and editor software, the text, images, and embedded objects in the file are analyzed.

PDF files often contain malicious JavaScript code.


#### String analysis

Extract plaintext (character strings) within the file and search for suspicious content such as malicious commands or IP addresses.

The most popular static analysis tools available online are listed below:

- `VirusTotal`

VirusTotal is an online service that can be used to analyze files, URLs, domains, and even IP addresses.

It provides detailed information on file hashes, signatures, and content by checking each uploaded file against multiple antivirus engines and databases.

- `Hybrid analysis`

Hybrid Analysis, powered by Falcon Sandbox, provides a wide range of dynamic and static analysis capabilities.

It does in-depth analysis of user-uploaded files and is widely used by the security community.

- `Strings (Linux/Unix command):` Strings is an offline tool and is often in use on Unix-like systems. It analyzes files by extracting their strings.

For example, analyzing the file attached to the email on Virustotal with the hash of ".xls" will give the following results.


![](images/module-524-036.png)


As you can see above, the file is reported as 'suspicious'.

Also, it is reported as harmful by many vendors.


![](images/module-524-035.png)


You can also view 'Connected URLs', 'Connected Domains', and 'Connected IP Addresses' in the 'Relationships' tab, as shown below.


![](images/module-524-034.png)


These tools allow cybersecurity professionals to investigate threats in more detail and provide the basis for static analysis of files. Tool selection depends on the type of file subject to analysis and your requirements.


---
## Dynamic Analysis

Dynamic analysis is the real-time execution of e-mail attachments in a sandbox environment. This method aims to detect malicious activity by observing the behavioral characteristics of the emails attached.

`Sandbox Environment` : E-mail attachments are executed in an isolated virtual machine or container. In this way, malware cannot cause damage to real systems.

`Behavior Monitoring` : The file's access to system resources, communication over the network, and other operating system interactions are monitored, which is vital as malware often tends to copy itself, steal data, or spread to other systems.


#### Sample Scenario

A file with the extension "docx" is received by email. The file content encourages the recipient to open an important work-related document.

The analysis is carried out in the following steps:


#### Execution in a sandbox environment

Run the file in an isolated virtual machine or sandbox environment so that the behavior of the malware can be observed without any damage to the computer.


#### Network activity monitoring

Monitor whether the file attempts to access the Internet and whether the file communicates to suspicious servers.


#### Monitoring File and Registry changes

Record the changes to the system made by the file, including changes to the file and registry entries.


#### Behavior monitoring

Detect possible malicious behavior of the malware (e.g. keystroke logger activity, suspicious file creation processes).

The most popular dynamic analysis tools available online are:

- `Any.Run`

Any.Run is an interactive online sandbox service that allows users to run malware in real time in an isolated environment and visually track all processes. The user can see how the malware interacts with the network, changes files, and makes other changes to the system.

- `Cuckoo Sandbox`

Cuckoo Sandbox is an open-source sandbox software that allows users to run suspicious files in an isolated environment to analyze how they behave on the system. It reports network traffic, file interactions, and registry changes in detail.

- `Joe Sandbox`

Joe Sandbox provides a wide range of file types and operating systems for comprehensive malware analysis. It performs automated and in-depth analysis, providing detailed information on malware network activity, file modifications, and registry entries.

- `VMRay`

VMRay is best known for its advanced threat detection and response capabilities. While monitoring the behavior of malware, its sandbox technology uses advanced analysis techniques to detect malicious activity.

When we analyze the sample file with the extension ".xlsx" on "any.run", you can view/examine:

HTTP Requests:


![](images/module-524-033.png)


Connections made:


![](images/module-524-032.png)


DNS Queries:


![](images/module-524-031.png)


If a threat has been detected, you can view it under the 'Threats' tab.


![](images/module-524-030.png)


Last but not least, you can view the file activity in the Files section.


![](images/module-524-029.png)


These tools make malware detection and analysis much easier for cybersecurity professionals. Each of them offers unique features to address different needs. Using these tools is recommended for effective malware analysis and threat hunting.


---
## Conclusion

The analysis covered in this section is essential to the security of email attachments and the prevention of email attacks. Each phase of analysis provides in-depth information in email forensics investigations and plays an important role in eliminating potential threats. They also provide accurate and reliable evidence in legal and security investigations and play a critical role in shaping institutional and individual security policies.


# Identifying and Analyzing Email Threats
---

This section explains the most common attack vectors with examples and how they should be considered in the email forensics process.


---
## Phishing

Phishing is sending fake emails to users to redirect them to websites that appear legitimate but are in fact malicious. Their purpose is usually to steal the user's personal information, banking details, or login credentials.

`For example` : An email that appears to be from a bank asks users to click on a link to update their account information.

`Analysis points:` The legitimacy of the sender's address, the language and tone of the text, linguistic analysis, and the security of the links should all be checked.

In the example below, 'Received-SPF' and 'Authentication-Results' show that SPF and DMARC validation failed, indicating that the email did not come from the legitimate-looking domain 'wellknownbank.com'. The support address in the 'From' header impersonates a legitimate bank, but the email was actually sent from a spoofed source on the 'mail.illegitimateserver.com' domain, and the 'Message-ID' header points to that server.

These discrepancies are important clues to the identity of a phishing attempt.


![](images/module-524-039.png)


---
## Spear Phishing

It is a personalized phishing attack that targets a specific individual or organization. The aim is to gain the victim's trust by using information that has been previously gathered.

`For example` : An email pretending to be from the CEO of a company instructing the finance department to make an urgent payment.

`Analysis points` : Any targeting of personal data and custom content should be carefully considered.


---
## Spam

The term for large amounts of unsolicited or junk email, often containing advertising and sometimes malware.

`For example:` Emails offering free products, pharmaceutical promotions, or fake competitions.

`Analysis points:` Look out for unsolicited content, signs of bulk sending, and repetitive message patterns. You should analyze email headers and send times.


---
## Malware

Be wary of emails containing malware. This category includes viruses, Trojans, ransomware, and other malicious programs delivered via email attachments or malicious links.

`For example` : An employee opens an email attachment that appears to be work-related and their computer gets infected with ransomware.

`Analysis points` : Watch out for malicious attachments, macros, and executables.

Use dynamic analysis techniques to monitor attachment behavior and detect malicious payloads.


---
## Business Email Compromise (BEC)

BEC is financial fraud through the impersonation or compromise of administrator accounts.

`For example` : Fraudulent payment instructions are sent to suppliers after the email account of a company's CFO is compromised.

`Analysis points:` Authorisation requests and urgent and unusual financial requests in the content are red flags.

Check the identity of the sender and the consistency of the communication style with earlier emails.

In the example below, the 'From' and 'Reply-To' headers show the email address of the company's CEO, but the 'Received' and 'Message-ID' headers reveal that the email was actually sent from a different server (externalmailserver.com and IP 203.0.113.5).

The Received-SPF and Authentication-Results headers confirm that the sender has permission to send messages from the domain yourcompanydomain.com. However, this could be a sign that the attacker is manipulating SPF records and other authentication protocols.


![](images/module-524-038.png)


---
## Email Spoofing

Spoofing is deceiving the recipient by forging the sender's email address or other header information.

`For example:` An attacker can request sensitive information from employees by sending an email impersonating a company executive.

`Analysis points:` Check the From, Return-Path, and Reply-To headers, as well as the IP address and domain details, to identify spoofing indicators.

As you can see, the email address of a trusted company appears in the 'From' and 'Reply-To' fields in this example. However, the 'Received' field shows that the email came from a different server (mailserver.example.com and IP 192.0.2.1). This is an indication that the true sender address is being masked and that the email is potentially being used for spoofing purposes.

In reality, the "From" and "Reply-To" addresses are likely to be spoofed. The real sender address can be revealed by the IP address or server name in the "Received" field.


![](images/module-524-037.png)


---
## Domain Impersonation

Domain impersonation is the act of imitating a domain name that is real and trusted. Attackers can mislead buyers by slightly altering the domain name or using a similar-sounding name.

`For example:` Attackers can mislead users by using 'examp1e.com' instead of 'example.com'.

`Analysis points:` URLs that look similar but contain different characters should be carefully examined to spot subtle changes in domain names. DNS queries and WHOIS information should be used to verify domains.


---
## Credential Harvesting

Credential harvesting involves generating emails to steal usernames, passwords, and other credentials.

`For example:` A phishing email that tricks a user into entering login details via a form.

`Analysis points:` Forms and login page links should be checked, as should the security status of websites targeted by emailed URLs.


---
## Whaling

It's a type of spear-phishing that targets senior executives and aims to commit large-scale fraud or steal data.

`For example:` A CEO receives an email claiming to be from the company's legal department. The email asks for sensitive case information.

`Analysis points:` Tailored and detailed content aimed at senior executives should be monitored. Emails with unusual details of sender information and requests should be highlighted.


---
## Extortion

It is an email containing a ransom demand. Attackers may threaten users to disclose sensitive information or lock down data with ransomware.

`For example:` A user receives an email containing a threat to disclose their personal information in exchange for money.

`Analysis points:` Threatening content and ransom demands should be detected in the email. Requests that include user information and are often made under time pressure should be analyzed.


---
## Brand Impersonation

It is a form of forgery that uses the name and look of a well-known brand. Such emails are often designed to look like the brand's official emails.

`For example:` An email pretending to be from a popular technology company may ask users to verify their account.

`Analysis points:` Brand logos, color schemes, and communication styles may be mimicked. Visuals and content should be checked against the brand's official sources and verified.


---
## Data Exfiltration

It is the unauthorized exfiltration of sensitive data. Leaking sensitive information via email falls into this category.

`For example:` An employee emailing confidential company project details to a competitor.

`Analysis points:` Avoid the unauthorized disclosure of confidential data by checking email attachments and text content to ensure no information is leaked outside the organization.

This section concludes the module.


# Email Forensics
---

<div style="width:100%;display:flex;flex-direction:column;gap:8px;min-height:635px;"><iframe src="https://app.letsdefend.io/gtbiodrbmpsl/quiz/email-forensics"style="flex:1;" frameBorder="0" allowfullscreen></iframe></div>


