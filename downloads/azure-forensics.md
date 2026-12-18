<!-- htb-academy-module: 404 -->

# Introduction
---

Cloud computing is a service model in which computing resources (such as servers, storage, databases, networking, software, and analytics) are offered on-demand over the Internet.

Microsoft Azure is a cloud computing platform and set of services offered by Microsoft. Azure makes computing resources available over the Internet by providing infrastructure (IaaS), platform (PaaS), and software (SaaS) services to individuals, businesses, and organizations.

Azure Forensics refers to digital forensics analysis and incident response processes on the Microsoft Azure platform. These processes are related to the investigation, evidence collection, analysis, and documentation of a cyber incident in the cloud environment.

This module explains digital forensics investigations in the Microsoft Azure environment, along with theoretical information about cloud service models. The sections of the module are as follows:

- Understanding Cloud Forensics

- Cloud Service Models

- Shared Responsibility Model

- Azure Infrastructure as a Service (IaaS) model

- Digital Forensics on Azure

- Memory Imaging on Azure

- Digital Forensics Workstation on Azure

`Note:` The first 3 sections in the list above are also included in the “AWS Forensics” and “Google Cloud Forensics” modules on LetsDefend for completeness. If you have completed one of these modules, you can skip these 3 sections and continue with the next section.


# Understanding the Cloud Forensics
---

The digital forensics process in a cloud environment is similar to the digital forensics process in traditional systems. However, the types of data accessible for digital forensics and the methods for accessing that data vary depending on the cloud model used.


![](images/module-404-003.png)


As shown in the figure above, in an IaaS service model, the organization has control over resources, from the operating system to the applications. In the PaaS and SaaS models, that control shifts to the service provider. This limits the resources available for digital forensics investigations.

For example, if a security incident occurs in an on-premises cloud application, access to all data sources is available, starting at the hardware level, and everything in the digital forensics process is under control. However, when investigating an incident in a public cloud service under the SaaS model, it is not possible to access resources such as the operating system, network devices, and so on.

With a physically accessible hard drive, critical data deleted by an attacker can be recovered by working directly on the hard drive. With a cloud service, the geographic location of the hard drive is often unknown, and the "hard drive" may not even be a physical hard drive.

When investigating such a case, the resources that can be accessed are usually limited to the access logs for the application and the information provided by the logging mechanisms implemented by the application developer.

In these types of scenarios, it is important to understand the digital forensics tools and capabilities that can be accessed, as well as their details, in advance of an incident, especially when public services are in use. Keep in mind that each public cloud service provider may have different approaches. Often, the logging, log analysis, and reporting capabilities offered by the service provider will be sufficient. But it is essential to test these capabilities before an incident happens, and if they are not sufficient, they should be supplemented with third-party tools or services.

With all of this information in mind, it is clear that the digital forensics services on offer will be an important factor in the selection of a service provider.


---
## Importance of Digital Evidence in Cloud Environments

As users move their data and applications to the cloud, the likelihood of security incidents occurring in the cloud environment has increased. Cloud forensics refers to the process of investigating, collecting, and analyzing evidence related to these incidents. Digital evidence in the cloud environment is critical for detecting attacks, identifying attacker activities, and obtaining legally admissible evidence. This evidence can come from a variety of data sources, including system logs, network traffic, user activity, permissions, and access records. Digital evidence helps determine how the attack occurred, what methods were used, and what systems were affected.

Cloud forensics is critical to understanding the root causes of the attack and preventing similar incidents in the future.

Attacks typically occur in multiple phases, and attackers use various methods to cover their tracks. Analyzing digital evidence helps trace the attacker's activities, such as IP addresses, user accounts, and access permissions.

The protection and integrity of evidence from unauthorized access is paramount. Therefore, it is important to properly collect and preserve evidence using digital forensics techniques. Proper collection ensures the legal validity of evidence and guarantees its usability in legal proceedings.

The data that can be collected varies depending on the cloud service model, as shown in the table below:


![](images/module-404-002.png)


---
## Cloud Forensics Process

The cloud forensics process, similar to traditional digital forensics processes, involves investigating security incidents using digital forensics techniques and methodologies. This process includes steps such as evidence collection, evidence analysis, attacker tracking, system recovery, and reporting. Proper execution of these steps is critical to identifying the root cause of security incidents, preventing attacks, and responding more effectively to future incidents.

The first step begins with the detection of the security incident. At this stage, it is important to define the incident, determine its severity, and alert the appropriate teams. A good response strategy ensures fast and effective intervention.

After the response phase, the evidence collection process begins. Gathering evidence from the systems and resources used in the cloud environment is critical at this stage. Evidence can be gathered from sources such as logs, network traffic data, user activity, and system health. This evidence is used to uncover the details of the attack and trace the attacker's steps.

After evidence collection, the data obtained is analyzed. In this phase, cloud forensics tools and techniques are used to examine the evidence. Evidence analysis is essential to understand how the attack occurred, the attack vectors used, and the activities of the attacker.

The final step is to create a detailed incident report. The report should include information on how the incident was discovered, evidence was collected, analysis was performed, and conclusions were drawn. This report is used to assess the impact of the incident, remediate issues, and take preventative measures.

