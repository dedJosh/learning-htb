<!-- htb-academy-module: 528 -->

# Introduction to Business Continuity Management
---

Throughout this module, the primary focus will be on ensuring the security of information assets and systems owned by organizations. However, focusing only on information security without ensuring the existence and continuity of the operations and systems related to that information would not be the best approach.

For this reason, the concept of "Business Continuity" and a corresponding process are required.

Business Continuity is defined as the ability of an organization to maintain critical business processes and quickly recover affected systems in the face of extraordinary situations, disasters, or unexpected events.

The goal of Business Continuity is to ensure that organizations can continue to operate, maintain their ability to provide services, and respond effectively to customers, employees, and other stakeholders.

While Business Continuity ensures the continuity of business processes, it is also a part of information security. As a basic knowledge that has been mentioned in numerous studies, there are 3 basic dimensions of information security and these are called the CIA (Confidentiality, Integrity, Availability) Triad.

Within this tree dimension, Availability refers to the continuous accessibility of information assets and the availability of information systems. This is only possible with "Business Continuity".

Defining and organizing the necessary processes as part of Business Continuity is called Business Continuity Management (BCM).

BCM focuses on protecting organizations from two main problems:

- Disruptive Events

- Disasters

"Disruptive events are unexpected events that affect or even interrupt the normal workflow and processes of an organization. Examples include infrastructure problems, system failures, and ordinary problems that disrupt the availability of human resources or the availability of a physical location.

"Disasters" are events that have a catastrophic impact on an organization's processes, either completely or comprehensively. Disasters can be natural, such as earthquakes, floods, or fires, or man-made, such as vandalism, terrorism, or war.

Disasters can also include damage to an organization's entire IT infrastructure or large-scale cyber attacks that compromise the security of all information assets.


---
## Business Continuity vs Disaster Recovery

The terms Business Continuity and Disaster Recovery are often used interchangeably and can be confused.

Although there are different definitions for Business Continuity and Disaster Recovery in different sources, the relationship and differences between the two concepts are summarized in the table below, according to the most valid approach:


![](images/module-528-002.png)


As you can see from the table above, Business Continuity Management is a broader concept. For this reason, when BCM is discussed in a way that takes Disaster situations into account, both topics will be discussed together.

In this module, the section will be based on BCM in accordance with the above approach.


---
## Business Continuity Management Steps and Module Scope

The steps of BCM planning and the details of the work to be done in each step vary according to the size of the organization. It is not expected that the Business Continuity organization of a small or medium-sized company and a large-scale financial institution will have the same context. However, the approach to the work to be done will be similar due to the general concept of information security.

For example, the business continuity team of a small company will consist of a few people, while the team of a large organization will consist of dozens of people. In any case, the establishment of a BCM team will be realized as part of the process. Accordingly, a basic BCM process is expected to include the following steps:


![](images/module-528-001.png)


The headings above are the primary steps in the process, and each has sub-sections.

In this module, starting with the next section, each of the above steps will be treated as a heading and BCM will be explained in detail.

At the end of the steps, the module will conclude with an introduction to Business Continuity Management Guidelines.

`Business Continuity Project Initiation` will be covered in the next chapter.


# Business Continuity Project Initiation
---

The first step in Business Continuity Management is to define its scope and initiate it as a project.

As with all organizational processes, top management is expected to provide direction for Business Continuity. Without the involvement of top management, only limited progress can be expected with the initiative of some units and employees.

The catalyst for a deliberate BCM organization often comes from public authorities or stakeholders. In some cases, it may be initiated by visionary managers or employees.

The scoping and planning phase is the starting point of the BCM process. At this point, no analysis has been performed, and no parties or strategies have been identified yet. A BCM team has not yet been formed.

Therefore, at this stage, the tasks are expected to be performed by a core team appointed by top management.


![](images/module-528-003.png)


---
## Business Organization Analysis

One of the first things to do when planning for business continuity is to analyze the organization.

In particular, the following parties should be considered:

- Operational departments are responsible for providing basic services to customers.

- Essential support departments, such as information technology (IT), facilities and maintenance personnel, and other groups responsible for maintaining the systems that support the operational departments.

- Corporate security teams are responsible for physical security; they are often the first responders to incidents and are also responsible for the physical security of the primary and alternate processing facilities.

- Senior executives and other key individuals who are critical to the continued viability of the organization.


---
## Selecting a BCM Team

Once the project scope has been defined and a business organization analysis has been performed, a general scope for BCM has been established.

Next, a BCM team needs to be assembled for a more organized and comprehensive effort.

The size and composition of the BCM team may vary depending on the size of the organization. However, it is critical to have representatives from the following parties:

