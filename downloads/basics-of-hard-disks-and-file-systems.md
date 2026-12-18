<!-- htb-academy-module: 382 -->

# Introduction
---

In this section, we will learn about the structures and types of hard disks. First, let's understand what DFIR is and why it is important. Then, we can move on to hard disks, one of the most critical components of the entire DFIR process, along with how they work.

Cybersecurity has become more important than ever in our rapidly digitizing world, as it is responsible for protecting information technologies and network infrastructures, ensuring the privacy of personal data, and safeguarding corporate secrets and assets. It has grown into a complex and multifaceted field that affects not only individuals but also businesses, governments, and society as a whole. This broad scope places increasing responsibility on cybersecurity professionals, positioning them among today's most valuable professionals.

Digital Forensics and Incident Response (DFIR) is a critical part of cyber security. DFIR involves determining the extent of damage after cyber-attacks and security breaches, uncovering how the attack occurred, who the attacker is, and how to remediate affected systems and prevent similar attacks in the future. This process requires detailed technical analysis, intensive research, and strong teamwork. DFIR specialists need to be able to collect, analyze, and report digital evidence, understand complex cyber incidents, and use this information to develop defensive strategies.


![](images/module-382-002.png)


The importance of cybersecurity and DFIR should be assessed not only technologically, but also in legal, ethical, and societal terms. The scope and significance of these fields are further enhanced by issues such as the protection of personal data, the security of financial transactions, and the sustainability of critical infrastructure. Training and specializing in cybersecurity and DFIR is therefore an emerging career path.

Training and continuous learning underpin expertise in these dynamic fields. Succeeding in this field requires staying current with a wide range of knowledge and skills, from basic hard drive and file system concepts to advanced cyber threat analysis. This training is designed to provide a solid foundation for your cyber security and DFIR journey.


---
## What is DFIR(Digital Forensics and Incident Response) ?


![](images/module-382-001.png)


DFIR encompasses disciplines related to cyber incident response and digital crime investigation. Digital forensics includes the processes for collecting, examining, and preserving evidence related to cybercrime, attacks, and security breaches. Incident Response is the process of responding to a detected security breach, isolating the incident, and quickly recovering systems. DFIR experts determine the extent of the damage, uncover the source of the attack, and provide critical information to prevent future incidents.

The rise of cybercrime and related security threats poses serious risks to both individuals and organizations. Incidents such as ransomware attacks, data breaches, identity theft, and financial fraud have increased the importance of cybersecurity and DFIR professionals as these professionals play a critical role in quickly detecting, analyzing, and responding to threats. They are also essential in implementing the necessary measures to prevent future attacks. In addition, hard disks and file systems are of the utmost importance in DFIR operations, as a significant portion of the information required during DFIR processes is stored on these devices.


---
## The Importance of Disks and File Systems for DFIR

Hard drives and file systems are the foundation of a computer's data storage and access mechanisms. For DFIR specialists, these systems are like mines where they can find evidence of criminal activity. Every file operation, user action and system interaction leaves traces on the disc. These traces provide valuable data that can be obtained and analyzed during digital forensic investigations. It is important to remember that attackers often manipulate or corrupt this data to hide their tracks. Therefore, it is important for a DFIR specialist to understand the types of hard disks and file systems and to anticipate how to act when necessary.


#### Data Storage and Organization

Disks and file systems dictate how data is stored and organized on digital devices. Digital Forensics analysts must thoroughly understand these structures to find evidence.


#### Recovery of Deleted Data

Deleted files are often not completely erased from the disk; rather, the pointers to the files are removed from the file system. Digital Forensics experts can recover such deleted data by examining the file system's metadata.


#### Timestamps and User Activities

File systems record the creation, modification, and access times of files. These records are crucial for determining the timeframe of the crime and user activities.


#### Analysis of Hidden and Encrypted Data

Some file systems can encrypt data. Digital Forensics experts must understand the encryption mechanisms of the file system to analyze and access encrypted data.


#### System Logs and Operating System Artifacts

System logs and other artifacts generated by operating systems and applications are typically stored within file systems, providing valuable insights into device usage and the chronology of events.


#### Cross-Platform Compatibility

Different devices and operating systems utilize various file systems. Digital Forensics experts must be capable of working compatibility across multiple file systems.