The cloud forensics process can face challenges such as the complexity of cloud environments, data sharing, and monitoring difficulties. However, these challenges can be overcome by understanding best practices and making preparations before an incident occurs.


---
## Incident Investigation

Incident investigation is the detailed analysis of security incidents. It involves analyzing the evidence collected, determining the details of the attack, and tracing the attacker. It also takes the necessary steps to restore the affected systems and strengthen security measures. The incident investigation process is critical to minimizing the impact of security incidents, preventing the recurrence of similar incidents, and strengthening security defenses.


---
## Chain of Custody and Collecting Evidence

Proper collection and preservation of digital evidence is critical in a cloud environment. Maintaining the chain of custody ensures that evidence is protected from unauthorized access and its integrity is preserved. In order to achieve this, it is necessary to select and apply forensic methodologies, trusted tools and techniques.

Proper collection of evidence from systems and resources used in the cloud environment is the evidence collection phase. Evidence can be obtained from a variety of data sources, including log files, network traffic, user activity, and system health.

Log files are an important source of evidence as they contain a record of events that occur within systems. In the cloud environment, reviewing log files generated by various services and components is critical to detecting attacks and identifying malicious activity.

Network traffic data is another vital source of evidence that tracks and analyzes communications within the network. This data is used to detect attacks, identify attacker activity, and analyze attack vectors. Network traffic analysis includes techniques such as detecting anomalies, detecting malware, and detecting attacks.

To understand events in the cloud environment, user activity is a critical source of evidence. Information such as user actions, access permissions, and login records are used to trace the attacker's movements and identify malicious activity.

In addition to evidence collection, maintaining the chain of custody is also critical in the cloud forensics process. Chain of custody ensures that the evidence collected is protected from unauthorized access and maintains its integrity. Below are the types of tools that can be used to maintain the chain of custody:


![](images/module-404-001.png)


The chain of custody represents the process from the initial collection of evidence to its analysis. Throughout this process, it is essential to ensure complete traceability of how evidence was collected, by whom, how it was stored, and how it was transferred.

The integrity of the chain of custody is maintained by protecting evidence from unauthorized tampering, using correct storage methods, and applying necessary security controls.

Documenting the chain of custody involves recording how evidence was collected and how it was protected. The documentation ensures the legal validity of the evidence and supports its use in legal proceedings.


---
## Legal and Compliance Requirements

Adherence to legal and compliance requirements is critical to the cloud forensics and incident investigation process. Legal compliance ensures that the evidence collection and analysis process is conducted in accordance with forensic rules and regulations. Proper application of these practices ensures that evidence is legally admissible and investigations are conducted fairly.

Organizations must comply with the privacy laws of the countries in which they are located when operating in the cloud. For example, in the United States, there are laws such as HIPAA, and in European Union countries, the GDPR protects personal data. Therefore, it is important to be aware of the relevant legal regulations regarding data retention, privacy, and access control.


---
## Cloud Forensics Tools

There are many digital forensics tools available for cloud services, and these tools vary depending on the cloud architecture and service model used.

This section in the module discusses the cloud forensics process and digital evidence in the cloud environment. The next section will cover `Cloud Service Models`.


# Cloud Service Models
---

There are typically three main service models for cloud computing services: Infrastructure as a Service (IaaS), Platform as a Service (PaaS), and Software as a Service (SaaS). Each has unique characteristics and use cases.


---
## Infrastructure as a Service (IaaS)

IaaS is the most basic model of cloud computing services, offering infrastructure as a service. IaaS provides organizations with a virtualized version of all computing resources that typically require physical hardware.

Resources provided by IaaS can include servers, storage, networking, and operating systems. These resources are typically accessible through an API or dashboard and can be scaled as needed.

An organization using IaaS offloads the responsibility for managing the entire infrastructure to the service provider, eliminating the costs associated with maintaining and upgrading physical hardware, especially for large data centers.

In addition, the scalability of IaaS allows businesses to purchase only the resources they need, helping to optimize costs. For example, a retailer can add more server capacity to meet increased demand during the holiday season and reduce it when the season ends.

Another advantage of IaaS services is the ability to quickly change and reconfigure infrastructure. For example, if a company is developing a new application, IaaS services can quickly provision a new server and provide the necessary infrastructure for development and deployment.

A major IaaS provider, Amazon Web Services (AWS), offers virtual servers through Elastic Compute Cloud (EC2) and scalable storage services through Simple Storage Service (S3). Google Cloud Platform and Microsoft Azure also offer their own IaaS services.

While IaaS has much to offer, security and compliance need to be carefully considered. In this model, organizations must rely on the service provider to protect user data and comply with industry regulations.

The choice of IaaS service provider should include consideration of corporate expectations and any applicable regulatory requirements.


#### Advantages of IaaS

- Pay-as-you-go model: Payment is only for resources that are in use.

- No need for large infrastructure investments as the service provider manages the infrastructure.

- Simplifies horizontal and vertical scaling; scaling up is easy when more resources are needed.


#### Disadvantages of IaaS

