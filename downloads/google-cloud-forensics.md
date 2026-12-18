<!-- htb-academy-module: 409 -->

# Introduction
---

Cloud computing is a service model in which computing resources (such as servers, storage, databases, networking, software, and analytics) are offered on-demand over the Internet.

Google Cloud Platform (GCP) is a cloud computing platform and set of services offered by Google. GCP enables the development, hosting and scaling of applications by providing infrastructure (IaaS), platform (PaaS) and software (SaaS) services for individuals and businesses. Providing fast, reliable, and flexible solutions, GCP leverages Google's global infrastructure.

Google Cloud Forensics refers to digital forensic analysis and incident response processes on the Google Cloud. These processes involve investigating, collecting, analyzing, and documenting a cyber incident in the cloud environment.

This module covers digital forensics investigations in the Google Cloud environment, along with theoretical information about cloud service models.

﻿The module includes the following sections:

- Understanding Cloud Forensics

- Cloud Service Models

- Shared Responsibility Model

- Google Cloud Platform Infrastructure as a Service (IaaS) model

- Digital Forensics on Google Cloud

- Memory Imaging on Google Cloud

- Digital Forensics Workstation on Google Cloud

`Note:` The first 3 sections in the list above are also included in the “AWS Forensics” and “Azure Forensics” modules on LetsDefend to ensure content integrity. If you have completed one of these modules, you can skip these 3 sections and proceed to the next section.


# Understanding the Cloud Forensics
---

The digital forensics process in a cloud environment is similar to the digital forensics process in traditional systems. However, the types of data accessible for digital forensics and the methods for accessing that data vary depending on the cloud model used.


![](images/module-409-003.png)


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


![](images/module-409-002.png)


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


![](images/module-409-001.png)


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


![](images/module-409-004.png)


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

This section discussed the shared responsibility model and responsibility sharing for each cloud service model. The next section will cover the `Google Cloud Platform IaaS Model`.


# Google Cloud Platform IaaS Model
---

Google Cloud Platform (GCP) provides users with various infrastructure components within the Infrastructure as a Service (IaaS) model. These components allow users to manage their own virtual machines, network configurations, and storage systems.

The main services offered in the GCP IaaS model are as follows:

- `Compute Engine:` Enables the creation, operation and scaling of virtual machines. It offers customizable virtual machines with various operating systems and machine types.

- `Cloud Storage:` Provides object-based storage. Used for file storage and data archiving. It offers high durability and global access.

- `Persistent Disk:` Provides block storage for virtual machines. SSD and HDD options are available. Data is protected even when the machine stops working.

- `Virtual Private Cloud (VPC):` Enables the creation of a private and isolated network infrastructure. It offers secure and scalable network configurations and full control over IP address ranges, routing and gateways.

- `Cloud VPN:` Allows on-premises networks to securely connect to Google's cloud network. It establishes VPN tunnels for secure and private data transfer.

- `Cloud Load Balancing:` Automatically balances distributed traffic loads worldwide. It ensures high availability and scalability.

- `Cloud Interconnect:` Allows enterprise data centers to connect to GCP with high bandwidth and low latency. It provides a private and secure connection.

The GCP IaaS model allows customers to easily deploy their own applications and services. Users can select, scale and manage infrastructure components based on their needs. With this model, businesses can grow and manage their services flexibly and cost-effectively without investing in infrastructure. As you can see from the scope of the IaaS service model above, Google says that in this model, when the datacenter moves to the GCP infrastructure, it can provide any service needed and manage employee access to that environment.

The primary goal and approach of this business model is to reduce the cost of operating the datacenter. However, it is necessary to provide human resources to install, configure and maintain operating systems, human resources to design storage spaces and manage their relationship with servers and their distribution, and human resources to design and manage databases. Since operating systems like Linux and Windows are used in this service model, as they are in local datacenters, digital forensic investigations on systems in this infrastructure are no different than digital forensic investigations on a server or desktop system in local datacenters. However, when it comes to taking images of the operating systems to be used for digital forensics, the process will be slightly different because it will be necessary to take images of servers in a location that is not physically accessible or of virtual machines that do not have authorized user access in Supervisor. Therefore, it will be necessary to use either third-party solutions that serve this purpose or services provided by GCP. These services are explained in the next section.