Disks and file systems are fundamental components of digital forensics work. A comprehensive understanding of these systems is essential for effectively collecting, analyzing, and presenting crime-related data. Digital forensics analysts play a crucial role in solving crimes and ensuring justice is served by accurately examining the data stored on disks and file systems. Thus, expertise in disks and file systems is vital for success in digital forensics.

In this section, we discussed DFIR and its importance for disks and file systems. The next section will cover `Basics of Hard Disks`.


# Basics of Hard Disks
---

## Structure and Operating Principles of SSDs

SSDs store data using NAND-based flash memory which electronically retains data without the need to write it to a magnetic medium. This provides SSDs with several significant advantages:

`Speed:` SSDs offer much faster data access times than mechanical disks. This results in noticeable improvements, especially in loading times for operating systems and applications.

`Durability:` SSDs have no moving parts, making them more resilient to physical shocks.

`Silent Operation:` Unlike mechanical disks, SSDs operate silently due to the absence of moving parts.

`Low Power Consumption:` SSDs consume less energy, which helps extend battery life, especially in portable devices.

However, SSDs also have limitations and disadvantages:

`Write Wear:` Flash memory cells have a limited number of write-erase cycles, which theoretically limits the lifespan of an SSD.

`Cost:` The cost per gigabyte is generally higher compared to mechanical disks.


![](images/module-382-004.png)


---
## Structure and Operating Principles of Mechanical Disks

Mechanical disks record data onto magnetically coated spinning platters. Data is written to and read from these platters using read/write heads. Some key advantages of HDDs include:

`High Storage Capacity:` Mechanical disks offer terabytes of storage space, which is generally more cost-effective compared to SSDs.

`Cost-Effectiveness:` With a low cost per gigabyte, it provides a cost-effective solution for large data storage needs.

The disadvantages of mechanical disks include:

`Slower Access Times:` Data access times are slower compared to SSDs.

`Sensitivity to Shocks:` Its moving parts increase vulnerability to physical shocks.


---
## Importance of SSDs in DFIR Applications

Understanding data storage technologies is critical in the field of DFIR. SSDs and HDDs leave different traces and pose different challenges in data recovery techniques.


#### Data Recovery from SSDs

SSDs often use the "TRIM" command when deleting data, which results in the irreversible removal of the SSD data, creating a challenge for digital forensics analysis as it becomes nearly impossible to recover data once it has been erased.

SSDs use NAND flash memory and contain no moving parts. They have unique characteristics that affect the data recovery process.


#### TRIM Command and Erasing Data

In SSDs, the TRIM command allows the operating system to immediately remove deleted data from flash memory blocks. This process is critical to maintaining the SSD's write performance. However, as mentioned above, the TRIM command erases data and presents a significant challenge for digital forensics analysis and data recovery.


#### Wear Leveling

SSDs employ a process called wear leveling which ensures that data is evenly written across physical memory cells, extending the SSD's lifespan. However, this process causes data to be distributed in a physically unpredictable manner, complicating data recovery efforts.


#### Data Recovery Challenges

Recovering data from SSDs is technically more difficult than recovering data from mechanical discs. The amount of data that can be recovered is limited by wear leveling and the TRIM command. In addition, cell wear in SSDs can lead to data loss over time.


---
## Data Recovery from Mechanical Disks

In mechanical disks, deleted files are not immediately removed physically; instead, the space where the file resides is marked as available for reuse. This enables digital forensics specialists to recover deleted data more easily.

Mechanical disks write data onto magnetically coated spinning platters. In terms of data recovery, HDDs offer several advantages:


#### Data Deletion Process

When data is deleted from mechanical disks, it is not physically removed from the disk immediately; only the reference in the file system is deleted. As long as new data is not written over the deleted data, it remains recoverable.


#### Forensic Advantages

The physical structure of HDDs also provides advantages in digital forensics analysis and data recovery processes. Deleted or damaged files can be relatively easier to recover using specialized software. Furthermore, mechanical failures in HDDs often show signs of physical damage, aiding in diagnosing the issue.


#### Data Recovery Process

Data recovery from mechanical disks varies based on the type of physical damage. Logical damages can often be resolved using software tools, while physical damages may require more complex hardware interventions.


![](images/module-382-003.png)


---
## Data Recovery Processes

The processes for recovering data from SSDs and mechanical (HDD) disks differ significantly due to these two storage technologies' physical structures and operating principles. Data recovery operations from both environments are complex and require specialized software and hardware tools.

The fundamental differences and technical details required for data recovery operations from SSDs and HDDs are outlined below.


