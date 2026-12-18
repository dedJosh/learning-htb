<!-- htb-academy-module: 398 -->

# Introduction
---

Cloud computing refers to the storage and processing of data and applications on servers located on the Internet, rather than on local computers or company servers. Hosting and managing all of a company's data and applications on its own servers requires a significant investment.

Cloud computing offers a more cost-effective solution. By using a system based on servers accessible over the Internet, a company does not need to manage or maintain its own computing infrastructure. Instead, a cloud service provider (CSP) (such as AWS, Google Cloud, or Microsoft Azure) handles all of these details.

Cloud computing offers several different service models. These are typically categorized as "Infrastructure as a Service" (IaaS), "Platform as a Service" (PaaS), and "Software as a Service" (SaaS). IaaS provides the basic computing infrastructure (servers, storage, networking). PaaS provides developers with software development and deployment tools. SaaS provides applications that are accessible to users over the Internet.

Cloud computing also includes different deployment models: public cloud, private cloud, and hybrid cloud. The public cloud provides services to a broad user base over the Internet. A private cloud provides services tailored to the specific needs of an organization and is typically controlled by that organization. A hybrid cloud combines both public and private clouds and is often used to place workloads in the most optimal location.


![](images/module-398-001.png)


Cloud computing provides many benefits, including scalability, flexibility, cost efficiency, and improved business continuity. However, it also presents security and compliance challenges, so cloud strategies must be carefully planned to meet an organization's specific needs and goals.

Using cloud computing typically involves working with a company that sells cloud services. However, in some cases, organizations may prefer to deploy cloud technologies within their own environment. This approach is called on-premises cloud computing.

On-premises cloud computing refers to a situation where an organization hosts its own cloud computing infrastructure within its own facilities, meaning that the organization builds and manages its own cloud by deploying and managing its hardware, software, and other infrastructure elements. The biggest advantage of this approach is complete control and customization. By managing its own cloud infrastructure, the enterprise has greater control over data security, compliance, and performance. It can also customize and tailor the infrastructure to meet its specific needs.

However, there are challenges and costs associated with using an on-premises cloud computing solution. It typically requires a significant up-front investment because the company must build and maintain its own computing infrastructure. It also requires more technical expertise and resources to maintain and manage the infrastructure.

On-premises cloud computing can also be limited in terms of scalability. When an organization needs more computing resources, it often purchases new hardware and expands its physical infrastructure.

Some organizations prefer a hybrid cloud model that combines the best of on-premises and public cloud services. This model allows certain workloads and applications to remain in the private cloud while others are moved to the public cloud, providing the benefits of control and customization, as well as scalability and cost efficiency.

Ultimately, the decision to deploy an on-premises cloud computing solution depends on an organization's specific needs, resources, and goals.

This module discusses digital forensics in Amazon Web Services (AWS) environments.


# Understanding the Cloud Forensics
---

The digital forensics process in a cloud environment is similar to the digital forensics process in traditional systems. However, the types of data accessible for digital forensics and the methods for accessing that data vary depending on the cloud model used.


![](images/module-398-004.png)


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


![](images/module-398-003.png)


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


![](images/module-398-002.png)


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


![](images/module-398-005.png)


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

This section discussed the shared responsibility model and responsibility sharing for each cloud service model. The next section will cover the `Amazon IaaS(Infrastructure as a Service) Model`.


# Amazon IaaS (Infrastructure as a Service) Model
---

Amazon IaaS (Infrastructure as a Service) is a cloud computing service offered by Amazon Web Services (AWS). The IaaS model provides users with virtualized basic infrastructure resources. Users can manage and configure these resources according to their needs. Amazon's IaaS model virtualizes key infrastructure components such as physical servers, networking, and storage.

Key features of the Amazon IaaS model include:

- `Virtual Servers (EC2):` Amazon's Elastic Compute Cloud (EC2) service provides users with virtual servers. Users can start, stop, resize, and manage these virtual servers. EC2 provides a flexible and scalable computing infrastructure.

- `Storage (S3, EBS):` Amazon's Simple Storage Service (S3) and Elastic Block Store (EBS) provide users with highly durable and scalable storage options. Users can store and manage their data within these storage solutions.