- Although large cloud platforms offer advanced security controls and compliance with most security standards, it can be difficult to apply security policies in an effective way.

- Using IaaS makes organizations completely dependent on the IaaS provider.

In summary, IaaS greatly enhances an organization's ability to scale and manage computing infrastructure while reducing cost and complexity, making it a critical tool for competing in the digital age.


---
## Platform as a Service (PaaS)

Platform as a Service (PaaS), the second model of cloud services, allows enterprises and developers to use the platform and environment needed to develop and deploy applications in the cloud. This model provides the infrastructure and environment needed for development, testing, deployment, and management. As a result, developers can focus solely on coding.

PaaS solutions typically come with a set of development tools, languages, and libraries. These tools are designed to speed up and simplify the development process. For example, PaaS solutions typically include integrated development environments (IDEs), database management systems, test environments, and DevOps tools.

Another important feature of PaaS solutions is scalability. Organizations can scale the infrastructure up or down as their needs increase or decrease. This flexibility allows organizations to pay only for the resources they use, reducing costs and increasing efficiency.

PaaS solutions also enable collaboration and rapid prototyping. The ability for multiple developers to work on the same platform and quickly build, test, and deploy applications is a significant benefit of PaaS.

Microsoft Azure App Service and AWS PaaS are examples of PaaS services that provide all the tools and services needed to build, test, deploy, and scale applications. These platforms also support a wide variety of programming languages, allowing developers to use the languages they are most comfortable with.

However, PaaS does present some challenges. For example, excessive reliance on specific features or technologies offered by a PaaS provider can make it difficult for an organization to switch to another platform, known as vendor lock-in. In addition, PaaS solutions often need to be customized to meet an organization's specific technical requirements and use cases, adding another layer of complexity.


#### Advantages of PaaS

- The service provider manages the underlying infrastructure, eliminating the need to manage everything. It can be accessed from any computer with an internet connection and a web browser.

- It provides a set of tools for common development tasks such as image and video processing, analytics, etc. to accelerate custom software development.


#### Disadvantages of PaaS

- Unlike IaaS, PaaS platforms can be difficult to adapt to unpredictable or sudden spikes in demand.

- Each PaaS provider has its own unique services and configurations, making it difficult to switch platforms.

In summary, PaaS enables organizations to develop and deploy applications quickly and efficiently, making it a critical tool for competing in the digital age.


---
## Software as a Service (SaaS)

Software as a Service (SaaS) is the highest level of cloud computing services and perhaps the most well-known model. SaaS provides users with applications that are managed by a cloud provider and accessed through a web browser. SaaS applications are typically offered on a subscription basis, allowing users to use the software without having to install, update, or maintain it.

The SaaS model allows users to access services on demand and scale as needed. For example, an organization can typically quickly add new users or scale services as needed.

One of the most popular examples of SaaS applications is Google Gmail. Users can manage their email through a web browser without the need to install software or manage servers. Other popular SaaS applications include Microsoft Office 365, Salesforce, Dropbox, and Slack.

Another important advantage of SaaS solutions is that users always have access to the latest version of the software. SaaS providers typically provide software updates and upgrades automatically, giving users access to new features and security patches without disrupting their operations.

However, there are challenges associated with the SaaS model. For instance, excessive reliance on a SaaS provider may result in an organization giving up control over and security of its data to the provider. Additionally, access to SaaS applications is often interrupted during an internet outage.


#### Advantages of SaaS

- When an account is created for a SaaS product, the product is ready to use. The service provider manages the software, so there is no need to worry about software updates.

- Users do not need to worry about scalability. Adding more users or switching between different plans or subscriptions suffices.


#### Disadvantages of SaaS

- As a user, you have no control over the service provider's cloud infrastructure. If the service provider has any problems or incidents with the infrastructure, your applications may be affected as well.

- Many SaaS applications provide some form of API for integration with other services. If your internal application is older and lacks an API, it can be difficult to integrate SaaS applications with existing internal systems.

In summary, SaaS enables organizations and individual users to easily deploy and manage software applications, streamlining business processes and significantly reducing IT costs.


---
## Security in IaaS, PaaS, and SaaS Models

In this section, we will have a discussion of the most common security risks for each model and the mitigation steps that can be taken. Risks and solutions depend on general security practices and policies, as well as features specific to cloud service providers. Understanding the security policies and features of your cloud services is therefore critical.


#### Risks and Solutions in IaaS Model

`Misconfiguration:`In IaaS, clients are typically responsible for network configuration, operating systems, and application security. Misconfigured infrastructures can lead to security breaches. For example, a misconfigured network security group can expose a sensitive database to the entire Internet.

- `Solution:`To avoid such risks, clients should ensure audit controls over configuration changes and perform ongoing security assessments.

`Access Control and Identity Management:`Identity and access management is typically the responsibility of the client in the IaaS model. Unauthorized access to sensitive data and operations can result from errors in authorization settings or password misuse.

- `Solution:`Implementing strong authentication policies and conducting regular identity and access audits are critical.

`Vulnerability Management:`Regular updates to operating systems and applications are the client’s responsibility. Neglecting vulnerability management can expose the system to known security vulnerabilities.