#### Data Recovery from Mechanical Disks (HDDs)

#### Physical Structure and Recovery Challenges

HDDs have moving read/write heads that write to and read from magnetic platters. Data loss can occur due to physical damage (platter scratches, motor failures), logical errors (accidental deletion, formatting), or software faults.

In cases of physical damage, recovery must be performed in cleanroom environments using specialized equipment.

#### Recovery Software and Hardware

- `Software:` Tools like TestDisk, Recuva, R-Studio, and EaseUS Data Recovery Wizard can be used to recover accidentally deleted files, corrupted partitions, or formatted disks.

- `Hardware:` For recovery operations, industry imaging tools like DeepSpar Disk Imager, cleanroom conditions, and micro-surgical tools may be required.


#### Data Recovery from SSD

#### Physical Structure and Recovery Challenges

SSDs are electronic devices that record data onto NAND flash memory chips. Data loss may occur due to NAND wear, electronic failures, or logical errors.

The TRIM command helps maintain the performance and lifespan of SSDs because SSDs store data in flash memory cells, which have a limited number of write cycles. The TRIM command informs the operating system which data blocks are no longer in use, allowing the SSD to clear marks from these blocks. This reduces the time spent on finding free space and noticeably improves writing performance. Moreover, it eliminates the need to rewrite over unused data blocks, extending the SSD's lifespan. Finally, when data is deleted, there is no need for physical erasure on the SSD, speeding up the file deletion process.

However, one disadvantage of this advantage is that the activation of the TRIM command allows new data to be quickly written over deleted data, complicating the recovery process.

#### Recovery Software and Hardware

- `Software:` Recovery from SSDs requires software that uses specialized algorithms. For example, Stellar Data Recovery and Ontrack EasyRecovery consider the characteristics of NAND flash memory and the effects of the TRIM command.

- `Hardware:` SSD recovery processes may involve repairing electronic components or directly reading NAND flash memory chips. Therefore, specialized hardware such as NAND readers, memory chip removers, and electronic repair kits may be necessary.


---
## General Differences and Considerations

#### Recovery Processes

Data recovery from HDDs typically focuses on mechanical and logical errors, while data recovery from SSDs concentrates more on electronic and logical errors.

#### Risk of Data Loss

When the TRIM command is active in SSDs, recovering deleted data can become nearly impossible. In contrast, in HDDs, deleted data is generally recoverable unless new data has been written over it.

#### Professional Help

In both cases, especially when physical damage is involved, data recovery operations should be carried out by professional service providers.

The data recovery process can vary significantly depending on the characteristics of the storage technology used and the type of damage. Therefore, conducting a detailed analysis and seeking professional help is essential when it comes to recovering valuable data.


---
## Conclusion

There are significant differences in data recovery processes between SSD and HDD technologies. SSDs offer advantages in performance and durability, but data recovery and digital forensics analysis can be more difficult and sometimes impossible. Mechanical disks can be more suitable for data recovery and digital forensics investigations but have disadvantages such as slower performance and lower resistance to physical shocks.

A thorough understanding of both types of storage is essential for effective digital forensics analysis and data recovery.

In this section of the module, we have discussed the structure and operating principles of HDDs and SSDs, their importance in DFIR applications, data recovery processes and key considerations. The next section of the module will cover `Windows File System Fundamentals`.


# Windows File System Fundamentals
---

Windows operating systems utilize several different file systems for data storage and management. These file systems define how data is stored, organized, and accessed. The most commonly used Windows file systems are FAT32, NTFS, and exFAT. Each of these file systems has unique advantages, disadvantages, and use cases. In this section, we will cover the fundamentals of Windows file systems and their importance in DFIR (Digital Forensics and Incident Response) applications.


---
## FAT32 File System


![](images/module-382-011.png)


FAT32 stands for "File Allocation Table 32" and is one of the older file systems. It remains popular due to its wide compatibility with a range of devices. Introduced in 1996 with Windows 95 OSR2, FAT32 replaced FAT16 and was designed to support larger disk partitions and files. The technical structure and operating principles of FAT32 encompass several key features in the data storage and access processes.


---
## Basic Structure of FAT32


![](images/module-382-010.png)


#### Cluster Size and Capacity

