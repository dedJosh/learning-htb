<!-- htb-academy-module: 529 -->

# Asset Management and Data Classification
---

"Asset" is one of the most basic concepts in Information Security Management and is the general name given to all components that are intended to be protected.

Below are the definitions of an asset from various internationally recognized sources:

- "A person, structure, facility, information, and records, tangible or intangible, that have value or importance to an organization. [NIST Special Publication 800-53,]"

- "Something that has value to an organization, including, but not limited to, information and information processing facilities. [ISO/IEC 27000:2018,]"

As these definitions show, the term asset goes beyond the concept of information to include all components involved in and affected by the processing of information. With this in mind, asset categorization and examples will be discussed separately in the next section.

This module will begin by discussing the concept of Assets and the applications involved in securely managing Assets, covering the following topics:

- Asset Categorization

- Asset Life Cycle

- Asset Valuation and Asset Ownership

- Asset Inventory and Configuration Management

The final part of the module focuses on "Data Classification". "Data is the most critical part of the asset in our context. Therefore, organizations need to manage the data they are responsible for by implementing Data Classification as one of the common practices.

The following titles cover the Data Classification part:

#### - Introduction to Data Classification

- The Difference Between Assets, Information and Data

- The Need for Data Classification

- Asset Valuation vs. Data Classification

#### - Data Classification Methodologies

#### - Data Management by Classification

- Data Labelling

- Data Storage

- Data Transfer

- Data Disposal

This chapter introduces the Asset Management and Data Classification module. It also presents the content of the module with related headings.

The next section will cover `Asset Categorization`.


# Asset Categorization
---

As you may have gathered from the definitions in the previous section, the concept of assets is quite broad in definition and scope.

Successful asset management is a prerequisite for information security risk management.

Successful asset management requires an understandable categorization. Although there are minor differences between different sources, there is a common approach.

Following this approach, asset categories are listed below, with definitions and examples:


![](images/module-529-001.png)


---
## Information Assets

An information asset is any valuable information that an organization owns, creates, processes, stores, or transmits as part of its operations. Information assets are critical components of an organization's overall asset inventory and encompass a wide range of data and information types that are essential to its business activities.

Examples of information assets include:

- Customer Data (Personal Information, Financial Records)

- Intellectual Property (Patents, Trademarks, Copyrights)

- Softwares Source Codes

- Trade Secrets and Proprietary Information

- Financial Data (Transaction Records, Financial Statements)

- Business Plans And Strategies

- Research And Development (R&D) Data

- Employee Records And Human Resources Information

- Regulatory And Compliance Documentation


---
## Process Assets

Process assets are the documented procedures, methodologies, workflows, and policies that guide the implementation, operation, and maintenance of security practices within an organization. Process assets are essential components of an organization's Information Security Management System (ISMS) because they provide a structured framework for managing security risks, ensuring compliance with policies and regulations, and achieving business objectives.

Examples of process assets in information security management are:

- Risk Assessment Process

- Security Incident Response Process

- Change Management Process

- Security Awareness Training Process

- Business Continuity and Disaster Recovery Plans

- Data Backup Process

- Access Control and Authorization Process


---
## Physical (Hardware) Assets

Physical assets are tangible items or components within an organization that contribute to its operations. In the context of information security management, physical assets are those tangible objects that house, support, process, store, or transmit information.

Examples of physical assets in information security management are:

- Servers and Data Centers

- Workstations and Laptops

- Mobile Devices (Phones, Tablets)

- Storage Devices (Hard Drives, USB Drives)

- Networking Equipment (Routers, Switches, Cables)

- Peripherals (Printers, Scanners)


---
## Software Assets

A software asset refers to any software application, program, or tool that is used within an organization to support its operations, processes, and functions. Software assets play a significant role in the management and protection of information assets, as they are often used to process, store, transmit, and access sensitive information.

- Operating Systems (E.G., Windows, Linux, MacOS)

- Productivity Suites (E.G., Microsoft Office, Google Workspace)

- Security Tools and Utilities (E.G., Antivirus Software, Firewalls, Intrusion Detection Systems)

- Database Management Systems (E.G., Microsoft SQL Server, Oracle Database, MySQL)

