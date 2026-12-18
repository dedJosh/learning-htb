<!-- htb-academy-module: 413 -->

# Introduction to Data Recovery
---

Today's technology constantly generates, processes and stores data. The volume of this data grows over time, and the technologies used become increasingly dependent on it. As a result, data protection has become more critical than ever. Data security is a key concern because potential data loss can disrupt technology operations. As technology advances, the importance of "data recovery" has become critical in preventing data loss and ensuring data security.

This module will cover how to store, process and erase data. It will also cover the requirements of digital forensics, how data recovery and data carving are performed and the precautions to be taken during these processes.

The module will also include a discussion of the advantages of file systems and file structures for data recovery and digital forensics, and how these advantages can be used effectively. Practical applications of these concepts will also be explored.


# Digital Forensics and Data Recovery
---

This module will detail the processes involved in recovering data, including the tools used and how they work. We will perform step-by-step data recovery and data carving operations. This will allow you to observe the process of detecting and recovering data. In addition, by learning about the features and principles of each tool, you will gain a deeper understanding of data recovery.

Data recovery first requires a storage device. Although it is possible to recover directly from the media, doing so is not recommended. Instead, it is far more sensible to make a copy of the storage device and then perform the data recovery operations on the copy of the device. Working directly on the original storage device may result in data corruption or irreversible data loss due to errors made during the process.

For these reasons, it is essential to create an image of the storage device. Imaging is the process of creating a bit-wise copy of the device. In digital forensics and data recovery, creating an image is always the first step.

In this section, we need a storage device that we can use to recover data from. For our purposes, a USB storage device is appropriate.

To show how far back the records go, we will use the oldest USB device available. We are then going to carry out the necessary steps to create an image of the USB drive. For this, we must first locate the USB on our Linux machine.

We will now image the USB device. To do this, we will first use the “fdisk” command to view the partition tables of the mounted discs:

```txt
sudo fdisk -l
```

![](images/module-413-001.png)


In the output, we can see that our USB device has a FAT16 file system. It has a single partition and is 1GB in size.

To create a raw image of the USB, use the following “dd”

command:

```shell
sudo dd if=/dev/sdb1 of=usb_image.dd bs=512 conv=noerror,sync
```

![](images/module-413-005.png)


An image file named `usb_image.dd` will be created as a result of this command.


---
## Why prefer RAW images?

In the previous section we created an image file in RAW format. You might ask, why a RAW file? Let's first look at the FAT file system and then discuss why we should prefer RAW images.


![](images/module-413-004.png)