- `Solution:`Clients should implement an ongoing vulnerability management process and regularly update operating systems and applications.

`Data Encryption:`If data is not encrypted or uses weak encryption keys, it is vulnerable to unauthorized access.

- `Solution:`Clients must encrypt data in transit and data at rest, and implement strong key management. It is the responsibility of the customer.


#### Risks and Solutions in PaaS Model

`Application Misconfiguration:`The configuration of the application, its access rights, and its operation are the responsibility of the client. A misconfigured application can result in data leakage or unauthorized access.

- `Solution:`It is important to ensure that applications are securely configured and properly monitored. Data access rights, user authorization, and secure connections must also be carefully considered.

`Weak Identity and Access Management:`In PaaS, identity and access management is largely the responsibility of the customer. Weak identity management policies can lead to data leakage and service abuse.

- `Solution:`Customers should implement strong authentication policies and conduct regular identity and access audits. This is the customer's responsibility.

`Application-Level Security Vulnerabilities:`Application security is typically the responsibility of the client in PaaS. Vulnerabilities in applications can allow attackers to access sensitive data or misuse services.

- `Solution:`It is the client's responsibility to regularly test and update applications to address known security vulnerabilities.

`Multi-tenant Risks:`PaaS solutions typically use a multi-tenant architecture, meaning that multiple clients share the same physical and logical infrastructure. This creates a risk. One client may be able to access the data or services of another.

- `Solution:`Cloud providers should implement physical and logical security segregation mechanisms. Encryption and proper isolation of data is required. This responsibility lies with the cloud service provider.

Security in PaaS is a shared responsibility between the client (for application-level controls) and the service provider (for infrastructure-level controls). Both parties must focus on security practices and continually assess and update them.


#### Risks and Solutions in SaaS Model

`Data Leaks:`With SaaS applications, users often access sensitive data directly over the Internet, increasing the risk of data leakage.

- `Solution:`SaaS providers typically implement encryption and advanced access controls to prevent data leaks. Clients need to use strong authentication and access control methods to increase security. Encryption and access controls are usually the responsibility of the SaaS provider, but authentication and authorization are usually the responsibility of the customer.

`Account Misuse:`If a malicious user gains access to a SaaS account, it can lead to data leaks and business disruptions.

- `Solution:`Strong authentication and account security protocols are critical to preventing account misuse. This responsibility typically falls to the client.

`Vendor Security:` SaaS applications are typically hosted on a cloud provider's infrastructure, so the provider's security measures and policies are important.

- `Solution:`Service providers' security certifications and compliance standards are an indication of their adherence to security protocols. Providing these certifications is the responsibility of the provider.

`Data Privacy and Compliance:`SaaS applications often process user data across multiple jurisdictions, so privacy and compliance issues must be carefully considered.

- `Solution:`SaaS providers typically have policies in place to ensure compliance with privacy regulations. Customers must also understand how their data is processed and implement compliance measures.This responsibility lies with both the client and the service provider.

The SaaS model offers ease of use and shifts much of the responsibility for security to the service provider. However, clients are still responsible for securing their own data and access controls.

This section has discussed cloud service models, their advantages, disadvantages, security, and risks. The next section will cover the `Shared Responsibility Model”.`


# Shared Responsibility Model
---

The “Shared Responsibility Model” defines the security and compliance responsibilities in a cloud computing environment that are shared between the cloud service provider and the client, outlining which security tasks are the responsibility of the cloud provider and which are the responsibility of the client.

When using a cloud service, the service provider typically assumes responsibility for maintaining and securing the physical infrastructure, including the physical security of data centers, network infrastructure, server security, and data storage systems. The provider also usually ensures service availability and protection against service outages.

On the other hand, the client's responsibilities usually include securing user data, applications, and operations. Clients take on tasks such as user authentication and access control, network configuration, application security, and data encryption. They must also monitor and manage the security and performance of applications running on the cloud services provided by the service provider.

The specifics of the shared responsibility model vary depending on the cloud service model (IaaS, PaaS, SaaS). For example, with IaaS, the customer typically manages the operating system and applications, while with SaaS, these responsibilities are typically managed by the service provider.

The shared responsibility model gives clients greater control over the security of their cloud services, while allowing them to benefit from the service provider's expertise and infrastructure. However, for the model to be effective, both the client and the service provider must understand and fulfill their respective responsibilities.

Therefore, when using a cloud service, it is essential to carefully review the security policies and procedures of both the service provider and the client, and to ensure that contracts clearly define the responsibilities of each party.


![](images/module-404-004.png)


Service Level Agreements (SLAs) and policies must be carefully considered, as the service provider's policies and practices can change the provider's overall responsibilities.


---
## Shared Responsibility in Infrastructure as a Service (IaaS)

In the IaaS model, responsibilities are shared as follows:


#### Responsibilities of the Cloud Service Provider

- `Physical Servers` : The cloud provider is responsible for the physical security and maintenance of the servers, including power, cooling, and environmental protection in the data centers.

- `Storage and Network Infrastructure` : The cloud provider manages the network and storage infrastructure, including protecting data storage systems, maintaining network devices, and managing network traffic.