- Enterprise Resource Planning (ERP) Software

- Customer Relationship Management (CRM) Software

- Collaboration and Communication Tools (E.G., Email Clients, Messaging Platforms)


---
## Infrastructure Assets

Infrastructure assets are the foundational components and systems that support an organization's operations, including its IT system.

Examples of infrastructure assets in information security management are:

- Electrical Infrastructure

- Internet Infrastructure

- Cabling System

- Backup and Recovery Systems

- Access Control Systems (Doors, Locks, Keycards)

- Physical Access Points (Doors, Windows, Gates)

- Security Perimeters (Fences, Barriers, Gates)

- Environmental Controls (HVAC Systems, Temperature Monitoring)

- Fire Suppression Systems

- Surveillance and Monitoring Systems (CCTV Cameras, Motion Detectors)


---
## Facility Assets

Facility assets are the physical structures, buildings, and premises in which an organization operates. In the context of information security management, facility assets include the physical locations and environments where information processing, storage, and management activities take place. Securing facility assets involves implementing measures to safeguard the physical premises and infrastructure against various threats, including unauthorized access, natural disasters, and environmental hazards.

Examples of facility assets in information security management are:

- Buildings and Offices

- Data Centers and Server Rooms

- Wiring Closets and Equipment Rooms


---
## Human
Resource
Assets

Human Resource (HR) assets are the individuals within an organization who contribute to the management, development, and protection of information assets. Human resources are critical to an organization's security posture because they play a key role in implementing security policies, practices, and controls to protect sensitive information and mitigate risks.

Examples of human resource assets include:

- Chief Executive Officer

- IT Manager

- Human Resource Manager

- Any Roles Related to Information Security Management

This section focuses on asset categorization, making it easier to understand the concept of assets concretely.

In the next section, the end-to-end asset life cycle issue will be discussed.


# Asset Life Cycle
---

Organizations often focus their asset security practices only on the condition of the asset. This approach results in security issues arising in the lifecycle outside of the asset's use.

Therefore, asset security should be considered throughout the "asset lifecycle".

The asset lifecycle refers to the stages that an asset goes through from its initial acquisition or creation to its disposal or decommissioning. Managing the asset lifecycle is critical to ensuring that information assets are effectively protected, maintained, and utilized throughout their lifetime.

The asset lifecycle typically consists of the following phases:


![](images/module-529-002.png)


- `Acquisition/Creation:` The Asset Lifecycle begins with the acquisition or creation of an information asset. This phase involves identifying the need for the asset, selecting or developing the appropriate solution, and acquiring or creating the asset to meet the organization's requirements. For example, this phase may involve the purchase of software licenses, the development of custom applications, or the creation of documentation.

- `Classification and Categorization:` Once an asset has been acquired or created, it is classified and categorized based on its importance, sensitivity, and criticality to the organization. Classification helps determine the level of protection and security controls required for the asset. Assets can be classified as Confidential, Sensitive, Public, or Internal, depending on their nature and impact on the organization.

- `Operation and Maintenance:` During the operational phase, the asset is used regularly to support organizational activities and processes. This phase includes ongoing monitoring, maintenance, and management of the asset to ensure its continued functionality, performance, and security. Maintenance activities may include applying patches, updates, and security fixes, as well as conducting regular audits and assessments.

- `Monitoring and Control:` Throughout the asset lifecycle, continuous monitoring and control are essential to detect and respond to security incidents, vulnerabilities, and threats. Monitoring involves the collection and analysis of data related to asset usage, performance, and security events. Controls such as access controls, logging, and intrusion detection systems help to mitigate risks and enforce security policies.

- `Modification and Enhancement:` Over time, changes to the asset may be required to meet evolving business needs, technological advances, or security requirements. This phase involves making changes, enhancements, or updates to the asset while ensuring that security controls are maintained and compliance requirements are met. Changes may include adding new functionality, upgrading software versions, or integrating with other systems.

- `Disposal:` Eventually, the asset reaches the end of its useful life or is no longer needed by the organization. The Disposal phase involves the secure and responsible retirement, decommissioning, or disposal of the asset. This may include data sanitization, deletion, or destruction to ensure that sensitive information is properly handled and does not pose a security risk.