FAT32 stores data in units called "clusters." The cluster size typically varies depending on the disk size, ranging from 4 KB (kilobytes) to 32 KB. The FAT32 file system theoretically supports 2^32 clusters, but operating system limitations often reduce this number to 2^28. This makes FAT32's maximum partition size approximately 8 TB (terabytes), although, in practice, this limit is usually lower.


#### File Allocation Table (FAT)

The FAT is the core of FAT32 and serves as the heart of the filesystem. It contains a set of information for each file or folder, indicating the location of the file on the drive. The FAT keeps track of where file fragments are placed on the disk, allowing the operating system to seamlessly access and reassemble files, even if they are physically scattered. In other words, FAT allows files to be written to disk in pieces while retaining information about where those pieces are stored.


#### Root Directory

In FAT32, the root directory can be anywhere on the disk, rather than a fixed location, and its size is dynamic. In contrast, FAT16 has a limit on the number of files and folders that can be in the root directory.


---
## Operational Principles of FAT32


#### Data Storage

When a file is saved, the operating system seeks out free clusters of the appropriate size and writes the file's contents to them. The location of each part of the file is recorded in the FAT. If a file spans several clusters, the FAT keeps track of the order in which the file fragments appear on the disc.


#### File Access

When accessing a file, the operating system first checks the FAT for the file's start cluster location and then follows the FAT chain to read the entire file.


#### Deleting

When a file is deleted from a FAT32 file system, the operating system marks the space occupied by the file on the FAT as free, meaning that these clusters can be used for new data. However, this process does not physically erase the contents of the file from the disk; it simply makes the space available for overwriting. This feature is a significant advantage in data recovery and digital forensics operations.


---
## Advantages of FAT32

- Broad device support and compatibility.

- Low system resource usage due to its simple structure.


---
## Disadvantages of FAT32

- Maximum file size limit of 4GB.

- Maximum partition size limited to 8TB.

- Data security and recovery features are not as advanced as NTFS.


---
## NTFS File System

NTFS stands for "New Technology File System" and was developed by Microsoft for Windows NT and later versions. With its advanced features and performance, it is the preferred file system in modern Windows environments. Focusing on performance, security, and data integrity, NTFS has a more complex structure than FAT32, designed to meet the advanced needs of modern computer systems.


---
## Basic Structure of NTFS


![](images/module-382-009.png)


#### MFT (Master File Table)

At the heart of NTFS is the MFT, which contains a record for every file and folder in the file system. The MFT stores the metadata of files and folders, including file names, creation dates, permissions, and physical locations. Each MFT entry consists of attributes that contain information about the contents of the file or folder.


#### Attributes

NTFS uses attributes to store information about files and folders, including file names, file sizes, timestamps, and security information (permissions). Attributes provide important information about how files and folders are stored, protected, and accessed.

The attributes are as follows:


![](images/module-382-008.png)