- `Server Virtualization:` The cloud provider is responsible for virtualizing servers, ensuring that each customer has an isolated environment.


#### Responsibilities of the Client

- `Operating Systems:` Client is responsible for installing, configuring, updating, and securing the operating systems.

- `Applications:` Client is responsible for the security, configuration, performance, and ongoing operation of applications.

- `Data Security:` Client is responsible for encrypting, backing up, and securing its data.

- `Network Configuration:` The client is responsible for configuring and managing the virtual network, including access control to resources, firewalls, and load balancing.

- `Identity and Access Management:` The client manages authentication and authorization systems, controlling who can access which services and perform which tasks.

- `Security Monitoring and Incident Response:` The client monitors and responds to security events in the cloud services.


---
## Shared Responsibility in PaaS Model

In the PaaS model, responsibilities are shared as follows:


#### Responsibilities of the Cloud Service Provider

- `Physical Servers and Storage:` The provider is responsible for the data center infrastructure, including servers and storage systems.

- `Network Infrastructure:` The provider manages network devices and traffic, and ensures network security.

- `Server Virtualization:` The provider performs server virtualization and isolation.

- `Operating Systems:` The provider is typically responsible for installing, updating, and maintaining operating systems.

- `Network Configuration Services:` The provider typically manages network configuration services such as load balancing, DNS, and VPN.

- `Environment and Services:` The provider manages and maintains the environments and services required for application development, testing, and deployment.


#### Responsibilities of the Client

- `Applications:` The client is responsible for developing, securing, configuring, and maintaining the performance and uptime of the applications.

- `Data Security:` The client is responsible for securing, encrypting, and backing up the data used by their applications.

- `Identity and Access Management:` The client manages application authentication and authorization systems and controls access to applications.

- `Security Monitoring and Incident Response:` The client monitors and responds to security events in the cloud services.


---
## Shared Responsibility in Software as a Service (SaaS) Model

In the SaaS model, responsibilities are shared as follows:


#### Responsibilities of the Cloud Service Provider

- `Physical Servers and Storage:` The provider is responsible for the physical security of the servers, storage systems, and data centers.

- `Network Infrastructure:` The provider manages network devices and traffic, and ensures network security.

- `Server Virtualization:` The provider is responsible for server virtualization and isolation.

- `Operating Systems and Network Configuration:` The provider generally manages operating systems and network configuration services.

- `Application Management:` The provider is responsible for maintaining, updating, and securing the software applications used by the client.

- `Data Security:` The provider is responsible for securing, encrypting, and backing up the client's application data.


#### Responsibilities of the Client

- `User Management:` The client manages authentication and authorization systems, controlling access to applications and what actions users can perform.

- `Data Entry and Usage:` The client is responsible for entering and using the data processed within the application.

- `Security Monitoring and Incident Response:` The client monitors and responds to security events in the cloud services.

This section discussed the shared responsibility model and responsibility sharing for each cloud service model. The next section will cover the `Azure IaaS(Infrastructure as a Service) Model`.


# Azure IaaS (Infrastructure as a Service) Model
---

Azure is a cloud computing service provided by Microsoft. The IaaS model provides users with basic infrastructure resources virtually, allowing them to manage and configure them according to their needs. The Azure IaaS model virtualizes key infrastructure components, such as physical servers, networking components, and storage, and makes them available to customers.

Key features of the Azure IaaS model include:

- `Azure Virtual Machines:` Virtual machines are created with various operating systems and configurations, providing flexibility and scalability to meet the varying needs of users.

- `Azure Virtual Network:` Virtual networks enable the creation of secure and isolated network environments, allowing applications to be hosted and managed securely.

- `Azure Blob Storage:`Azure Blob Storage, an object-based storage service, enables the storage of large amounts of unstructured data. It is ideal for media files, documents, and other large data sets.

- `Azure Disk Storage:`The storage provides high-performance block storage for virtual machines. It is a critical service for data consistency and application durability.

- `Azure VPN Gateway:` Securely connects Azure virtual networks to on-premises networks or other Azure virtual networks. This service provides virtual private network (VPN) tunneling for secure and private data transmission.

- `Azure Load Balancer:` It automatically distributes application traffic to ensure high availability and resiliency. This is especially important for systems with high network traffic.

- `Azure Managed Disks:` These virtual disks provided by Azure scale automatically and provide secure storage for virtual machines.

- `Azure ExpressRoute:` It provides a direct connection to Azure over private connections instead of the Internet. Benefits include higher speeds, lower latency, and stronger security.

- `Azure Active Directory`: It is a cloud-based identity and access management service. Access controls for almost any service on Azure can be configured and monitored through this service. At the time of writing, Azure Active Directory (AAD) was the name used by Microsoft. During a rebranding phase in 2023, the new name for AAD became `Microsoft Entra ID`.

The Azure IaaS model enables customers to easily deploy their own applications and services. Users can select, scale, and manage infrastructure components as needed. With this model, businesses can grow and manage their services flexibly and cost-effectively without investing in infrastructure. As can be seen from the IaaS service model outlined above, Azure is proposing that if the data center is moved to the Azure infrastructure, it can provide all the services that are required and also manage the authorization that is required for the employees to access this environment.