- Business unit team members from functional areas defined by the organization

- IT subject matter experts with technical expertise in areas covered by BCM

- Cybersecurity team members with knowledge of the BCM process

- Physical security and facilities management teams responsible for the physical plant

- Attorneys familiar with the organization's legal, regulatory, and contractual responsibilities

- Human resources team members who can address personnel issues and their impact on individual employees

- PR team members who can communicate with stakeholders and the public in the event of an incident

The BCM team can include many of the parties listed above. However, they need to be in a certain hierarchy and organization.

In this context, the team will have a leader, a deputy leader, and, if necessary, people in charge of specific positions.


---
## Considering Legal and Regulatory Requirements

One of the points to consider at the beginning of Business Continuity Management activities is to consider legal and regulatory requirements.

These regulations may be critical to the actions and investments to be taken in the context of BCM. Examples of these situations are given below:

- Some regulations may require organizations to keep their data in local data centers. In this case, cloud systems, a key infrastructure in business continuity management, cannot be used.

- Some regulations may impose geographic distance requirements on an organization's backup infrastructure. In this context, backup systems may need to be constructed on a campus hundreds of miles away from the main systems.

As you can see from the examples, the regulatory requirements must be identified in detail at the beginning of the project and the process must be carried out accordingly. Otherwise, after the process has been implemented, significant changes in actions and investments will have to be made. This will cause significant losses, especially financial losses.

This section discussed project initiation as the first step in the BCM process.

In the next section, `Business Impact Analysis`, one of the most characteristic steps of the BCM process, will be discussed.


# Business Impact Analysis
---

Not all assets owned by an organization have the same level of criticality. For example, for some systems, even the shortest disruptions are critical, while for others, days of downtime are not a significant problem.

Similarly, for some data, even an hour's loss is critical, while the inaccessibility of the last month's data may not be important.

On the other hand, the threats to an organization's assets can also be diverse.

As a result, looking at BCM as a whole and taking similar actions for the continuity of all assets is not the right approach. Instead, it is necessary to identify threats to every asset, clarify certain parameters that demonstrate the criticality, and decide on the appropriate action to be taken to ensure the continuity of each asset accordingly. In the business continuity literature, this process is called "Business Impact Analysis (BIA)".

The following figure shows examples of the stages of the Business Impact Analysis process in general.


![](images/module-528-007.png)


You can find each step explained and illustrated below:


---
## Key Parameters and Definitions

When implementing BIA, it is necessary to have some parameters to measure the value of the assets whose continuity must be guaranteed.

The following are important parameters considered in the literature on Business Continuity Management and their brief definitions:


#### Maximum Tolerable Downtime (MTD)

MTD refers to the maximum time that an organization can tolerate in the event of an interruption to a business process or system.

The primary purpose of MTD is to ensure that in the scenario of an outage that could disrupt the organization's business processes for a while, the duration of that outage should not exceed the specified maximum duration.


#### Recovery Point Objective (RPO)

RPO is a measure of how much data loss an organization can accept in the event of an incident or disaster. RPO is a business continuity concept that aims to minimize data loss in the event of an interruption to a business process or system.


#### Recovery Time Objective (RTO)

RTO is a metric that specifies an organization's target recovery time for business processes or systems following a disaster or disruption.


#### Work Recovery Time (WRT)

WRT is a measure of how long it takes an organization to restore business processes to full capacity and return to normal business operations following a disaster or disruption.

WRT and RTO can be confused as they have similar definitions. The relationship between these two concepts and other concepts can be better understood through the figure below:


![](images/module-528-006.png)

