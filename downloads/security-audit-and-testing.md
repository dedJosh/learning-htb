<!-- htb-academy-module: 512 -->

# Introduction to Security Audit and Testing
---

To meet the demands of our rapidly digitising world, it is necessary to establish and operate comprehensive organisational processes and IT infrastructures.

Shortcomings in the management of these comprehensive processes and IT systems can lead to a variety of information security vulnerabilities, in particular data leakage. To prevent such vulnerabilities, or at least to minimise their impact, detailed security controls must be implemented.

In this context, security controls play a vital role in assessing and ensuring that an organisation (or individual) protects information assets, resists cyber threats and takes appropriate security measures.

Process and system security controls are commonly referred to as `Security Assessmen`t".

Security assessments can use many different approaches and techniques. However, if a general categorisation is required for ease of understanding, the following two categories can be identified:

- Security Audit

- Security Testing

Security auditing is the practice of checking how processes work and how security measures operate, usually against a specific framework or standard. Although mostly applied to processes, auditing can also be applied to IT infrastructures. Auditing is mainly done by observing. Practical testing is much less common.

Security testing, on the other hand, is a practice that involves active testing and control of IT components. It is used to identify the operational status and security vulnerabilities of IT components (system, network, application, etc.) in accordance with the defined requirements.

There may be applications that differ from the definitions when security audit and security testing are considered in detail. However, a general categorisation is useful and necessary for a systematic understanding and management of the subjects.

Within the scope of this module, the "Security Assessment" required for processes and IT components will be explained in sub-headings.

Firstly, the subject of Security Audit will be discussed. This is followed by "Security Testing" and its most important application, "Penetration Testing".

Finally, there will be a discussion of functional controls, which are critical to the security of software and systems.

This section provides an introduction to the subject. In the next section, "Security Audit" will be discussed.


# Security Audit
---

A security audit is a systematic review conducted to evaluate and analyze an organization's institutional processes, security policies, and IT components.

Audits play a crucial role in confirming the security of organizations and in implementing information security processes.

This section explores the details and uses of security auditing as part of information security studies.


---
## Types of Audit

There are different types and approaches to security auditing. A detailed discussion of all these approaches and methods would be very complex. However, for a better understanding of the subject, it is useful to make the following classification.

Audits can be divided into two categories: internal and external.

`Internal audits` are the type of audits where the audit team and the organization are managed by the organization's internal resources.

`External audits` are the type of audit where the audit team and organization are managed from outside the organization.

There are many types of external audits. The most common types are listed below:


![](images/module-512-001.png)


#### Certification Audit

It is usually carried out by government agencies or national/international accredited organizations. Audits are usually conducted according to a framework provided by an authority such as ISO or NIST.

At the end of the audit, the audited party can be certified.


#### Stakeholder Audit

Organizations may have strong obligations to some of their stakeholders. These obligations may be general, such as compliance with the NIST framework, or they may be sector-specific. In this context, the audits carried out to ensure these obligations are met are called stakeholder audits.


#### Independent Audit

Sometimes organisations have to be subject to an audit even though there is no requirement to do so by any authority or stakeholder. In this case, the competence and impartiality of internal audit may be questioned. In this case, they can have themselves audited by engaging independent audit firms such as PwC, KPMG, and Ernst & Young.


---
## Audit Standards, Accreditation, Certification

Security auditing does not necessarily follow an international standard or framework. There is no requirement for the parties involved to be authorized by formal authorities, nor is there a requirement for formal approval at the end of the process.

In practice, however, the security audit is usually carried out under the guidance and authority of the relevant authorities/stakeholders. Thus audit standards, accreditation, and certification schemes take on greater importance.


#### Audit Standards

Security audit standards are documents that provide guidance to auditors and others who are involved in the security audit process. They are sometimes called guidelines or frameworks instead of standards.

Audit standards define both the steps for performing an audit and the controls for the audit.

The main source of audit standards is ISO (International Organization for Standardisation). There are also security auditing standards published by many different organizations such as ISACA and SANS. ISO/IEC 27001, COBIT Framework, and NIST Framework are examples of these standards.

One of these should be selected depending on the scope of the audit.


#### Accreditation

In practice, certification/registration audits are often imposed by regulatory bodies or by stakeholders on whom the companies are dependent. In such cases, the audits should be carried out by organizations and auditors whose competence and authority are authorized and accredited. Accordingly, "accreditation" is the process by which national/international authorities audit and certify the competence and authority of auditors.

The International Accreditation Forum (IAF) is the world's most recognized authority on accreditation. However, the accreditation process can also be carried out by completely sector-specific organizations.

For example, the PCI Security Standards Council (PCI SSC) is responsible for the accreditation of companies that carry out PCI DSS audits.