The main goal and approach of this business model is to reduce data center operating costs. However, human resources must be dedicated to installing, configuring, and maintaining operating systems, designing storage spaces, and managing the relationships and distribution of these storage spaces to servers, as well as designing and managing databases. In this service model, as in local data centers, operating systems such as Linux and Windows are used, so digital forensics work on systems in this infrastructure is no different than digital forensics work on a server or desktop system in local data centers. However, the process of taking images of the operating systems on which digital forensics will be performed will be slightly different, as images will need to be taken from servers in locations where there is no physical access, or from virtual machines where authorized user access is not available in the hypervisor. Therefore, either third-party solutions for this purpose or services provided by Azure must be used. These services are discussed in the next section.

This section has explained the Azure IaaS (Infrastructure as a Service) model. In the next section, we will further the understanding with the section of `Digital Forensics on Azure`.


# Digital Forensics on Azure
---

## Isolation

If you suspect suspicious activity on an instance, the first step should be to isolate the suspect system(s). In the Azure environment, the easiest way to do this is to block all incoming and outgoing network traffic through the “Network Security Group”. To do this, go to the machine's network settings and click on the Network Security Group definition:


![](images/module-404-016.png)


In the window that opens, click on "Inbound Security Rules" (1) on the left. Then delete all rules except the default rules (2):


![](images/module-404-015.png)


Once the rules are deleted, click on the "+ Add" button (1) and in the window that opens on the right (2), add a rule to deny all network traffic with priority "100" (3):


![](images/module-404-014.png)


Once this rule is in place, all incoming network traffic will be completely blocked. The same procedure must be repeated for the "Outbound Security Rules". This will also block outbound network traffic:


![](images/module-404-013.png)


Finally, if there are any network interfaces that are connected to a private local network, they should also be deleted. Once all of these steps have been completed, the instance will be isolated.


---
## Creating a Snapshot

There are several ways to collect data from a managed system. However, in the IaaS model, if the operating systems running on Azure are not used as "virtualization hosts", that is, if Azure's Virtualization Hypervisor is used, the most reliable method is to access the images (snapshots) of these instances, as allowed by Azure. Before starting the procedures, taking a snapshot of the instance that will be analyzed in the digital forensics process is a costly but prudent step.

First, you need to access the hard drive of the machine you want to examine. To do this, log in to "portal.azure.com" and click on "Virtual Machines":


![](images/module-404-012.png)


In the opened screen, find the machine from which you want to take the snapshot and click on it:


![](images/module-404-011.png)


In the newly opened screen, follow the path "Settings -> Disks" from the left menu:


![](images/module-404-010.png)


After clicking on the "Disks" menu, a list of the system's disks will appear on the right side of the screen. Click on the disk you want to take a snapshot of:


![](images/module-404-009.png)


Then click the "+ Create Snapshot" button at the top of the screen:


![](images/module-404-008.png)


In the next window, enter a name for the snapshot:


![](images/module-404-007.png)


After naming the snapshot, click "Review + Create" and the confirmation screen will appear as shown below:


![](images/module-404-006.png)


After reviewing the information, click the Create button to begin the snapshot creation process. Once the process is complete, the following screen will appear:


![](images/module-404-005.png)


On this screen, click "Deployment Details" (1) and check the "Status" column to see if it says "OK". The process has completed successfully if this message appears. For more details, click the Go to Resource button (2).

This section has explained the processes of isolating an instance and creating a snapshot on Azure. In the next section, the topic of `Memory Imaging on Azure` will be discussed.


# Memory Imaging on Azure
---

There are several approaches to memory imaging on Azure instances. The reason for choosing the method explained in this module is to run as few commands as possible on the suspect system, avoiding the installation of packages or other actions that could disrupt the system. One of the most important issues in DFIR (Digital Forensics and Incident Response) is maintaining the chain of custody. On the other hand, any activity such as system instability or system reboot could destroy evidence in memory, one of the most critical digital forensics resources.

The memory imaging process on Azure has three stages, which are explained below.


---
## Creating an Instance with the Same Configuration as the Suspicious System

This instance is used to create the "lime.ko" module needed to obtain the memory image of the system under investigation. While a generic "lime.ko" module could be used for this task, adding an untested kernel module to the kernel can trigger a chain of events that could lead to kernel instability or a system reboot, so this method is not recommended.

At this point, you may be wondering why the existing instance is not cloned. The reason is simple: there are security concerns regarding the current instance, which is why it has already been isolated. Reintroducing a copy of this instance to the network (which is necessary to download the lime packages) would allow for potential attacks or malicious activity.

The first step is to understand the environment in which the suspicious system is running. To do this, go to the “Virtual Machines” entry screen used during snapshot creation, click “Virtual Machines”, and select the machine to open a detailed screen about the machine:


![](images/module-404-021.png)


The "Source Image Details" section indicates that the system was created using the "Ubuntu 22_04-lts-gen2" image. In addition, the system has 1GB of RAM (this information is important for determining the size of the hard disk to be attached to the image).

Once the necessary information is gathered, you can begin setting up the system to create the “lime.ko” file.