This section discusses the end-to-end asset lifecycle and the next section will cover asset valuation and asset ownership.


# Asset Valuation and Asset Ownership
---

## Asset Valuation

All assets are important to organizations and individuals, and their security must be ensured. However, there's no such thing as an unlimited number of security requirements.

For this reason, a process of prioritizing between assets should be carried out, a process called 'Asset Valuation'.

Asset Valuation measures the value of assets against their information security criticality scores. This process takes into account the 3 basic components of information security CIA (Confidentiality / Integrity / Availability).


![](images/module-529-008.png)


![](images/module-529-007.png)


An assessment based solely on "confidentiality", which is the first component that comes to mind in the context of information security, would be incomplete and misleading. For some systems, confidentiality is not very critical, but other dimensions may be important. For example, for the electrical infrastructure and generators that ensure the continuity of IT systems, availability is critical, while for financial data, integrity is much more important than confidentiality.


#### Levels of Asset Value

There is no definitive leveling method for asset valuation. Simple and applicable methods should be preferred, especially when approaching the subject for the first time.

A simple leveling method is given below:


![](images/module-529-006.png)


![](images/module-529-005.png)


#### Asset Value Assignment

Once the levels have been determined as above, a value is assigned to each asset.

A total asset value is calculated by taking into account the values given for each component of the CIA triad. The most common method of doing this is to use 'average' or 'maximum' values.

A simple asset valuation table is shown below:


![](images/module-529-004.png)


#### Asset Value and Risk Calculation

Asset values are very useful for organizations to understand and manage their priorities. In addition, asset values are used as an input into risk calculation. This provides a link between the asset value and the organization.


---
## Asset Ownership

Large organizations in particular have very extensive lists of assets. These assets need to be monitored regularly. Ensuring inventory currency, configuration management, risk management, etc.

To achieve this, each asset is assigned an "Asset Owner". The Asset Owner is usually selected from the Business Owners or Business Managers who use the asset in their operations.

The basic responsibilities of the Asset Owner are as follows:

- Ensure that the asset is added to the organization's inventory.

- Ensuring that any updates to the asset are reflected in the inventory

- Ensuring that destroyed or deactivated assets are removed from the inventory

- Determining the value of the asset

- Risk management for the asset


![](images/module-529-003.png)


#### Asset Protector

It was mentioned earlier that the Asset Owner role is usually the relevant Business Owner or Business Unit Manager and that the Asset Owner role is responsible for the management of the relevant asset.

While this approach may seem ideal, it can be problematic. In particular, the management of IT assets used by business units (servers, computers, etc.) requires specific expertise.

IT teams serving each business unit protect and manage the assets on behalf of the asset owner. The units and managers in this position are called `Asset Protectors` .

Organizations may use other names instead of Asset Protector, depending on how they operate. The important thing is that there is a job role to perform this task.

This section discusses the valuation and ownership of assets. The next section will discuss creating and maintaining an Asset Inventory and Asset Configuration Management.


# Asset Inventory and Configuration Management
---

## Asset Inventory and Management Tools

Within the scope of information security management, a list of assets with their basic characteristics (asset category, asset name, asset value, asset owner, etc.) should be kept. This systematic list is called "Asset Inventory".

Asset Inventory can be organized in Microsoft Excel spreadsheets, especially in small companies. A basic asset inventory table is shown below:


![](images/module-529-014.png)


However, especially in large organizations, it is not feasible to track assets using Microsoft Excel spreadsheets. Asset management tools should be used to systematically track and manage asset inventory.

You can use the Gartner reports as shown in the screenshot below to learn more about asset management tools and make comparisons.


![](images/module-529-013.png)