#### Certification

Certification is evidence that the organization has successfully passed the audit. The certificate is often issued as a document that is valid for a period of time. When the period expires, the organization must be re-audited and the certification re-validated.


---
## Audit Documents

As the purpose and scope of audits can vary widely, the documents required and produced as part of each audit will also vary. However, the following are the main documents that are expected to be present in an audit process:

- Audit Process Document (Internal Audit Procedure)

- Audit Plan

- Evidence of Auditor Competence

- Audit Checklist

- Audit Report


---
## Audit Steps

Implementation steps may vary depending on the purpose and scope of the audits. However, an audit process is generally expected to include the following steps.


#### Audit Planning

Audit planning generally clarifies the parameters that will be considered in the end-to-end audit process and that will affect the audit. The following components are expected to be included in an audit plan.

`Purpose and Scope` : The purpose of the audit should be clearly stated. In this context, the answers to the following questions should be clarified:

- What is the purpose of the audit? Is it for general control or certification?

- Which management system or standard is being audited?

- Which sites, and processes will be audited?

- What services will be audited?

- Which units will be audited?

- Which projects will be audited?

`Time:` The schedule and duration of the audit should be clearly defined, taking into account stakeholder agreement.

`Resource:` The availability of the necessary resources for the audit, in particular labor and costs, should be guaranteed.

`Method:` The audit method should be clearly defined.

- What kind of a checklist will the audit be based on?

- Will only interviews suffice or will active controls also be carried out?

`Coordination:` Coordination should be ensured between the relevant stakeholders, in particular the audit team and the audited party.


#### Kick-off

Although pre-audit planning and coordination have been ensured, a kick-off meeting should be held before the audits. At this meeting, the party leading the audit (lead auditor) provides the party to be audited with the issues identified in the plan and any additional details required.

The Lead Auditor also informs the audit team and the auditees of their responsibilities.


#### Audit Implementation


#### General Rules

Although the implementation of the audit will vary according to the nature and scope of the audit, the following principles are general and always apply:

- Audits comply with general legislation, ethical principles, and confidentiality requirements.

- The audit plan is followed.

- The sensitivity of communications is ensured.

- Company policies are respected.

- Normally, interviews will be conducted with predetermined individuals during the audit. However, if random interviews are specified in the audit plan, random contacts may also be interviewed.

- The audit team acts by introducing itself and providing necessary information.

- During the audit process, people should act objectively and avoid emotional reactions.


#### Sampling

Particularly in the case of large audits, it may not be feasible to examine every system or control in the auditee.

In this case, it is common for the audit team to use the sampling method. Sampling may be statistical or other methods, depending on the audit team's preference.


#### Collecting Evidence

A common misconception about audits is that evidence is only obtained for nonconformities. The correct approach is to obtain evidence of successful audit controls.

The audit team should collect and retain evidence accordingly. The collection of evidence should be traceable (document number, date, version, etc.).


#### Risk Approach and Level of Findings

Non-conformities identified during audits are likely to have different levels of impact on the organization and the implementation of the referenced standard.

For this reason, it is common to classify findings into levels rather than reporting them as "findings" or "nonconformities" in general. In this case, 3 types of findings are usually reported: major, minor, and observation.

`A major finding` is a condition that completely prevents the operation of the controls used as a reference in the audit. The auditee cannot obtain approval until these findings are closed.

`A minor finding` is a situation that negatively affects the operation of the controls taken as reference in the audit. Minor findings do not prevent the auditee from successfully concluding the audit or obtaining a certificate.

`Observations` are suggestions for improvement that will contribute to more effective operation of the controls referenced in the audit.


#### Closing Meeting

This meeting aims to provide information on findings and closure methods at the end of the audit.


#### Audit Reporting

Whether audits are carried out for certification or internal control purposes, a report is expected at the end of the audit.

Audit reports typically include audit findings, success status, and recommended actions to be taken.


#### Report Retention and Management

The report resulting from the audit must be retained and shared with the appropriate parties. Depending on the nature and scope of the audit, this party may be an authorized national/international authority. Sometimes the report may be presented to senior management or another specific party, depending on the processes defined within the organization.

In all cases, the report should be retained by the appropriate parties for future reference.

In this section, we have discussed the details of a "Security Audit", which focuses on checking the security of processes and systems, mainly by observation.

In the next section, we will discuss "Security Controls and Penetration Testing", which is the first thing that comes to mind when we think of security controls.


# Security Controls and Penetration Tests - 1
---

Security testing is the first action that comes to mind when the security of a system needs to be checked and approved. This test generally focuses on checking the effectiveness of security functions and attempting to bypass them. These kinds of security tests are known as 'penetration testing'. Because of this association, security testing is often used interchangeably with penetration testing.