This section introduced the Google Cloud Platform IaaS (Infrastructure as a Service) model. The next section will cover `Digital Forensics on Google Cloud`," which is the continuation of this topic.


# Digital Forensics On Google Cloud
---

## Isolation

If there is suspicious activity on an instance, the first thing to do is to isolate the suspicious system (or systems). The quickest way to do this on Google Cloud is to connect to the system using the Serial Console and disable network interfaces. However, on Google Cloud, the serial console is disabled by default, so you need to enable it first. To do this, go to the instance's Edit menu:


![](images/module-409-007.png)


On the page that opens, select "Enable connecting to serial ports" in the "Remote access" section:


![](images/module-409-006.png)


Then return to the main page of the instance and click on the "CONNECT TO SERIAL CONSOLE" button:


![](images/module-409-005.png)


After connecting to the Serial Console, the instance's network interfaces are displayed:

```txt
ip addr
```

![](images/module-409-008.png)


The network interface used by this instance is "ens4". The following command can be used to disable this network interface:

```txt
ip link set ens4 down
```

The instance is isolated from the network after this command is run.


---
## Creating a Snapshot

There are many ways to collect data on a managed system. However, in the IaaS model, if the operating systems running on Google Cloud are not used as "virtualization hosts". In other words, when using Google Cloud's Virtualization Supervisor, the healthiest way would be to access the images of these instances as allowed by Google Cloud. It would be a costly but appropriate step to take a snapshot of the instance on which the digital forensics work will be performed before starting the operations.


![](images/module-409-013.png)


To take an image of a virtual machine running in the GCP environment, first go to the Compute Engine module (1), then click Snapshots (2) in the Storage menu on the left, and then click the CREATE SNAPSHOT button (3) at the top.

The next step is to enter a name for the snapshot in the pop-up window. Then select the disk from which you want to take the snapshot:

![](images/module-409-012.png)


Scrolling down the same page, you will see the "Application Consistency" section. It is very important to enable this feature because if it is not enabled, the machine will be shut down before the snapshot is taken. In this case, since the memory image has not yet been taken, shutting down the machine will destroy the data on the memory. This is not desired for digital evidence. For this reason, this option should be checked by all means.

![](images/module-409-011.png)


Click the Create Snapshot button to start the snapshot process. At this point, your capture should be successful. However, depending on the operating system and version of your virtual machine, you might receive an error similar to the one shown below:

![](images/module-409-010.png)


To resolve this error, some packages must be installed on the operating system. However, operations such as installing packages on a machine that has not yet taken a memory image can make the system unstable. In this case, you can either take this risk or take a memory image before taking the snapshot.

`Note:` In this module, it is recommended to take a memory image first. Since the process of taking a snapshot will be explained in the following sections of the module, this section will not cover the details of this topic.

Now that the memory image process is complete, it is time to start taking snapshots. To do this, continue the capture process with the "Enable Application consistent snapshot" option cleared on the capture screen.

After the snapshot is taken, the created snapshot is displayed in the Snapshots section as follows:

![](images/module-409-009.png)


This section has explained the "isolation" phase of the digital forensics process and the snapshot process on Google Cloud, and the issues to consider during these phases. The next section will cover `Memory Imaging on Google Cloud` .


# Memory Imaging On Google Cloud
---

There are several approaches to memory imaging on Google Cloud Platform (GCP) Compute Engine instances. The method described in this module is specifically chosen to execute as few commands as possible on the suspect system and to avoid installing any packages or performing any other actions on the system. One of the most critical aspects of digital forensics and incident response (DFIR) is maintaining the chain of custody. On the other hand, activities such as system instability or a reboot, for whatever reason, can destroy critical evidence in memory, one of the most important sources in digital forensics.

