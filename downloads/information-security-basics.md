<!-- htb-academy-module: 503 -->

# Introduction to Information Security Basics
---

Due to the increasing use of information technologies in both corporate operations and daily life, the importance of information security has gained significant importance. And so professionals have shown a growing interest in the field of information security, leading to a need for comprehensive training. Furthermore, the field of information security is quite extensive and encompasses various disciplines.

This module will provide a fundamental overview for professionals aiming to advance in any domain of information security, primarily focusing on cybersecurity. This will help prevent professionals from feeling a lack of basic information security knowledge as they progress in their areas of expertise.


---
## A Simple Classification for Information Security Domains

It has been previously emphasized that cybersecurity is an extensive subject, and it can be challenging to delineate its boundaries. Therefore, a basic level classification to understand this extensive scope can be highly beneficial.

Furthermore, it will also help professionals considering a career path in information security to chart the right module.

The main domain of information security can be divided into three categories based on the method and purpose of the work, as follows:

- Offensive Security

- Defensive Security

- Audit (Governance and Compliance)


![](images/module-503-002.png)


#### Offensive Security

Offensive security, often referred to as ethical hacking or penetration testing, involves actively testing an organization's computer systems, networks, and applications to identify vulnerabilities and weaknesses.


#### Defensive Security

Defensive security refers to the proactive measures and strategies employed by organizations to protect their digital assets and sensitive information from cyber threats and unauthorized access. It involves implementing security controls, monitoring for potential vulnerabilities, and establishing incident response plans to mitigate and respond to security incidents.


#### Audit

Audit activities focus on auditing information security practices, often carried out following specific regulations or standards. They can be assessed under the headings of IT governance and compliance.


---
## Definition for Information Security

In this section, we will provide important concepts in the information security field and basic definitions for them.


#### Data

Facts, concepts, or instructions are represented in a formalized manner suitable for communication, interpretation, or processing.


#### Information

Data that is processed into a form that is meaningful and useful to its intended recipient and is an asset to an organization.


#### Data vs Information

Data stands for raw, unprocessed facts or figures, whereas information represents data that has been processed, organized, or structured in a meaningful way to convey knowledge or facilitate decision-making.

However, from a security perspective, this distinction should be emphasized, instead, information security is considered a broader umbrella term that encompasses data security as well.


#### Asset

An asset is anything related to information that should be protected. This may include computer files, network services, system resources, processes, programs, IT infrastructure, databases, hardware devices, product recipes/formulas, intellectual property, personnel, software, facilities, etc.

Components that are ineffective in ensuring information security are not considered an "asset" within the scope of information security. For example; The air conditioner that cools the systems in the data center is an "asset" while the air conditioner that provides the comfort of employees in the office is not.


#### Information Security

Information security, sometimes abbreviated as InfoSec, protects information by mitigating risks and is part of information risk management.

It typically involves preventing or reducing the probability of unauthorized or inappropriate access to data, as well as the unlawful use, disclosure, disruption, deletion, corruption, modification, inspection, recording, or devaluation of information.


#### Cyber Security vs Information Security

Typically, when we mention information security, the first thing that comes to mind is cybersecurity and related topics like network security, malware analysis, system management, and so on.

However, even though cybersecurity is quite popular, it should be considered as a subset within the broader domain of information security. This distinction arises because the information security domain encompasses various topics, including physical security and user security, which aren't specifically categorized under cybersecurity.


![](images/module-503-001.png)


In this part of the module, information security basics are introduced. In the next part, `Components of Information Security` will be explained.


# Components of Information Security
---

When discussing Information Security, confidentiality is often the primary concern that comes to mind. However, there are situations where ensuring the accuracy of information holds greater importance than preserving confidentiality. For instance, in the case of log records, it is more important for them to remain unaltered than to maintain their confidentiality.

In some cases, the continuity of information's existence and accessibility is as crucial as maintaining confidentiality and accuracy. For instance, if the information on a corporate website or the platform facilitating its access becomes inaccessible, securely storing this information in the background becomes futile.