- `Network Services (VPC, Route 53):` Amazon's Virtual Private Cloud (VPC) service allows users to create customizable virtual networks. In addition, services such as Route 53 provide DNS management and network routing capabilities.

- `Database Services (RDS, DynamoDB):` Amazon offers a variety of database solutions, including relational database services (RDS) and NoSQL database services (DynamoDB). Users can quickly create, manage, and scale their databases.

- `Security and Identity Management:` The AWS Identity and Access Management (IAM) service allows users to manage access to resources and privileges. Amazon also provides infrastructure security through firewalls, encryption, and other security measures.

The Amazon IaaS model enables clients to easily deploy their own applications and services. Clients can select, scale, and manage infrastructure components based on their specific needs. This model offers businesses the flexibility to grow and manage their services in a cost-effective manner, without the need for significant infrastructure investments. As outlined in the IaaS service model above, Amazon indicates that once the datacenter is migrated to Amazon's infrastructure, they can provide all the necessary services and also ensure the appropriate access control for employees interacting with that environment.

The primary goal and approach of this business model is to reduce data center operating costs. However, it requires skilled personnel to install, configure, and maintain operating systems, design storage spaces, manage the relationships between these storage areas and servers, and design and manage databases. In this service model, digital forensics work on systems within the infrastructure is similar to digital forensics work on servers or desktop systems in local data centers, as operating systems like Linux and Windows are used. However, the process of taking disk images for digital forensics will differ slightly. This is because it may be necessary to take images from servers located in physically inaccessible locations or from virtual machines to which the supervisor does not have authorized access. Therefore, third-party solutions designed for this purpose or Amazon-provided services must be used. These services will be discussed in the next section.

This section has discussed the Amazon IaaS (Infrastructure as a Service) model. The next section will cover `Digital Forensics on AWS`."


# Digital Forensics on AWS
---

## Isolation

If suspicious activity is suspected on an instance, the first step should be to isolate the suspect system (or systems). The quickest way to do this is to detach the system's network interface. To do this, first go to the EC2 menu, find the instance in question in the list of running instances, right-click on it, and then follow the path: "Networking -> Detach network interface".


![](images/module-398-013.png)


The next screen will ask you which interface to detach. If the system has multiple interfaces, the process must be repeated for each one.


![](images/module-398-012.png)


---
## Taking a Snapshot

