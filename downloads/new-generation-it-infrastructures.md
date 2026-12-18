<!-- htb-academy-module: 534 -->

# Introduction to New Generation IT Infrastructures
---

One of the most fundamental aspects of information security is ensuring the security of IT infrastructures. To meet this requirement, organizations establish IT infrastructure teams and implement security measures for IT components. In addition, the level of security is further enhanced through various measures such as security controls, penetration testing and vulnerability assessments.

However, it is important to analyze the appropriateness of the scope accepted for 'IT infrastructure'. Common practices in organizations show that the focus within the IT infrastructure typically includes the following:

- Servers

- Databases

- Computers

- Printers and Mobile Devices

- Network Infrastructure ve Network Devices

- Web and Desktop Applications

- Mobile Applications

In addition, there are developments in IT systems that have led to the emergence of new technologies and components to be considered as follows:

- Cloud Computing

- Virtualization System

- Internet of Things

- Cyber Physical Systems

The IT industry has not developed a specific term to refer to these technologies as a whole. However, for the purposes of this module, we will refer to them as "New Generation IT Infrastructures".

New generation IT infrastructures are acknowledged and accepted as integral components of IT systems by experts and organizations alike. However, in practice, these components are often overlooked, particularly when it comes to security management. This oversight can result in significant security vulnerabilities for organizations utilizing these systems. Even those that have not yet experienced such vulnerabilities face considerable potential risks.

This module will address each of the IT technologies listed above in separate sections. We will first provide information about each technology and then outline the necessary security approaches for each. The next section will focus on `Cloud Computing`," the first example of New Generation IT Infrastructure.


# Cloud Computing
---

The rapid advancements in IT technologies have created a need for a flexible infrastructure capable of addressing immediate requirements for IT systems. In response to this need, "Cloud Computing" services have emerged.

`Cloud Computing` refers to internet-based computing services that provide shared computer resources, such as processing power and storage, that can be accessed on-demand by users. Initially introduced with limited providers and services, Cloud Computing has rapidly become one of the fundamental components of IT infrastructure.


---
## Advantages of Cloud Computing

Cloud Computing offers significant advantages in the use of IT and connected systems. Here are some key benefits:


#### Flexible Use of Power

Cloud systems allow businesses to increase or decrease processing power according to their needs. This scalability enables efficient use of resources.


#### Cost Efficiency

Setting up and maintaining traditional IT infrastructure can be costly. Cloud systems reduce costs, particularly for small and medium-sized businesses, by providing access to services without the need to purchase hardware and infrastructure.


#### High Availability and Reliability

Cloud service providers typically use multiple data centers to ensure high availability and reliability, supporting uninterrupted service.


#### Remote Access and Flexible Work

Cloud systems can be accessed from anywhere with an internet connection, facilitating remote work, team collaboration, and more flexible business processes.


---
## How Cloud Computing Works

Cloud Computing systems operate in a straightforward way. End users can access Cloud services through standard network devices and the internet, based on their needs.

The fundamental operation and components of `Cloud Computing` are illustrated below:


![](images/module-534-004.png)

( `Image Source` : rubiconn.com)


---
## Type of Cloud Services

Cloud Computing can be categorized based on the services offered. While different sources mention various models, the following three types are essential:


#### IaaS (Infrastructure as a Service)

Infrastructure as a Service (IaaS) provides users with access to fundamental computing resources, including virtual machines, storage, and networking. The cloud provider is responsible for supplying the necessary infrastructure for virtualization through the use of hypervisors. This type of service eliminates the need for users to invest in physical infrastructure, offering flexibility in terms of resource demand and scaling.

In the IaaS model, users are responsible for installing and managing their operating systems and applications, which means that control and workload are predominantly on the user side.


#### PaaS (Platform as a Service)