Considering these aspects, it becomes evident that Information Security encompasses various components. Familiarity with these components is essential for maintaining the consistency of the requirements necessary to achieve Information Security.

Among these components, the most fundamental ones, defined below, are Confidentiality, Integrity, and Availability. They are commonly referred to as the "CIA" notation in the Information Security literature.


![](images/module-503-003.png)


---
## Confidentiality

Confidentiality, often used as a direct equivalent to information security, is the major component of information security. However, the technically correct definition can be stated as follows:

Confidentiality refers to the safeguarding of data, objects, or resources to maintain their secrecy. Its objective is to restrict or prevent unauthorized access to data, concentrating on ensuring that only the intended recipient can access and read a message.

`Sensitivity:` Alongside confidentiality, one of the frequently discussed concepts is "sensitivity." Sensitivity can be defined as the level of harm that can arise when information is disclosed.

Many attacks aim to breach confidentiality, such as intercepting network traffic, pilfering password files, employing social engineering, eavesdropping, engaging in sniffing, or escalating privileges.

Breaches of confidentiality aren't limited to deliberate targeted attacks; unauthorized disclosure of sensitive or confidential data often occurs due to human mistakes, oversight, or incompetence.


#### Basic Countermeasures for Confidentiality Protection

- Data Encryption

- Strict Access Control

- Data Classification

- Administrative Controls


---
## Integrity

Integrity involves safeguarding the accuracy and trustworthiness of data to prevent unauthorized modifications, and ensuring that data remains accurate, unaltered, and intact.

The primary threat to integrity arises from unauthorized interventions by various threat actors, including hackers, malware, and insiders. However, unintentional and unregulated changes can also compromise data integrity.

To ensure the integrity of information, the following attributes are necessary:

- `Accuracy` : Being both correct and precise, without errors or inaccuracies.

- `Truthfulness` : Representing reality accurately and truthfully.

- `Authenticity` : Being genuine and not forged or tampered with.

- `Validity` : Demonstrating factual or logical soundness.

- `Completeness` : Containing all required and essential components or parts.

- `Comprehensiveness` : Encompassing a full scope, including all necessary elements.


#### Basic Countermeasures for Integrity Protection

- Cryptographic Hash Function

- Digital Signature

- Secure Checksum Calculation

- Strict Access Control

- Interface Restriction

- Logging Operation


---
## Availability

Availability, in the context of information security, ensures that authorized users can access data, objects, and resources without delays or interruptions. A security mechanism that provides availability offers a strong guarantee of uninterrupted access for authorized subjects while also safeguarding against denial-of-service (DoS) attacks.

Additionally, availability entails that the underlying infrastructure, including network services, communication systems, and access control mechanisms, remains operational, enabling authorized users to access without impediments.

To ensure the availability of information (or system), the following attributes are necessary;

- `Usability` : Ease of use, learnability, and the capability for a user to comprehend and manage.

- `Accessibility` : Ensures that a resource is available and usable to the most extensive array of individuals, irrespective of their abilities or restrictions, facilitating interaction for a diverse range of users.

- `Timeliness` : Involves being responsive, punctual, or delivering quick and low-latency responses, ensuring that actions or processes occur within a reasonable and acceptable timeframe.

There are numerous threats to availability. These include;

- Device Failure

- Software Errors

- Environmental Issues (Heat, Static, Flooding, Power Loss, And So On).

- DoS(Denial of Service) Attacks


#### Basic Countermeasures for Availability Protection

- Secure Fail and Fault Tolerance Design

- Performance Monitoring

- Redundancy

- Backup

- DDoS Protection Services

- Business Continuity and Disaster Recovery Planning

- Strict Access Control


---
## Additional Components of Information Security

Confidentiality, Integrity, and Availability are the fundamental components of information security, serving as cornerstones in literature and examinations within this realm.

However, as threats to information security and security practices have evolved, it has been recognized that additional components exist. Presented below are two of the most fundamental components in this regard.


#### Nonrepudiation

Nonrepudiation guarantees that the initiator of an action or event cannot deny its occurrence, serving as a subset of integrity in the fundamental components mentioned earlier.