( Image Source : https://www.gartner.com/reviews/market/enterprise-asset-management-software )


---
## Asset Configuration Management

The configuration of some of the elements considered in asset management is constantly changing.

The best example of this is IT systems and applications. The versions, settings, and maintenance requirements of these components are constantly changing. The need for "Asset Configuration Management" arises from this situation.

Asset Configuration Management is defined in two different ways:

`Definition 1:` Maintaining detailed configuration data (version, vendor, license, etc.) along with basic information such as name and category for assets.

This requirement can be met by increasing the level of detail in the asset inventory. Asset management tools are particularly effective in this regard.

`Definition 2:` Managing the security and changes to assets in a controlled manner during the usage process. "Asset Configuration Management" in this context requires more extensive measures, which are described below.


#### Change Management

Change Management is the regulated management of required changes to assets and related processes. According to this definition, it should be applied to changes in an IT infrastructure as well as to changes in a management process.

The objective of Change Management is to ensure that changes are managed in a systematic and controlled manner to minimize disruption, mitigate risk, maintain security, and support the organization's objectives.

The Change Management lifecycle typically includes the following stages:


![](images/module-529-012.png)


- `Initiation:` The Change Management process begins with the identification of a need or requirement for change. Several factors, such as changes in business requirements, technology upgrades, security incidents, regulatory requirements, or stakeholder feedback can trigger this.

- `Request and Assessment:` Once a need for change has been identified, a formal change request is submitted for evaluation. During this phase, the change request is evaluated based on factors such as its impact on security, business operations, resources, cost, and compliance requirements.

A risk assessment may also be carried out to evaluate the potential risks associated with the proposed change.

- `Approval:` After the change request has been assessed, it is reviewed and evaluated by relevant stakeholders, such as the Change Advisory Board (CAB) or designated change management authorities. Based on the results of the assessment, a decision is made to approve, reject, or defer the change request. Approval criteria may include alignment with organizational objectives, feasibility, risk mitigation measures, resource availability, and compliance considerations.

- `Planning:` Once the change request has been approved, a detailed change plan is prepared outlining the specific steps, tasks, resources, timelines, and dependencies required to implement the change. The change plan may include considerations for testing, validation, communication, training, rollback procedures, and contingency planning to minimize disruption and ensure successful implementation.

- `Implementation:` The approved Change is implemented per the defined change plan. This includes performing the planned activities, deploying the changes to the affected systems or infrastructure, and ensuring that appropriate controls and safeguards are in place to maintain security and mitigate risk during the implementation process.

- `Review and Test:` After implementation, changes are reviewed, tested, and validated to ensure that they meet their intended objectives and do not have unintended consequences or adverse effects. Testing may include functional testing, integration testing, security testing, and user acceptance testing to verify the effectiveness and integrity of the changes.

- `Closure:` Once the change has been successfully implemented and validated, the Change Management process is complete. A Post-Implementation Review (PIR) may be conducted to evaluate the effectiveness of the change, identify sections learned, capture feedback, and make improvements to the change management process for future changes.

The use of IT Service Management tools providing infrastructure is very useful for successfully executing the change management process.


![](images/module-529-011.png)

( Image Source : https://community.atlassian.com/t5/Jira-Service-Management-articles/What-s-New-in-Jira-Service-Management-February-2023/ba-p/2248195 )


#### Patch Management

Patch management is the process of identifying, evaluating, testing, deploying, and monitoring software patches and updates to address vulnerabilities, bugs, and security issues in software applications and systems. It is a critical component of asset management because it helps ensure that software assets remain secure, reliable, and up-to-date by applying patches and updates in a time-saving and efficient manner.

The stages of patch management typically include:


![](images/module-529-010.png)


- `Identification:` In this phase, vulnerabilities and available patches are identified through various sources such as security advisories, vendor notifications, vulnerability databases, and automated scanning tools. Vulnerability assessments and risk analyses may also be conducted to prioritize patches based on their severity and potential impact on the organization's assets.

- `Evaluation:` Once patches have been identified, they are evaluated to determine their suitability and compatibility with the organization's software environment. This includes assessing the potential impact of patches on system functionality, performance, and interoperability, and conducting tests to ensure that patches do not create new problems or conflicts with existing software.

- `Testing:` Patches are tested in a controlled environment, such as a test or staging environment, to validate their effectiveness and to verify that they do not adversely affect system stability or performance. Testing may include functional testing, regression testing, compatibility testing, and security testing to ensure that patches address vulnerabilities without introducing new vulnerabilities or issues.

- `Deployment:` Once patches have been evaluated and tested, they are deployed to production systems and assets in a controlled and systematic manner. This may involve scheduling patch deployment windows, coordinating with system administrators and stakeholders, and implementing change management procedures to minimize disruption to business operations.

- `Verification:` After patches have been deployed, they are verified to ensure that they have been successfully applied and that systems are functioning as expected. Verification can include performing post-deployment checks, monitoring system logs and performance metrics, and verifying that patched vulnerabilities have been remediated.

- `Monitoring:` Patch management is an ongoing process that requires continuous monitoring and maintenance to address new vulnerabilities and ensure that systems remain secure and up-to-date over time. This involves monitoring vendor notifications, security advisories, and vulnerability databases for new patches and updates, as well as monitoring systems for signs of security incidents or unauthorized changes.

By following these phases of patch management, organizations can effectively mitigate security risks, protect their assets against known vulnerabilities, and maintain the integrity and security of their software environment. Patch management helps organizations ensure that software assets remain secure, reliable, and compliant with security policies and regulatory requirements.


#### System Hardening

In asset management, System Hardening is the process of securing and strengthening the configuration of hardware devices, software applications, and systems within an organization's IT infrastructure to minimize security risks and vulnerabilities. It involves implementing security best practices, removing unnecessary features or services, and configuring settings to reduce the attack surface and improve the overall security posture of assets.

Typical phases of system hardening are:


![](images/module-529-009.png)


- `Baseline Establishment:` This phase establishes a baseline configuration for the target system, defining the default or desired security settings, configurations, and controls. This baseline serves as a reference point for implementing security measures and assessing deviations from the desired state.

- `Vulnerability Assessment:` The system undergoes a comprehensive vulnerability assessment to identify potential security weaknesses, misconfigurations, and vulnerabilities that could be exploited by attackers. This assessment may include manual reviews, automated scans, penetration tests, and vulnerability assessments using specialized tools.

- `Security Configuration:` Based on the findings of the vulnerability assessment, security configurations are implemented to address identified vulnerabilities and strengthen the security posture of the system. This involves configuring settings such as access controls, authentication mechanisms, encryption, firewall rules, and security policies to minimize risks and mitigate threats.

- `Removal of Unnecessary Services and Features:` Unnecessary services, applications, and features that are not essential for the system's functionality or operation are removed or disabled to reduce the attack surface and minimize potential security risks. This includes disabling unnecessary ports, protocols, and services that attackers could exploit.

- `Patch Management:` System hardening involves applying patches, updates, and security fixes to address known vulnerabilities and ensure that the system is up-to-date with the latest security updates. This includes implementing a patch management process to identify, evaluate, test, and deploy patches in a timely and controlled manner to mitigate security risks.

- `Continuous Monitoring and Maintenance:` System hardening is an ongoing process that requires continuous monitoring and maintenance to ensure that security controls remain effective and that the system remains resilient to emerging threats. This involves monitoring system logs, security events, and performance metrics, as well as conducting regular security assessments and audits to identify and address security gaps.

By following these phases of system hardening, organizations can strengthen the security posture of their assets, reduce the likelihood of security breaches, and protect sensitive information from unauthorized access, modification, or disclosure. System hardening is an essential aspect of asset management that helps organizations maintain the integrity, confidentiality, and availability of their IT infrastructure.

This section discusses Asset Inventory and Asset Configuration Management. The next section in the module will focus on Data Classification and related applications.


# Data Classification
---

So far this module has discussed the concept of "Asset" and "Asset Management". In this and the following sections, the concepts of "Data" and "Data Classification" concerning assets will be emphasized. Before doing so, however, we will provide some basic information to help you better understand Data Classification and its applications.


---
## Difference Between Asset, Information, Data

When focusing on information security management, there can be confusion between three concepts: Asset, Information, and Data.

To understand data classification and related applications, it is necessary to understand these concepts and the relationship between them.


#### Asset

The term asset includes all valuable information and other components that affect the processing of said information.

An asset can also be any resource or item of value owned by an organization, usually tangible (e.g. hardware, software) or intangible (e.g. human resources, reputation).


#### Information

Information is processed or meaningful data that contributes to decision-making.

According to this definition, information can be mapped to an "information asset", which is one of the asset categories.


#### Data

Data are unprocessed and disorganized pieces of information; items that represent information in texts, images, sounds, or other forms.

In the early years when awareness and studies on information security started, data were considered meaningless. However, the developments in the field of data processing in the following period revealed the concept of data security. As a result, there is no significant difference between the concepts of "data" and "information" in terms of "security". The two concepts have started to be used interchangeably. This effect is reflected in the regulations and technical studies published in recent years. General Data Protection Regulation, etc.


---
## Asset Valuation vs Data Classification

Data classification is an essential exercise for organizations to determine the level of criticality of the data they possess and to protect it accordingly.

As you may recall, a similar reasoning was given in the previous section, Asset Valuation. With this justification, the application of Asset Valuation was proposed, methods were established and examples were given.

So why is there a need for Data Classification in addition to Asset Valuation? The answer to this confusing question is given below:

- Asset valuation is essentially a broader and more complex process that provides input to risk management.

- It is applied to all asset categories, including physical assets and sites.

- When Asset Valuation is implemented, each asset is assigned at least confidentiality, integrity, and availability values. This requires a large number of values to be identified and continuously monitored for each asset.

- The scale and complexity of the Asset Valuation process create a need for a classification that organizations can use more effectively in their day-to-day operations.

- Data Classification is an approach that meets this need.

- In Data Classification, the level setting is focused on the most critical subset of the asset group, the information asset/data group.

- It uses a simpler level-setting method (Top Secret, Secret, Confidential, etc.) that focuses on the confidentiality dimension of the CIA triad.

Now we can discuss "Data Classification Methodologies", which is the starting point for "Data Classification".

`Note:` Because of the close relationship between the terms 'data' and 'information', this topic may be referred to as 'information classification' in some sources. However, the term 'data' is preferred in this module as it conveys a more detailed level of approach.


---
## Data Classification Methodologies

Data classification is an implementation that will be required by all stakeholders, from small businesses to large organizations.

However, methods may differ depending on the size of the organization, the complexity of its business, and the resources it can allocate to data management.

Accordingly, each organization can apply its own classification method and operate its processes.

However, it is also very useful to choose a method that is in line with international standards and accepted approaches. Such an approach allows the organization to operate in harmony with other organizations in the field of information security.

Within the content of this module, the following approach will be used as a reference, which is widely used in the USA, especially in federal agencies.

According to this approach, data classification is applied to 2 different situations:


#### Government Data Classification

National interests are taken into account when classifying data for government organizations. In this context, in the event of a data breach, a classification is made according to the potential damage to national interests.

The data classification levels and the corresponding definitions are as follows:

- `Top Secret` : Top Secret refers to all data the unauthorized disclosure of which could reasonably be expected to cause exceptionally grave damage to national security.

- `Secret` : Secret refers to all data the unauthorized disclosure of which could reasonably be expected to cause serious damage to national security.

- `Confidential` : Confidential means any information the unauthorized disclosure of which could reasonably be expected to cause damage to national security.

- `Unclassified` : Unclassified refers to any information that doesn't meet one of the descriptions for Top Secret, Secret, or Confidential.

Data in all classes other than Unclassified is also referred to as 'Sensitive'.


#### Non-Government Data Classification

NGOs rarely need to classify their data based on potential damage to national security. However, management is concerned about potential damage to the organization.

The most common data classification levels used under this approach and their definitions are as follows [CISSP Official Guide]:

- `Confidential or Proprietary:` The confidential or proprietary label typically refers to the highest level of classified data. In this context, a data breach would cause exceptionally crucial damage to the organization’s mission.

- `Private:`Private" refers to data that should remain private within the organization, but doesn't meet the definition of confidential or proprietary. In this context, a data breach would cause serious damage to the organization's mission. Many organizations label PII and PHI as private. It's also common to label internal employee data and some financial data as private. For example, a company's payroll department would have access to payroll data that is not available to regular employees.

- `Sensitive:` Sensitive data is similar to confidential data. In this context, a data breach would cause damage to the mission of the organization. As an example, information technology (IT) personnel within an organization might have extensive data about the internal network including the layout, devices, operating systems, software, Internet Protocol (IP) addresses, and more. If attackers have easy access to this data, it makes it much easier for them to launch attacks. The management may decide that they don't want this information available to the public, so it may be marked as sensitive.

- `Public:` Public data is similar to unclassified data. It includes information published on websites, in brochures, or any other public source. Although an organization doesn't protect the confidentiality of public information, it does take steps to protect its integrity. For example, anyone can view public data posted on a website. However, an organization wouldn't want attackers to be able to change this data, so they take steps to protect it.

Non-governmental organizations sometimes use classifications such as Class 3, Class 2, Class 1, and Class 0, which correspond to the levels above.


#### Relationship between Government vs. Non-Government Data Classification

A comparison between government and non-government classification can be made as follows, taking into account the importance levels of the data:


![](images/module-529-015.png)

( `Image Source` : CISSP Official Guide)


This section provides fundamental information on data classification and presents a methodology for criticality levels.

The next section will discuss data management applications according to the above classes.


# Data Management According to Classification
---

## Data Labeling

Proper management of classified data is only possible through systematic labeling.

Unsystematic labeling and management of data with unknown data will be open to errors and data security risks.

The data labeling process basically depends on the type of data (electronic document, paper document, data processing system, portable storage device, e-mail, etc.) and the data protection classes.

The table below shows a labeling method prepared considering these parameters:


![](images/module-529-022.png)


---
## Data Storage

The next step after determining the data classes and labeling is to determine the access and retention restrictions according to the data classes.

As with data labeling, the format and privacy level of the data are important in determining the access/retention standards.

The table below defines data access and retention standards for different data formats and privacy levels:


#### Governmental Data Storage


![](images/module-529-021.png)


#### Non-Governmental Data Storage


![](images/module-529-020.png)


---
## Data Transfer

When sharing classified and unclassified data, the transfer should be carried out using security measures appropriate to the data class.

Examples of security measures that may be applied in this context are given in the table below:


![](images/module-529-019.png)


#### Non-Governmental Data Transfer


![](images/module-529-018.png)


---
## Data Disposal

Organizations sometimes need to destroy data for various reasons. Some examples of such reasons are listed below:

- There is no operational need to use the data.

- There is a legal requirement to destroy the data because the retention period has expired.

- There is a request to destroy the data by an individual or organization.

The table below shows examples of disposal methods that can be used in this context:


#### Governmental Data Disposal


![](images/module-529-017.png)


#### Non-Governmental Data Disposal


![](images/module-529-016.png)


This part of the module covers 'data labeling', 'data storage', 'data transfer', and 'data disposal'. The next part is the conclusion of the module.


# Conclusion of the Module
---

In this module, we have covered one of the most fundamental components of information security - assets - and the issues associated with assets.

First, we provided definitions and discussed asset management in detail.

In the Asset Categorization section, we discussed the different types of assets. The asset types (information, process, hardware, software, infrastructure, facilities, and human resources) were defined and examples were given.

We explained that Asset Lifecycle defines an end-to-end process for assets from acquisition/creation to disposal, and Asset Valuation defines the process of assigning a value to an asset and gave examples of the levels that can be applied.

Later we focused on asset ownership and how assets are owned by a manager and managed by a custodian.

Finally, the collection of assets in an inventory and the management of their configurations were explained in detail, with related definitions of change management, patch management, and system hardening for assets being detailed.

The final section of the module focused on data classification. It began with a fundamental introduction to classification requirements and methodologies. As you may recall, this methodology was based on the approach commonly used by federal agencies and the private sector in the US.

The final step was to focus on data management applications according to the identified methodology. In this context, best practices for data labeling, storage, transfer, and disposal were presented.


# Asset Management and Data Classification
---

<div style="width:100%;display:flex;flex-direction:column;gap:8px;min-height:635px;"><iframe src="https://app.letsdefend.io/gtbiodrbmpsl/quiz/asset-management-and-data-classification"style="flex:1;" frameBorder="0" allowfullscreen></iframe></div>