Google Cloud's memory imaging process consists of three stages, which are outlined below:


---
## Creating an Instance with the Same Configuration as the Suspected System

This instance is used to create the "lime.ko" module that is required to capture the memory image of the system being analyzed. While a generic "lime.ko" module can be used for this purpose, adding an untested kernel module to the kernel can destabilize the system and possibly cause a reboot. Thus, this approach is not recommended.

At this point, you may be wondering why the existing instance isn't duplicated. The reason is simple: There are security concerns with the existing instance, and it has been isolated due to these concerns. Reintroducing a copy of this instance to the network (which is necessary to download lime packages) could potentially allow an attacker or malicious activity to infiltrate the environment.

First, you need to examine the environment in which the suspicious system is running. To do this, click “VM Instances” on the left menu of the Compute Engine screen. Then find and click on the machine in the list of instances:


![](images/module-409-022.png)


Click on the “CONNECT TO SERIAL CONSOLE” button on the instance’s details page to open the serial console:


![](images/module-409-021.png)


After logging in to the compromised system via the serial console, you can use the “uname -a” command to get information about the system:


![](images/module-409-020.png)


Since the system is running Ubuntu 22.04.1 for Intel 64-bit architecture, with kernel version "6.5.0-1018-gpc”. So we need to install Ubuntu 22.04.

`Note:` The "-gcp" suffix at the end of the kernel version indicates that this kernel has been compiled specifically for Google Cloud Platform.

Therefore, it is sufficient to create an instance from the default GCP Ubuntu 22.04 image.

After gathering the necessary information, you can proceed to create the instance that will be used to generate the lime.ko file.

Open the "VM Instances" page and click the "+ Create Instance" button. On the next page, enter a name for the new instance (in this case, "lime-temp-image"). Select the "N1" configuration, 1 vCPU, and 3.75GB of RAM:


![](images/module-409-019.png)


Scroll down to the “Boot disk” section and click the “CHANGE” button:


![](images/module-409-018.png)


From the options, choose “Ubuntu” as the operating system and “22.04 LTS, x86/64” as the version, then click “Select”:


![](images/module-409-017.png)


Finally, click the “CREATE” button at the bottom of the page to complete the instance creation process. After completion, the newly created instance will appear on the “VM instances” list:


![](images/module-409-016.png)


---
## Installing Lime and Creating the “lime.ko” File

First, you need to log in to the created instance via SSH. To do this, click the “SSH” button in the “Connect” column of the instance in the “VM instances” list:


![](images/module-409-015.png)


Once connected, a window like the one below will appear:


![](images/module-409-014.png)


Run the following commands sequentially to install Lime and generate the “lime.ko” file:

```shell
cd /tmp
git clone https://github.com/504ensicsLabs/LiME.git
cd LiME/src/
sudo apt install --reinstall gcc-12
sudo ln -s -f /usr/bin/gcc-12 /usr/bin/gcc
sudo apt install make
make
```

Here’s a quick breakdown of these commands:

- Cloned the Lime repository.

- Installed GCC 12.

- Installed “make.”

- Compiled Lime using “make”.

Once all these steps are successfully executed, the “lime.ko” file will be created via the “make” command:


![](images/module-409-029.png)


As shown in the image above, the kernel module is successfully created as “lime-6.5.0-1018-gcp.ko.”


---
## Using the Created “lime.ko” File

The next step is to copy the created "lime.ko" file to the target system for analysis. To do this, a disk must first be created. Since the suspicious system is already isolated from the network, this is the fastest and most reliable way to copy the file.

Please note that the size of the disk to be created must be at least the size of the system RAM.

In the Compute Engine screen, click on "Disks" under the "Storage" section in the left menu, and then click on "+ CREATE DISK":


![](images/module-409-028.png)