It prevents individuals from denying their involvement in sending a message, performing an action, or causing an event.

Nonrepudiation can be accomplished through the use of digital certificates, session identifiers, transaction logs, and various other transactional and access control mechanisms.


#### Privacy

Privacy in information security refers to the protection and control of personal and sensitive data to ensure that it is not accessed, used, disclosed, or manipulated by unauthorized individuals or entities.

It involves implementing safeguards and policies to maintain the confidentiality and proper handling of such information while respecting individuals' rights to control their data. Privacy is a crucial aspect of information security, especially in today's digital age, where data breaches and unauthorized access are significant concerns.

`GDPR and Data Privacy:` GDPR (General Data Protection Regulation) is a comprehensive European Union regulation that governs the protection and processing of personal data of EU citizens to ensure their privacy rights are upheld by organizations and businesses. In terms of scope and domain, it is the most comprehensive regulation related to privacy.

Privacy can be considered as a subset within the fundamental components of information security known as the CIA triad. However, with the growing use of personal data within IT infrastructures, the rise of personal data sharing on social media, and the accompanying risks related to privacy, it has begun to be considered as a separate component.

In this part of the module, the concepts of Confidentiality, Integrity, Availability, Nonrepudiation, and Privacy, forming the components of information security, are mentioned. In the next part of the module, `Information Security and Access Control` will be covered.


# Information Security and Access Control
---

Access control, often addressed within the broader scope of the “Identity and Access Management” concept, holds critical importance. It should be introduced at an entry level when discussing the fundamentals of Information Security due to its significance.


---
## Access Control Steps

The access control process is often treated as an authentication process. However, besides authentication, it involves other critical steps including Identification, Authentication, Authorization, and Accounting. It is known as the IAAA framework in information security.


#### Identification

Identification is the process by which a subject declares an identity and initiates accountability. Providing an identity can involve actions such as entering a username; swiping a smart card; waving a proximity device; speaking a phrase; or positioning your face, hand, or finger for a camera or scanning device.

Identification in information security is the process of providing a unique identifier to distinguish a user, system, or entity within a computer system or network.

For example, when a user logs into an email account with a username, they are using identification to specify who they are within the system.


#### Authentication

Authentication in information security is the process of verifying the claimed identity of a user, system, or entity.

For example, when an individual enters a password to access their email account, the system authenticates them by confirming that the provided password matches the stored one.

Authentication methods can include something the user knows (e.g., passwords), something the user has (e.g., smart cards or security tokens), or something the user is (e.g., biometric data like fingerprints or facial recognition). Strong authentication mechanisms are critical for safeguarding sensitive information and preventing unauthorized access to systems and data.


![](images/module-503-011.png)