And we will also explain security testing through penetration testing, which is its main application.

`Note:` On the other hand, tests sometimes focus directly on the proper functioning of the security features of the product, rather than on the penetration logic. Although these processes are considered functional controls, they are actually part of security testing. Controls that focus on the verification of functionality will be discussed later in this module under the title of 'Functional Controls' for ease of reference.


---
## Penetration Test and Related Concepts

Penetration testing is a set of controls designed to determine how a system or network can be infiltrated by simulating the perspective of an attacker.

Penetration tests are conducted by security professionals by agreeing on a specific scope with the approval of the asset owners.


#### Penetration Test vs Vulnerability Scan

Penetration testing and its application are often confused with vulnerability scanning. More often than not, they are used interchangeably by parties who are not sufficiently familiar with the subject.

It is common for cyber security service providers to present vulnerability scan reports to asset owners instead of penetration test reports.

A vulnerability scan examines a system's weaknesses using automated scanning tools. The focus of a vulnerability scan is only on the detection of vulnerabilities; it does not include exploit research and manual controls. In this sense, it can be considered a subset of penetration testing.

The advantage of a vulnerability scan is that it can be applied relatively quickly and the results can be obtained thanks to automated tools. This makes the process of 'testing' security much more cost-effective.

On the other hand, automated checks can also produce a large number of false positives, and a lack of manual verification of these can lead to inaccurate reports.

Furthermore, vulnerability scans are unable to identify many types of vulnerability, especially when it comes to business logic. In this respect, a vulnerability scan is less reliable than a penetration test.


![](images/module-512-011.png)


#### Penetration Test vs Red Teaming

Another type of security testing that can be compared to penetration testing is red teaming. Red teaming is a specific type of security testing where the scope, method, and timing of the test are not limited.

When penetration testing is applied, the points to be tested within the organization (domain, IP address, application, etc.) are decided in advance, as well as the time of the test, even if it is a general period between dates.

In Red Teaming, the service recipient does not specify a clear scope, objective, and methodology to the service provider. A general instruction such as "Red Team will aim for company assets in the first quarter of the year" would be sufficient.

The provider runs attack simulations during the specified period without informing the service recipient and reports at the end of the period.

The purpose of red teaming is to simulate cyber-attacks as realistically as possible and to reveal the security maturity of the organization.

This is because, in the real world, cyber attackers carry out their attacks regardless of target, method, or scale, similar to red teaming scenarios.


![](images/module-512-010.png)


Red teaming can be seen as appealing to service recipients because it closely resembles the real scenario. However, the cost of these operations is significantly higher. In addition, the success of these operations depends on too many parameters, and instead of analyzing your overall system security, they focus on seizing critical assets.

For this reason, instead of directly implementing red teaming operations as part of security testing, the entire system security should first be examined using penetration testing practices. Red teaming should be preferred when the organization's security level has reached a certain maturity.


#### Whitebox Testing vs Blackbox Testing

A critical issue to consider when performing security testing is whether to use White-Box or Black-box testing methods.

Black-box testing provides the test team with very limited information. All necessary information about the target is expected to be discovered by the test team.

On the other hand, White-Box testing provides the test team with detailed information. All questions asked by the test team are answered in detail. Where appropriate, test accounts and data are created to assist the test team. In this way, it is expected that the test team will be more successful in detecting security vulnerabilities.

By taking elements from both extremes, Gray-Box testing strikes a balance. It does not share all the details with the test team, but it does share information that will provide comfort.

Of these methods, the Black-Box method may seem more appealing because it is closer to the real-world scenario. However, since the test teams have limited knowledge, they will likely not find all the vulnerabilities in the test targets.

For this reason, it would be more sensible to ensure that all vulnerabilities are found by maximizing collaboration with the test team, especially when security testing is being carried out for the first time.


---
## Penetration Test Steps

At first glance, penetration testing can be seen as a 'hacking' activity, where vulnerabilities in systems are found and exploited. However, while "hacking" without a systematic methodology may produce some impressive results, it does not provide a comprehensive analysis of the security of the systems. So, although in theory a 'security test' is carried out, in practice it would create a flaw that could expose organizations to security vulnerabilities.

For this reason, penetration testing should follow a systematic approach that follows particular steps.

Penetration test steps may vary slightly depending on the scope of the test and the approach taken by the test team. However, the most common approach is to use the following steps.


![](images/module-512-009.png)


#### Planning

A systematic penetration test should always start with a planning phase. Test scope, methodology, and timing should be clearly defined.

Agreement on the plan between the test team and the owners of the assets to be tested is essential.