Next, give the disk a name and set its size:


![](images/module-409-027.png)


Click "CREATE" to create the disk.

Next, the disk must be attached to the instance where "lime.ko" was created, and the file "lime.ko" should be copied to the disk.

To do this, go to the instance used to compile Lime and click the "EDIT" button at the top:


![](images/module-409-026.png)


Scroll down to the “Additional disks” section. Click the “+ ATTACH EXISTING DISK” button, select the created disk from the list on the right, and click “SAVE”:


![](images/module-409-025.png)


Finally, click “SAVE” at the bottom of the “Edit” screen to complete the disk attachment process:


![](images/module-409-024.png)


At this point, you can mount the attached disk to the operating system and copy the “lime.ko” file onto it.

To do so, open the command line of the “lime-temp-image” machine and use the “lsblk” command to confirm that the disk has been successfully attached:


![](images/module-409-023.png)


As shown in the image, the disk has been successfully attached to the system.

The next steps are as follows:

Create a file system for the new disk:

```txt
sudo mkfs /dev/sdb
```

Create a directory to mount the disk:

```txt
sudo mkdir /mnt/lime-ko
```

Mount the disk to the created directory:

```txt
sudo mount /dev/sdb /mnt/lime-ko
```

Copy the “lime.ko” file to the disk:

```txt
sudo cp lime-6.5.0-1018-gcp.ko /mnt/lime-ko/
```

Unmount the disk:

```txt
sudo umount /mnt/lime-ko
```

![](images/module-409-032.png)


Once the “lime.ko” file is copied to the disk, the disk can be detached from the current machine and attached to the compromised machine for memory image capture. A memory image of the compromised machine is then taken and saved to this disk.

To detach the disk, open the Additional Disks section and detach the disk as shown in the figure below:


![](images/module-409-031.png)


After clicking the Remove (X) button, click the “Save” button at the bottom.

Now that the disk has been detached, it should first be attached to the compromised machine and then mounted.

`Note` : Since this process was demonstrated earlier, it is not explained again here.

The “lsblk” command output will show the disk that has been attached to the compromised machine:


![](images/module-409-030.png)


As shown in the image above, the disk has been successfully attached to the system.

After the disk is attached, it must be mounted, and then the memory image can be captured using the Lime kernel object. The following steps are performed in order:

- A mount point is created for the disk (/mnt/lime-ko).

- The disk is mounted to this mount point.

- Navigate to the directory where the disk is mounted.

- The Lime module is loaded into the kernel using “insmod", it is executed, and the memory image is captured.

- To unmount the disk, switch to a different directory (root (/) directory).

- The disk is unmounted.

The commands to execute these steps are as follows:

```shell
mkdir /mnt/lime-ko
mount /dev/sdb/ /mnt/lime-ko
cd /mnt/lime-ko
insmod ./lime-6.5.0-1018-gcp.ko "path=compromised.lime format=lime"
cd /
umount /mnt/lime-ko
```

After completing all these steps, a memory image of the compromised system (compromised.lime) will have been successfully created.


![](images/module-409-033.png)


As shown in the image above, the memory image has been successfully captured.

At this point, the disk where the memory image has been saved can be detached from the compromised machine. The memory image from the compromised machine on this disk can now be included in the analysis environment for further examination. The next section will cover the analysis environment.

`Note:` If you haven’t taken the snapshot yet due to the previously mentioned reasons, you can now go back and complete the “Snapshot” step.

This section has explained Memory Imaging on Google Cloud step by step. The next section will cover the topic of `Digital Forensics Workstation on Google Cloud` .”


# Digital Forensics Workstation on Google Cloud
---

In the previous sections, 2 important data sources were obtained: a snapshot of the suspect system's hard drive and the suspect system's memory image. Now, at this stage, we are going to analyze these sources.

The analysis must be performed on another machine, so create an instance and attach the disk containing the snapshot of the compromised system and the memory image to the attached machine.