( Image Source : https://n9.cl/19qio )


#### Authorization

Authorization in information security is the process of granting or denying access to specific resources, data, or functionalities to authenticated users or entities based on their privileges and permissions. For instance, once a user successfully authenticates to an online banking system, authorization determines whether they can view account balances, make transactions, or access other users' financial information.

Authorization mechanisms use access control policies and rules to define the actions or data each user or role can access. For example, an HR manager might have authorization to view employee salary information, while regular users do not. Effective authorization ensures that only authorized individuals or roles can perform specific actions within a system, enhancing data security and privacy.


#### Accounting

Accounting in information security refers to the process of monitoring and recording activities related to system access, user actions, and resource usage. This logging and tracking of events helps create an audit trail, aiding in security analysis, compliance, and incident response. For example, a network administrator may use accounting logs to detect unauthorized access attempts to a server by reviewing timestamps and IP addresses associated with login attempts.


![](images/module-503-010.png)

( Image Source : https://www.f5.com/ )


---
## Access Control and Authentication Factors

In the authentication phase, which is an important step in the Access Control process, the username/password pairing method comes to mind as a standard method.

This is a common misconception. Considering both the literature and practical applications, it is seen that there are different methods, each called a "factor" in literature.

There are 3 main factors in the access control process:

- Something You Know

- Something You Have

- Something You Are


![](images/module-503-009.png)

( Image Source : https://www.hsph.harvard.edu/ )


#### Something You Know

The something you know factor is the most common factor used and can be a password or a simple personal identification number (PIN). However, it is also the easiest to beat.


![](images/module-503-008.png)


#### Something You Have

The something you have factor refers to items such as smart cards or hand-held tokens. A smart card is a credit-card-sized card that has an embedded certificate used to identify the holder.


![](images/module-503-007.png)

(Image Source: https://www.red-soft.ru/ )


#### Something You Are

The something you are factor is a physical characteristic of a person identified with different types of biometrics. Examples in the something-you-are category include fingerprints, voice prints, retina patterns, iris patterns, face shapes, palm topology, and hand geometry.


![](images/module-503-006.png)

( Image Source : https://www.nmi.com/ )


#### Multi-Factor Authentication

Multifactor authentication is any authentication using two or more factors. Two-factor authentication requires two different factors to provide authentication. As an example, Managing Identity and Authentication smartcards typically require users to insert their card into a reader and enter a PIN.


![](images/module-503-005.png)

( Image Source : https://www.techsigndoc.com/ )


#### Additional Factors for Authentication

Advancements in IT infrastructures have led to the emergence of some additional factors alongside the three fundamental ones:

- Somewhere You Are

- Something You Do

Below, brief explanations and examples are provided for these factors. However, due to certain verification limitations and implementation boundaries, these factors are not considered fundamental factors in the literature and certification exams. Additionally, they are not evaluated as part of the multi-factor authentication implementation.


#### Somewhere You Are

The somewhere-you-are factor identifies a subject's location based on a specific computer, a geographic location identified by an Internet Protocol (IP) address, or a phone number identified by caller ID. This factor has emerged relatively recently, in line with advancements in IT and communication infrastructures.

However, it is not considered a highly reliable factor due to infrastructure capabilities such as VPNs that can provide inaccurate location information.


![](images/module-503-004.png)

( Image Source : https://ncaeec.org )


#### Something You Do

Something you do factor considers users' behavior as a method of authentication. For instance, it involves monitoring the user's behavior such as keyboard strokes, mouse movements, or touchscreen interactions as a means of authentication.

In this part of the module, access control steps and some key concepts of access control are mentioned. In the next part of the module, `Information Security and Risk Management` will be explained.


# Information Security and Risk Management
---

Information security can be generally seen as a collection of actions taken against risks targeting assets. Therefore, when discussing the fundamentals of information security, it is necessary to address the basic concepts of risk management as well. Risk management and related concepts are extensive enough to warrant a separate module topic.

By the way, only the introduction to basic concepts will be covered in this module.


---
## Threat

A threat is a possible event that may lead to an unfavorable outcome, including potential attacks by criminals or other malicious actors, natural events like floods or earthquakes, as well as unintentional actions by users.


---
## Vulnerability

Vulnerability refers to a weakness or flaw in a system, network, or application that could be exploited by attackers to compromise the security and integrity of the system or its data.

Vulnerabilities can take the form of software bugs, misconfigurations, or design flaws, and addressing them is crucial to maintaining a secure computing environment.


---
## Safeguards

A safeguard refers to a protective measure or countermeasure put in place to mitigate or reduce the risk of security threats and vulnerabilities.

Safeguards can include security policies, access controls, encryption, firewalls, antivirus software, and various security practices that are implemented to safeguard data, systems, and networks from unauthorized access, breaches, and other security risks.


---
## Attack

An attack is a deliberate and unauthorized attempt to breach the security of a computer system, network, or application with the intent to disrupt, steal, or manipulate data or gain unauthorized access. Attacks can take various forms, such as malware infections, phishing attempts, denial-of-service attacks, or exploitation of vulnerabilities. They pose significant risks to the confidentiality, integrity, and availability of information and resources.


---
## Breach

A breach constitutes a security incident characterized by unauthorized access, disclosure, or acquisition of sensitive data or resources. Such incidents commonly involve breaches of confidentiality, integrity, or availability, potentially resulting in substantial harm, data loss, or compromise to the affected systems or information.


---
## Risk

In the literature of information security, there are numerous different definitions for the term "Risk." One of the simplest and most effective definitions is provided below:


#### A risk is the possibility or likelihood that a threat will exploit a vulnerability resulting in a loss such as harm to an asset.

There is no absolute and unchangeable standard for formalizing risk calculations. However, in risk calculation, it would be reasonable to consider factors like threat, vulnerability, associated probability, and impact values. This approach aligns with the given definition of risk.


---
## Risk Management

Risk management aims to mitigate or minimize vulnerabilities and decrease the potential impact of threats by implementing various controls and countermeasures. While it's neither feasible nor recommended to eliminate risks, organizations focus on minimizing the risks that pose the greatest harm to their operations.


![](images/module-503-012.png)

( `Image and Video Source` : https://rb.gy/fipbd )


In this part of the module, key concepts to understand in risk management are covered. In the next part of the module, `Information Security Management and Guide Documents` will be explained.


# Information Security Management and Guide Documents
---

Information Security Management is often perceived as primarily involving the setup of technical infrastructures or security analyses like penetration testing. However, successful Information Security Management involves leveraging guide documents and, if necessary, creating customized documents specific to organizations.


![](images/module-503-014.png)

( Image Source : https://www.cisecurity.org/ )


---
## Information Security Management Document Types

Definitions for the most basic guide document types used in Information Security Management are given below.


#### Policy

Policies are documents that define an organization's general approach and commitments in a particular area, such as information security.

They serve as high-level guidance documents and do not specify detailed steps and responsibilities. They are typically a few pages in length.

Some examples of widely known policies in information security are given below:

- Information Security Policy

- Password Policy

- Data Destruction Policy

- Etc.


#### Standards

Standards are a set of established rules and criteria designed to guide organizations in achieving specific goals. They are often published by internationally recognized organizations like ISO and NIST. Standards can cover a wide range of areas within information security.

Standards are typically considered mandatory documents for organizations seeking to certify their competence in specific domains. They must define requirements comprehensively to avoid leaving any gaps in the areas they address.

Since standards need to apply to diverse organizations and companies, they should be flexible and open to interpretation to accommodate varying contexts.

Some examples of widely known standards in the field of information security are given below:

- PCI DSS Payment Card Industry Data Security Standard

- NIST SP 800-53 Rev. 5 Security and Privacy Controls for Information Systems and Organizations

- Etc.


#### Guidelines

Guidelines are documents that are generally published internationally like standards. Yet, they are not obligatory, they contain guidance and best practices.

The distinction between guidance documents and standards is not very strict. For this reason, some guidance documents are published with the standard title.

Some examples of widely known guidelines in information security are given below:

- NIST Implementation for Small-Medium-Sized Businesses

- ISO/IEC 27005 Guidance on managing information security risks

- Etc.


#### Procedures

Procedures are documents that outline the stages of a specific process. Procedures are more specific than policies and are tailored to a particular operation. However, they do not provide as rigid instructions as work instructions; instead, they describe the steps of a process.

Some of the procedure titles expected to be prepared for information security management are given below:

- Human Resources Procedure

- Personnel Training and Awareness Procedure

- Incident Management Procedure

- Etc.


#### Work Instructions

Instructions are documents that define how a specific task should be performed with strict boundaries. They provide users with clear and precise steps. Depending on the task, they can be lengthy documents.

Some of the work instruction titles expected to be prepared for information security management are given below:

- Data Backup and Recovery Instruction

- System and Hardware Security Instruction

- Information Classification and Labeling Instruction

- Etc.


---
## Information Security Management Guide Document Hierarchy

To successfully manage Information Security through guide documents, it is reasonable to consider a hierarchy like the following.

In this hierarchy, especially between policies and standards, there may be variations depending on the implementation. In some cases, standards are applied due to corporate policies, while in other cases, policies are created based on the requirements of the applied standards.

Similarly, there may be a sequence change between plans and procedures depending on the implementation scenario.


![](images/module-503-013.png)


In this part of the module, Information Security Management Document Types and Information Security Management Guide Document Hierarchy are mentioned. In the next part of the module, `Information Security and Control Mechanisms` will be explained.


# Information Security and Control Mechanisms
---

One of the basic requirements for ensuring information security is control mechanisms. Control practices are continuously implemented by professionals. However, implementations applied without considering systematic classification often result in security vulnerabilities or unnecessarily high costs.

In this section, control mechanisms for information security will be categorized according to two different approaches.


---
## Control Mechanisms According to Application Type

Control mechanisms can be classified as follows, in the most general sense, according to the way of application.

To offer a more concrete representation, it can be thought that there is a hierarchy among them as follows.


![](images/module-503-016.png)


#### Administrative Controls

Administrative controls, often known as management controls, are policies and procedures established following an organization's security policy and regulatory mandates.

These controls primarily concentrate on personnel and business practices, encompassing aspects like hiring procedures, background checks, data classification, security training, vacation records, reporting, supervision, personnel oversight, and testing efforts.


#### Physical Controls

Physical controls encompass tangible elements that can be physically interacted with and are employed to prevent, monitor, or detect direct access to systems or specific areas within a facility.

These controls include a wide range of measures such as security personnel, barriers like fences and locked doors, surveillance equipment like cameras, and alarm systems, all designed to enhance the security of a physical environment.


#### Technical/Logical Controls

Technical or logical controls encompass hardware or software mechanisms employed for access management and resource protection, relying on technology-based solutions.

These controls involve various measures like authentication methods (e.g., usernames, passwords, smart cards, biometrics), encryption, restricted interfaces, access control lists, network protocols, security appliances (such as firewalls and routers), intrusion detection systems (IDSs), and defined security levels to safeguard information and systems.


---
## Control Mechanisms According to Protection Methods

Control mechanisms for ensuring information security are classified as follows according to the protection methods they provide.


![](images/module-503-015.png)


#### Preventive Controls

Preventive controls are implemented to proactively prevent or inhibit undesired or unauthorized activities.

These controls include various measures such as physical barriers like fences and locks, security technologies like biometrics and alarm systems, organizational practices such as separation of duties and job rotation, data management techniques including classification, and security procedures like penetration testing, access controls, and encryption, all working to detect and block potential security breaches.


#### Detective Controls

Detective controls are used to identify or uncover undesired or unauthorized activities, but they operate retrospectively, detecting such activities only after they take place.

These controls include various measures, including security personnel such as security guards, technological tools like motion detectors, security cameras (CCTV), and intrusion detection systems (IDSs), as well as organizational practices like job rotation, mandatory vacations, audit trails, honeypots, violation reports, user supervision, reviews, and incident investigations. These practices collectively aim to uncover and respond to security incidents.


#### Deterrent Controls

Deterrent controls are implemented to dissuade individuals from violating security policies, relying on the individual’s decision-making to not engage in undesirable actions.

While similar to preventive controls, deterrent controls don't necessarily block actions but discourage them.

Examples include policies, security awareness training, physical barriers like locks, fences, security badges, security personnel, mantraps, and security cameras, all aiming to discourage potential security breaches through awareness and consequences.


#### Directive Controls

Directive controls are put in place to guide, restrict, or regulate the behavior of individuals to compel or promote adherence to security policies.

These controls include various measures such as security policy stipulations, displayed notices, exit signs indicating escape routes, monitoring, supervision, and established procedures.


#### Corrective Controls

A corrective control is used to make necessary adjustments within the environment, restoring systems to their normal state after an undesired or unauthorized activity has occurred, to rectify any issues stemming from a security incident.

These controls can take various forms, ranging from straightforward actions like terminating malicious activities to more complex measures such as system reboots. Their primary objective is to address and rectify the aftermath of a security breach.


#### Recovery Controls

Recovery controls are a more advanced form of corrective controls, designed to address complex situations that arise after security incidents.

They include various measures such as data backups and restoration, fault-tolerant drive systems, system imaging, server clustering, antivirus software, and shadowing for databases or virtual machines. In the context of business continuity and disaster recovery, recovery controls may also involve strategies like hot sites, warm sites, cold sites, alternate processing facilities, service agreements, cloud providers, mobile operating centers, and multisite solutions. These strategies collectively aim to ensure the continuity and resilience of business operations.


#### Compensative Controls

Compensating controls are implemented to offer alternative options or support for enforcing security policies, either in addition to or as a substitute for existing controls. These controls provide flexibility and additional security measures, enhancing the overall security posture.

In this part of the module, control mechanisms in information security are mentioned. In the next part of the module, `Information Security Design and Application Principles` will be explained.


# Information Security Design and Application Principles
---

Since the field of information security is quite extensive, numerous rules and approaches need to be considered when designing and implementing systems. However, the principles provided below are generally applicable and necessary approaches in all implementations.


---
## Need to know

The "need-to-know" principle is a fundamental concept within the realm of information security. It dictates that access to sensitive information should be restricted to individuals who genuinely require it to fulfill their job responsibilities or tasks. This principle is a crucial element of access control and serves as a key measure for safeguarding sensitive data from unauthorized access or disclosure. An example of this principle in practice is when all team members hold the necessary security clearances, but only those who truly need it can access a particular document.


---
## Least Privilege

One of the most important concepts in information security is the principle of least privilege. This principle dictates that individuals should have access that is strictly necessary for their duties. It may also be referred to as the principle of minimum necessary access.

For instance, when creating a user right on an application or system, the initial right should grant the minimum access privilege. Additional authorizations should be granted if necessary in the next phases.


---
## Zero Trust

The Zero Trust principle defines the requirement for each component that makes up the information security architecture to be capable of ensuring its security independently of others. For example, a web application should be able to secure itself through its secure design without relying on security measures in structures such as WAF (Web Application Firewall) or similar.

The principle also involves verifying all inputs from other layers without assuming them to be secure. In the aforementioned example concerning an application and user IP validation, it's crucial not to neglect the authentication carried out by the application itself.


![](images/module-503-018.png)

( Image Source : https://www.stealthlabs.com/ )


---
## Defense In Depth

The "Defense in Depth" principle emphasizes implementing multiple layers of security measures and controls to protect an organization's assets and information. This multi-layered approach is designed to provide redundancy and resilience, making it more difficult for attackers to penetrate a system or network.

These layers can include physical security, network security, host-based security, application security, and data security.


![](images/module-503-017.png)


---
## Secure Fail

The "Secure Fail" principle is a concept in information security that emphasizes designing security measures, systems, or processes in a way that ensures they fail securely and predictably when faced with unexpected events, threats, or vulnerabilities. In essence, it is about planning for failure in a manner that minimizes the potential damage or harm that may occur when security controls or mechanisms break down.

Key aspects of the Secure Fail principle include:

- `Graceful Degradation:` This means that even when certain security features or components fail, the system should still function to some extent without compromising the overall security posture.

- `Fail-Safe Defaults:` Security systems and mechanisms should be designed with fail-safe defaults. In case of a failure or misconfiguration, the system should revert to a secure state rather than leaving vulnerabilities exposed.

- `Error Handling` : Implementing sufficient error handling and logging is crucial for capturing and reporting security failures, enabling security teams to promptly identify and respond to security incidents

- `Fallback Mechanisms:` Systems may incorporate fallback mechanisms to ensure that critical operations or data access can continue even if the primary security controls fail.


---
## Secure By Design

The "Secure By Design" principle in information security advocates integrating security considerations into the core design and development phases of systems and applications.

It emphasizes proactive measures, such as threat modeling, secure architecture, and adherence to secure coding practices, to build robust security from the outset.

By prioritizing security in the design process, vulnerabilities and risks are minimized, resulting in a more resilient and secure information environment.

This section of the module highlights key aspects of Information Security design worth knowing.


# Information Security Basics
---

<div style="width:100%;display:flex;flex-direction:column;gap:8px;min-height:635px;"><iframe src="https://app.letsdefend.io/gtbiodrbmpsl/quiz/information-security-basics"style="flex:1;" frameBorder="0" allowfullscreen></iframe></div>