Go to the "Virtual Machines" screen and click the "+ Create" button in the upper left corner:


![](images/module-404-020.png)


In the next screen, select "Azure Virtual Machines" from the options, and a screen like the one below will appear:


![](images/module-404-019.png)


In this screen, give the machine a name (1), select the image identified in the previous step from the "Image" section (2), and click the "Review + Create" button to proceed to the next step. In the next step, review the details for the instance to be created and click "Create" to begin creating the instance:


![](images/module-404-018.png)


You will see a screen to download the key for SSH access, and after downloading the key file, the instance creation process will begin:


![](images/module-404-017.png)


---
## Installing Lime and Creating the "lime.ko" File

First, SSH into the newly created system. To do this, you can connect to the public IP address on the details page of the installed machine using the SSH key file:

```shell
ssh -i private_key.pem azureuser@[IP Address]
```

`Note:`As you can see from the above command, the default username for Linux virtual machines running in the Azure cloud environment is "azureuser."


![](images/module-404-022.png)


Once you are logged into the instance you have created, you will need to install Lime and the necessary packages for it. The instance used in this example is Ubuntu 22.04 LTS. Therefore, the following commands must be executed:

```shell
cd /tmp
git clone https://github.com/504ensicsLabs/LiME.git
cd LiME/src/
sudo apt install --reinstall gcc-11
sudo ln -s -f /usr/bin/gcc-11 /usr/bin/gcc
make
```

If the "make" command returns no errors, a "lime.ko" file will be created with the kernel version name:


![](images/module-404-028.png)


In the above screenshot, the compiled "lime.ko" file is named "lime-6.5.0-1019-azure.ko".

Note that the file name may vary depending on the kernel version used in the Linux machine.


---
## Using the created "lime.ko" file

The created "lime.ko" file must be copied to the system where the examination will take place and run there. You must create a disk for this purpose. Since the suspicious system is isolated from the network, copying the file in this way is the fastest and most reliable method.

It is important to note that the size of the disk created should not be less than the RAM size of the system from which the memory image is taken.

Search for "disk" in the Azure Portal search bar and select "Disks" under the "Services" section:


![](images/module-404-027.png)


In the screen that opens, click the "+ Create" button in the upper left corner:


![](images/module-404-026.png)


After clicking on "Create", do the following:

- Create a new resource group with the "Create New" option.

- Name the disk.

- Change the size value (the default size is 1TB, but in this case it is changed to 64GB).


![](images/module-404-025.png)


Click the "Review + Create" button, review the details on the "Review" screen, and click "Create" to complete the process.

After completing these steps, the disk will be created. Now the disk must be attached to the computer on which the "lime.ko" file was compiled. Go to the "Virtual Machines" section, select the machine that was used to compile "lime.ko" (in this example "lime-compiler-temp-instance") and choose "Disks" from the left menu:


![](images/module-404-024.png)


In the opened screen, select "Attach Existing Disks" (1), then select the newly created disk from the list (2), and click the "Apply" button (3).

After that, use the "lsblk" command to verify that the disk has been attached:


![](images/module-404-023.png)


It should appear as "sdc". Since it's a new disk, it doesn't have a file system yet. You will need to create one using the following command:

```shell
sudo mkfs /dev/sdc
```

![](images/module-404-029.png)


After the file system is created, the disk can be mounted on the system and the file "lime.ko" can be copied. The steps to do this are as follows:

Create a mount point.

```shell
sudo mkdir /mnt/forensic-temp
```

Mount the disk to this mount point.

```shell
sudo mount /dev/sdc /mnt/forensic-temp/
```

Copy "lime.ko" to this disk.

```shell
sudo cp /tmp/LiME/src/lime-6.5.0-1019-azure.ko /mnt/forensic-temp/
```

Unmount the disk.

```shell
sudo umount /mnt/forensic-temp
```

![](images/module-404-034.png)


Since the “lime.ko” file has been copied, this disk can be detached from this machine. Then this disk must be mounted on the "Compromised" machine. Go back to the Virtual Machines list, this time selecting the "Compromised" machine (in this example, "Compromised-Server-1"). On the page that opens, click the Connect button:


![](images/module-404-033.png)


It is not possible to connect to this machine over the network because it was previously isolated from the network. Therefore, Serial Console should be used to connect.


![](images/module-404-032.png)


Once the console connection is selected, you can use a web browser to connect to the compromised system:


![](images/module-404-031.png)


At this stage, the disk that was detached from the lime machine needs to be attached to this machine. First, go to the lime machine and detach the disk. To do this, go back to the machine's disk settings, go to the disk list, and detach the disk:


![](images/module-404-030.png)


Then attach the disk to the compromised machine.

`Note` : This process has been demonstrated before and will not be explained again.

After attaching the disk, it must be mounted, and then a memory image is taken using the lime kernel object file. These operations are described in order below:

- Use the "lsblk" command to verify that the disk is attached to the machine.

- Create a directory where the disk will be mounted.

```shell
mkdir /mnt/forensic-temp
```

- Take a memory image.

```shell
insmod ./lime-6.5.0-1019-azure.ko "path=compromised.lime format=lime"
```