`Note` : The previous sections covered the steps to set up a new machine. To avoid repetition, these steps are not covered in this section.

Different operating systems and digital forensics software can be used in the analysis phase. Therefore, it is recommended that the analyst use the operating system and associated software with which they are most familiar.

Another consideration is the operating performance of the analysis machine. Digital forensics software consumes a lot of system resources (memory, CPU, disk, etc.) during analysis. This needs to be considered when preparing the environment to be used for analyzing.

The snapshot of the compromised computer must be converted to "DISK" before attaching the disks to the analysis computer. To do this, click on the snapshot in the snapshots screen, and then click the "+ CREATE DISK" button:


![](images/module-409-037.png)


On the screen that appears, name the disk and click the "CREATE" button:


![](images/module-409-036.png)


In the next step, attach the disk created from the snapshot and the disk with the memory image to the “forensic-workstation”:


![](images/module-409-035.png)


Use the “lsblk” command to ensure that the disks are attached:


![](images/module-409-034.png)


The disk containing the memory image is labeled as "sdb," and the disk created from the compromised machine's snapshot is labeled as "sdc" in the system. The data partition on this disk is "sdc1," as shown in the image above.

The next step is to mount these disks.

To mount the disk containing the memory image, create a mount point:

```txt
sudo mkdir /mnt/lime-mem-image
```

Mount the disk to this mount point.

```txt
sudo mount /dev/sdb /mnt/lime-mem-image/
```

![](images/module-409-038.png)


The same steps are applied to the other disk.

Create a mount point to mount the disk.

```txt
sudo mkdir /mnt/compromised-data-disk-sdc1
```

Mount the disk to this mount point.

```txt
sudo mount /dev/sdc1 /mnt/compromised-data-disk-sdc1/
```

![](images/module-409-040.png)


As a result, the data is now ready for analysis.


![](images/module-409-039.png)


---
## Conclusion

In this module, we began by isolating the suspicious system. Next, we created a virtual machine specifically for digital forensics work. We then attached the memory and disk images from the suspicious system to the virtual machine. With these steps successfully completed, we were ready to move on to the analysis phase.

The analysis itself is a detailed process, which is beyond the scope of this module. However, analyzing a Windows or Linux system on Google Cloud follows the same principles as analyzing systems outside of Google Cloud. To dive deeper into digital forensics analysis, you can explore additional theoretical and practical knowledge through other modules on LetsDefend.

We recommend completing the following modules on LetsDefend to further enhance your skills:

- `Windows Registry Forensics` : https://app.letsdefend.io/training/sections/windows-registry-forensics

- `Windows Forensics` : https://app.letsdefend.io/training/sections/windows-forensics

- `Registry Forensics-2` : https://app.letsdefend.io/training/sections/registry-forensics-2

- `Windows Disk Forensics` : https://app.letsdefend.io/training/sections/windows-disk-forensics

- `Practical Windows Forensics` : https://app.letsdefend.io/training/sections/practical-windows-forensics

- `Advanced Windows Forensics` : https://app.letsdefend.io/training/sections/advanced-windows-forensics

- `Digital Forensics on Linux` : https://app.letsdefend.io/training/sections/digital-forensics-on-linux

- `Advanced Linux Forensics` : https://app.letsdefend.io/training/sections/advanced-linux-forensics

- `Memory Forensics` : https://app.letsdefend.io/training/sections/memory-forensics

- `Linux Memory Forensics` : https://app.letsdefend.io/training/sections/linux-memory-forensics

- `Windows Memory Forensics` : https://app.letsdefend.io/training/sections/windows-memory-forensics


# Google Cloud Forensics
---

<div style="width:100%;display:flex;flex-direction:column;gap:8px;min-height:635px;"><iframe src="https://app.letsdefend.io/gtbiodrbmpsl/quiz/google-cloud-forensics"style="flex:1;" frameBorder="0" allowfullscreen></iframe></div>


