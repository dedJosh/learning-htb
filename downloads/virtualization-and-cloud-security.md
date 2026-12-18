<!-- htb-academy-module: 392 -->

# Introduction
---

In recent years, computing has evolved significantly, and companies are increasingly focused on minimizing the number of physical servers required to provide network services. This module explores how virtualization enables this by allowing multiple virtual machines (VMs) to run on a single physical server, while also addressing the associated security challenges. Additionally, you will learn about cloud hosting services, different cloud deployment models, and the fundamental security measures necessary to protect cloud-based resources.


#### Table of Contents

- Virtualization and Security

- Cloud Computing

- Security Solutions for the Cloud

- Recap of Virtualization and Cloud Security

The next section of the module will cover `Virtualization and Security`.


# Virtualization and Security
---

This section introduces virtualization, its purpose, and related security concerns. Virtualization is a topic covered in the Security+ certification exam.


---
## Introducing Virtualization

Virtualization allows multiple operating systems or services to run on separate virtual machines (VMs) on a single computer, eliminating the need for dedicated physical servers for each. Virtualization software (e.g., VMware’s ESXi or Microsoft’s Hyper-V) enables these VMs to operate in isolated environments on the same physical hardware.


![](images/module-392-002.png)

( Image Source : https://www.reddit.com/r/mac/comments/q82fq3/running_windows_11_on_my_m1_macbook_air_using/ )


---
## Benefits of Virtualization

Virtualization technology offers significant benefits, primarily by optimizing the use of server resources. Traditionally, servers are underutilized. For example, a company might have a file server that uses only 20% of its CPU and an intranet server that uses another 20%. By virtualizing, the company can run both servers on a single physical machine, using 40% of the CPU and making better use of resources.

In support roles, virtualization allows employees to run multiple licensed operating systems on a single computer, making it easier to help customers with different operating system needs.

In test and training environments, virtualization allows organizations to install various servers and clients on a single physical machine to create a network mockup.

Management also benefits from server consolidation, reducing dozens of physical servers to just a few. For instance, one customer consolidates 26 servers into four or five physical machines, significantly cutting hardware and maintenance costs.

From an environmental standpoint, virtualization reduces power consumption because fewer physical servers are needed, resulting in cost savings for the organization. For example, one customer used virtualization to avoid reaching maximum power consumption limits.


---
## Hypervisor

The hypervisor, also known as the virtual machine monitor (VMM), is the software component that enables system virtualization and allows virtual machines (VMs) to be created and run. The system on which the hypervisor is installed is called the host system, while each virtual machine is called a guest system.

There are different types of hypervisors:

- `Type I` : Type I hypervisors run directly on the hardware, with the host operating system running as the parent virtual machine. They control hardware access for both host and guest systems. Examples include Microsoft's Hyper-V and VMware's ESXi Server. Type I hypervisors are also known as bare-metal hypervisors because they run directly on the hardware.

- `Type II` : Type II hypervisors require an operating system to be installed on the hardware first, and then virtualization software is installed to create VMs. Examples include VMware Workstation and Oracle VM VirtualBox.


![](images/module-392-001.png)

( Image Source : https://www.digihunch.com/2020/07/overview-of-virtualization/ )


---
## Other Key Terms in Virtualization

- `Application Cells/Containers` : These allow you to run an application in an isolated environment with its own resources. Containers share the OS kernel of the host system, providing better performance than VMs while maintaining isolation. Docker is an example of container software available on Windows.

- `Avoiding VM Sprawl` : VM sprawl occurs when too many VMs are created without a proper process, overwhelming network administrators. Without centralized management, it's difficult to ensure that all VMs are patched, leading to security risks. Centralized management software helps deploy and manage VMs to prevent sprawl.

- `VM Escape Protection` : VM escape occurs when someone accesses the host OS from the guest OS. Virtualization vendors release patches to address VM escape vulnerabilities, so keeping your virtualization software updated is crucial.

For the exam, remember that VM sprawl occurs when the number of virtual machines in an organization becomes unmanageable. To address this, use VM management software to monitor virtual machines across host systems. Also note that VM escape is a serious security risk, where software inside a VM can make calls to the host system. Patch the virtualization platform regularly to eliminate VM escape vulnerabilities.


---
## Security Issues with Virtualization

Keep these key points in mind regarding virtualization technology and security:

- `Less Hardware to Secure` : Virtualization allows multiple systems to run on a single physical server, reducing the amount of hardware to secure. Ensure you follow physical security practices for the host system, but the benefit is that it's only one system.

- `Disk Space` : Virtualization allows snapshots to be taken of a system, so you can roll back to a previous state if necessary. Keep in mind, however, that each snapshot consumes disk space.

- `Patching` : Although all VMs run on the same physical system, patching the host system does not patch the VMs. You are responsible for patching each virtual machine individually.


---
## Best Practices for Virtualization

Most organizations today use virtualization software to host multiple virtual machines on a single server, saving money on hardware and reducing power consumption.

Here are some security best practices for virtualization:

- `Snapshots` : Taking snapshots provides a point of recovery if something goes wrong with the VM, such as a misconfiguration or malware infection. You can revert to a previous snapshot to restore the state of the VM.

- `Patch Compatibility` : Ensure patches are tested and compatible before applying them to production systems in a virtualized environment.

- `Host Availability/Elasticity` : Implement high availability for the host system, as a failure would render all VMs on that host unavailable. Virtualization offers elasticity, allowing new servers to be launched to handle increased load and reducing the number of running servers when the load decreases. Elasticity is also a critical feature of cloud computing.

- `Security Control Testing` : Test all security controls in the virtualized environment to ensure they function as expected. Virtualization makes it easy to create additional test systems to validate security features on the network.

- `Sandboxing` : Create sandboxes, or restricted environments, to control what the virtual machines can access.

This section has introduced virtualization and its security concerns. The next section will cover the benefits of cloud computing, different cloud models, and security issues related to cloud computing.


<div style="width:100%;display:flex;flex-direction:column;gap:8px;min-height:635px;"><iframe src="https://app.letsdefend.io/puobukamwoyh/quiz/virtualization-and-security"style="flex:1;" frameBorder="0" allowfullscreen></iframe></div>


# Cloud Computing
---

## Cloud Computing Overview

Cloud computing represents the future of IT infrastructure, offering significant advantages alongside some limitations. It enables rapid deployment of application environments with minimal upfront investment.

For example, instead of purchasing a new SQL Server license, provisioning hardware, and configuring high availability, cloud platforms like AWS (Amazon Web Services) or GCP (Google Cloud Platform) allow you to launch a fully functional SQL Server environment within minutes. The cloud provider manages the underlying hardware, software, and availability, eliminating traditional procurement and setup complexities.


![](images/module-392-005.png)

( Image Source : https://en.wikipedia.org/wiki/Cloud_computing )


---
## Cloud Terminology

Before exploring cloud models (a key Security+ exam topic), familiarize yourself with these terms:

- `Cloud Service Provider (CSP)` : The vendor supplying cloud services (e.g., Microsoft for Azure).

- `Managed Service Provider (MSP)/Managed Security Service Provider (MSSP)` : An MSSP manages your security, including security configuration, activity monitoring, IDS and firewall management, patch management, incident response, and security assessments.

- `On-Premises vs. Off-Premises` : On-premises systems reside locally on your LAN; off-premises systems are hosted externally.

- `Fog Computing/Edge Computing` : Fog computing processes data via edge devices (e.g., routers) before cloud transmission. Edge computing performs processing closer to data sources, reducing bandwidth usage.

- `Thin Client` : A thin client is a system with minimal processing power, little memory, and no hard drive. It connects to a remote server or cloud service for processing. For example, a thin client connects to a Microsoft Terminal Server, which handles all application processing and streams the display output back to the thin client. The user interacts with the application through the thin client, but all computation occurs on the server.


---
## Cloud Computing Models

An understanding of these cloud computing models is necessary for the Security+ certification exam:


#### Software as a Service (SaaS)

With SaaS products, the cloud provider offers applications that customers can use from anywhere with an Internet connection. Examples include Gmail, Outlook, and Microsoft 365, which provides services such as Exchange, SharePoint, and Microsoft Office. The provider manages the application infrastructure, including updates.


#### Platform as a Service (PaaS)

PaaS provides a cloud-based development environment where customers can build applications. This includes programming tools, code libraries, web servers, web services, and database environments. For example, Azure SQL Database is a PaaS offering. It allows developers to use these features without needing to set up on-premises servers.


#### Infrastructure as a Service (IaaS)

IaaS enables the creation of a virtual datacenter in the cloud, providing servers, virtual machines, storage, networking, and other datacenter resources. You pay only for the resources you use. For example, using Azure Virtual Machines is an example of IaaS.


#### Anything as a Service (XaaS)

XaaS refers to the growing trend of offering various services as a cloud-based solution. This includes not only the original three models but also services such as cloud-based security solutions.


![](images/module-392-004.png)

( Image Source : https://medium.com/@Albihany/true-cloud-story-about-iaas-paas-saas-47cfea883271 )


---
## Cloud Service Implementations

There are several ways to deploy cloud services:

- `Private Cloud` : A private cloud is built internally within an organization to take advantage of cloud features such as elasticity and self-service. For example, an IT department could use a private cloud to deploy virtual machines on demand while keeping all data within the company’s infrastructure.

- `Public Cloud` : A public cloud is provided by an external service provider, with data stored on the provider's servers. Organizations often face restrictions on storing sensitive data in a public cloud, especially if the servers are located outside their country. To address this, cloud providers set up data centers in different countries.

- `Hybrid Cloud` : A hybrid cloud is a combination of public and private clouds. An organization can use the public cloud for non-sensitive data while keeping sensitive information in a private cloud.

- `Community Cloud` : A community cloud serves multiple organizations with similar needs, such as shared access to a backend database. It pools computing resources for these organizations.

- `Cloud Storage` : Cloud storage allows users to store data online and access it from multiple devices, including desktops, laptops, tablets, and phones. It can be used for personal files, such as photos and documents, as well as for storing device configurations, making it easy to restore settings when needed.


---
## Purpose and Security Considerations of Cloud Computing

The primary purpose of cloud computing is to provide organizations with various services such as databases, email, or other applications without the need to host these services themselves. It can reduce the initial cost of purchasing hardware and software and shift the responsibility for maintenance to the cloud provider. Typically, you pay a subscription fee based on the services and data storage you use.


#### Security Considerations

- `Shared Services` : When multiple customers use the same service, there's a risk that one customer could potentially access another's data. Cloud providers use virtualization technologies to ensure data isolation between customers.

- `Legal Issues` : Law enforcement agencies may require cloud providers to disclose stored data under legal conditions.

- `Security Management` : It's crucial to understand which security responsibilities lie with the cloud provider and which are your own. Public cloud providers often undergo third-party security audits to validate their practices.


#### Deployment Options

- `On-Premises` : Installing and managing the application or service on your own servers, which entails significant upfront costs and ongoing maintenance responsibilities.

- `Hosted` : Purchasing software and licenses while relying on a third-party company to provide and manage the servers and infrastructure.

- `Cloud` : Paying a subscription fee for cloud-based software where the provider maintains the servers, allowing you to configure the software without managing the hardware.


#### Additional Terms

- `VDI/VDE (Virtual Desktop Infrastructure/Virtual Desktop Environment)` : These are virtualization technologies that host a user's desktop environment on a central server. The user accesses this environment through a thin client and interacts with the desktop operating system as if it were installed locally.


---
## Resiliency and Automation in Cloud Services


#### Automation/Scripting

- `Benefits:` Reduces errors and security vulnerabilities by minimizing manual tasks.

- `Continuous Monitoring:` Automates alerting to prevent missed security alerts.

- `Configuration Validation:` Automates audits to ensure settings remain accurate and secure.


#### Templates and Master Images

- `Templates:` Standardize virtual machine configurations.

- `Master Images:` Ensure consistency and speed up provisioning.


#### Non-Persistence

- `Snapshots:` Save and revert to previous configuration states.

- `Rolling Back:` Automatically revert to saved states if needed.


#### Elasticity and Scalability

- `Elasticity:` Dynamically adjust resources as needed.

- `Scalability:` Accommodates growth and increasing needs.


#### Distributive Allocation

- Cloud servers distribute virtual machines across multiple hosts, optimizing performance in private clouds.


#### Cloud Features

- `Containers:` Lightweight, efficient environments that run isolated applications and share the host OS kernel (e.g., Docker).

Understanding these concepts is crucial for effective cloud and virtualization management.

Microservices are discrete components within an API that can be developed, released, and updated independently. Each microservice handles a specific function and can interact with other services through the API, allowing for modular and flexible application design. An API, or application programming interface, consists of functions that allow developers to interact with a service. For example, a firewall's API might provide functions for various configuration changes, allowing developers to build custom web admin interfaces that interact with the API.


![](images/module-392-003.png)

( Image Source : https://stackoverflow.com/questions/76415176/explain-microservice-architecture )


Infrastructure as Code benefits from cloud-based environments by utilizing technologies like Software-Defined Networking (SDN) and Software-Defined Visibility (SDV). SDN centralizes network device management through a controller and APIs, while SDV enables real-time monitoring and response to security incidents across the network.

In addition, cloud computing includes serverless architecture, which enables the creation and deployment of services without the need to manage server hardware. Services Integration connects on-premises data with cloud data to improve interoperability. Resource Policies manage cloud resources with controls for cost, hygiene, and compliance. Finally, a transit gateway provides a secure connection to extend an on-premises network into a cloud network, enabling seamless integration.

The next section will cover `Security Solutions for the Cloud`.


<div style="width:100%;display:flex;flex-direction:column;gap:8px;min-height:635px;"><iframe src="https://app.letsdefend.io/puobukamwoyh/quiz/cloud-computing-131bc002"style="flex:1;" frameBorder="0" allowfullscreen></iframe></div>


# Security Solutions for the Cloud
---

In cloud computing, a variety of security controls are essential to protect applications and data. These controls can be categorized into general security controls, storage protection, network security, and compute environment security.


---
## General Security Controls for the Cloud

- `High Availability Across Zones:` Cloud services offer the option to select high availability either within a region or across multiple regions to ensure resource reliability.

- `Resource Policies:` Policies can be applied to manage costs, enforce compliance, and clean up unused resources to help control and secure cloud environments.

- `Secrets Management:` Tools within the cloud portal manage authentication credentials, such as passwords, tokens, and keys, to protect sensitive information.

- `Integration and Auditing:` Cloud auditing features track resource usage, providing visibility into who is accessing resources and from where, supporting security and compliance efforts.


---
## Storage Security Controls

- `Permissions` : Limit access to data by setting permissions to control who can view or modify it.

- `Encryption` : Encrypt data both at rest and in transit to protect it from unauthorized access. Many cloud providers offer encryption by default.

- `Replication` : Replicate data across different cloud regions to ensure high availability and business continuity in case of regional disruptions.

- `High Availability` : Implement high-availability measures to ensure data is constantly accessible, using cloud provider features or data replication strategies.


---
## Network Security Controls

- `Virtual Networks` : Create multiple virtual networks within the cloud and assign different systems to each network for isolation and security.

- `Public and Private Subnets` : Set up public subnets for Internet access and private subnets that are isolated from the Internet for added security.

- `Segmentation` : Segment cloud resources into different virtual networks or subnets to control and manage communication between them.

- `API Inspection and Integration` : Utilize cloud provider APIs for inspecting and managing cloud elements. For example, use a DLP API to check for sensitive data or inspect network traffic for compliance.

These controls help secure cloud storage and network environments, ensuring data protection and network integrity.


---
## Compute Security Controls

- `Security Groups` : Define and manage security groups to control access to compute resources. Different groups have different permission levels to manage access and security.

- `Dynamic Resource Allocation` : Cloud computing enables automatic scaling of resources based on demand. Virtual machines can dynamically increase or decrease RAM and disk space in response to workload changes, optimizing performance and cost.

- `Instance Awareness` : Implement security measures that identify and manage different instances of application services. This helps prevent attacks from rogue instances and reduces risks such as data exfiltration.

- `Virtual Private Cloud (VPC) Endpoint` : Utilize VPC endpoints to enable secure communication between cloud resources over private IP addresses, avoiding exposure to the public internet.

- `Container Security` : Follow best practices to secure container environments. This includes hardening the operating system within containers and securing administrator accounts to protect against vulnerabilities and unauthorized access.


---
## Common Cloud Security Solutions

You can use common cloud security solutions to ensure that you implemented security properly.

- `Cloud Access Security Broker (CASB)` : A CASB acts as an intermediary between your on-premises environment and your cloud services. It allows security policies to be enforced on network traffic moving between your on-premises environment and the cloud, helping to manage and secure cloud access.

- `Application Security` : Employ security solutions designed to protect applications in the cloud. These solutions offer visibility into application activities and data, as well as manage access controls for sensitive information. Many cloud providers offer compliance tools to help monitor and enforce these security measures.

- `Next-Generation Secure Web Gateway (SWG)` : An SWG is a security appliance that monitors and controls web traffic to prevent users from accessing potentially malicious websites. It helps protect against malware and other web-based threats that could compromise systems or network security.

For the examination, pay particular attention to CASB, which allows you to set security policies for network traffic moving from your on-premises environment to the cloud.


![](images/module-392-006.png)

( Image Source : https://www.spiceworks.com/it-security/cloud-security/articles/what-is-casb/ )


---
## Firewall Considerations in a Cloud Environment

When selecting a firewall for a cloud environment, consider the following:

- `Cost` : Evaluate the cost of the firewall solution.

- `Need for Segmentation` : Determine if the firewall needs to manage multiple network segments and control traffic between them.

- `Open Systems Interconnection (OSI) Layers` : Identify the OSI layer at which the firewall will operate and the type of data it will filter. For example, if you need to inspect packet payloads, choose an application layer firewall (Layer 7) rather than a packet filtering firewall (Layer 3).


---
## Cloud-Native Controls vs. Third-Party Solutions

Before opting for third-party security solutions, you should first explore the native security controls provided by your cloud service provider (CSP). CSPs are constantly evolving their products and expanding the built-in security features available to users.

The next section of the module will cover `Recap of Virtualization and Cloud Security`.


<div style="width:100%;display:flex;flex-direction:column;gap:8px;min-height:635px;"><iframe src="https://app.letsdefend.io/puobukamwoyh/quiz/security-solutions-for-the-cloud"style="flex:1;" frameBorder="0" allowfullscreen></iframe></div>


# Recap of Virtualization and Cloud Security
---

The module covered cloud computing concepts and considerations for securing cloud resources. Here are the key points to remember for the Security+ certification exam:

- `Virtualization Technology`: Enables running multiple virtual machines on a single physical server.

- `Snapshots`: Use snapshots with virtual machines to revert to a previous system state if needed.

- `Cloud Computing`: Involves hosting services over the Internet, allowing businesses to avoid installing their own servers.

- `Cloud Models`: Focus on the three main models for the exam: Software as a Service (SaaS), Platform as a Service (PaaS), and Infrastructure as a Service (IaaS).

- `Containers`: Lightweight virtual environments that share the host system’s OS kernel.

- `Cloud Security Controls`: Implement cloud-specific security measures to protect your cloud resources.


#### 1. Virtualization and Security

- Virtualization allows multiple operating systems to run on a single host computer.

- Ensure all virtual machines are patched and secured, and the host computer is physically protected.

- `VM Sprawl`: Occurs when an organization loses track of the number of virtual machines, lacking proper management and decommissioning processes.

- `VM Escape`: A security risk in which an application within a VM can access the host system.


#### 2. Cloud Computing for Security+

- Cloud computing provides on-demand services (e.g., email, databases) without requiring in-house server management.

- `Cloud Service Provider (CSP)`: The company offering cloud services.

- `Managed Service Provider (MSP)`: Handles IT functions like user provisioning, backups, and monitoring.

- `Managed Security Service Provider (MSSP)`: Specializes in managing security for your environment, including security configuration, monitoring, IDS management, patch management, incident response, and security assessments.

- `SaaS`: Delivers applications directly to users (e.g., Gmail, Microsoft 365).

- `PaaS`: Provides a development environment for building cloud applications.

- `IaaS`: Offers virtualized infrastructure (networks, storage, VMs).


#### 3. Security Solutions for the Cloud

- Secure storage with permissions, encryption, and replication.

- Implement network security controls, including virtual networks, public and private subnets, and segmentation.

- Use security groups and ensure container security for compute resources.


# Virtualization and Cloud Security
---

<div style="width:100%;display:flex;flex-direction:column;gap:8px;min-height:635px;"><iframe src="https://app.letsdefend.io/gtbiodrbmpsl/quiz/virtualization-and-cloud-security"style="flex:1;" frameBorder="0" allowfullscreen></iframe></div>