- Change to another directory to unmount the disk.

```shell
cd /
```

- Unmount the disk.

```shell
umount /mnt/forensic-temp
```

![](images/module-404-035.png)


A memory image (compromised.lime) of the compromised system is created after all these steps.

This section discusses memory imaging operations on Azure. The next section will cover the `Digital Forensics Workstation on Azure` .


# Digital Forensics Workstation on Azure
---

In the previous sections, two important data sources were obtained: a snapshot of the suspicious system's hard drive and a memory image of the suspicious system. The task at this stage is to analyze these sources.

Since the analysis needs to be done on a different machine, a machine must be set up, and then the disk containing the snapshot and memory image of the compromised system must be attached to this machine.

`Note:` The steps for setting up a new machine were explained in previous sections. These steps will not be repeated in this section to avoid redundancy.

During the analysis, different operating systems and digital forensics software can be used. Therefore, it is recommended that the analyst use the operating system and associated software they are most familiar with.

Another important point is the performance of the analysis machine. Digital forensics software consumes a lot of system resources (memory, CPU, disk, etc.) during the analysis. Special attention should be paid to this when preparing the analysis environment.

Now that the essentials have been covered, we can proceed with creating the disk from the snapshot. First, go to the Azure portal’s homepage and type “Snapshots” in the search box at the top of the page:


![](images/module-404-041.png)


From the snapshot list that appears, find the snapshot of the compromised machine (for this example, "Compromised-Snapshot-1") and click on it:


![](images/module-404-040.png)


On the page that opens, click the “+ Create disk” button at the top:


![](images/module-404-039.png)


On the next screen, give the disk a name and click the “Review + create” button:


![](images/module-404-038.png)


In the next screen, click “Create” again to create the disk image.

At this stage, the necessary disks will be ready. Now, the disks can be attached to the Digital Forensics Workstation for analysis.

Go to the settings of the “Forensic-Workstation” machine and click on “Disks” under the “Settings” menu on the left. Then, in the window that opens, select the “Attach existing disks” option (1), and then select the disks from the list below (2). Finally, click the “Apply” button (3).


![](images/module-404-037.png)


Once both disks are attached to the workstation machine, you can connect to the workstation and mount the disks:

First, use the “lsblk” command to check the disks. The 30GB disk created from the snapshot image of the "Compromised-Server-1" machine is seen as “sdc” and has three separate partitions: “sdc1,” “sdc14,” and “sdc15” (1). The memory image disk is seen as “sdd” (2).


![](images/module-404-036.png)


First, mount the compromised machine’s disk:

```shell
sudo mkdir /mnt/forensic-disk-sdc1
```

```shell
sudo mount -o ro /dev/sdc1 /mnt/forensic-disk-sdc1
```

![](images/module-404-042.png)


Then, mount the disk containing the memory image:

```shell
sudo mkdir /mnt/mem-image-disk
```

```shell
sudo mount -o ro /dev/sdd /mnt/mem-image-disk
```

![](images/module-404-045.png)


To check if the mount operation was successful, list the files inside the disk:


![](images/module-404-044.png)


As seen in the image above, the “/var/log” directory of the compromised machine has been successfully viewed in read-only mode.


![](images/module-404-043.png)


As shown in the image above, the disk containing the compromised machine’s memory image (compromised.lime) was also successfully viewed. This confirms that the disk was successfully mounted.


---
## Conclusion

The first step in this module was the isolation of the suspect system. Then a virtual machine was created for digital forensics work. Next, the memory image and the hard disk image of the suspicious system were added to the virtual machine created for digital forensics work. Once all of these steps were successfully completed, the process of analyzing was initiated.

The analysis phase is extensive and beyond this module's scope. Analysis of a Windows or Linux system on Azure is not different from analysis of systems outside of Azure. Therefore, to gain theoretical and practical knowledge related to analysis, you can benefit from other digital forensics modules on Hack The Box.

We recommend the following modules on Hack The Box:

- `Windows Registry Forensics` : https://academy.hackthebox.com/app/module/389

- `Windows Forensics` : https://academy.hackthebox.com/app/module/424

- `Registry Forensics-2` : https://academy.hackthebox.com/app/module/433

- `Windows Disk Forensics` : https://academy.hackthebox.com/app/module/454

- `Practical Windows Forensics` : https://academy.hackthebox.com/app/module/521

- `Advanced Windows Forensics` : https://academy.hackthebox.com/app/module/527

- `Digital Forensics on Linux` : https://academy.hackthebox.com/app/module/531

- `Advanced Linux Forensics` : https://academy.hackthebox.com/app/module/533

- `Memory Forensics` : https://academy.hackthebox.com/app/module/370

- `Linux Memory Forensics` : https://academy.hackthebox.com/app/module/513

- `Windows Memory Forensics` : https://academy.hackthebox.com/app/module/515


# Azure Forensics
---

<div style="width:100%;display:flex;flex-direction:column;gap:8px;min-height:635px;"><iframe src="https://app.letsdefend.io/gtbiodrbmpsl/quiz/azure-forensics"style="flex:1;" frameBorder="0" allowfullscreen></iframe></div>