There are many methods that can be used to collect data from a managed system. However, in the IaaS model, the most reliable way is to access snapshots of those instances in a way that Amazon allows, unless the operating systems running on AWS are being used as "virtualization hosts" (i.e., using Amazon's Virtualization Supervisor). Taking a snapshot of the instance undergoing digital forensics work before starting any procedures would be a costly but appropriate step.

Amazon EC2 instances use Elastic Block Store (EBS) volumes as their storage solution. Below is an example of an EC2 instance (AWS Linux):


![](images/module-398-011.png)


To acquire an image of this machine, the first step is to take a snapshot of this machine. To do this, go to the EBS section from the left menu, click on the "Snapshots" link (1), and then click on the "Create Snapshot" button (2). In the newly opened window, under "Snapshot settings", select "Instance" as "Resource type" (3), and then select the Instance ID of the instance to be used for digital forensics (4). Lastly, click the "Create Snapshot" button to start the snapshot creation process:


![](images/module-398-010.png)


If there are no errors, the new snapshot will appear in the "Snapshots" window within a few minutes:


![](images/module-398-009.png)


---
## Creating a Forensic Instance

Next, we need to create a new EC2 instance to be used in the digital forensics process. Then, mount the snapshot in read-only mode to this instance. Mounting the image in read-only mode is one of the most important steps in preserving the chain of evidence, as mentioned earlier.

To create a new instance, follow the path "EC2 -> Instances -> Create New Instance". Choose a name for the instance (for this example, "IncidentResponderInstance" was chosen) and select Ubuntu Server 24.04LTS as the AMI. If there is a specific image used for incident response processes and applications, it can be used as well.

`Note` : The examples provided in this module use content and services available on the AWS Free Tier as much as possible for ease of use.


![](images/module-398-008.png)


When creating an instance, one of the most important details to consider is the storage size, because the content obtained from the examined system will also be copied to this space. It is recommended to use the formula MIN(examined system's total size x 2). In our example, since an 8 GB volume will be mounted and examined, a space larger than 8 GB x 2 = 16 GB was selected (20 GB).


![](images/module-398-007.png)


Once the settings are ready, click the "Launch Instance" button to proceed. In the next step, you will be asked for the method to connect to the newly created instance. Several options are available, such as using a previously created key pair or proceeding with username/password. In this module, the previously created Key Pair was selected to proceed.

After completing all of these steps, you can test access to the newly created instance. If you are using Linux or MacOS, you can connect via the console using the ssh command; if you are using Windows, you can use Putty or another similar tool to connect to the instance.


![](images/module-398-006.png)


This section discussed the "isolation" phase of the digital forensics process on AWS, creating the instance to be used for digital forensics work, and key considerations during these phases. The next section will cover `Memory Imaging on AWS`.


# Memory Imaging on AWS
---

There are several approaches to memory imaging on AWS EC2 instances. To minimize the number of commands executed on the suspect system, and to avoid installing any packages or making any other changes, this method was chosen for the module. One of the most important aspects of DFIR (Digital Forensics and Incident Response) is preserving the chain of evidence. On the other hand, evidence in memory, one of the most important digital forensics resources, can be destroyed by activities such as destabilizing or rebooting the system.

AWS memory imaging involves four steps, which are explained below.


---
## Creating an Instance with the Same Configuration as the Suspicious System

This instance will be used to create the necessary "lime.ko" module for taking the memory image of the system to be analyzed. Although a generic “lime.ko” can be used for this process, adding an untested kernel module could make the kernel unstable and trigger a chain of events that could lead to a system reboot. Thus, it is not advised.

At this point, you may be wondering why the existing instance is not cloned. The reason is simple: there are security concerns regarding the current instance, which is why it was isolated. Reintroducing this instance to the network (which will be necessary when downloading the lime packages) could allow potential attackers or malicious activity back into the environment.

First, you need to examine the environment where the suspicious system is running. To do this, follow the path "EC2 -> Instances" and click on the instance.


![](images/module-398-015.png)


Based on the information here, the system uses the Amazon Linux 2023 AMI (Amazon Machine Image). To create a new instance with this image, click the "Launch Instances" button in the upper right corner. On the next page, make sure the correct image is selected. Another detail to note is that the created instance must have enough free disk space to match the size of the RAM, as the "lime.ko" module will be tested on this system:


![](images/module-398-014.png)


---
## Installing Lime and Creating the "lime.ko" File

After you have logged in to the newly created instance, you will need to install the necessary "kernel-headers" and "kernel-devel" packages for the image. Since the instance used here is Amazon Linux 2023 (based on RedHat), use the following "yum" command to install them:

```shell
sudo yum install kernel-devel kernel-headers git
```

After installing the packages, change to the "/tmp" directory, clone the "LiME" repository, and compile it:

```shell
cd tmp
git clone https://github.com/504ensicsLabs/LiME.git
cd LiME/src
make
```

If no errors occur when the command is executed, a "lime.ko" file with the kernel version name should have been created:


![](images/module-398-016.png)


To test if the created kernel module works correctly, you can use the following command:

```shell
sudo insmod ./lime-6.1.87-99.174.amzn2023.x86_64.ko  "path=test.lime format=lime"
```

This command adds the kernel module to the kernel. The "path" parameter specifies that the memory image should be created in the current directory and named "test.lime", and the "format" parameter sets the memory image format to "lime". When the command is executed, the file should be created as shown in the following image:


![](images/module-398-020.png)


---
## Using the Created "lime.ko" File

At this stage, the ".ko" file should be copied and executed on the system to be examined. We need to create a volume for this purpose. Since the suspicious system has been isolated from the network in the first stage, this is the fastest and most reliable way to proceed.

Please note that the size of the volume must exceed the size of the RAM of the system.

To create the volume, go to the EC2 service and click on the "Volumes" link in the left menu. Then click the "Create Volume" button in the upper right corner, and a screen like the one below will appear:


![](images/module-398-019.png)


Here, the disk size has been set to 10GB and the volume creation process is completed by clicking the "Create Volume" button. Afterwards the "Volumes" page opens and the new volume is named "MemImagingVolume". (To rename it, click on the Name column of the new volume).


![](images/module-398-018.png)


The next step is to attach this volume to the instance where the "lime.ko" file was compiled and copy the "lime.ko" file to this volume. To do this, right-click on the created volume, select "Attach", and a screen like the one below will appear:


![](images/module-398-017.png)


In the "Instance" list, select the instance "LimeTestInstance" where the file "lime.ko" was created, choose one of the empty options in the "Volume Name" section (e.g. /dev/sdf), and click the "Attach Volume" button.

Next, verify that the volume is visible on the instance where the “lime.ko” file was created by running the command:

```shell
lsblk
```

![](images/module-398-021.png)


As shown in the figure above, the volume has been successfully added to the system under the name "nvme1n1". After the volume has been added, the first step is to create a file system on the disk and make it available to the operating system.

The following commands should be run in order:

```shell
sudo mkfs /dev/nvme1n1
sudo mkdir /mnt/image_volume
sudo mount /dev/nvme1n1 /mnt/image_volume
sudo cp /tmp/LiME/src/lime-6.1.87-99.174.amzn2023.x86_64.ko /mnt/image_volume/
sudo umount /mnt/image_volume
```

![](images/module-398-026.png)


The above commands are explained as follows:

- A file system has been created on the newly added volume.

- A directory named "image_volume" was created under "/mnt".

- The volume with the filesystem was mounted to the "image_volume" directory under "/mnt".

- The "lime.ko" file created in the "/tmp" directory was copied to the "image_volume" directory.

- Finally, the volume was unmounted after the operations on it were completed.

After all these operations, it is time to detach the volume from the test machine and attach it to the suspicious instance.

To do this, right-click on the volume and select Detach.

Wait until the "Volume State" column in the volume list shows "Available":


![](images/module-398-025.png)


Then attach the volume to the instance where you want to take the memory image for analysis.

Since the system has been isolated from the network at this point, you will not be able to connect to it using ssh or any other similar method. Instead, use the serial console to connect:

To do this, select the instance and click the Connect button in the top right corner:


![](images/module-398-024.png)


In the window that appears, go to the "EC2 Serial Console" tab and click the "Connect" button.


![](images/module-398-023.png)


![](images/module-398-022.png)


You need to create a directory under "/mnt" to mount the volume, and then mount it there.

The following commands should be run in order:

```shell
mkdir /mnt/image_volume
mount /dev/nvme1n1 /mnt/image_volume
cd /mnt/image_volume
sudo insmod ./lime-6.1.87-99.174.amzn2023.x86_64.ko  "path=forencsic.lime format=lime"
```

Once these commands have been executed, the memory image should be in place:


![](images/module-398-027.png)


Now you can unmount the volume:

```shell
cd /root
umount /dev/nvme1n1
```


---
## Transferring the Obtained Memory Image to the DFIR Machine for Analysis

The final step is to attach and then mount the volume containing the memory image from the suspicious system to the "IncidentResponderInstance" used for digital forensics.

`Note` : Since the attach and mount operations were explained previously, they will not be repeated here.

After completing this step, the memory image is ready for analysis. Since memory image analysis is a comprehensive and intricate subject, it is not covered in this module. We recommend completing the following modules on LetsDefend for further learning:

- `Memory Forensics`
- `Linux Memory Forensics`
- `Windows Memory Forensics`

This section has discussed memory imaging on AWS. The next section will cover `Disk Forensics on AWS`.


# Disk Forensics on AWS
---

## Mounting Snapshot to Forensic Instance

The first thing you need to do is mount the snapshot you want to analyze as a volume on the instance you created for digital forensics.

To do this, click the “Snapshots” link under “Elastic Block Store” in the left menu. After selecting the snapshot to use, select "Create volume from snapshot" from the "Actions" menu in the upper right corner:


![](images/module-398-035.png)


Before clicking the "Create Volume" button, check that the "Availability Zone" value of the volume to be created matches the instance created to analyze the image. In this example, both are in the "eu-north-1a" zone.


![](images/module-398-034.png)


After the process is complete, go back to the left menu, click the "Volumes" link under "Elastic Block Store", and you will see the newly created volume in the list. Make sure that the "Volume State" column shows "Available", which means that the volume is not yet in use. Click the Name column to assign a name to the volume. Naming volumes is important to avoid confusion as the volume list grows:


![](images/module-398-033.png)


Next, attach the volume to the forensic instance to continue the process. To do this, select the volume and then click the "Attach volume" option from the "Actions" list in the upper right corner of the screen:


![](images/module-398-032.png)


In the window that opens, you will be asked which instance you want to attach the volume to. Select the forensic instance created for the investigation:


![](images/module-398-031.png)


Next, select the "Device Name" from the options below (it is important to remember this name in order to know which disk was added while working on the instance. In this case, "/dev/sdf" is selected) and click the "Attach Volume" button:


![](images/module-398-030.png)


If all steps have been completed successfully, the volume should now be listed as "In use" in the volume list.

Now go to the console where the instance was accessed via SSH and complete the remaining steps:

First, run the “sudo dmesg” command to verify that the volume was successfully mounted and recognized by the kernel:


![](images/module-398-029.png)


According to the dmesg output, the volume will be added to the system as "nvme1n1". Use the `lsblk` command to check the status:


![](images/module-398-028.png)


The output of “lsblk” shows that the disk is 8GB and divided into 3 partitions. You can check the file system of the 1st partition (8GB) with the following command:

```shell
file -s /dev/nvme1n1p1
```

![](images/module-398-036.png)


The partition uses the XFS file system, which can be mounted in read-only mode. First, create a directory in "/mnt" (forensic101):

```shell
sudo mkdir /mnt/forensic101
```

Then mount the partition (`/dev/nvme1n1p1`) to the forensic101 directory with the `ro` (read-only) parameter:

```shell
sudo mount -o ro /dev/nvm1n1p1 /mnt/forensic101/
```

![](images/module-398-038.png)


After completing these steps, the data to be analyzed can now be seen in the directory "/mnt/forensic101":


![](images/module-398-037.png)


At this point you can start the analysis. The analysis methods and tools used may vary depending on the operating system being examined.

For example, tools designed for digital forensics on Linux systems should be used if a Linux volume was mounted. In the same way, if a Windows volume has been mounted, then tools designed for digital forensics on Windows systems should be used.

The analysis phase is quite extensive and is not covered in this module. Analyzing Windows or Linux systems on AWS is not different from analyzing systems outside of AWS. Therefore, you can refer to other digital forensics modules on LetsDefend for both theoretical and practical knowledge related to the analysis process.

It is recommended to take the following modules on LetsDefend:

- `Windows Registry Forensics` : https://app.letsdefend.io/training/sections/windows-registry-forensics

- `Windows Forensics` : https://app.letsdefend.io/training/sections/windows-forensics

- `Registry Forensics-2` : https://app.letsdefend.io/training/sections/registry-forensics-2

- `Windows Disk Forensics` : https://app.letsdefend.io/training/sections/windows-disk-forensics

- `Practical Windows Forensics` : https://app.letsdefend.io/training/sections/practical-windows-forensics

- `Advanced Windows Forensics` : https://app.letsdefend.io/training/sections/advanced-windows-forensics

- `Digital Forensics on Linux` : https://app.letsdefend.io/training/sections/digital-forensics-on-linux

- `Advanced Linux Forensics` : https://app.letsdefend.io/training/sections/advanced-linux-forensics


---
## Conclusion

The module has explained how to isolate the suspect system, create a forensic instance, and then step by step add the memory and disk images of the suspect system to the forensic instance.


# AWS Forensics
---

<div style="width:100%;display:flex;flex-direction:column;gap:8px;min-height:635px;"><iframe src="https://app.letsdefend.io/gtbiodrbmpsl/quiz/aws-forensics"style="flex:1;" frameBorder="0" allowfullscreen></iframe></div>