( Image Source : https://learn.microsoft.com/en-us/openspecs/windows_protocols/ms-fscc/a82e9105-2405-4e37-b2c3-28c773902d85 )


These attributes also store a lot of information on their own. For example, the $SECURITY_DESCRIPTOR attribute holds the following information.

- `Owner` : The user or group that owns the file or folder.

- `Group` : The user or group with default access permissions for the file or folder.

- `DACL (Discretionary Access Control List)` : A list defining access permissions for specific users and groups.

- `SACL (System Access Control List)` : A list defining access permissions for the operating system and other system components.

- `Inherited Permissions` : Permissions that are automatically applied to subfolders and files.


#### Journaling

NTFS uses journaling to recover the file system in the event of a system crash or power failure. This feature preserves data integrity by keeping a record of changes so that they can be rolled back or completed if the system stops unexpectedly.


#### Security and Permissions

NTFS provides complex security permissions for files and folders. Users and groups can be managed separately with read, write, execute, and special permissions, enhancing file-level security and helping to protect sensitive data.


#### Compression and Encryption

NTFS supports the compression and encryption of files and folders on disk. These features can be used not only to save storage space but also to protect data privacy.


---
## Advantages of NTFS

- Supports large file and partition sizes.

- Provides enhanced data protection with file permissions and security features.

- Includes features that optimize disk usage and maintain data integrity (e.g., compression, encryption, journaling).


---
## Disadvantages of NTFS

- It's more complex structure compared to FAT32 can lead to incompatibility with some older operating systems and hardware.

- May use more system resources.


---
## exFAT File System

exFAT (Extended File Allocation Table) was developed by Microsoft specifically for portable storage devices like flash drives and SD cards. It was designed to overcome the limitations of FAT32 and incorporate some of the features NTFS offers in portable storage environments. exFAT supports large files, offers better storage management, and is compatible with a wider range of devices.


---
## Structure of the exFAT File System


![](images/module-382-007.png)


#### File Allocation Table (FAT)

exFAT uses a file allocation table, but it has been extended to support larger files and partition sizes compared to FAT32, allowing exFAT to store files larger than 4 GB and permitting much larger partition sizes.


#### 64-bit Addressing

exFAT uses 64-bit addressing to determine the locations of files and folders on the disk. It theoretically supports file and partition sizes of up to 16 exbibytes (approximately 16 billion GiB), providing significant room for future storage needs.


#### Free Space Allocation Table

exFAT uses a free space allocation table to manage free space on the disk. It allows the file system to manage free space more efficiently and allocate room for large files.


#### Directory Chaining

exFAT stores directory records using a chaining method, eliminating directory size limits and allowing efficient management of large directories containing many files and folders.


---
## Operational Principles of the exFAT File System


![](images/module-382-006.png)


#### Data Storage

exFAT employs a cluster-based method for storing files and metadata. The file system dynamically allocates clusters on the disk to store files and folders, allowing for more efficient use of storage space and optimizing free space on the disk.


#### File Access

When a user wants to access a file, the file system first locates the starting cluster of the file. It then follows the chain of clusters, providing fast and efficient access to files regardless of their physical location on disk.


#### Deleting and Overwriting

When a file is deleted in the exFAT file system, the system frees the corresponding cluster chain and marks these clusters as free space. This allows the deleted files to be replaced by new data. However, the contents of the deleted files are not physically erased from the hard drive and may still be recoverable with the appropriate tools.


---
## Advantages of exFAT

- Eliminates the 4 GB file size limitation of FAT32.

- Provides wide device support due to its simple structure.


---
## Disadvantages of exFAT

- Lacks advanced data protection features compared to NTFS.


---
## Comparison Table of File Systems

Here’s a comparison of the key features of FAT32, NTFS, and exFAT file systems:


![](images/module-382-005.png)


---
## Conclusion

Understanding file systems is critical for DFIR professionals, especially in digital forensics investigations. NTFS, especially in Windows environments, contains rich metadata such as file permissions, ownership information, and data access logs. The journaling feature of NTFS records changes to the file system, making it a valuable resource in digital forensics investigations of deleted or modified files.

FAT32 and exFAT have simpler structures and are widely used in portable storage devices due to their wide compatibility. Digital forensics analysis of these file systems typically focuses on recovering deleted files and examining file access timestamps.

Each Windows file system has unique characteristics that play a significant role in shaping the strategies of DFIR professionals in data recovery, digital forensics analysis and incident response. A thorough understanding of these file systems is essential for effective digital forensics investigation and intervention.

This section covered the structure, operating principles, advantages, disadvantages, characteristics, and importance of the FAT32, NTFS, and exFAT file systems to DFIR. The next section of the module discusses `Basics of *nix File Systems`.


# Basics of *nix File Systems
---

In this section, we will examine the file systems associated with Linux and its derivatives, which are commonly used in many places, from our computers to televisions, from our mobile phones to our cars.


![](images/module-382-016.png)


Unix/Linux operating systems support various file systems, each offering different features in terms of data storage, management, and access mechanisms. These file systems are designed based on needs for performance, security, data integrity, and flexibility. In this section of the module and the next, we will detail some fundamental file systems commonly used under Unix/Linux and their features.


---
## What is Journaling?

Before discussing file systems commonly used in Linux environments, we need to understand the `journaling` feature, which is one of the most fundamental expectations of a file system today.

The journaling process starts by recording changes to the file system in a log. This log is stored in a separate area of the disk. In the event of a system crash, when the system is restarted, the file system checks the log to identify any incomplete transactions. It can then use this information to revert the file system to its last stable state. This process preserves the integrity of the file system and minimizes data loss.

The key features that make journaling important can be summarized as follows:

`Data integrity and reliability:` Maintains the consistency of the file system after unexpected events such as system crashes and power failures.

`Fast system recovery:` With journaling, recovery from a file system crash is much faster. Using the log information, the file system can be quickly restored to its last consistent state.

`Reduced risk of data loss:` Journaling minimizes the risk of data loss because all changes are logged first.


---
## Extended File System (EXT) Family


#### EXT2

The first extended file system for Linux, EXT2 is reliable but lacks some modern features (such as journaling). It is still preferred for simple storage tasks requiring low latency.


#### EXT3

An improved version of EXT2, EXT3 enhances data integrity and system recovery processes with journaling. It gained popularity due to its backward compatibility.


#### EXT4

An advanced version of EXT3, EXT4 offers larger file and partition sizes, improved logging, delayed allocation, and numerous performance enhancements. It is considered the default file system in modern Linux distributions.


![](images/module-382-015.png)


The comparison table for EXT file systems is as follows:


![](images/module-382-014.png)


---
## ReiserFS


![](images/module-382-013.png)


ReiserFS, first released for Linux in 2001, is a journaling file system known for its efficient management of small files and large numbers of files. Its design aims to make better use of disk space and increase the speed of file system operations. While ReiserFS was a popular choice in Linux distributions for a long time, the legal problems surrounding its developer, Hans Reiser, and the slowdown in its maintenance and development have led many Linux distributions to switch to alternatives such as EXT4. However, ReiserFS is still used in some systems, particularly for specific use cases.


---
## Btrfs (B-Tree File System)


![](images/module-382-012.png)


Btrfs is designed for managing large storage spaces, maintaining data integrity, and providing easily scalable storage solutions. It features snapshotting, data backup and recovery, dynamic volume management, and data compression, making it particularly suitable for enterprise environments with large data storage requirements. Btrfs operates using the B-Tree algorithm, which is a self-balancing tree data structure used for storing and managing ordered data.


#### Key Structure and Features of Btrfs

#### Copy-on-Write (CoW)

Btrfs uses a CoW mechanism to manage data and metadata. It means that changes to files or blocks are made by first creating a copy in a new location before overwriting. This approach enhances data integrity and simplifies snapshot creation.

#### B-Tree Structure

Metadata is stored in a B-Tree structure. This structure ensures rapid and efficient file system operations, high performance on large datasets, and maintains performance when the file system scales.

#### Snapshot and Cloning

Btrfs supports creating snapshots at the file system level and cloning files or directories. Snapshots provide a frozen copy of the file system at a specific point in time for quick backups of important data.

#### Checksums for Data and Metadata

Btrfs uses checksums for both data and metadata, continuously verifying the integrity of stored data and detecting potential corruption.

#### Dynamic Inode Allocation

Btrfs dynamically allocates inodes (identifiers for file system objects), meaning there is no limit to the number of inodes on the file system.

#### Multiple Device Support

Btrfs can combine multiple storage devices into a single file system, allowing for direct management of RAID-like configurations.


#### Advantages of Btrfs

- `Flexibility and Scalability: Btrfs can dynamically manage storage space and expand as needed.`

- `Enhanced Security: It provides comprehensive mechanisms to maintain data integrity and protect against potential corruption.`

- `Effective Storage Management: Thanks to CoW and B-Tree structure, it uses storage space efficiently and provides high performance even in large systems.`

- `Backup and Recovery: Easy snapshot creation and cloning features simplify data backup and recovery operations.`


#### Use Cases of Btrfs

Btrfs is ideal for applications requiring a high level of data integrity and flexible storage management, such as large-scale servers, storage area networks (SANs), network-attached storage (NAS), and cloud storage systems. It continues to evolve in the Linux world, offering innovative features. However, it’s essential to evaluate whether it’s suitable for a case and environment, as its complexity and certain features may require simpler alternatives in some situations.


---
## ZFS (Z File System)

ZFS provides high storage capacity, robust data integrity controls, data compression, fault tolerance, and snapshotting features. It combines a unique file system and logical volume manager, offering a storage solution that goes beyond conventional file systems. It is particularly designed for large data centers and storage networks.


#### Key Structures and Features of ZFS

#### Pooled Storage

ZFS manages storage space as combined storage pools rather than traditional partitions or logical units, allowing for more flexible and efficient management.

#### Copy-on-Write (CoW)

ZFS also uses the CoW mechanism to maintain data integrity. When a file is modified, it is written to a new block and references to the old data are updated, helping to prevent data corruption and conflict.

#### Checksums and Self-Healing

ZFS calculates a checksum for each block to protect both data and metadata. It ensures continuous verification and correction of errors in the file system by automatically using a copy to repair the data (self-healing) if corruption is detected.

#### Snapshot and Cloning

ZFS can create snapshots of the file system at any point in time, allowing for data recovery and cloning without loss of data.

#### Dynamic Striping

ZFS dynamically distributes data across multiple disks, optimizing capacity and performance across all disks in the storage pool.

#### RAID-Z

ZFS's customized RAID implementation provides data protection features of traditional RAID levels while avoiding the "write hole" problem. RAID-Z protects against single or multiple disk failures, maintaining data integrity.

#### Compression and Deduplication

ZFS supports compression and deduplication to enhance storage efficiency, reducing the amount of data on disk and lowering storage costs.


#### Advantages of ZFS

- `High Data Integrity` : Thanks to checksums and self-healing features, ZFS continuously maintains data integrity and automatically corrects potential errors.

- `Flexible Storage Management` : The pooled storage model simplifies resource management and eases expansion.

- `Enhanced Data Protection` : RAID-Z protects against disk failures, offering more reliable data protection than traditional RAID solutions.

- `Effective Storage Usage` : Compression and deduplication maximize the efficiency of storage space.


#### Use Cases of ZFS

ZFS is ideal for large data centers, cloud storage services, backup and archiving systems, and applications that require a high level of reliability and data integrity. It is also preferred for servers storing large multimedia files and high-performance scientific computing environments. Designed to meet modern storage needs with advanced features and robust architecture, ZFS requires sufficient hardware resources and proper system configuration to fully leverage all its capabilities.

This section discussed the concept of journaling, file systems of the EXT family, the ReiserFS file system, the Btrfs file system, the ZFS file system, and their features. In the next section, we will explain `Basics of *nix Filesystems - 2` ," which continues from where we left off here.


# Basics of *nix Filesystems - 2
---

## XFS

XFS is a high-performance file system designed for large-scale operating systems. Developed by Silicon Graphics, Inc. (SGI) in the 1990s for the IRIX operating system and subsequently ported to Linux, XFS is distinguished by its capacity to support large files, high storage capacity, and scalability. Additionally, it is renowned for its efficient metadata management and advanced journaling mechanisms.


#### Key Structures and Features of XFS


![](images/module-382-020.png)


#### Separate Metadata Storage

XFS stores data and metadata separately, allowing for faster access and management of metadata. This feature enhances performance, especially in large file systems.

#### Journaling

XFS has an advanced journaling system to maintain file system integrity. This system reduces the risk of data loss and allows for rapid recovery after system crashes. It only records metadata changes, which does not affect the performance of data writing operations.

#### Allocation Groups

XFS divides the file system into multiple sections known as allocation groups. Each allocation group can be managed independently, improving the performance of simultaneous read and write operations.

#### Delayed Allocation

XFS uses a delayed allocation strategy to optimize data-writing operations. This strategy allows data to be placed more efficiently on disk, thus optimizing disk space usage.

#### Extent-based Allocation

The XFS file system employs a method of storing files as contiguous blocks of disk space, referred to as "extents." This approach mitigates the issue of file fragmentation and facilitates the efficient management of large files.


#### Advantages of XFS

- `High Performance and Scalability:` XFS offers high performance for managing large files and file systems. It can support petabyte-scale storage systems as well.

- `Reliability and Data Integrity:` The advanced journaling feature helps maintain data integrity and allows for quick file system recovery after crashes.

- `Efficient Storage Management:` The features of delayed allocation and extent-based allocation enable more efficient use of disk space and reduce file fragmentation issues.


#### Use Cases of XFS

XFS is the optimal choice for applications that necessitate high performance and accommodate substantial data volumes. It is the preferred option in domains such as video production, scientific calculations, and big data analysis. Consequently, it is frequently deployed in large-scale file servers and data centers. The extensibility and performance of XFS have contributed to its prevalence in Linux-based systems. However, before utilizing any file system, it is essential to evaluate its suitability for one's needs and hardware configuration.


---
## SquashFS


![](images/module-382-019.png)


SquashFS is designed as a read-only, compressed file system, primarily used for live Linux distributions, embedded systems, and application packaging. Due to its high compression ratio and efficiency, it is preferred for saving disk space and enhancing read speeds. SquashFS is suitable for hard drives, USB drives, and even network-accessible file systems.


#### Key Structure and Features of SquashFS

#### High Compression Ratio

SquashFS supports various compression algorithms like LZMA, LZO, Gzip, and XZ. This allows the file system to be compressed to the smallest possible size, saving disk space.

#### Read-Only

SquashFS is a read-only file system, meaning that once its content is created, it cannot be altered, making it ideal for use in live systems and embedded devices.

#### Block-based Deduplication

SquashFS optimizes storage space further by storing similar data blocks within the file system as a single copy.

#### Random Access

SquashFS provides random access to compressed data, enabling quick access to specific files and directories.

#### Immutable File System

The SquashFS file system is immutable, meaning that its content cannot be changed after creation. This preserves the integrity of the file system and enhances security.


#### Advantages of SquashFS

- `Space Saving:` Thanks to its high compression ratio, SquashFS significantly saves disk space.

- `High Performance:` The reading speed is generally enhanced due to the faster reading of compressed data from storage devices.

- `Portability and Ease of Distribution:` SquashFS file systems are excellent for live CDs/DVDs, USB drives, and network-bootable systems.

- `Security and Integrity:` The immutability of the file system helps maintain system integrity and prevents malicious software from altering the system.


#### Use Cases of SquashFS

#### Live Linux Distributions

SquashFS is commonly used in live Linux distributions, where the system is stored in a single compressed file system and loaded into memory during use.

#### Embedded Systems

In embedded devices, the limited storage space and high read speed requirements make SquashFS an ideal option.

#### Application Packaging

Applications and their dependencies can be packaged within SquashFS, facilitating easy distribution and execution across different systems.


---
## Tmpfs

Tmpfs is a file system that provides fast data storage and access by keeping data in RAM or swap space, eliminating disk access. It is particularly ideal for storing temporary files and applications that require high speed.


#### Key Features of Tmpfs

`Memory-Based:` Tmpfs directly stores content in system memory or, when necessary, in swap space, providing extremely fast access times as physical disk access is not required.

`Dynamic Sizing:` Tmpfs adjusts the amount of memory used based on needs. It can grow or shrink as required, but a maximum size limit can be configured.

`Temporary Storage:` Data stored on tmpfs is not persistent. It is deleted when the system is rebooted or when the tmpfs is unmounted, making it an ideal environment for temporary files.

`Flexible Use:` Tmpfs can be utilized in directories like “/tmp”, “/var/tmp”, or “/dev/shm”, or for application-specific data storage, allowing applications to process temporary data quickly.


#### Use Cases of Tmpfs

`Temporary File Storage:` It is used for storing temporary files in directories such as “/tmp” and “/var/tmp”, and enables applications or system processes to read and write temporary data quickly.

`Application Caching:` Applications can store runtime or cache data on tmpfs, avoiding delays caused by disk-based I/O operations.

`System Performance:` Memory-based file systems like “/dev/shm” are employed for inter-process communication (IPC), which can enhance system performance.


#### Advantages of Tmpfs

- `High Performance:` Memory-based storage offers much faster access times compared to physical disks.

- `Flexibility:` Tmpfs size can be dynamically adjusted according to the amount of memory needed.

- `Convenience:` Ideal for managing temporary files and caches, particularly when permanent storage is not required.


#### Disadvantages of Tmpfs

- `Limited Storage Space:` Usage of tmpfs is confined to the limits of system memory and available swap space.

- `Lack of Persistence:` Data in tmpfs is lost when the system is rebooted, making it unsuitable for permanent storage.

Tmpfs is an excellent solution for temporary file storage and applications requiring quick data access in Linux systems. However, its use should be carefully planned, and alternative methods should be considered for permanent data storage needs.


---
## Conclusion


![](images/module-382-018.png)


Each file system is designed for specific needs and use cases in Linux/Unix environments. The choice of file system depends on factors like system performance, storage requirements, data integrity, and ease of management. Understanding and correctly utilizing these file systems is an important skill for system administrators and developers.

The figure below provides a clear comparison of the most commonly used file systems in Linux:


![](images/module-382-017.png)


The modular nature of Linux and its ecosystem of many developers support a wide variety of file systems that serve different purposes and features. Additionally, it is important to remember that multiple file systems may be in use simultaneously on a running Linux system. Therefore, during a DFIR analysis, you should first examine the existing disks and file systems and plan operations specific to each file system.


# Basics of Hard Disks and File Systems
---

<div style="width:100%;display:flex;flex-direction:column;gap:8px;min-height:635px;"><iframe src="https://app.letsdefend.io/gtbiodrbmpsl/quiz/basics-of-hard-disks-and-file-systems"style="flex:1;" frameBorder="0" allowfullscreen></iframe></div>