(Image Source: https://www.ntfs.com/fat-allocation.htm )


- Unused (0x0000)

- Bad cluster (0xFFF7)

- Last cluster in a file (0xFFF8-0xFFFF)

The FAT file system uses a linked list-like data structure to store files. Each data cluster contains an address pointing to the next cluster.

Let us illustrate the FAT file system using an example:


![](images/module-413-003.png)


Let's consider the above illustration represents a folder in the FAT file system with three files. Since each cluster is the same size, it's possible to calculate the size of the file and how many clusters it has. This makes it easier to check whether the whole file or parts of it have been recovered during data carving.

For example, if the `FILE2.TXT` file is deleted, the clusters([4,5,6…10]) containing the file will be marked as available. Physically, zero bits are written to these areas during deletion.

If you choose to compress the image, the compression process will handle repeated values (e.g. zero bits) during imaging. However, image examination tools must support this compression format, otherwise data addresses may get corrupted. Not all programs (data analysis, data recovery, etc.) support these compression formats. Therefore, RAW imaging is generally preferred.


---
## Examining Images

To list the files and directories within an image, you can use the “fls” command:


![](images/module-413-002.png)


When using the `-u` parameter, the command shows the names of “undeleted” files and directories in the disk:

```txt
fls -u usb_image.dd
```

![](images/module-413-006.png)


As you can see in the image, there are two directories and one file.

After looking at the undeleted files and directories, we can now uncover the deleted content. Given that the USB device is very old and has had a lot of data written and deleted, we may end up with a long list. We write the names of the deleted files and directories to a file using the “fls” command and view only the last 30 entries:

```shell
fls -d usb_image.dd > filelist
```

```txt
tail -30 filelist
```

![](images/module-413-007.png)


All file and directory names written to the USB are preserved, even if deleted, as shown in the image. However, we can only determine which files are recoverable through the data recovery process. Not every file or directory listed will be successfully recovered.

This section has covered data recovery in practice. The next section will discuss `Data Carving`.


# Data Carving
---

Data carving is a technique used to recover data from a storage device. If the Master File Table (MFT) is intact and accessible, it can be used to locate and recover data. However, if the logical partition is damaged and information cannot be retrieved, recovery software will not be able to access the required information. Data carving must be performed in such cases.

The Master File Table (MFT) is a data table used in NTFS file systems. It holds metadata about files and is used to manage the file system and provide quick access to files.

In this section, we will perform data carving exercises using PhotoRec, a powerful tool. PhotoRec is a free and open-source data recovery software and a robust data carving tool. Let’s have a look at how it works and then use it in an example scenario.


![](images/module-413-008.png)

( Image Source : https://www.cgsecurity.org/wiki/PhotoRec )


---
## How Does Photorec Work?

File systems store data in blocks ( also known as clusters ). PhotoRec first tries to determine the block (or cluster) size to recover files. If the file system is intact, PhotoRec can read this value from the boot records (FAT, NTFS). Otherwise, PhotoRec reads the media section by section, looking for file signatures and calculating the block/cluster size from their locations. Once the block size is calculated, PhotoRec reads the media block by block (or cluster by cluster), checking each block against its signature database (Magic Bytes).

If the data is undamaged, the recovered file should be the same size as or larger than the original file. In some cases, PhotoRec can determine the original file size from the file header, so the recovered file may be trimmed to the size obtained. However, if the recovered file is smaller than the header indicates or is found to be incomplete, it will be discarded.

After successfully recovering a file, PhotoRec will check previous data clusters where file signatures were found but the file was not successfully recovered and will re-attempt to recover those. In this way, it can successfully recover fragmented files by identifying missing pieces.


---
## Data Carving Scenario

In this example, we will examine and recover data from a USB image formatted with NTFS. PhotoRec can be run on mounted images and disks.

To run PhotoRec on an image, use the following command; otherwise, it will list mounted disks:

```txt
photorec usb_image.dd
```

![](images/module-413-014.png)


When running commands on mounted disks, they should be executed with “sudo”:


![](images/module-413-013.png)


After executing the command, you will see a window like the one below which prompts you to select the image file.


![](images/module-413-012.png)


Select the image file. If the disc has partitions, select the partition from which you want to recover data. If multiple partitions exist and you want to work on the whole disc, PhotoRec always offers the 'whole disc' option.


![](images/module-413-011.png)


PhotoRec is a powerful data-carving tool that disregards the file system. Therefore, you need to specify the type of file system used on the disk. This approach ensures that even if there is severe damage to the file system, recovery operations will not be prevented.


![](images/module-413-010.png)


Finally, choose whether to scan for unused space only or the entire area on NTFS-formatted partitions. Once the process starts, wait for the results. PhotoRec will save the recovered files in a directory named `recup_dir` .”


![](images/module-413-009.png)


As shown above, PhotoRec completed the data carving process and saved the files in the `recup_dir` directory.

`Important Note:` The recovered files mustn't be saved to the same disk being worked on. This is strongly discouraged as it risks overwriting and potentially corrupting the recovery results.

This section covered data carving and its applications. The next section will discuss the topic of `Data Recovery` ."


# Data Recovery
---

In the previous section, we discussed data carving using the PhotoRec tool. Similarly, in this section, we will explore Data Recovery using "The Sleuth Kit" (TSK) on an example NTFS file system image.


---
## Data Recovery with The Sleuth Kit

The Sleuth Kit is a comprehensive collection of tools and resources for data analysis and recovery. It is integrated with Autopsy, a graphical user interface that automates these processes. Autopsy simplifies data analysis with an intuitive and extensible interface. Since we'll be using the Autopsy tool in later sections of the module, we'll start with the TSK tool on Linux.

We are going to use TSK to recover data from a USB image formatted using NTFS. The steps to recover data using TSK on a sample NTFS image are as follows:


#### List Files and Directories

The “fls” command lists the files and directories on the image. The NTFS file system contains many more attributes than the FAT file system, so the list will be quite different. You need to identify the file you want to recover from this list.

```txt
fls usb_image.dd
```

![](images/module-413-015.png)


#### View Details of Files

The “istat”

command allows you to view the details of a file based on its inode number. For example, you can view the details of the file with inode number 39.

```txt
istat usb_image.dd 39
```

![](images/module-413-016.png)


In the FAT file system, file information and names are located in the root directory and file entry areas. In contrast, in the NTFS file system, this information is contained within the “$STANDARD_INFORMATION” and “$FILE_NAME” attributes.


#### Recover File Data

The “icat”

command extracts and writes data from the specified disk section to a file. Since we know the format of the recovered data from the file name, we specify that it should be saved as a ". `png` file named "Picture".

```shell
icat –r usb_image.dd 39 > Picture.png
```

![](images/module-413-020.png)


![](images/module-413-019.png)


As you can see above, the image was recovered successfully.


---
## Magic Byte/File Signature

What if you don't know the extension or format of the file you're trying to recover?

The "magic byte" or file signature is an important concept for understanding and resolving this situation. Magic bytes or file signatures are special values used to identify a file or protocol. These values are usually found in the first few bytes of a file, but in some formats, they can be found in the last few bytes.

For example, in the image below we see the hex codes for the calculator application (calc.exe). We can tell that this file is an executable for the Windows operating system (in PE format) when we see the hex values "4D 5A" at the beginning of these hex codes.


![](images/module-413-018.png)


Similarly, when examining the hex codes in the image below, we see that the first bytes are "89 50 4E 47 0D 0A 1A 0A". This indicates that the file is a PNG file.


![](images/module-413-017.png)


Magic Byte values are used not only to determine the format of a file but also for verification purposes. Data recovery software uses its lists of magic bytes (signatures) to identify a file's format and present it to the end user in an appropriate manner, increasing the reliability of data recovery operations.

When recovering data, it is crucial to ensure that the file format is correct before proceeding to subsequent steps such as viewing or restoring the data. This verification step helps prevent errors and misinterpretation of the data.

In summary, magic byte values are used to identify and verify the file type and play an important role in data recovery and carving processes.

As we covered earlier, PhotoRec, after successfully recovering a file, checks previous data blocks where a file signature was found but the file could not be fully recovered. It then retries the recovery process. This approach helps PhotoRec identify and recover missing pieces from fragmented files that were previously overlooked.

Let's illustrate this with an example:

Suppose you are trying to recover a file. You know that this file is spread over 10 clusters and is formatted as JPEG. At the start of the recovery process, you carefully examine the data from the first cluster to the tenth cluster. If you find a different file signature in the fifth cluster, this indicates that the integrity of your file is no longer preserved and another file has been overwritten.

In another scenario, this value might lead you to conclude that your file may have been written elsewhere in the remaining five clusters, possibly interspersed with other files. Thus, any meaningless or partial data encountered is evaluated with the possibility that it could belong to your file. Checks made during or after the recovery process determine whether the recovery was successful.

You can check the list of magic bytes/file signatures for different file formats by visiting the following web address:

`List of File Signatures` : https://en.wikipedia.org/wiki/List_of_file_signatures

This section discussed data recovery processes and demonstrated an example of data recovery using The Sleuth Kit (TSK) tool, also covering the concept of magic bytes. The next section of the module will address `Data Recovery with Autopsy`.


# Data Recovery with Autopsy
---

Autopsy is a software with a graphical interface that allows for the automatic use of forensic tools such as The Sleuth Kit and others together. This popular application lets you perform investigations through its graphical interface.

To begin an investigation with Autopsy, first, we create a text file on a USB drive formatted with NTFS, perform a file download, and finally transfer a ".docx" file.


![](images/module-413-026.png)


Next, we delete these files.

As shown in the image below, the deleted files do not appear in the operating system's Recycle Bin because each hardware has its own methods for writing, storing, and deleting data.


![](images/module-413-025.png)


In the screenshot below, you can see that Autopsy can be used with many modules, including "Photorec”, which comes as a default module.


![](images/module-413-024.png)


Let’s examine a disk image with an NTFS file system and observe the capabilities provided by Autopsy. Autopsy can automatically use modules and provide a preview of the data before recovery.

As illustrated in the image below, it has detected deleted data and even displayed it in its original format.

Additionally, another important piece of information in this screenshot is the "zone.identifier" content of the PNG file. Zone identifiers provide crucial information about downloaded files.


![](images/module-413-023.png)


![](images/module-413-022.png)


As shown in the image above, the PNG file was downloaded from the Internet (Google Images). The “zone.identifier” is stored with the associated data as one unit.

Now, let’s start examining a FAT image. As previously mentioned, different structures offer different advantages and disadvantages. Let’s analyze the operations performed on the USB drive.


![](images/module-413-021.png)


Let's make an analysis based on the screenshots above.

`New Microsoft Word document:` As seen above, the file's internal ID is 63, the directory entry is 9, the starting address is 464, and the length is 1.

`Secret.docx:` The file's internal ID is 64, the directory entry is 11, the starting address is 464, and the length is 1. Note that the starting address is the same as New Microsoft Word Document.docx. This suggests that the Word document created on the USB drive may have been initially named "Secret" or may have been renamed later. This can be deduced by comparing the MAC (Modified, Accessed, Changed) values. The unchanged length value indicates that only the file name has changed.

`Secret.docx:` The change in size indicates that the contents of the file have changed. Note that the starting address has changed. Why has this unchanged address changed now that it has been renamed? Because the data area was left unchanged during the renaming process. However, after additional data was added, the starting address of the new data was updated in the file information.

This section explained how to recover data using forensic tools, what information we can get from a downloaded, moved, or written file, and how to use that information. In the next section, we will examine the differences between HDDs and SSDs, how modern storage technologies work, and how they affect data recovery.


# Hard Disk Drive(HDD) and Solid-State Drive(SSD)
---

Before diving into data recovery operations on HDDs and SSDs, it is useful to evaluate the data storage technologies.


![](images/module-413-028.png)

( Image Source : https://miro.medium.com/v2/resize:fit:1100/format:webp/1*VWj5gY8EO9sdHZLiuxAyNg.png )


---
## What is an HDD (Hard Disk Drive)?

An HDD (Hard Disk Drive) is a traditional storage device that stores data on magnetic disk platters. As the platters spin, read/write heads detect magnetic fields to store or read data. HDDs typically have large storage capacities but contain physically rotating mechanical components. These mechanical parts can wear out over time, which can lead to slower performance and potential data loss.


---
## What is an SSD (Solid State Drive)?

An SSD (Solid State Drive) is a next-generation storage technology that uses NAND flash memory cells instead of traditional magnetic platters to store data. SSDs have no moving mechanical parts, which makes them faster. NAND flash memory uses electrical power to store and read data. SSDs are more durable, faster, and generally use less power. However, they tend to be more expensive and may offer slightly less storage capacity than HDDs.


---
## Data Recovery Considerations for HDDs and SSDs

Data is written and stored on storage devices. These devices are units where data is constantly being written or deleted. So how do recycle bins work when data is deleted?

Both HDDs and SSDs have recycle bin mechanisms, but they work differently due to their underlying technologies.


#### HDD

HDDs have a recycle bin mechanism supported by the operating system. When users delete files, details about those files (index, size, location, etc.) are moved to the recycle bin, and references to them are also removed. However, HDDs continue to physically store the data on the hard disk platters. When files are removed from the recycle bin, the operating system does not delete the actual data, only the references. Therefore, the actual data remains on the disc and can be recovered using data recovery tools.


#### SSD

SSDs also have a recycle bin mechanism and the operating system moves deleted files there. However, the process is slightly different because data is stored in NAND flash memory cells. When a file is deleted, the data in the NAND cells is not immediately erased; instead, the state of the cell is reset, and access to the data is disabled. This is followed by a process called TRIM (which is enabled by default but can be disabled if desired). This makes erasing and recovering data on SSDs more complex.

For SSDs, the algorithm used to erase data is generally defined as a five-step process:

- `Invalidation:` The erasure process begins by invalidating the memory cells containing the data. The contents of these cells are reset and rendered unwritable. This stage changes the physical state of the data in the cells.

- `Garbage collection:` After invalidation, the process of physically clearing deleted data from the cells takes place. However, this does not happen immediately. The SSD performs this operation later to avoid performance degradation. During this phase, cells containing invalid data are collected and moved to new memory cells based on data density.

- `Self-corrosion:` Some modern SSDs include a self-corrosion feature. This refers to a background process that periodically scans unused memory cells and erases unnecessary ones. This process helps to free up more space by erasing blocks of data over time.

- `Data encryption:` Many SSDs support hardware-based data encryption. When data is erased, the encryption key may be discarded or changed. In such cases, the data becomes inaccessible and meaningless.

- `TRIM command:` The TRIM command is used to manage data erasure and garbage collection in SSDs. When the operating system marks data as "deleted", it sends a TRIM command to the SSD. This command indicates which cells containing deleted data are no longer needed and the SSD then physically erases these cells.

TRIM is a key technology used to minimize performance degradation and extend the lifespan of SSDs. SSDs work differently from HDDs when writing or erasing data.

Before writing or erasing data, SSDs erase the entire cell, not just the data area. For example, if a cell contains 25 units of data out of a total of 100 units, the erasing process will not just erase the 25 units of data, but fill the entire 100 units with "0" bits.


![](images/module-413-027.png)

( Image Source : https://www.thessdreview.com/wp-content/uploads/2013/02/TRIMcheck-image-6.png )


When data is erased, the data in the cell is not actually erased; it is simply marked and access to the data is disabled. The operating system informs the SSD of the deleted data using the TRIM command. This command tells the SSD which cells are actually empty. The SSD uses this information to reuse empty cells and clear them without overwriting deleted data. This prepares empty cells for faster write operations and improves the performance of the SSD.

In summary, after data is deleted on HDDs, the likelihood of the deleted file being overwritten is reduced and the deleted data remains physically on the drive until it is overwritten by new data. In SSDs, the integrity and recoverability of files is reduced due to complex erasure and self-corrosion methods. The TRIM process physically erases data, making it unrecoverable.


# Data Recovery
---

<div style="width:100%;display:flex;flex-direction:column;gap:8px;min-height:635px;"><iframe src="https://app.letsdefend.io/gtbiodrbmpsl/quiz/data-recovery"style="flex:1;" frameBorder="0" allowfullscreen></iframe></div>