( `Image` `Source` : [www.gocloudwave.com](http://www.gocloudwave.com) )


#### Mean Time Between Failures (MTBF)

MTBF measures the average time between a failure and the next failure of the system or device. MTBF is often used to assess the reliability of a product or system component.

Although there are other parameters for business continuity management and related Business Impact Analysis, it is sufficient to know these at a basic level.


---
## Asset Identification

To conduct a successful Business Impact Analysis, the organization must identify its assets and ensure their continuity.

An "asset" is any value that is critical to information security and business continuity. Information, IT services, operational processes, and physical locations under the responsibility of the organization are assets.

The asset identification performed as part of the BIA should not be considered a detailed asset inventory performed as part of the information security management system.

The asset inventory for the Information Security Management System and the corresponding risk analysis are quite detailed.

The asset identification for the BIA, on the other hand, should include a more refined and grouping-based study. Otherwise, the BIA process may become a complex and burdensome task.


---
## Determination of Critical Parameters

Once the assets have been identified, critical business continuity parameters should be determined for each asset.

The critical parameters that can be considered for business continuity are generally defined above. There is no strict rule regarding the use of all of these parameters in the analysis or the use of additional parameters. However, at the very least; MTD, RPO, and RTO parameters are expected to be provided for assets.

A flexible approach to assigning parameters to assets is required.

For example, the MTD parameter is considered to be specific to IT systems only because it defines acceptable downtime. However, if this parameter is considered as "Maximum Unavailability Time", it can also be applied to human resource assets. For example, while the MTD for an IT manager could be 4 hours, it could be 2 days for an IT staff member.

On the other hand, some parameters may not apply to some assets. For example, the RPO parameter represents acceptable data loss. For business continuity, backup activities should be specified to be less than this parameter. For human resources, the RPO parameter is not applicable.

The following is a table for determining BIA parameters for several sample assets:


![](images/module-528-005.png)


---
## Determination of Risk Levels During Disruption

After determining the critical parameters for the assets that are critical to business continuity, business interruption risks are identified.

The sources of these disruptions can vary. Analyzing each source of interruption separately in a BIA can make the process very complex. For this reason, the focus should not be on specific sources of interruption, and the impact and risk should be determined by assuming that the interruption will occur in some form.

The risk assessment should also take into account the security measures already implemented by the organization. For example, if a server infrastructure is already running on a clustered architecture, the risk of a disruption should first be defined as low.

To make the risk assessment more understandable, it is useful to use simplified risk levels. These risk levels should only provide a leveling between possible events and should not involve complex calculations.

Below is a table that shows how to identify the controls in place for some sample assets:


![](images/module-528-004.png)


---
## Determination of Initial Responses

Initial actions to be taken in the event of a disruption are one of the key areas to determine during the BIA. Initial actions should be taken before extensive recovery and installation efforts.

For example, if a server system is down, issues such as checking infrastructure connections and quickly notifying technical teams can be considered under this topic.

Initial actions often do not require a high level of expertise and planning. They therefore need to be clearly articulated at the end-user level and communicated to relevant stakeholders.


---
## Consideration of Disasters

Business Continuity Management should basically be considered in 2 stages:

- Disruptive events

- Disasters

Although catastrophic events attract more attention, disruptive events are much more common in the functioning of organizations. In this context, it is expected that BIA will be conducted primarily based on outage events as described above.

However, because outage events are narrower in scope and more asset-specific than disasters, the analysis and actions for disruptions should be planned on an asset-specific basis.

For disaster events, the scope is, as expected, broader. In this context, it is appropriate to approach the application of BIA across disaster scenarios in a scenario-oriented manner.

For disruption events, the analysis is performed across asset groups such as server systems, and network infrastructure, while for disaster events, the analysis is performed based on disaster events such as earthquakes, floods, and fires.

Therefore, a separate analysis study should be performed and documented for disaster events in the BIA process.

This section has covered the topic of Business Impact Analysis and its subheadings. The next section discusses how to prioritize resources and plan the necessary actions based on the results of the BIA.


# Resource Prioritization and Action Plan
---

Although business continuity is critical to information security, the resources that can be devoted to this effort are not unlimited. Therefore, business impact analysis clarifies the level of criticality of assets and the risks associated with them. It also determines the first steps to be taken in the event of a disruption.

The next step is to identify the resources and actions to be taken for the identified outage scenarios and disasters. The process for this stage is described below:


![](images/module-528-010.png)


---
## Determination of the Basic Response Plan

After BIA predicts disruption and disaster situations, action plans must be provided for each situation. These action plans often require detailed planning and investments.

Since it is not possible to act quickly on detailed planning and investments, organizations often run into problems at this stage. The detailed efforts required for some actions can stall the entire process.

Therefore, it would be useful to first identify key actions in bullet points before conducting closed studies for disruption scenarios. For example:

- If there is a problem with the file server, set up another file server and upload backup data to the new server.

- If there is a problem with the current Internet service provider, purchase contingency service from another service provider that can provide service over the same line.

- If a disaster is expected to affect the physical location, transition employees to work remotely.

- Etc.


---
## Designing a Detailed Response Process to Problems

When planning for Business Continuity Management, it is reasonable to expect that a BCM team will be formed at the beginning of the process. However, this team is responsible for managing and coordinating the process.

When it comes to business interruption and disaster recovery, more stakeholders, especially IT teams, should be involved in the process and assigned detailed tasks.

A thorough process for managing disruptions and disasters should be outlined and responsibilities defined and communicated.

At a minimum, this process should address the following issues:

- Who is responsible for the assets that need to be monitored for business continuity?

- What activities need to be performed before a disruption or disaster?

- If a disruption or disaster is detected, when, where, by whom, and how will it be reported?

- What teams will respond to the incident and recovery process? Who are the members of these teams?

- How will internal and external stakeholders be involved as needed?


---
## Providing Necessary Infrastructures

Business Continuity Management goes beyond the theoretical planning of actions against disruptions and disasters. The infrastructure already available in the organization must be ready to respond to the actions.

Missing components should be procured under a specific plan with resources provided by management.


---
## Preparation of Detailed Plans and Instructions

The most basic document expected to be prepared as part of business continuity management is the Business Continuity Plan. Additional analysis reports, such as BIA reports, and additional studies, such as emergency contact information, are usually presented as annexes to this plan.

The section that describes the disaster situation and the actions to be taken is called the Disaster Recovery Plan.

However, especially in small and medium-sized organizations, the Disaster Recovery Plan can also be considered part of the Business Continuity Plan.

Especially for large organizations, it may not be sufficient to summarize the process in a single plan. Therefore, it may be useful to create several plans that are part of the process.

The following are examples of plans that could be created in this context:


![](images/module-528-009.png)

( `Image Source` : NIST 800-34)


In addition to these detailed plans, it is very useful to prepare detailed instructions for IT operations. These instructions will contribute significantly to the effectiveness of the response in the event of an outage or disaster. This is because operations that are assumed to be easily performed by personnel familiar with the organization's processes may not be performed due to the unavailability of the relevant personnel at the time of the disaster. In this context, it is recommended to write comprehensive instructions for critical operations. For example:

- Procedures for restoring data from backups

- Network configurations for backup systems

- Backup server startup procedures

- Etc.


---
## Preparation of Alternative Sites

Some disaster scenarios, such as an earthquake or war, can completely disable an organization's current sites and create the need for a new site. In response to this situation, organizations may need to identify and prepare a remote alternate site.

Setting up an alternate site is a very serious economic and administrative expense. As a result, it is not typically included in the regular business continuity management process.

However, critical organizations such as financial service providers and strategic management units must prepare alternate site plans as part of their disaster management. In most cases, these plans are mandated by government agencies.

However, any company that considers its own operations vital may also follow this path. Although the need for alternate sites has been relatively reduced with the development of cloud infrastructures in recent years, the need for alternate sites is still valid due to the regulatory and operational constraints of using the cloud.

Below are some of the approaches to implementing alternate sites:


#### Cold Site

A Cold Site has basic infrastructure. This typically includes a building, power, water, and a weather-protected area. However, critical components such as operating systems and application software are often missing from this infrastructure.

In the event of a disaster, the organization can start up the infrastructure at this site and restore operations.

Cold site is often the most economical option, but its ability to provide rapid response is minimal.


#### Warm Site

A warm site provides an environment with a slightly faster response time. This type of site includes basic infrastructure and a copy of systems and data at a certain level. This allows the organization to get back up and running more quickly in the event of a disaster. However, this process is more expensive than a cold site.

A warm site is generally expected to be 100% up and running in approximately 12 hours.


#### Hot Site

A hot site includes the underlying infrastructure, operating systems, applications, and a copy of all data. It can be activated quickly in the event of a disaster.

It provides the fastest response time but is also the most expensive option.

Below is a basic comparison chart for the different site options:


![](images/module-528-008.png)

( `Image Source` : NIST 800-34)


This section focused on the actions to be taken in response to the risks identified as a result of the BIA.

It should be noted, however, that the technical actions to be taken in response to both disruptive events and disasters can be very different in nature and scope.

The next section provides information on the basic technical applications that would be expected to be performed as part of business continuity.


# Backup and Business Continuity Infrastructure
---

There are many different types and levels of technical measures that can be applied against the expected disruptive events and disasters to ensure business continuity. While it is not possible to cover all of these technical applications in this module, this section will mention some of the basic business continuity practices that all information security professionals need to know.


---
## Data Backup Methods

Data backup is a basic security measure that even organizations with little awareness of information security and business continuity implement. For this reason, it can be thought of as being applied in a very generic and fixed way.

However, there are different methods where parameters such as infrastructure requirements, backup time, and turnaround time vary significantly.

The most basic methods are described below:


#### Full Backup

The process of copying all data from one system to another (usually a backup storage device).

#### Advantages

- Easy to implement as it is the most basic known backup method. Recovery from backup can be easily performed without complicated operations.

- Provides complete system recovery, easy to restore any snapshot state.

#### Disadvantages

- Each backup operation requires relatively large storage and time.

- Below is a demonstration of a Full Backup operation:


![](images/module-528-019.png)

( `Image Source` : [www.nakivo.com](http://www.nakivo.com) )


#### Differential Backup

Includes all changes made since the last full backup, but also includes changes made before the next full backup.

#### Advantages

- It requires less storage space and less backup time than a full backup.

- Only the last full backup and the next differential backup are required for a full restore.

#### Disadvantages

- Backup operation requires slightly more precise organization than full backup.

- Restores take a little longer than full backups.

Below is a demonstration of the differential backup process:


![](images/module-528-018.png)

( `Image Source` : [www.nakivo.com](http://www.nakivo.com) )


#### Incremental Backup

Each operation backs up changes since the last backup. This maximizes storage and time savings during backup.

#### Advantages

- Small storage requirement and faster backup times.

#### Disadvantages

- Recovery operations require much more time and precision than other backups.

Below is a demonstration of the Incremental Backup process `:`


![](images/module-528-017.png)

( `Image Source` : [www.nakivo.com](http://www.nakivo.com) )


Below is a comparison of the 3 main backup methods:


![](images/module-528-016.png)


---
## Backup Methods Across Remote Locations

When performing backup operations, several approaches can be used to move to or work with a remote site. The most basic methods are described below:


#### Electronic Vaulting

- Electronic vaulting is a method of copying your data to a remote location at regular intervals (e.g., daily, weekly, or monthly). The copies are usually full backups, meaning they contain the data in its complete form.

- However, because the method is periodic, data loss can occur between each round.


#### Remote Journaling

- Remote journaling is a method of sending changes to data (processes) to a remote location on a continuous or periodic basis.

- The most common example is the migration of database transaction logs. Unlike electronic vaulting, this method transfers transaction logs rather than entire files.

- These log records are stored at a backup site.

- In the event of a disaster, the transaction logs are merged into the production database to recover current data.


#### Remote Mirroring

- Remote mirroring is a method of continuously copying data to another server at a remote location.

- This means that the remote server has a copy of your data at all times so that it can intervene immediately if a problem occurs.

- Remote mirroring provides the fastest recovery times because the data is always available at the remote site.

- However, this method is more expensive than other methods because the systems on both sides must be kept active at all times.


---
## Protecting Hard Drives and RAIDs

Data protection and fast access to backup disks in the event of a disruption are among the most important issues for business continuity. The most prominent application in this context is the RAID structure.

RAID (Redundant Array of Independent Disks or Redundant Array of Inexpensive Disks) refers to a set of technologies and methods used in data storage systems. Basically, it is a structure that allows multiple hard drives to be combined for increased performance, reliability, or both.

RAID structures come in different levels and models. Each model offers certain advantages and possibly some disadvantages.


#### Striping vs Mirroring vs Parity

Three concepts are very important in understanding RAID structures. Brief definitions are given below:

`Mirroring` : Mirroring is the process of copying the contents of one data disk in RAID structures to another disk containing the same data. This way, if one disk fails, the other disk is activated and the system continues to operate.

`Striping` : Striping is a method of storing data by distributing it across multiple disks. The data is written to the disks in blocks one after the other. This method can improve performance because 2 operations (reading and writing data) can be performed at the same time. However, it does not provide data redundancy or additional security.

`Parity` : Parity is additional information that summarizes the data. It is used to calculate and recover data lost when a disk fails.

The following are the most common RAID methods and their advantages and disadvantages:


#### RAID 0

RAID 0 is a RAID level that stores data by partitioning (striping) data between two or more hard disk drives.

The main features of RAID 0 are:

- `High Performance` : Stores data by partitioning ("striping") data between multiple disks, which increases performance by performing read and write operations in parallel.

- `High Capacity` : Provides a larger storage space by equalizing the available storage space to the total capacity of all disks.

- `Parallel Operation` : Splits data into segments and stores these segments on different disks, which performs read/write operations in parallel.

- `Disk Failure Risk` : In the event of a disk failure, all data in RAID 0 can be lost because there is no redundancy between data chunks.

These characteristics show that despite the advantages of RAID 0 in terms of increased performance and capacity expansion, it also comes with risks in terms of data security.

Below is the distribution of data within a disk in a 2-disk RAID 0 structure:


![](images/module-528-015.png)

( `Image Source` : [www.thegeekstuff.com](http://www.thegeekstuff.com) )


#### RAID 1

RAID 1 is a level of RAID that stores data as identical copies between two or more hard drives to increase data security.

The term is also called "mirroring" because data is mirrored from one disk to another.

The main features of RAID 1 are:

- `Medium performance` : RAID 1 does not improve read performance because it writes the same data to two disks. However, the ability to use two disks simultaneously for read operations provides a performance advantage.

- `Low capacity` : The available storage space is half the total capacity of the disks in RAID 1 because the same data is stored on both disks.

- `Redundancy against disk failure` : In RAID 1, if one disk fails, the system can continue to operate because the data is available on the other disk. This allows the system to continue operating until the failed drive is replaced.

These features show that RAID 1 was created with disk and data security in mind.

Below is the distribution of data within the disk in a 2-disk RAID 1 structure:


![](images/module-528-014.png)

( `Image Source` : [www.thegeekstuff.com](http://www.thegeekstuff.com) )


#### RAID 5

RAID 5 is a level of RAID that stores data by striping and adding parity to three or more hard drives. It requires a minimum of three hard disks, but more disks can be used in larger configurations.

The main features of RAID 5 are:

`Use of parity:` RAID 5 uses a structure that includes data chunks and parities. Parities are derived from data chunks on other disks.

`Striping:` Stores data by dividing it into stripes across multiple disks. This allows reading and writing operations to occur in parallel, improving performance.

`Resistance against disk failure` : Provides resistance to disk failure. In the event of a disk failure, missing data can be reconstructed using parity.

`Medium performance:` RAID 5 provides an increase in read performance. However, it may reduce write performance due to parity calculations.

`Medium capacity:` RAID 5 increases available storage space by an amount equal to one disk capacity of the total disk capacity. For example, in a three-disk RAID 5 configuration, storage is increased by one disk capacity.

These characteristics indicate that RAID 5 is designed to provide a balance between performance benefits and data security.

Below is the distribution of data on the disks in a basic RAID 5 structure:


![](images/module-528-013.png)

( Image Source : www.thegeekstuff.com )


#### RAID 10

RAID 10 is a combination of RAID 1 and RAID 0. This structure uses mirroring and striping for storage. It requires at least four hard disks because each mirroring group has at least two disks.

The main features of RAID 10 are as follows:

`Resistance to disk failures:` RAID 10 provides resiliency against disk failures of each mirror group. In the event of a disk failure, data can be accessed from the other disk.

`Increased performance:` It provides performance increase in both read and write operations because data is stored in parallel through striping.

`High cost:` RAID 10 is more expensive than other RAID levels because it provides half the capacity of the available storage space.

RAID 10 is a structure that balances performance and data security and is usually preferred for high-performance applications.

Below is the distribution of data on the hard drive in a basic RAID 10 structure:


![](images/module-528-012.png)

( Image Source : www.thegeekstuff.com )


---
## Clustering

As part of business continuity, both systems and data should be backed up. The structures created for this purpose are commonly referred to as cluster architecture.

Cluster architecture is the systematic combination of multiple server systems by bringing them together for a single operation.

Although cluster architecture is used for different purposes, there are 2 basic ways to use it:

- Failover Cluster

- Load balancing

"Failover Cluster" is a clustering structure based on automatically disabling the primary system and activating a backup system in the event of a failure. Failover is used to ensure uninterrupted service in the event of a failure.

"Load balancing is used to balance the processing load between systems that provide high-capacity service, ensuring continuity. In these applications, an additional system called a "load balancer" is typically installed in front of the systems that need to be balanced.

The figure below shows a load balancing and Failover Cluster structure together:


![](images/module-528-011.png)

( Image Source : CISSP Official Guide)


In this cluster structure, the "Load Balancer" balances the intense level of access demands to web servers over the Internet.

DB1 and DB2 structures together constitute the Failover Cluster. Accordingly, even if a problem occurs in one of the 2 structures, the continuation of the service through the other is guaranteed.

In this section, important technical infrastructure applications that can be applied within the scope of business continuity have been explained.

In the next section, `Training, Testing and Maintenance` processes that will guarantee the validity of business continuity management will be introduced.


# Training, Testing and Maintenance
---

After planning for business continuity management and installing the necessary infrastructure, the next step is to ensure the continuity of the process. The 3 most basic components for this are training, testing and maintenance.


---
## Training

Training of relevant personnel is essential to the implementation of the Business Continuity Management Plan and the continuity of relevant systems.

This training should be systematic and tailored to the roles and needs of each stakeholder group.

- BCM team members should be trained in process management and organizational skills.

- Business units, especially IT teams, should receive the necessary training to manage their operations in accordance with business continuity requirements.

- Employees should receive awareness training on the basics of business continuity management and their responsibilities.


---
## Testing and Exercises

After the Business Continuity Management Plan is created and implemented, its effectiveness should be periodically tested. The most valid way to do this is through testing and exercising.

There is more than one valid way to test and exercise. Each approach has its advantages and disadvantages.

Information on valid test and exercise methods is provided below:


#### Read-Through Test

"Read-Through Test is the simplest and most basic test that should be performed within the framework of Business Continuity Management, but it is still very critical.

During the test, the prepared business continuity process documents are sent to and reviewed by the relevant parties.

The expected benefits are as follows:

- Makes key personnel aware of their responsibilities

- Allows parties to review plans for outdated information

- Ensures that parties are aware of changes and can suggest any necessary changes


#### Structured Walk-Through

In this type of test, also known as a "Tabletop Exercise", members of the BCM team and other relevant teams gather in a large conference room and role-play a business continuity disruption and/or disaster scenario.

The scenario may be one or more.

In response to the scenarios presented or instructed by the team leader, the relevant parties will present their response actions.

At the end of the test, the stakeholders should be able to measure their competencies and identify and address their gaps.


#### Simulation Test

Simulation testing is an advanced level of structured walkthrough testing. In simulation testing, scenarios are not just discussed on paper. The scenarios are played out in real life. In response, efforts are made to restore the affected systems or to start up alternative systems.


#### Parallel Test

The Parallel Test is one of the advanced tests for Business Continuity Management. In this test study, it is assumed that a disaster scenario occurs and the organization's main systems are disabled.

An attempt is made to run processes through alternate sites (Disaster Recovery Centers, etc.) or systems that have been prepared as part of the Business Continuity Management.

However, the primary sites and systems are not actually disrupted during this exercise.

Parallel testing requires extensive organization and high costs. Therefore, it cannot be used very often.


#### Full-Interruption Test

Full-interruption testing is the highest level of testing that can be used in business continuity and disaster management. It has essentially the same logic as parallel testing. On the other hand, in full disruption testing, the organization's main site and systems are completely disabled.

Full Disruption Testing is a very risky type of testing. A disruption during the test can cause significant operational and reputational damage.

However, in order to be prepared for real-world disaster scenarios, it should be implemented as part of the long-term planning of critical infrastructure organizations.


#### Comparison of Business Continuity Tests

The following is a comparison table of the tests that can be used as part of the business continuity process:


![](images/module-528-021.png)


---
## Maintenance

Business Continuity Management and its activities can be viewed as a dynamic process. Training activities, testing and incident results provide valuable information to the organization.

Therefore, the Business Continuity Management process and the documents describing it should be regularly updated according to the knowledge gained.

In addition, Business Continuity Management is expected to follow the Deming Cycle (PDCA, Plan-Do-Check-Act) to support continuous improvement.


![](images/module-528-020.png)

( `Image` `Source` : [www.investigationsquality.com](http://www.investigationsquality.com) )


This chapter focuses on the testing methods and exercises that can be used to successfully ensure business continuity. The next section will discuss `Business Continuity Guidelines` that can support the effective management of business continuity in organizations.


# Business Continuity Guidelines
---

Although business continuity is essential to information security, its importance cannot be limited to this aspect. Organizations can continue to operate at a basic level even if they are not very successful in the areas of “confidentiality” and “integrity” of the information security triad (CIA) mentioned earlier. However, without ensuring availability and related business continuity, even operational processes cannot function.

So we can say that all organizations take basic actions related to business continuity, although not in the form of a systematic approach, such as backing up important data and establishing clustering structures for critical systems.

Yet, to implement Business Continuity Management in an organization in a detailed and complete systematic way, it is useful to use international guides published in this field. In this process, you can either be inspired only by the relevant guides or apply all the requirements of one of them in detail and then improve the process through audits/certifications.

Below is a briefing on the most prominent guides in this field:


---
## NIST SP 800-34

"NIST SP 800-34: Contingency Planning Guide for Information Technology Systems" provides guidance on crisis contingency planning and business continuity for information technology systems.

The guide was developed by the National Institute of Standards and Technology (NIST). Although it is primarily used by federal agencies in the United States, it is also a guide that is considered and followed internationally.

The main features of NIST SP 800-34 are as follows:

`Objective:`This guide aims to ensure that information technology systems are prepared for, respond to, and recover from crises. This is critical to the continuous operation of an organization's information technology infrastructure and, therefore, business continuity.

`Scope:`NIST SP 800-34 details the business continuity planning processes. These processes include risk assessment, process identification, and the creation and testing of continuously updated business continuity plans.

`Business Continuity Planning:`The guide provides a step-by-step approach for organizations to develop and implement business continuity plans; such as planning, analysis, design, implementation, evaluation, and sustainability are discussed in detail.

`Risk Assessment:`Risk assessment and management are critical to developing business continuity plans for information technology systems. The guide elaborates on the risk management process and helps organizations determine their own risk profiles.

`Continuous Improvement:`NIST SP 800-34 recommends that organizations establish processes to periodically review, update, and improve their business continuity plans. This allows organizations to adapt to changing conditions and risks.


---
## ISO 22301

"ISO 22301: Business Continuity Management Systems - Requirements Standard is an international standard that specifies requirements for establishing, implementing, and maintaining business continuity management systems.

ISO 22301 identifies the key elements of business continuity management systems and guides organizations on the following topics:

`Business Continuity Policy:` Establishing a policy that specifies the organization's business continuity objectives and includes its commitments.

`Risk Assessment and Management:` Identifying and assessing potential risks and taking effective measures to address those risks.

`Business Continuity Planning and Implementation:` Establishing business continuity plans and making the plans operational.

`Improvement:` Implementing a continuous improvement process and regularly reviewing the organization's business continuity performance.

`Certification and Review:` Establishing business continuity management system documentation, certification processes, and periodic reviews.

The current version of the standard is available for purchase from ISO and its authorized platforms.

It is a standard published by ISO and is valid worldwide in this context.

The ISO 22301 standard may be required by authorities or stakeholders, depending on the scope of an organization's activities and the regulations to which it is subject.

In this case, organizations organize their business continuity management processes according to the requirements of the ISO 22301 standard, undergo audits, and receive certificates.


---
## Other Standards and Frameworks

Business Continuity is an important part of Information Security and IT Infrastructure Management. Therefore, standards and frameworks published in these areas provide a reference for business continuity management.

These standards and frameworks contain guiding requirements for organizations to establish business continuity successfully. Examples of these guides are listed below:


#### ISO 27001

`ISO 27001:` Information Security Management Systems specifies the requirements for establishing, implementing, and maintaining an Information Security Management System (ISMS). As part of this standard, there are essential requirements related to business continuity and disaster management.

Within the current ISO 27001 standard, business continuity is addressed under the following requirement headings, along with general information security management.

#### Information Security during Disruptions

It includes the requirements for determining the actions to be taken during a disruption affecting business continuity.

#### ICT readiness for Business Continuity

It includes the requirements for ensuring the continued functionality of information and communication technology infrastructures in terms of maintenance, capacity, and other requirements.


#### COBIT

COBIT (Control Objectives for Information and Related Technologies) is a comprehensive framework for information technology and business continuity management. In particular, it focuses on specific requirements related to business continuity. COBIT is a framework designed to enable organizations to effectively manage their information and technology assets. Business Continuity Management is one of the important topics addressed within this framework.

Some of the key principles and requirements of COBIT related to Business Continuity Management are as follows:

- `Establishing and Managing Business Continuity Management System:`Defines the management processes required to establish and maintain the business continuity management system.

- `Identifying and Analyzing Business Continuity Needs:`Includes the processes required to identify and analyze business continuity requirements.

- `Creating and Updating Business Continuity Plans:` Includes the processes required to create, update, and test business continuity plans.

- `Business Continuity Improvement and Implementation:`Includes the assessments required to continuously improve and implement business continuity management processes.

- `Monitoring and Reviewing Business Continuity Performance and Effectiveness:`Outlines the controls required to monitor and review the performance of business continuity plans and processes.


#### ITIL (Information Technology Infrastructure Library)

ITIL (Information Technology Infrastructure Library) is a framework of best practice guidelines for the management of information technology services. It defines and provides guidance for the service management processes of organizations that provide IT services.

Business Continuity is addressed in ITIL as an important component of IT Service Management processes. The following are examples of the business continuity requirements included in ITIL:

`Service Continuity Management:`ITIL guides organizations' processes for maintaining IT services and preparing for crisis situations. While this title includes Business Continuity Management, it also defines the steps necessary to ensure the sustainability of an organization's critical IT services.

`Risk Management:`ITIL focuses on risk management processes. It helps organizations identify, assess, and manage potential crisis situations.

`Emergency Management:`ITIL covers emergency management processes. These processes include the ability to respond quickly to unexpected events and ensure business continuity.

`Planning and Design:`ITIL focuses on the planning and design of IT services. In this context, the creation and design of business continuity plans is considered an important issue.

`Improvement:`One of the fundamental principles of ITIL is continuous improvement. Business Continuity processes and plans are reviewed and improved regularly.

This section identifies guidance that can contribute to the effective management of business continuity in organizations. This concludes the Business Continuity Management module.


# Business Continuity Management
---

<div style="width:100%;display:flex;flex-direction:column;gap:8px;min-height:635px;"><iframe src="https://app.letsdefend.io/gtbiodrbmpsl/quiz/business-continuity-management"style="flex:1;" frameBorder="0" allowfullscreen></iframe></div>