#### Information Gathering

There is a quote attributed to Abraham Lincoln that goes like this:

"Give me six hours to chop down a tree. I will spend the first four sharpening the axe". Although it is not clear who actually said this, it is a good way of expressing the importance of preparation before a project.

The information-gathering phase is the "axe sharpening" phase of penetration testing. For an effective test, information about the target is gathered both actively and passively during this phase.

In passive information gathering, information is gathered without direct contact with the target systems, while in active information gathering, information is gathered by contacting the target at a basic level.

The following information can be targeted and gathered during this phase:

- IP and domain information

- Infrastructure information about the systems used by the target organization

- Passwords and other sensitive data leaked on the Internet

- Accessible login panels

- Etc.

The most common tools used to gather information are search engines, Google Dorks search engines, and system scan engines.

Google Dorks is a term that refers to special search queries on Google and other search engines. These queries allow users to get more specific and targeted results to find specific information or vulnerabilities.

The following are some of the common Google Dorks used to help find a valid password:


![](images/module-512-008.png)


System scanning engines are designed to scan systems that are open to the Internet and provide basic information about them, regardless of the target. Some examples are Shodan, ZoomEye, and Censys.

`ZoomEye` : https://www.zoomeye.org/

`Censys` : https://search.censys.io/

Below is an example of the user interface of the Shodan application:

`Shodan` : [www.shodan.io](http://www.shodan.io)


![](images/module-512-007.png)


#### Port Scanning/Network Mapping/Fuzzing

This phase involves contacting the targets to discover active systems, ports, and services. Attempts are made to obtain information about operating systems and libraries running on systems. For applications, subdirectories of the target's web address are searched for sensitive information or login panel.

All of this information forms the main input data for finding vulnerabilities in the target.

Since this phase does not involve direct vulnerability discovery and exploitation, it can be considered by some experts as a continuation of the active information-gathering process.

The most commonly used tools at this stage are Nmap (Zenmap GUI version) and fuzzing tools. The Burp suite of tools is also widely available and can be used for the analysis of incoming and outgoing requests of applications.

Below is the interface for the Nmap and Zenmap applications:


![](images/module-512-006.png)

( Image Source: www.nmap.org )


#### Vulnerability Detection

This phase focuses on finding vulnerabilities in the systems being targeted. This is mainly done using automated scanning tools.

Nessus and the OpenVAS tool are examples of tools used extensively in network and system vulnerability testing.

`Nessus` : https://www.tenable.com/products/nessus

`Openvas` : https://www.openvas.org/

Here is the reporting interface of Nessus:


![](images/module-512-005.png)

( Image Source: www.tenable.com )


Tools such as Acunetix, Netsparker, Nikto, and OwaspZap are widely used as application security scanning tools.

`Acunetix` : https://www.acunetix.com/

`Netsparker` : https://www.invicti.com/

`Nikto` : https://github.com/sullo/nikto

`OwaspZap` : https://www.zaproxy.org/

Below is the Acunetix reporting interface:


![](images/module-512-004.png)

( Image Source: www.acunetix.com )


Although automated scanning tools are widely used in vulnerability detection, it should be taken into account that they may produce false positive results and may not capture all vulnerabilities, especially business logic. This step should be supported by manual controls.


#### Penetration and Gaining Access

In this phase, the vulnerabilities identified in the previous phase are exploited. This involves accessing systems and gathering evidence that sensitive assets can be accessed.

The Metasploit framework, which contains many exploitation tools, is an example of a tool commonly used in the exploitation phase.

`Metasploit Framework` : https://www.metasploit.com/

This tool is also included in the "Kali Linux" distribution developed for penetration testing, along with many add-ons.

Below is a screenshot of a widely used Kali Linux distribution:


![](images/module-512-003.png)

( Image Source: www.kali.org )


The most common tool used with applications is the Burp Suite proxy tool. The Burp Suite tool is an ideal tool for gathering information about the application and for vulnerability scanning.

`Burp Suite` : https://portswigger.net/burp

Below is a screenshot of the Burp Suite tool interface:


![](images/module-512-002.png)

( Image Source: https://portswigger.net/ )


#### Privilege Escalation

Once the systems have been accessed, the upgradeability of the privileges obtained is checked. In this way, it is attempted to understand the potential impact of any infiltration caused by the vulnerabilities in question.

The tools used in the previous stages are used in this phase as well.


#### Maintaining Access

In this phase, the experts who have penetrated the system try to make the authorization they've gained in the exploited systems permanent.

An example of this is the creation of new user accounts in the systems on behalf of the test team. In this way, exploits caused by temporary vulnerabilities become permanent.


#### Covering Tracks

When the testing process is complete, the records, user accounts, and other test data generated during the process are deleted in a controlled manner. This process is best performed by system administrators who know the assets better than the test team.


#### Reporting

At the end of the penetration test, it is crucial to provide a detailed report of the work done. The test report is generally expected to contain the following information:

- Scope of the test

- Test methodology

- An executive summary providing data on the test results

- List of vulnerabilities

- Detailed vulnerability descriptions

- Evidence for the vulnerabilities

- Solutions for vulnerabilities


#### Verification

This phase takes place after the penetration testing process has been completed and reported. The findings in the tested assets are remediated by the asset owner by making the necessary updates.

The test team then prepares a verification report, verifying that the findings in the previous report have been addressed.

Note that if the system under test has changed significantly since the penetration test, the verification tests performed specifically for the previously identified findings will not be sufficient.

This section has provided an introduction to security controls and penetration testing and the concepts involved. The next section will wrap up this subject.


# Security Controls and Penetration Tests - 2
---

The first part of the section "Security Controls and Penetration Testing" introduced the topic, and provided the basic concepts of penetration testing and the test steps.

This second part picks up where we left off by explaining test types such as social engineering and DDoS that do not follow standard penetration testing steps.

Then there will be a mention of internationally recognized critical penetration test guidelines.

Finally, the issues that must be considered for an effective and successful penetration testing process will be discussed.


---
## Non-Standard Penetration Tests

The first thing that comes to mind about penetration testing is testing applications, networks, and application components. The test steps described in the previous stage also apply to this type of testing.

The introduction to the topic focused on this, as a very large percentage of the testing done in the field follows this pattern.

However, some penetration testing applications do not follow the standard approach. In the following, we will discuss prominent "social engineering tests" and "DDoS tests".


#### Social Engineering Tests

What is different about social engineering testing is that the target is not a system or an application, but the people themselves. In other words, it is the employees of the organization that are being tested.

Social engineering tests can be conducted by mail, telephone, or face-to-face. However, it is usually carried out mainly by email.

In general, a social engineering test involves the following steps:

- A scenario is selected by the test team to test the awareness of the organization's personnel. This scenario contains elements that will attract the attention of the personnel. For example; offering a discount to the organization's personnel or changing technical infrastructure.

- The scenario expects the target to click on a link and enter some sensitive data.

- The test team conducts pre-tests with a limited number of stakeholders from the organization (Information Security Manager, etc.) to ensure that the test runs correctly.

- Typically, the email addresses of the organization's personnel are provided to the test team. Sometimes the test team is expected to gather this information from open intelligence sources (LinkedIn, etc.).

- The test email containing the agreed scenario is sent to the targets.

- The behavior of the targets, such as opening the mail, clicking on links, and entering information, is collected by the test team in the background and reported at the end of the test.

Below is a screenshot of the "GoPhish" application, one of the most widely used tools for social engineering tests:

`GoPhish` : https://getgophish.com/


![](images/module-512-015.png)

( Image Source: docs.getgophish.com)


#### DDoS Tests

Penetration testing generally aims to gain access to the target system and sensitive data. DDoS testing, however, aims to prevent systems from being accessed. In other words, DDoS testing is aimed at disabling the availability of the basic Information Security Triad (CIA).

The following shows the basic logic of DDoS attacks:


![](images/module-512-014.png)

( Image Source: www.hotcore.info )


The steps in a DDoS test are generally applied as follows:

First, DDoS test targets are identified. Systems where even short interruptions are critical are given priority. This is because DDoS attacks are also expensive attacks that require continuity. Therefore, attackers are not expected to target non-critical systems for long periods.

Test times are clearly defined and communicated to relevant parties. Systems are also monitored simultaneously during the test, as the effects of DDoS tests are only visible at the time of the test.

Off-hours are usually chosen as the testing time. This avoids interrupting systems at peak times and minimizes damage to business activities.

Tests are run at the specified time. The victim systems are attacked by high-traffic generating systems set by the test team. In the meantime, the resilience of the victim systems to the DDoS attacks is observed and reported.


---
## Penetration Test Guides

There are many guides in the industry for the systematic and successful conduct of penetration tests. The 2 most prominent guidelines are outlined in the following.


#### ISSAF Methodology

ISSAF (Information Systems Security Assessment Framework) is a methodology and framework for conducting security assessments and tests of information systems. It provides security professionals with a guide to assess, test, and strengthen the security of information systems.

At over 1000 pages, the ISSAF is a technically satisfying guideline. What makes it valuable, however, is that it defines a detailed and sensible process in this context. It was published years before penetration testing and security analysis became widespread.

ISSAF has divided penetration testing and security analysis studies into a 3-phase structure:

- `Phase I:` Planning and preparation

- `Phase II` : Assessment

- `Phase III:` Reporting

The steps to be performed in each phase are listed below:


![](images/module-512-013.png)

( `Image Source` : Information Systems Security Assessment Framework)


#### OWASP Top Ten and Testing Guide

OWASP (Open Web Application Security Project) is an open-source community project to prevent and mitigate cyber security vulnerabilities. It is best known for its periodic "OWASP Top Ten" list of the most common web application security risks.

However, OWASP's contributions are not limited to the OWASP Top Ten list. In particular, the OWASP Testing Guide for testing applications fills a serious gap in the information security field.

The OWASP Testing Guide provides detailed information on the techniques, tools, and best practices used to detect and correct vulnerabilities in web applications. It also provides comprehensive solutions to vulnerabilities.

The first 3 chapters provide an introduction and framework for application security testing. The main part of the guide is Section 4, which covers topics related to testing procedures.

Section 4 consists of the following sub-sections:

- 4.0 [Introduction and Objectives](https://owasp.org/www-project-web-security-testing-guide/v42/4-Web_Application_Security_Testing/00-Introduction_and_Objectives/README)

- 4.1 [Information Gathering](https://owasp.org/www-project-web-security-testing-guide/v42/4-Web_Application_Security_Testing/01-Information_Gathering/README)

- 4.2 [Configuration and Deployment Management Testing](https://owasp.org/www-project-web-security-testing-guide/v42/4-Web_Application_Security_Testing/02-Configuration_and_Deployment_Management_Testing/README)

- 4.3 [Identity Management Testing](https://owasp.org/www-project-web-security-testing-guide/v42/4-Web_Application_Security_Testing/03-Identity_Management_Testing/README)

- 4.4 [Authentication Testing](https://owasp.org/www-project-web-security-testing-guide/v42/4-Web_Application_Security_Testing/04-Authentication_Testing/README)

- 4.5 [Authorization Testing](https://owasp.org/www-project-web-security-testing-guide/v42/4-Web_Application_Security_Testing/05-Authorization_Testing/README)

- 4.6 [Session Management Testing](https://owasp.org/www-project-web-security-testing-guide/v42/4-Web_Application_Security_Testing/06-Session_Management_Testing/README)

- 4.7 [Input Validation Testing](https://owasp.org/www-project-web-security-testing-guide/v42/4-Web_Application_Security_Testing/07-Input_Validation_Testing/README)

- 4.8 [Testing for Error Handling](https://owasp.org/www-project-web-security-testing-guide/v42/4-Web_Application_Security_Testing/08-Testing_for_Error_Handling/README)

- 4.9 [Testing for Weak Cryptography](https://owasp.org/www-project-web-security-testing-guide/v42/4-Web_Application_Security_Testing/09-Testing_for_Weak_Cryptography/README)

- 4.10 [Business Logic Testing](https://owasp.org/www-project-web-security-testing-guide/v42/4-Web_Application_Security_Testing/10-Business_Logic_Testing/README)

- 4.11 [Client-side Testing](https://owasp.org/www-project-web-security-testing-guide/v42/4-Web_Application_Security_Testing/11-Client-side_Testing/README)

- 4.12 [API Testing](https://owasp.org/www-project-web-security-testing-guide/v42/4-Web_Application_Security_Testing/12-API_Testing/README)

The OWASP Testing Guide described above is for the most commonly used group of web applications in the literature. OWASP also publishes testing guides for related areas such as mobile applications and APIs. These guides are also available through the organization's official portals.


---
## Considerations for Effective Penetration Testing

The following points should be considered to ensure that penetration testing studies are conducted with high efficiency and contribute to the intended purpose:


#### Proper Planning and Scoping

For an effective penetration test, the scope of the test should be clearly defined at the beginning of the process. If organizations do not properly define the scope and communicate it to the test team, vulnerabilities cannot be prevented. Assets overlooked in the scope definition (IP address, domain, application, etc.) will not be tested and vulnerabilities in these areas will not be identified and closed.

If these vulnerabilities were exploited by cyber attackers, the security measures in place for the assets in scope would be bypassed.


#### Finding the Right Test Provider

Penetration testing does not directly deliver a final product, as in development projects. It is therefore difficult to measure the performance of the test. Failure to find vulnerabilities as a result of testing may be due to a lack of test team skills, not because software/systems are secure.

To avoid this, it is important to check the provider's references and to ensure that the test team has internationally valid certificates.

The following are examples of important certificates in the field of penetration testing:


![](images/module-512-012.png)

( Image Source: www.vonahi.io )


#### Determining the Appropriate Environment and Approach

There is no set method for security testing. As explained above, security testing can only take the form of a vulnerability scan or a detailed penetration test. The white-box method, where detailed information is shared with the test team, or the black-box method, where information is not shared, can be adopted.

The important thing is to determine and apply the method in a deliberate and controlled manner.


#### Testing According to Regulations

Penetration tests are generally performed to meet security requirements. However, sometimes they are also required by certain regulations (ISO 27001, PCI DSS, etc.). In this case, the tests must be planned and executed to meet the requirements of the relevant regulation.


#### Obtaining an accurate report after the test

No matter how detailed the tests are, if there is no successful reporting, an effective result cannot be obtained. Therefore, a detailed post-test report should be requested, containing test information, findings, evidence, and suggested solutions.

This section has focused on security testing and its main application, penetration testing. The next section will discuss "Functional Controls", which focuses on ensuring that the functional requirements of software and systems are met.


# Functional Controls
---

## Static vs Dynamic Testing

Functional tests for the reliability of the software can be divided into two categories: static tests and dynamic tests.


#### Static Testing

Static testing is the testing of software during the design of software and systems, rather than at run time. Static testing is usually done early in the process of developing software. The purpose of static testing is the early detection and correction of defects or potential defects. Design reviews, code reviews, and source code analysis are examples of functional checks performed in this context.


#### Code Review

Code review refers to another developer or team examining and evaluating software during the development process. Its purpose is to improve software quality, reduce defects and error probability, ensure consistency, promote best practices, and share information within the team.

Code review is usually performed manually. It is useful to perform the review using a checklist to ensure a successful, objective code review. In addition, having a 'coding standard' specific to the team and software language, and following that standard when reviewing code, will increase the success of the application.


![](images/module-512-018.png)

( Image Source: https://www.vallyfes.top/ )


#### Source Code Analysis

Source code analysis is the process of automatically examining and evaluating the source code of software. This analysis helps to assess the quality, reliability, security, and performance of the software.

Source code analysis is used for the following purposes:

`Quality control:` Improve the overall quality of the software by evaluating code quality, consistency, and compliance with best practices.

`Security analysis:` Identification of potential vulnerabilities and weaknesses through verification of the level of protection against malicious attacks.

`Performance monitoring:` Evaluates software performance and makes recommendations to optimize memory and resource usage.

`Compliance with regulatory and industry standards:` Checks for compliance with project or industry standards. This may include checking for adherence to coding standards for specific programming languages or industries.

Below is a screenshot of the Fortify tool. It is widely used for security-focused source code analysis:


![](images/module-512-017.png)

( Image Source: https://portal.microfocus.com/ )


#### Dynamic Testing

Dynamic testing is the type of testing that takes place while the software is in use. These tests evaluate how the software responds to certain inputs, whether functions work correctly, and how well the software performs. Test cases are created to test how the software will behave at runtime. The accuracy, reliability, and performance of the software are measured against these scenarios.

Dynamic testing is broad in scope and examples. It includes all tests other than static code analysis, especially functional tests that systematically check the functionality of the product.


---
## Functional Testing and Sub-Categories

Functional testing is a type of testing performed to evaluate whether a specific function or set of features of software works correctly. These tests are performed to verify that the software performs as required and meets user expectations.

The general approach to functional testing is to verify that the requirements for the software/system that were defined at the beginning of the project are met by the final software/system.

Furthermore, the following types of testing can be considered as subcategories of this type of functional testing.


#### Unit Testing

Tests are used to independently check each basic function during the development of the software/system. Unlike general functional testing, it is performed by developers. It is applied, especially in software development processes, by writing test code using specific tools.

Tools such as Visual Studio, Junit, Nunit, TestNG, Selenium, and Nightwatchjs can be mentioned as examples. Below is a Visual Studio interface for creating unit tests:


![](images/module-512-016.png)

( Image Source: https://learn.microsoft.com/ )


#### Integration Testing

This test focuses on checking the internal and external integration of software/system components.

Internal integration refers to the interaction between software/system functions. Internal integration is the interaction of software/system functions with each other and is usually performed by developers with the aid of unit test tools when the project is not yet a final product.

On the other hand, external integration is software/system interaction with external stakeholders. Verification of citizenship information from national databases, retrieval of economic information, or retrieval of weather information are examples of this. External integration testing is usually performed by testers on the final product, similar to functional testing.


#### Acceptance Testing

Acceptance tests, like functional tests, are carried out on the final product or system. However, they differ in that they are carried out involving customers representing the end users, using simple scenarios that they can understand.

When creating acceptance tests, the point of reference is the customer requirements, rather than the requirements of the software or system.

`Note:` The customer requirements are the requirements for the product/system with a customer (end-user) approach and simplicity. The customer requirements are the point of reference for the analysts and developers to derive the technical requirements for the software.


#### Regression Testing

Regression testing is used to check whether a bug or vulnerability could later occur in the functions that exist for a software/system and work successfully.

It is usually applied when changes or bug fixes are made to the software/system, as any change or fix may affect the running functions.

The functions of the software/system to which regression testing is applied are determined by the analysis to be performed for the change or bug concerned. The developer's analysis of the change or bug should identify the functions likely to be affected. The parties performing the regression test also determine the scope of the regression test based on this analysis.

There is no specific way of performing regression tests. They are usually carried out in the same way as functional tests are carried out. What makes regression tests specific is not how they are carried out, but their purpose.


---
## Fuzz Testing

One of the functional controls for software and systems is fuzz testing. It is a type of dynamic testing that is based on the observation of errors and vulnerabilities through the serial input of data into the target software/system on automated tools.

Fuzz testing can be performed as part of functional testing as well as security testing to check the sensitivity of input fields to injection vulnerabilities.

The following is a list of general characteristics of fuzzy testing:

- They do not have to be applied in every case or project, as is the case with functional testing. The need for testing should be decided based on the project and the target software/system.

- It is carried out using automated tools.

- Unlike functional testing, the number and quality of inputs are not limited.

- It allows the detection of many bugs and vulnerabilities not expected to be found in functional testing.

There are 2 types of fuzz testing: mutative (dumb) fuzz testing and generational (smart) fuzz testing:

`Mutation fuzzing` involves inputs that are completely random and uncontrolled.

`Generational fuzzing` involves inputs that are provided according to a specific model.


---
## Use Case vs Misuse Case Testing

Another point to consider when applying functional testing is the distinction between "Use Case Testing" and "Misuse Case Testing".

`Use case tests` are designed to test normal use scenarios for a software or system.

For example, in an e-commerce application, use case testing may include typical operations like the user adding a product to the shopping cart, making a payment, and completing the order.

`Misuse Case Testing` , also known as Abuse Case Testing, involves testing the incorrect and abusive use scenarios of a software/system.

It is often assumed that misuse case testing is part of the security testing process.

Yet there is a difference:

Security testing involves test teams not only testing misuse scenarios but also testing the security of the software/system using advanced hacking methods.

Within the scope of Misuse Case Testing, functional test experts' focus is on faulty and malicious uses. Penetration test operations are not conducted.


---
## Load and Performance Testing

Depending on their intended use, some applications and systems may require special requirements. For example, some web platforms may have an excessive demand for access at a particular time. Examples include platforms that sell tickets for events that attract excessive interest, or platforms that publish the results of national exams at a particular time.

Before such platforms go live, load testing should be performed in addition to functional and security testing.

Load testing is a type of performance testing that evaluates the performance of a system or software under a specific user load. It is used to determine the capacity limits of the system or application, identify performance problems, and optimize performance accordingly.

For some applications and systems, responding quickly to user requests is more important than the ability to withstand heavy user loads. To check response speed, performance testing is used.

Performance testing is a type of testing that evaluates system or software responsiveness to external inputs.

Load testing and performance testing are not continuous types of testing. They are applied according to software/system requirements.


---
## Test Coverage Analysis

Functional tests must be performed on all software/systems developed to ensure that all software/system requirements are met.

However, it may not be possible to cover all of the software/system code, especially for test types that require more effort than normal, such as unit tests.

In this case, it is necessary to determine the applicable test coverage using Test Coverage Analysis and act accordingly.

Test Coverage Analysis is a metric that measures how much of a software/system's code or components have been tested.

Several important criteria and metrics are used in Test Coverage Analysis. These metrics and their short definitions are listed below:

- `Use Case Coverage:` This approach clearly defines the number of use cases specified for the software/system. The total number of use cases is divided by the number of use cases tested.

- `Function Coverage:` In this approach, test coverage is determined by calculating the ratio of the number of functions or methods in the code.

- `Line coverage:` This is the ratio of the number of lines of code tested to the total number of lines of code.

- `Path coverage:` This is a measure of how many of the software's different execution paths have been tested. Determining whether all possible execution paths have been tested is particularly important for complex programs.

- `Loop coverage:` This is a measure of how many of the software's loops have been tested. This can help determine whether the loops are working correctly.

In this section of the module, we have discussed functional testing.


# Security Audit and Testing
---

<div style="width:100%;display:flex;flex-direction:column;gap:8px;min-height:635px;"><iframe src="https://app.letsdefend.io/gtbiodrbmpsl/quiz/security-audit-and-testing"style="flex:1;" frameBorder="0" allowfullscreen></iframe></div>