Platform as a Service (PaaS) provides a development platform that streamlines the software development process. It is the preferred choice of individuals and organizations that are focused on development processes. PaaS typically includes a range of services, such as application hosting, database management, and workflow automation, which enable developers to concentrate on the development of applications without having to concern themselves with the underlying infrastructure.


#### SaaS (Software as a Service)

Software as a service (SaaS) provides end-users with ready-to-use software applications. The service is accessed and utilized via a subscription. Notable examples of SaaS include Microsoft 365, Google Workspace, and Salesforce.

In the SaaS model, the user bears minimal responsibility for configuring security settings and protecting account information, rendering it the most straightforward Cloud Computing model to use. However, users relinquish the security of their data and systems largely to the cloud service provider.

The figure below shows whether responsibility for cloud computing types lies with the user or the provider:


![](images/module-534-003.png)

( `Image Source` : https://govcrate.org/2023/03/08/cloud-based-software-explained-using-housing-analogy-saas-vs-paas-vs-iaas/ )


---
## Cloud Computing Models

In the previous section, Cloud Computing services were categorized by type. This section will discuss models based on usage and access levels. There are three primary models:


#### Public Cloud

The Public Cloud is a type of cloud computing that is open to a large number of users and hosted by a service provider. It is the most commonly used model and includes providers like “Amazon Web Services (AWS),” “Microsoft Azure,” and “Google Cloud Platform (GCP).”


#### Private Cloud

The Private Cloud is a cloud infrastructure built and operated exclusively for a single organization, typically managed within a company’s own data center or by a dedicated cloud provider.

It offers more security control and customization but is usually more expensive.


#### Hybrid Cloud

The Hybrid Cloud combines both public and private cloud models, allowing an organization to host certain workloads or applications on a public cloud while keeping others on a private cloud. This model provides flexibility and scalability while enabling more secure management of sensitive workloads.

The advantages and disadvantages of these three cloud computing models are shown below:


![](images/module-534-002.png)

( `Image Source` : https://info.m247.com/public-cloud-private-cloud-hybrid-cloud )


---
## Cloud Computing Legal and Regulatory Concerns

Cloud Computing provides substantial advantages for IT infrastructure but also introduces important security concerns. A Cloud system, regardless of its name, represents a computer system controlled by another organization. When organizations and individuals use cloud services, they are transferring their data to computer systems managed by organizations they do not know fully.

In response to these concerns, cloud providers offer procedural and technical measures. However, these security measures cannot guarantee 100% security either. Consequently, public authorities have established rules regarding processing sensitive data in cloud environments. For instance, military and state-sensitive data often cannot be processed in cloud environments.

As a result, there may be legal and regulatory constraints regarding Cloud Computing use. These rules vary by the country and the authorities governing the organization. Therefore, before using Cloud Computing, it is essential to check for restrictive rules set by authorities and take action accordingly.


---
## Cloud Computing Security

While Cloud Computing is a form of IT infrastructure, it has specific considerations about usage and access rights. Based on these considerations, the following actions can be taken to ensure Cloud Computing security:


#### Ensuring Service Provider Commitments

- The provider’s role in securing the Cloud Computing service and model is critical.

- Responsibilities for users and providers should be clearly defined.

- Binding commitments are required for obligations that are expected to be fulfilled by the supplier, such as backup and security management.

- The supplier's service level agreement (SLA) should be a key consideration for system availability.


#### Secure Configuration

- Secure management and configuration should be applied based on the cloud computing service and model used.

- The configuration should follow the guidelines provided by the service provider and should be carried out by qualified personnel.

- Other providers should be considered if the service provider does not provide sufficient guidelines. Security management should not be ambiguous.


#### Penetration Testing and Vulnerability Management

- Penetration testing and managing vulnerabilities, a key security measure for IT infrastructures, may be limited in the cloud.

- Cloud providers often do not allow penetration testing and vulnerability management on their systems.

- However, basic levels of penetration testing and vulnerability management can be implemented in IaaS and private cloud models where management is largely user-facing.


#### Security Audit

- Since Penetration Testing and Vulnerability Management may not be effectively applied in Cloud Computing, Security Audit becomes a critical security analysis method.

- In-depth security audits should be conducted regularly by both internal and external experts.

- Custom checklists for organizations can be used, and documents from international organizations like CIS can be leveraged.


![](images/module-534-001.png)

( `Image Source` : [www.cisecurity.org](http://www.cisecurity.org) )


- Frameworks published by NIST, such as `NIST SP 500-292: NIST Cloud Computing Reference Architecture` ,” can also be accessed for free on the NIST publication platform (csrc.nist.gov).

This section has covered `Cloud Computing` . The next section will discuss `Virtualization` ,” one of the most important components of IT infrastructure.


# Virtualization
---

As computer technology has advanced, organizations and individuals have sought greater efficiency, flexibility and cost savings. In this quest, virtualisation has emerged as a concept that plays a critical role in making computer systems more effective and efficient. Virtualisation aims to create virtual environments by abstracting physical computing resources and using these environments more effectively.


---
## Advantages of Virtualization

Virtualization offers significant benefits across a wide range, from extensive IT infrastructures to simple end-user needs. Key advantages include:


#### Resource Efficiency

Traditional system infrastructures include many physical servers, each performing a single task, often with low utilization rates. With virtualization, multiple virtual servers can run on the same physical server, enabling more effective and efficient use of hardware resources.


#### Flexibility and Rapid Deployment

Rapidly create, scale and move virtual machines to meet changing business needs. When new applications or services need to be deployed quickly, virtual machines can be used instead of buying and installing physical hardware, providing rapid response and flexibility.


#### Backup and Recovery Ease

Virtualization offers the ability to capture the state of virtual machines through snapshots. In the event of system failure or data loss, virtual machines can be quickly restored to a previous healthy state, facilitating business continuity and disaster recovery plans.


#### Cost Savings

Reducing the number of physical servers and PCs results in savings on energy consumption and maintenance costs.


#### Testing Ease

In software development processes, virtualization allows developers to work in various environments and configurations. When adding updates or new features, changes can be tested in virtual environments before implementation, helping to detect and resolve issues early.

Let’s examine 2 cases regarding this point:


![](images/module-534-020.png)


![](images/module-534-019.png)


---
## Components of Virtualization

Virtualization allows multiple computers to run on a single physical system. Below are the components and structure of a typical virtualization system:


![](images/module-534-018.png)


#### Virtual Machine

A Virtual Machine is a software-based computer environment that emulates the hardware and operating system of a physical computer. It can run all the components, operating system, and application software of a computer in a virtual environment.


#### Host System

The physical computer infrastructure on which virtual machines are installed. A host system can have many VMs depending on resource adequacy.


#### Hypervisor

The hypervisor is software that allocates physical hardware resources to virtual environments known as virtual machines (VMs). It is the most important component of virtualization structures. Examples include VMware, Oracle VM, VirtualBox, and Microsoft Hyper-V.

There are two types of hypervisors:


#### Hypervisor Type 1

- Directly installed on physical hardware.

- Does not require an operating system.

- Provides high performance and isolation.


#### Hypervisor Type 2

- Installed on an operating system like Windows or Linux.

- Manages the virtualization infrastructure.


![](images/module-534-017.png)


---
## Setting Up and Managing a Virtualization System

Virtualization systems are used in a wide range of settings, from corporate organizations to end users. End users may also need to install a virtualization system as part of their daily use. Therefore it is essential to know how to install a virtualization system.


---
## Steps for Installation


#### Provisioning the Physical Environment

Although a virtualization system reduces the need for physical environments, a physical computing infrastructure is still required at the foundational level. Therefore, the first step is to acquire a computer.

In corporate organizations, this computer is typically a server with high memory and processing power. For end users, it is a PC.

When selecting physical infrastructure, both servers and PCs must be chosen based on the number and resource requirements of the VMs that will be installed. Failure to do so will result in an inefficient virtualization environment.


#### Installation the OS

If a Type 2 hypervisor is selected, the Windows or Linux operating system must be pre-installed to facilitate the hypervisor installation. Hypervisors are usually compatible with standard operating systems, so it is sufficient to select and install a standard operating system.


#### Hypervisor Selection

Selecting a hypervisor according to specific requirements is one of the vital parts of setting up a virtualization system. Answers to questions below should be considered when selecting a hypervisor:

- Will the virtualization system be installed in a corporate or private environment?

- What is the cost of the hypervisor?

- Is there sufficient support available to troubleshoot issues as they arise?

- Is the hypervisor widely adopted, providing opportunities for information sharing?

Examples of the most popular hypervisor vendors are:


![](images/module-534-016.png)


Basic versions of hypervisor applications are available free of charge from vendor websites.


![](images/module-534-015.png)


#### Hypervisor Set Up

A hypervisor is essentially a management software. Once you have obtained the software from the vendor, you can install it.

Hypervisor Type-1 installs directly on the hardware, while Hypervisor Type-2 installs on the operating system. Vendors offer detailed installation guides, especially for type-1 hypervisors.


#### Setting Up and Managing a Virtualization System

Once you have the necessary infrastructure in place for virtualization, you can then focus on deploying and installing the virtual machine. At this stage there are several options.


#### General Operating System Installation through ISO File Delivery

- General purpose operating systems, particularly Windows, can be installed on the virtual machine using ISO files.

- You can get ISO files from vendor websites.

- Hypervisor applications allow virtual machines to be created and installed from these ISO files.

The Windows ISO file delivery and installation menu on VMware is shown below:


![](images/module-534-014.png)


![](images/module-534-013.png)

( `Image Source` : https://orcacore.com/create-virtual-machine-vmware-workstation/ )


#### Using pre-built virtual machines

- Some vendors offer pre-built virtual machines for different hypervisor vendors.

- In this case, the virtual machine can be downloaded and used directly.

- "Simply 'import' through the hypervisor and the machine is ready to go.

Below is a screenshot of the pre-built virtual machines offered for the "Remnux" virtual machine used for cyber security analysis:


![](images/module-534-012.png)

( `Image Source` : https://remnux.org/ )


![](images/module-534-011.png)

( `Image Source` : https://docs.remnux.org/install-distro/get-virtual-appliance )


#### Management of Virtual Machines

The virtual system and virtual machines are managed as follows:

- The resources and the configuration of the virtual machines are carried out through the settings menus of the hypervisor.


![](images/module-534-010.png)

( `Image Source` : [www.virtualbox.org](http://www.virtualbox.org) )


- The management of a computer (or server) that is set up as a virtual machine is no different to the management of a standard computer. They can be administered much like a standard computer and operating system.

Below is a screenshot of how multiple virtual machines on a single platform are managed as separate computers.


![](images/module-534-009.png)

( Image Source: https://virtualizationreview.com/ )


---
## Containers and Docker

Container technology is a lightweight and portable virtualization method that allows applications and their dependencies to be packaged and run together.

Containers are similar to virtualization technology. It can even be considered a specific virtualisation application. The main difference between them is the way VM and container structures are used. In virtualisation, each VM works like an independent computer with its own operating system, while container structures work like an application on the host system and share its resources.

The figure below shows the main difference between container and virtualization architectures:


![](images/module-534-008.png)

( `Image Source` : [www.alibabacloud.com](http://www.alibabacloud.com) )


The table below shows the differences between the two technologies:


![](images/module-534-007.png)


The main application of container technology is Docker. Docker is an open source project that packages applications and their dependencies into portable, lightweight, fast-running containers.

You can find Docker’s Github page below:


![](images/module-534-006.png)


---
## Virtualization Security

Over the past few years, virtualisation systems have become one of the most important components of IT systems. As a result, ensuring their security is critical to overall information security.

Actions to be taken within virtualized security are provided below.


#### Secure Configuration

- Virtualization systems offer detailed features for secure configuration. Taking into account the hypervisor structure used, secure management and configuration should be ensured.

- In addition, each virtual machine is part of the general network infrastructure with its IP and MAC addresses. PCs and servers installed as virtual machines contain operating systems and software just like standard computers.

- Each virtual machine receives and provides services through standard port and service structures.

- This means that each virtual machine should be configured and patched in a similar way to how physical computers are configured and patched.


#### Penetration Testing and Vulnerability Management

- As mentioned above, virtual machines are similar to physical machines and are part of the overall network and system infrastructure.

- In this context, the penetration testing and vulnerability management measures applied to standard IT components should also be applied to virtual machines.


#### Security Audit

- Virtualization systems require some specific configurations and settings. Therefore, in addition to general penetration testing and vulnerability management, a security audit should be performed for these systems.

- There are many checklists and guides that can be used in this area. The most important of these are the platform specific "benchmark" structures offered by CIS and the framework offered by NIST.

- Below is a screenshot of the CIS benchmark checklist for VMware platforms:


![](images/module-534-005.png)

( Image Source : www.cisesecurity.org )


- You can also use the frameworks published by NIST. The NIST SP 800-125 Guide to Security for Full Virtualization Technologies checklist is freely available on the NIST publications platform (csrc.nist.gov).

This section covered the topic of virtualization. The next section will focus on the `Internet of Things (IoT)` and its security practices.


# Internet of Things
---

`IoT (Internet of Things)` refers to the concept where physical objects become smarter by sharing and interacting through data over the Internet. Examples of IoT devices include smart home appliances, modern automobiles, wearable devices, and IP camera systems.

The term IoT was first used in 1999 by Kevin Ashton, an academic working at MIT (Massachusetts Institute of Technology). Ashton defined the concept as a technology that allows physical objects to connect to the internet to collect and process data.

Since the early 2000s, IoT has been evolving, driven by factors such as the widespread adoption of the internet, advancements in sensor and microcomputer technologies, and the emergence of cloud computing.

IoT is a broad concept with various applications, but its basic structure can be simplified as follows:


![](images/module-534-021.png)

( `Image Source` : https://techvidvan.com/tutorials/how-iot-works/ )


- `Sensor` : Some sensors collect information at the most peripheral point of an IoT device/system (e.g., smart devices).

- `Gateway` : The “gateway” structure in the system manages IoT. It facilitates information exchange and management for IoT. Often integrated and embedded within IoT systems, it is not visible to the eye.

- `Cloud/Server` : An IoT device needs to connect to a system to access the Internet. Depending on the system, this may be a cloud-based environment or a local server.

- `Application` : An application provides a management interface for the IoT application. While earlier applications were predominantly web-based, there has been a shift towards mobile applications in recent years.


---
## The Significance of IoT

With technological advancements, IT systems, such as computers, web applications, and mobile devices, have become crucial for organizations and individuals.

However, IoT applications have taken the relationship between IT, the internet, and human life to a more advanced level. Smart home appliances and wearable technologies have brought human life and technology closer together. As a result, understanding and securely managing IoT structures has become a necessity.


---
## IoT Security

Previous sections have discussed the importance of IoT security. In this section, the focus will be on methods and constraints for the fulfillment of the relevant security requirements.

Due to their proximity to human life, the security of IoT systems is of great importance. However, several characteristics and constraints need to be considered when ensuring IoT security:

- IoT devices typically have limited processing power and resources due to their operating environment. As a result, implementing comprehensive security measures can be challenging.

- As IoT is a relatively new technology, security standards and their implementation are not yet widespread.

- As a relatively new area, IoT attacks are less intense than other attacks.


#### Secure Configuration

- The functionality and configuration capabilities of IoT devices are typically limited. Yet these simple configurations are critical to ensuring security.

- Password security and access controls are the most critical part of IoT security configuration and should be a primary focus of secure configuration.

- Due to their limitations, IoT devices may not be able to apply patch management or hardening measures used for general network and system components. To compensate, risks must be identified and managed through other environmental measures.


#### Penetration Testing and Vulnerability Management

- Because IoT systems are components connected to the Internet and network infrastructure, they are part of the organization's IT systems. Therefore, IoT systems should be part of penetration testing of general network and system components.

- In some cases, due to the limitations of the IoT, penetration testing/vulnerability management and the subsequent necessary actions may not be feasible. Therefore, risks should be identified and managed through other controls.


#### Security Audit

- The 'security audit' and associated environmental measures are critical in addressing the challenges of vulnerability management and update processes for IoT systems.

- Various checklists from the literature and frameworks published by NIST can be used in this context. The guidance document "NIST SP 800-213 IoT Device Cybersecurity Guidance for the Federal Government: Establishing IoT Device Cybersecurity Requirements" and other guidelines are available for free on the NIST publications platform (csrc.nist.gov).

This section has covered IoT in detail. The next section will cover `Cyber-Physical Systems (CPS)`, which are similar to IoT in some respects, but even more essential to human life.


# Cyber Physical Systems
---

A Cyber-Physical System (CPS) is a system that integrates computational elements with physical processes and their control to achieve improved efficiency, performance, and reliability (NIST Special Publication 800-160). CPS aims to create intelligent and automated systems by combining sensors, information processing units, communication infrastructure, and physical processes. Examples of CPS include smart cities, dams, and power plants. Essentially, any application where cyber automates physical systems is an example of CPS.

CPS applications are among the basic and older applications of IT systems. However, identifying and studying these systems as a separate discipline from standard systems and network infrastructures is a relatively new concept.

The following diagram shows the basic structure of CPS:


![](images/module-534-026.png)

( `Image Source` : [www.ieee-jas.net](http://www.ieee-jas.net) )


`Sensors` : They collect information from physical processes and transmit it to the IT side. Examples include temperature, pressure, light, speed, etc.

`Actuators` : These components carry out physical actions or influence a process based on commands that are received from an IT system. Examples include motors, valves, pumping systems, lighting systems, fans, etc.


---
## The Significance of CPS Systems

Various platforms and training processes continue to emphasize the importance of information security. Usually, these discussions focus on the theft of corporate and personal data as a result of cyber-attacks, which are the most common examples of information security/cybersecurity 'incidents' and the associated economic losses.

When it comes to CPS, the issue becomes much more worrying. For example, cyber-attacks on a power-generating dam or nuclear power plant could affect the lives of thousands or more people and lead to state-level conflict or various crises. Below are some real incidents involving CPS:


#### Stuxnet Attack

The Stuxnet attack in 2010 was a sophisticated cyber attack on industrial control systems. The primary target of the attack was Iran's nuclear program, affecting uranium enrichment facilities.

The attack dealt a significant blow to Iran's nuclear program and had a notable impact on international dynamics, although there is no concrete evidence of direct casualties or the number of people affected.

The Stuxnet attack highlighted the need to protect industrial control systems from cyber-attacks and was a major turning point in understanding the importance of CPS.


#### Colonial Pipeline 
Attack

The Colonial Pipeline attack, which took place in May 2021, was a major cyber attack on the energy company Colonial Pipeline in the United States. Colonial Pipeline is a major energy provider, operating oil pipelines in the eastern US.

The attackers used ransomware to lock down the company's computer systems and demand a ransom. As a result, pipeline operations were suspended, leading to fuel supply disruptions, fuel shortages at gas stations, and unmet demand for gasoline and other petroleum products.


![](images/module-534-025.png)

( `Image Source` : [www.npr.org](http://www.npr.org) )


#### Attacks Targeting Power Generation Facilities

In addition to the above examples, a large number of incidents with unclear details have had an impact on the operability of CPS infrastructures. There is no official record of any injuries or fatalities resulting from these incidents. Nevertheless, the critical importance of CPS infrastructure and related cybersecurity issues is underscored by the potential for such losses.


---
## Components of Cyber-Physical System

CPS structures have been defined above. This definition and simple diagram provide a basic representation. However, cyber-physical systems are quite complex. The components of these systems can be categorized into three main groups:

- `Physical systems:` Mechanical and electrical systems that directly perform physical operations.

- `IT systems:` Standard network, server, and software components that manage the system.

- `Hybrid systems:` Structures that combine physical and IT systems.

Physical systems are both mechanical and electrical in nature and therefore fall outside the scope of information security. IT systems are standard network, system, and software infrastructures that are not specific to cyber-physical systems. The defining aspect of cyber-physical systems is that they are "hybrid systems", with PLC and SCADA systems as the basic components.


![](images/module-534-024.jpg)

( `Image Source` : https://www.indiamart.com/ )


#### PLC (Programmable Logic Controller)

PLC (Programmable Logic Controller) is a computer-based control device used in industrial automation systems. These devices are programmable and are used to control and manage processes or machinery automatically.

PLCs interact with the physical world through input and output (I/O) modules, communicating with sensors and actuators to monitor, control, and automate industrial processes.

In CPS infrastructures, PLCs are the primary managing industrial devices, analogous to the CPU in a computer system.


![](images/module-534-023.png)

( `Image Source` : [www.siemenst.com](http://www.siemenst.com) )


#### SCADA (Supervisory Control and Data Acquisition)

SCADA (Supervisory Control and Data Acquisition) is a control system used in industrial automation. It is typically employed to monitor and manage large and complex facilities, such as energy grids, and water and wastewater treatment plants.

SCADA systems collect data from field devices and sensors, display this data in a central control room or computer system, analyze it, and present it to operators or system managers.

SCADA systems are selected and configured to be compatible with the PLC infrastructure used.


![](images/module-534-022.png)

( `Image Source` : https://support.industry.siemens.com/ )


---
## Cyber-Physical Systems Security

Ensuring the security of CPS is critical due to their widespread impact on human life. Therefore, in this section, we will look at methods and constraints for meeting the relevant security requirements. The basic constraints are as follows:

- CPS infrastructures are highly sensitive systems, making aggressive testing and configuration risky.

- CPS infrastructures are rarely taken offline for security purposes due to their continuous operation.

- CPS infrastructures are often isolated from the Internet, which provides relative protection against cyber-attacks.

With these considerations in mind, the following actions can be taken to improve CPS security:


#### Secure Configuration

- CPS infrastructures are complex and sensitive, making dynamic configuration and patch management a challenge. Therefore, security configurations must be carefully applied, and risks of unimplemented configurations should be identified and managed.


#### Penetration Testing and Vulnerability Management

- Aggressive penetration testing and vulnerability management are not feasible for CPS due to these systems’ sensitivity. Therefore, penetration tests should be conducted carefully, and vulnerabilities managed with caution.


#### Security Audit

- Given the challenges of penetration testing and vulnerability management, security audits and related environmental measures are critical.

- Various checklists and frameworks are available in the industry, such as NIST Special Publication 1500-201: Framework for Cyber-Physical Systems", which is freely available on the NIST publications platform (csrc.nist.gov).

This module section addressed the nature, importance, and security of cyber-physical systems.


# New Generation IT Infrastructures
---

<div style="width:100%;display:flex;flex-direction:column;gap:8px;min-height:635px;"><iframe src="https://app.letsdefend.io/gtbiodrbmpsl/quiz/new-generation-it-infrastructures"style="flex:1;" frameBorder="0" allowfullscreen></iframe></div>


