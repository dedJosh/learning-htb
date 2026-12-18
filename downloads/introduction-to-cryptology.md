<!-- htb-academy-module: 357 -->

# Introduction to Cryptology
---

SOC analysts are on the defensive side of security. Cyber ​​security, by its nature, includes many disciplines. One of these disciplines is the science of "Cryptology". Cryptology is a science that is based on mathematics and has a very important place in cyber security. Every expert in the cybersecurity industry, no matter what their job is, encounters the science of cryptology. For example, a software developer who develops a cyber security product has to use software libraries belonging to the science of cryptology in security operations within the product. The same is true for the SOC analyst. The alerts faced by the SOC analyst may include details about the science of cryptology. Therefore, almost all cybersecurity industry employees, including the SOC analyst, to the executives, must have basic knowledge of cryptology.


In this training, the science of cryptology, the disciplines under the science of cryptology and important concepts within these disciplines are discussed. At the end of the training, it is recommended that the candidates who will master the basic subjects about cryptology complete the topics in this training without skipping.


# Basic Concepts of Cryptology
---


#### What is Cryptology?

The science that designs crypto algorithms that provide data security in communication infrastructures and research the reliability of these algorithms is called "Cryptology". “Cryptology” is a science that is based on encryption and decryption, which is usually the expertise of mathematicians. For the science of cryptology, it can be said that consist of the intersection of mathematics, electrical engineering, and computer science. Cryptology science is a very broad science and is divided into 2 itself: "Cryptography" and "Cryptanalysis".


![](images/module-357-008.png)


#### What is Plaintext?

“Plaintext” is a readable and understandable text or piece of text. Plaintext may vary according to the crypto algorithm. For example, if the crypto algorithm accepts the "binary data" format as input, the plaintext here is binary data. It is the name of the data that will enter the crypto algorithm expressed with plaintext. In cryptology, plaintext means unencrypted data. For example, the word “cipher” is plaintext.


#### What is Ciphertext?

“Ciphertext” is the value produced as a result of the algorithm after the plaintext is given as an input to a crypto algorithm. In cryptology, ciphertext means encrypted data. For example, if we encrypt the plaintext "cipher" with caesar cipher(key=3), we get the ciphertext "flskhu".


![](images/module-357-007.png)


Note:

Caesar cipher is described later in the tutorial.


#### What is Cryptography?

“Cryptography” is the whole of the techniques used to transform the transmitted information into a form that cannot be understood by unauthorized people. Cryptography includes mathematical methods that try to provide the basic objectives of information security such as confidentiality, integrity, authentication, and non-repudiation.


![](images/module-357-006.png)


Cryptography has a long history. The science of "Cryptography" emerged to hide the meaning of a message. In other words, “Cryptography” is the science that converts plaintext to ciphertext with the crypto algorithm. Experts interested in this branch of science strive to develop stronger, more difficult, and secure crypto algorithms. The algorithm in the encryption process is one of the main focuses. The method used by the encryption algorithm is one of the factors that determine the reliability of the algorithm.


#### What is Cryptanalysis?

“Cryptanalysis” is a branch of cryptology that examines the security of crypto algorithms in order to decrypt the encrypted data and tries to find their weaknesses.
“Cryptanalysis” tries to detect mathematical vulnerabilities in the crypto algorithm in order to convert ciphertext to plaintext. In other words, it aims to break cryptographic algorithms.


![](images/module-357-005.png)


That being said, it can be considered a move in line with hacker behavior, but generally, it is respected academic researchers who try to break such cryptographic algorithms.

Experts in cryptanalysis actually test crypto algorithms developed by those who are interested in cryptography and try to find out which points are open to attack in the crypto algorithm. It can be said that experts who are interested in the science of cryptography do the opposite operations according to the experts who are interested in the science of cryptanalysis. In this respect, these two professional groups are complementary elements of the science of cryptology.

Without experts working on cryptanalysis, it is not possible to understand whether crypto algorithms are really safe. Therefore, the work of researchers working in this field is crucial.


#### What is Encryption?

The process of converting plaintext into ciphertext is called "Encryption". There is an algorithm used mathematically in the encryption process.


![](images/module-357-004.png)


#### What is Decryption?

The process of converting ciphertext into plaintext is called decryption. As in the encryption process, an algorithm is used in this process.


![](images/module-357-003.png)


#### What is the Key?

The “Key” is a value given as input to encryption and decryption algorithms. Using this value, the encryption and decryption process is applied.


![](images/module-357-002.png)


#### What is Encoding/Decoding?

“Encoding” is often confused with encryption as a concept. In fact, the two terms are used for very different purposes. Encoding is the process of converting data into a specific character set form. Unlike encryption algorithms, it is a conversion algorithm that is used without using key values ​​and without security concerns. There is also the opposite of the encoding process. For example, one of the most frequently used encoding algorithms is the "base64" algorithm.

“Decoding” is the opposite of encoding algorithms. The encoded data with the decoding process will turn into previous data.


Note:

In the following sections of the tutorial, “base64” encoding will be explained in detail.


#### The Correct/Incorrect Uses of Concepts

Cryptology concepts are often misused. In fact, concepts that have different meanings can be used together, and conceptual confusion may arise. The following image shows the correct and incorrect usage of some concepts.


![](images/module-357-001.png)


In this part of the training, the basic concepts of cryptology were explained. In the next part of the training, the subject of “Types of Cryptography” will be explained.


# Types of Cryptography
---

Cryptography has evolved continuously from the past to the present. In this development process, too many crypto algorithms have been put forward, some of which have been accepted and used for many years, and some have been forgotten by remaining in the research process without being accepted. While developing Crypto algorithms, some techniques have been created that reveal unusual methods over time. These techniques have become frequently used in subsequent crypto algorithms. These structural changes have led to the classification of crypto algorithms.

This section of the tutorial outlines the topics under cryptography.


#### Types of Cryptography

Cryptography is examined under 3 main titles:


Symmetric Ciphers

Asymmetric Ciphers

Protocols


![](images/module-357-010.png)


#### Symmetric Ciphers

All cryptographic methods created from ancient times until 1976 were based solely on symmetric methods. Today, symmetric methods are frequently used for data encryption and integrity check.

Symmetric encryption algorithms are cryptographic algorithms that use the same key in encryption and decryption operations. For example, after you have encrypted the plaintext, you can decrypt the result obtained with the same key again. This way you get the same plaintext. For this, it is sufficient for the parties who will perform encryption and decryption transactions to know the key value. DES, 3DES, and AES crypto algorithms can be given as examples of symmetric encryption algorithms.


#### Asymmetric Ciphers

An entirely different type of cryptosystem was introduced in 1976 by Whitfield Diffie, Martin Hellman, and Ralph Merkle. In this type of cryptosystem, which is introduced as "Public-key cryptography" or "asymmetric cryptography", two different keys are used instead of a single key. One of these keys is the "secret key" and the other is the "public key". Different keys are used in encryption and decryption processes for asymmetric crypto algorithms. While “public key” is used for encryption, “secret key” or in other words “private key” is used for decryption. An example of an asymmetric crypto algorithm is the RSA (Rivest–Shamir–Adleman) algorithm.


![](images/module-357-009.png)


(Image Source: https://sectigostore.com/blog/what-is-asymmetric-encryption-how-does-it-work/ )


#### Protocols

Cryptographic protocols deal with the implementation of cryptographic algorithms. Symmetric and asymmetric crypto algorithms are used in the security infrastructure of many software. An example of the protocols in which these algorithms are applied is the "Transport Layer Security (TLS)" protocol. In this type of cryptographic protocol, symmetric and asymmetric crypto algorithms are generally used together. This is called “Hybrid Schemes”. The reason for using both types of algorithms is that each has its strengths and weaknesses.


In this part of the training, the sub-branches of cryptography were explained. In the next part of the training, the subject of “Symmetric Algorithms” will be explained.


# Symmetric Algorithms
---


#### Symmetric Cryptography Basics

Let's see an example to understand symmetric cryptography:

Suppose we have two users who want to communicate over an insecure channel: “Alice” and “Bob”. Let's consider the insecure channel here as the internet environment. In addition, there is a user named “Oscar” who is the malicious attacker. An attacker named Oscar hacked the router device Alice or Bob used to communicate and can monitor all traffic passing through the router. Alice and Bob have to transmit important critical documents of the company they work for through this insecure channel, but what cryptographic algorithm should be in order to do this?


![](images/module-357-012.png)


In the image above, Alice is sending an unencrypted message to Bob. The “x” in the image denotes plaintext. In this case, Oscar, who monitors the traffic in between, can read the sent message. This is not a secure way. In such a case, symmetric crypto algorithms are used as a solution.


![](images/module-357-011.png)


In the image above, “x” refers to plaintext and “y” refers to ciphertext. Before sending the message she wants to send to Bob, Alice encrypts it using the symmetric encryption algorithm. The key owned by Alice and Bob is used in the encryption process. This key is shared between Alice and Bob over the secure channel. Since the insecure channel is not used for key sharing, Oscar cannot obtain the key. When Alice sends the message encrypted with the key to Bob via the insecure channel, the encrypted message also reaches Oscar. But Oscar needs the key to make the encrypted message he has obtained meaningful. There are some methods that Oscar can apply to decrypt the encrypted message. However, if this crypto algorithm is strong and does not allow attacks that will allow him to obtain the key, a secure message transfer will be made between Alice and Bob. When the encrypted message passes to Bob's side, the decryption algorithm is used, which allows doing the opposite of the encryption algorithm with the same key. Thus, Bob converts the encrypted message into readable form.

The reality here is that encryption and decryption algorithms are known to everyone. The first thought is that keeping encryption/decryption algorithms secret would be better for security. However, on the contrary, secret algorithms are not tested by cryptanalysis experts, so they are insecure crypto algorithms. The only thing that needs to be kept secret in a strong crypto algorithm is the key.

In this scenario, only the privacy issue is addressed. However, Oscar could have changed the message so that the changed message was transmitted to Bob. Later in the tutorial, we will talk about cryptographic algorithms that enable message integrity to be checked.


In this part of the training, the working principle and benefits of symmetric crypto algorithms were explained. In the next part of the training, the subject of “Historical Ciphers” will be explained.


# Historical Ciphers
---


#### The Substitution Cipher

The substitution cipher is an old and simple crypto algorithm. “Substitution Cipher” is an algorithm that works with the logic of replacing letters in the alphabet with another letter. For example, let our plaintext be “cipher”. Let the encrypted equivalent of each letter in the plaintext be as follows:


Substitution Table


![](images/module-357-020.png)


According to the letter equivalents above, the encrypted equivalent of the "cipher" plaintext is "ynausk". The key in this symmetric crypto algorithm is the "Substitution Table". The attacker who has captured the encrypted text must know the table in order to decrypt the encrypted text. Even if the attacker does not know this table, it is possible to decrypt the encrypted text with some attacks. These attack methods will be explained in the following sections of the training.


#### Shift Cipher (or Caesar Cipher)

Caesar Cipher takes its name from the Roman leader "Julius Caesar". Julius Caesar developed a crypto algorithm to secretly transmit messages of military importance at that time, which was quite simple and changed each letter by scrolling over the alphabet. Although it is not a reliable method today, it may be an effective method at that time. Since many of Caesar's enemies were illiterate, it is possible that they thought the encrypted text was written in another language and could not understand the message.

Shift Cipher is one of the substitution cipher types. Shift cipher is an algorithm that works by sequentially shifting letters in the alphabet. In this algorithm, the key is the value that indicates how many times the alphabet will be shifted.


![](images/module-357-019.png)


(Image Source: geeksforgeeks.org)


For example, let's encrypt the plaintext "cipher" with Caesar cipher(key=3):


![](images/module-357-018.png)


In the above image, the letters corresponding to the letters of the word “cipher” are found respectively and the “flskhu” ciphertext is created. In order to decrypt the ciphertext, the opposite of the shift operation is done. In this example with the key "3", when 3 letters are shifted to the left for decryption, the "cipher" value is obtained and the plaintext is successfully reached.

For detailed information about the Caesar cipher, the following address can be used:


Caesar Cipher:

https://en.wikipedia.org/wiki/Caesar_cipher


The following address can be used to apply encryption/decryption transactions related to Caesar cipher online:


Online Caesar Encryption/Decryption Tool(CyberChef) :

https://gchq.github.io/CyberChef/#recipe=ROT13(true,false,false,3)&input=Y2lwaGVy


---
## Online CyberChef Tool

The sections in the image below constitute the parts of the “CyberChef” tool. CyberChef tool is a tool that supports many crypto algorithms and encoding.


![](images/module-357-017.png)


The sections in the CyberChef tool are described below, respectively:


1- This is the section where the list of Crypto algorithms is located. The crypto algorithm to be used should be moved to the "Recipe" section numbered "2" by drag-and-drop.


![](images/module-357-016.gif)


2- In this section, the details of the crypto algorithm should be determined. For example, it is used to set the key for the caesar cipher.


![](images/module-357-015.gif)


3- This section is the section where the input should be written.


![](images/module-357-014.gif)


4- This is the section where the output is shown.


![](images/module-357-013.png)


CyberChef tool can be used for many crypto algorithms similar to the one shown above. Curious candidates are advised to review and work on this tool.


In this part of the training, it is mentioned what the substitution cipher is, which is the basis of many historical ciphers. In addition, how the most known crypto algorithm caesar cipher works and the use of the CyberChef tool was explained. In the next part of the training, the subject of “Objectives of Cryptography” will be explained.


# Objectives of Cryptography
---

Cryptography serves some purposes, as in every branch of science. Cryptography has tasks to meet the needs that arise over time. 4 principles, which are among the principles of information security, are also valid for cryptography:


- Confidentiality

- Integrity

- Authentication

- Non-repudiation


![](images/module-357-021.png)


#### Confidentiality

Data/information sent over communication devices should not be understood by unauthorized people. Malicious people should not be able to make sense of the data, even if they obtain information that should remain between the parties. When the attacker listens to the network traffic, encrypted data should appear and this data should be cryptographically undecryptable. If encrypted data is somehow decrypted, the crypto algorithm used will cease to be reliable. Therefore, the developers of the crypto algorithm should design strong crypto algorithms considering this situation. This is the "Confidentiality" principle in information security principles. While designing cryptographic algorithms, it is necessary to design a crypto algorithm in line with this principle.


#### Integrity

The attacker can attack the MiTM (Man in the Middle) attack by entering between two communication devices and taking over the traffic in between. In this case, the data reached by the attacker can be changed by the attacker and sent to the target. Apart from preventing this attack, which is possible in theory and in practice, it is necessary to verify that the integrity of the sent data is intact on the other side. In this way, data transmission security is ensured by cryptography. The “Integrity” principle, one of the information security principles, tells us that in such a case we have to verify that the data is not cryptographically compromised. While designing algorithms in cryptography, algorithm design should be done by considering data integrity.


#### Non-repudiation

Another principle to consider when creating cryptographic algorithms is the "Non-repudiation" principle. This principle is responsible for ensuring that the sender is not in a position to deny that he has sent the information. Evidence that the sending party is sending the information must be found in the communication algorithm itself. When these principle requirements are not included in the algorithm, it is not revealed that fake people act/do not act on their behalf instead of real people. For example, if there is an insider threat in an institution and the suspect denies that he has done malicious activity, the crypto algorithm should have the technical infrastructure to reveal the truth. Otherwise, it will be difficult to identify the person performing the operation.


#### Authentication

The parties that will establish the communication must verify that each other is the right person. It is very difficult to be sure that the party receiving the message is the party the sender wants to communicate with. Therefore, cryptography needs to establish a validation mechanism to prevent the occurrence of fake parties that technically and mathematically replace these two parties. The authentication mechanism is one of the most basic security requirements and its use is very common. For example, when logging in to social media applications or the banking system, whether you are the right person is verified with your username and password information. In addition, more advanced security measures can be taken. For example, “Two-Factor Authentication(2FA)” is one of these security features. With 2FA, one more step of verification is done by using SMS or an authenticator application, and security is increased. It is the "Authentication" principle that provides this for Cryptography.


In this part of the training, it was explained that an algorithm created in cryptography should be created based on 4 principles. In the next part of the training, the topic of “Random Number Generators” will be explained.


# Random Number Generators
---

In cryptography, there are many criteria for the algorithm to be secure. One of these criteria is related to the randomness of key generation. For a crypto algorithm to be strong in cryptography, it is important that the key is long enough and random. Many random number generator methods have emerged to make the key random.


![](images/module-357-024.png)


There are three types of Random Number Generators:


True Random Number Generators (TRNG)

Pseudorandom Number Generators (PRNG)

Cryptographically Secure Pseudorandom Number Generators (CSPRNG)


#### True Random Number Generators (TRNG)

True Random Generator is a method that generates random numbers based on real physical operations. An example of this type of random number generation is a coin flip or a dice toss. Although it is an effective method in terms of randomness, it is not a preferred method in terms of applicability and speed.


![](images/module-357-023.jpg)


![](images/module-357-022.png)


You can use the following address online for coin flipping:


Coin Flipping:

https://www.random.org/coins/


#### Pseudorandom Number Generators (PRNG)

The Pseudorandom Number Generator method needs an initial random value to ensure randomness. This value is called “seed”. This value can come from the TRNG method. It generates random numbers step by step according to some mathematical calculations over this first value. By applying the same mathematical calculation recursively, a number is generated at each step. Compared to the TRNG method, its application in practice is much easier and faster. But it is not secure and unpredictable enough for use in cryptography. Because if the first value is determined, it is not possible to talk about completely random values, since the value calculated in each step will be the same every time. For example, the "rand()" function in the C programming language can be given as an example of generating a number of types of PRNG.


#### Cryptographically Secure Pseudorandom Number Generators (CSPRNG)

Cryptographically Secure Pseudorandom Number Generators (CSPRNG) is an unpredictable variant of PRNG. As in the PRNG method, it is not possible to predict and calculate the next value (0 or 1 bit) to be produced mathematically. The PRNG methods are frequently used in software testing, but CSPRNG is a cryptography-specific method.

Those who want to learn more about CSPRNG can visit the following address:


CSPRNG:

https://en.wikipedia.org/wiki/Cryptographically_secure_pseudorandom_number_generator


#### Generating Random Value via Linux Command Line

It is possible to generate random numeric values ​​using the Linux command line. In this section, two different methods will be explained:


---
## Random Number Generation with $RANDOM

This method is an example of PRNG. To generate random numbers with "$RANDOM" on Linux, the command can be applied as follows:


Command:

```shell
sudo echo $RANDOM
```


For example, let's see by executing the command:


![](images/module-357-026.png)


As can be seen in the image above, random numbers were successfully generated. In this method, random number generation is between “0-32767” values.


---
## Random Number Generation with /dev/random

This method is an example of PRNG. The "od" command and parameters can be used to generate numbers with "/dev/random" on Linux. For example, max. Let's generate two different numeric values, 2 bytes and 3 bytes long:


Command:

od -An -N2 -i /dev/random


![](images/module-357-025.png)


As can be seen in the image above, random number generation in 2 different lengths has been successfully applied. The “-N” parameter allows for specifying the length.

Those who wonder how CSPRNG type random value generation is implemented on Linux can examine the following address:


CSPRNG Linux:

https://medium.com/@phil_k/one-liner-csprng-in-your-friendly-linux-console-be02b3bc5a1f


In this part of the tutorial, what Random Number Generators are, their types, and their application on the Linux command line was discussed. In the next part of the training, the subject of “Base64 Encoding/Decoding” will be explained.


# Base64 Encoding/Decoding
---


#### What are Base32 and Base64?

“Base32” and “Base64” is a method of representing binary data with a specific character set based on “ASCII”. In other words, it is a data representation method.


ASCII (American Standard Code for Information Interchange):

ASCII format is a table that emerged in the name of digital systems having a common numerical value between characters. In this way, the binary equivalent of a character is the same in all electronic systems. To examine the ASCII table, the following address can be visited:


ASCII Table:

https://www.asciitable.com/


Attackers use the "Base32" encoding method for data exfiltration with the DNS protocol. It often indicates an abnormal situation when SOC analysts see data transmitted in "Base32" format, especially in queries related to DNS requests.


Example Base64 Encoded Data:

YmFzZTY0X2VuY29kaW5n


Example Base32 Encoded Data:

MJQXGZJTGJPWK3TDN5SGS3TH


Note:

Base32 and base64 encoding methods are the same logic. The examples shown in this topic are shown via “base64” encoding. Since base32 and base64 are similar, base32 is not included in the training.


#### Intended Uses and Features

“Base32” and “Base64” is an encoding method that allows sending text-based data to systems that process binary data type. In this encoding method, all data can be kept without data loss. It is an effective method to avoid some characters that may cause problems in the target system. For example, it provides the ability to transmit data in audio or video format to the target system as text-based. It reduces the errors that may be encountered during transmission or during data processing in the target system. The numbers 32 and 64 at the end of their names indicate the total number of characters in the character set. For example, the character set in the base64 encoding method includes both lowercase and uppercase letters and numbers. The character set of the Base32 encoding method does not include lowercase letters and some numbers.


Base64 character set:

26 lowercase + 26 uppercase + 10 digits + “/” sign + “+” sign = 64 characters


Base32 character set:

26 uppercase letters + 6 digits = 32 characters


Note:

Base64 and Base32 encoding is never an encryption or decryption algorithm. It is also not recommended to be used for security purposes.


Below are the encoding tables for the "Base64" and "Base32" encoding methods:


![](images/module-357-034.png)


![](images/module-357-033.png)


Each character in the encoded data in the Base64 encoding method is expressed as “6 bits” (2^6=64). In the Base32 encoding method, it is expressed as "5 bit" (2^5=32). This means that data of the same length gives a longer output with base32 encoding.


#### Base64 Encoding Logic

Below is the step-by-step base64 encoding, explained in detail with an example:


---
## Step 1

First, the data to be given to the base64 encoding algorithm is selected. A text has been chosen for clarity: “base64”


---
## Step 2

Since bit-based operations will be done, "base64" text is converted to binary:


Binary:

01100010 01100001 01110011 01100101 00110110 00110100


The following address can be used for this process:


Online Converter:

https://www.asciitohex.com/


---
## Step 3

Data converted to binary format is divided into 6-bits, respectively:


![](images/module-357-032.png)


---
## Step 4

Each bit sequence separated as 6-bit is found in the base64 encoding table, and the characters are ordered consecutively:


![](images/module-357-031.png)


![](images/module-357-030.png)


Encoded Data

= YMFzZTY0


As a result of the above sequential operations, the encoded data was successfully created. The decoded data, that is, the "base64" value, in which the operations performed are applied exactly the opposite, is reached.


Note:

In the Base64 encoding method, the “padding” character is “=” sign. If the length of the input entering the base64 encoding process is not “3 bytes and its multiples”, “=” sign(s) are added to the output as padding bytes. For example, let's encode the text "base" with an online base64 encoder (https://www.base64encode.org/):


![](images/module-357-029.png)


Since each character is 1 byte, we have given 4 bytes as input. Two “=” signs are added to the end of the output to complete it to 6 bytes.


#### Base64 Encode/Decode Operations on Linux Command Line

The Linux command line can be used to encode/decode text/data with base64. A tool named “base64” is used for this. For example, let's encode the text "base":


![](images/module-357-028.png)


As seen in the image above, the "base" text has been successfully encoded with the "echo" and "base64" commands. In order to decode with Base64, the "-d"(decode) parameter should be used. For example, let's convert the above-encoded data back to its original state:


![](images/module-357-027.png)


As can be seen in the image above, the decoding process has been successfully applied.

You can find detailed information about Base64 encoding at the following address:


Base64:

https://en.wikipedia.org/wiki/Base64


In this part of the training, what base64 encoding is, its usage areas, base64 encoding working logic, and its application on the Linux command line were discussed. In the next part of the tutorial, “Hash Functions” will be explained.


# Hash Functions
---


#### What are Hash and Hash Functions?

Hash functions are a special type of function that performs certain operations mathematically and in computer science, which operates on bits. Hash functions are not encryption/decryption algorithms. Therefore, the hash function does not need a key to perform operations. Hash functions are functions that work fast and have easy calculation features. In this way, it can work in a short time even on large files.

The hash function takes an input and produces an output as a result of the calculations in the algorithm. This output is called "Hash". The length of the input can be variable while the length of the output is fixed length. One of the important features of hash functions is that they produce a different hash for each different input. For example, the hash of the bit string "00110101" and the hash of the bit string "00110100" are different. The difference of even a single bit affects the result produced by the hash function, that is, it makes the value of the hash different. The reliability of the hash function depends on producing different hashes for different inputs. For example, if two different inputs cause the same hash, as in the image below, the hash function loses its reliability. The situation where two different inputs produce the same hash is called "collision".


![](images/module-357-043.png)


Note:

The hash values ​​in the image above do not belong to a real algorithm, they are written as a representation to describe the collision example.


#### What are the Purposes of using it?

There are many ways of using Hash functions. Hash functions pass very large inputs or files through bit-based operations, resulting in a short and unique hash as a result of the algorithm. The hash produced as a result of the hash function can be used as the digital identity of the data. For example, hash values ​​are used to distinguish malware. You can get information about the malware when you query the hash of the malware in known large-scale malware archives. For example, by searching the hash on “virustotal.com”, you can access the previously made malware analyzes of the relevant malware with hash information.


![](images/module-357-042.png)


Another purpose of using hash functions is integrity check. If a problem has occurred in the transmission of the data or file and there has been a change in the bits of the file/data, hashes are used to understand this. Sometimes attackers can specifically replace real files with fake ones. In this case, it should be verified whether the file is the original file or not. One way to find out that the file is intact is to use hash functions. For example, let's say we have a file with the extension "iso" downloaded from the Internet: "linuxmint-20.3-cinnamon-64bit.iso"


Download  Page:

https://linuxmint.com/edition.php?id=292

First, we need to download the file. Then, let's click on the section below to see the hash values ​​of the file:


![](images/module-357-041.png)


The hash values ​​of the Linux mint installation files are as follows:


![](images/module-357-040.png)


The hash of the iso file that we downloaded from the web page is as above. The "sha256sum" command can be used in any Linux terminal to calculate the sha256 type hash of the downloaded file:


![](images/module-357-039.png)


As can be seen in the image above, the same hash value given on the website was reached with the "sha256sum" command. If the hash values ​​are the same, it indicates that the file has not been modified and is the original file.


#### The Role of Hash Functions in Cyber ​​Security

Hash functions are very important in terms of cyber security. On Linux and Windows systems, users' password information is not kept as cleartext on the system. That would be a very insecure method. Passwords are kept in the form of hashes on the systems. Hash functions are different from other crypto algorithms. One of these differences, perhaps one of the most important, is that hash functions are unidirectional. Being one-way means that the input given to the hash function cannot be obtained over the hash.


![](images/module-357-038.png)


#### An Example of Hash Function: MD5

Although hash functions are general algorithms that work with similar logic, there are some differences between them. For example, the length of the hash produced by each hash function is a different and fixed value. Examples for the MD5 hash function are given in the image below:


![](images/module-357-037.png)


The MD5 hash function produces a "128-bit" hash. There are many ways to find the hash of an input:


---
## Using online services

For example, you can type the input you want to generate the MD5 hash on the following web page: https://www.miraclesalad.com/webtools/md5.php


![](images/module-357-036.png)


---
## Leveraging the Linux command line

The MD5 hash of the desired input can be generated via the Linux command line. For this, the "echo" and "md5sum" commands are used together:


![](images/module-357-035.png)


As seen in the image, the MD5 hash of the "LetsDefend" input has been successfully generated.


NOTE:

You can use the "md5sum filename" command to calculate the MD5 hash of a file on the Linux command line.


For those who want to examine other hash functions, there is a list at the following address:


List of Hash Functions:

https://en.wikipedia.org/wiki/List_of_hash_functions


In this part of the training, what the hash functions and hash are, their purpose of use, and examples of the MD5 hash function were discussed. In the next part of the training, the subject of “Digital Signatures” will be explained.


# Digital Signatures
---


#### What is a Digital Signature?

A digital signature is a cryptographic feature that allows verifying who sent and signed data in the digital environment. It is cryptographically based on mathematics and computer science. The requirements of the "Non-repudiation" principle included in the previous topics in the training are fulfilled with a digital signature. A digital signature is a feature used in security events in IT infrastructures. At the same time, an integrity check can be done with a digital signature. The digital equivalent of wet signatures on documents in daily life can be called digital signature. Although there are physical and logical differences between them, both serve similar purposes.


![](images/module-357-047.png)


In the Windows operating system, files with the extension "exe" have a digital signature. Thanks to this signature, it is possible to see which company or who signed the file and verify it. For example, in the image below, it is seen that the Notepad++ setup file is signed by “Notepad++”. In order to see the signer, right-click on the relevant file and go to the "Digital Signatures" tab from the "Properties" menu:


![](images/module-357-046.png)


To see detailed information, the "Details" button can be used:


![](images/module-357-045.png)


#### Cryptographic Fundamentals of Digital Signatures

Digital signatures work cryptographically similar to other crypto algorithms. Algorithms used in digital signatures should be asymmetric crypto algorithms. This is because the same key is used for encryption/decryption in symmetric crypto algorithms. In digital signing algorithms, 2 different keys are used for signing and signature verification: “public key” and “private key”. A private key is a personal key used in signing. The reason why this key is used in the signing process and kept secret is that it can be signed on behalf of the owner of the key. The public key, on the other hand, is used to verify signatures that are shared publicly and signed with a private key. As seen in the image below, the sender signs the data with its private key, while the receiving party verifies the transmitted data using the sender's public key.


![](images/module-357-044.png)


Image Source: https://www.esigngenie.com/blog/electronic-signatures-vs-digital-signatures/


In this part of the training, what digital signatures are and their cryptographic foundations were discussed. In the next part of the training, the subject of “SSL/TLS Protocol” will be explained.


# SSL/TLS Protocol
---


#### What is SSL/TLS Protocol?

The SSL/TLS protocol is a protocol designed for secure two-party communication in computer networks. Generally, the use of the HTTPS protocol in web applications is widely known. However, SSL/TLS protocol is a protocol that is frequently used in e-mail, instant messaging, and VoIP applications. It ensures that the communication between the parties remains confidential. The SSL/TLS protocol has 3 main purposes:


Encryption:

It allows to hide data from parties other than the 2 communicating parties.

Authentication:

It allows to verify that both parties that want to provide secure communication are the correct parties.

Integrity:

It ensures that the outgoing data has not been changed between the 2 parties with which secure communication is provided.


The basis of the SSL/TLS protocol is cryptographically strong crypto algorithms. The emergence years of SSL/TLS protocol versions are as follows:


![](images/module-357-054.png)


“SSL (Secure Sockets Layer)” is the name of the first version of the protocol to provide secure communication. Later, the name of the protocol was changed to "TLS (Transport Layer Security)". As can be seen from the table above, it is noticed that there is a name change before/after a certain date.

The recommended version for using the SSL/TLS protocol is "TLS 1.3". Although this version is recommended and widely used, some web browsers still support the "SSL 3.0" version.

The following image shows the usage statistics of SSL/TLS versions of web pages as of May 2022.


![](images/module-357-053.png)


Data Source: https://en.wikipedia.org/wiki/Transport_Layer_Security


When a web page is opened via the browser, the padlock icon on the left of the address bar can be used to see the SSL/TLS connection information.


![](images/module-357-052.png)


Detailed information about SSL/TLS can be seen by clicking the padlock icon. The SSL/TLS certificate information of the server is located in this section. For example, let's see the "letsdefend.io" SSL/TLS information:


![](images/module-357-051.png)


It is possible to see information such as the validity date of the SSL/TLS certificate in the above window opened via the browser. In order to have detailed information, the "Details" tab can also be examined:


![](images/module-357-050.png)


As seen in the image above, it is possible to see much information such as the Signature hash algorithm and public key from the "Details" tab. For example, “SHA256” was used as the signature hash algorithm.


The SSL/TLS protocol uses certificates. Certificates are important to ensure secure communication. It is actually SSL/TLS certificates that enable encrypted traffic to occur by using HTTPS instead of HTTP on the browser. SSL/TLS certificate is a data file on the server. The client uses the server's certificate to verify the identity of the server and to get the public key from the server to be used in communication with the server. The browser uses its own list of certificate authorities to verify certificates. If the certificate of the connected server does not belong to a trusted certificate authority, the browser considers it insecure and warns the user. For example, the image below shows the page of the chrome browser that warns the user:


![](images/module-357-049.png)


#### How does SSL/TLS Principle work?

Before starting encrypted and confidential data transfer with SSL/TLS protocol, the two parties that will communicate must follow the steps of some transactions. Communication consisting of all these steps is called “SSL/TLS Handshake”. These steps are as follows:

1. The user sends a request to the server.
2. The server sends its public key to the user along with its own SSL/TLS certificate.
3. The user's browser checks and verifies whether the sent certificate is valid.
4. The user's browser generates a randomly generated symmetric key and encrypts this symmetric key with the public key sent by the server and sends it to the server.
5. The server decrypts the encrypted symmetric key with the private key and the symmetric key is sent to the server in a secure manner.
6. From this stage onwards, the server encrypts every data to be sent to the user's browser using this symmetric key.
7. Since the user has this symmetric key, he decrypts the incoming encrypted data with the symmetric key and displays the page securely.


![](images/module-357-048.png)


Image Source: https://medium.com/@vanrijn/an-overview-of-the-ssl-handshake-3885c37c3e0f


In this part of the training, what the SSL/TLS protocol is and what it is used for were discussed. Basically, the working logic of the SSL/TLS protocol is explained step by step. In the next part of the training, the topic of “Cryptographic Attacks” will be explained.


# Cryptographic Attacks
---

In this part of the tutorial, basic cryptographic attacks are going to be briefly discussed. Cryptographic attacks require mastery of technical details that make them difficult to understand, depending on the crypto algorithm. Cryptographic attacks against each crypto algorithm differ. The purpose of this section is to explain what types of cryptographic attacks are and what they basically mean with simple examples.


#### Cryptanalysis and Attack Types

Cryptanalysis is a branch of science that falls under cryptology. Those interested in this branch of science test the reliability of crypto algorithms designed by cryptography experts. The test here is very different from a routine test. By discovering attack methods specific to the Crypto algorithm, the weakness in the algorithm is exploited and the reliability of the crypto algorithm is tested in this way. Cryptanalysis is basically examined under 3 headings:


Classical Cryptanalysis

Implementation Attacks

Social Engineering


![](images/module-357-059.png)


#### Classical Cryptanalysis

Classical cryptanalysis tries to obtain the plaintext from the ciphertext or to obtain the key from the ciphertext. With this method, simple methods are usually used when finding the weakness of the crypto algorithm. Structural weaknesses of the Crypto algorithm can be used or all possibilities can be tried with brute-force techniques. Generally, computers that require high processing power do not need to be used for this attack type. Attacks against Historic Ciphers are in this group.


---
## Brute-Force Attacks

In Brute-Force attacks, the attacker tries to determine the correct key value by trying all possible key possibilities on encrypted data he has captured. By checking whether the data obtained as a result of each key attempt is meaningful, he can understand whether he has obtained the key. Although there are many different criteria in this type of attack, the key length and the processing power of the attacker are important. If the length of the key is not long enough and the attacker has the processing power to do this attack, it may be possible to obtain the key in a short time. In order to prevent such attacks cryptographically, the length of the key value of the crypto algorithm should be such that it cannot be found by brute-force techniques. The crypto algorithm, which is developed assuming that the attacker has high processing power, can make it a more reliable crypto algorithm. A simple example is the brute-force attack:


![](images/module-357-058.png)


Let’s say there is a login panel like the image above. A password is required to access this panel. Let's say the password is 1 character long and consists of numbers only. In this case, the possibilities will be very small. All possible passwords are as follows: “0,1,2,3,4,5,6,7,8,9”

By trying these 10 possibilities, it can be determined which one is the correct password. For example, the correct password is "9". It can be figured out by trying all values ​​from 0 to 9, it is not successful for the values ​​between "0-8", but for the value "9". The result of being successful in this example is being able to log into the system. Such an example was given to explain the subject better, but the result of a brute-force attack on encrypted data is that meaningless data becomes meaningful.


---
## Letter Frequency Analysis

If we had used the brute-force attack in the previous title on the Caesar cipher, the probability number of key values ​​would be 26, that is, it would be as many as the number of letters in the alphabet. If an encryption method is used as a substitution cipher instead of a Caesar cipher in the form of a different letter for each letter, an attack method that is more effective than a brute-force attack can be used: “Letter Frequency Analysis”. This analytical method makes it possible to obtain the plaintext using the weaknesses of the crypto algorithm. In the substitution cipher, each letter corresponds to a fixed letter. This reveals an analytical weakness. For example, one of the most used letters in English is statistically the letter "E" (about 13%). The second most used letter is the letter "T" (about 9%). If a letter analysis is made in the encrypted text, which is in the hands of the attacker, it can be easily seen how much each letter is. The letter corresponding to the letter "E" will be the letter with the highest number in the text. For example, let's examine the following plaintext and ciphertext:


Plaintext:

Having a certification is one of the popular factors that affect the recruitment process. Human resources specialists or the hiring managers who are authorized in the recruitment process consider the certificates of the candidates. Having a certificate or multiple certificates will be advantageous in order to stand out among other applicants. In some cases, having a certificate(s) may be mandatory depending on the requirements posted on the open position.


Ciphertext:

Kdylqj d fhuwlilfdwh lv rqh ri wkh srsxodu idfwruv wkdw diihfw wkh uhfuxlwphqw surfhvv. Kxpdq uhvrxufhv vshfldolvwv ru wkh klulqj pdqdjhuv zkr duh dxwkrulchg lq wkh uhfuxlwphqw surfhvv frqvlghu wkh fhuwlilfdwhv ri wkh fdqglgdwhv. Kdylqj d fhuwlilfdwh ru pxowlsoh fhuwlilfdwhv zloo eh dgydqwdjhrxv lq rughu wr vwdqg rxw dprqj rwkhu dssolfdqwv. Lq vrph fdvhv kdylqj fhuwlilfdwh(v) pdb eh pdqgdwrub ghshqglqj rq wkh uhtxluhphqwv srvwhg rq wkh rshq srvlwlrq.


When we look at the number of letters in plaintext, we see a table as follows:


![](images/module-357-057.png)


Note:

The following tool can be used to see the number of characters in the input.


CharacterCounter:

https://github.com/smh67dmrc/CharacterCounter


When we look at the number of letters in the ciphertext, we see a table like this:


![](images/module-357-056.png)


Note:

Characters other than 26 letters are ignored (spaces, parentheses, and punctuation).


Let's compare the first 3 letters in both tables in order:


Plaintext:

e, t, a


Ciphertext:

h, w, d


As can be seen, a result consistent with the above-mentioned statistics was encountered. The letter "h" is the letter "e" which is the most used letter. The second most frequently used letter is the letter "w" against the letter "t". If an analysis is made on the alphabet:


![](images/module-357-055.png)


As seen in the image above, all 3 letters examined have the same shift value: "3". Thus, as a result of cryptanalysis, it was determined that the entire text above was encrypted using "Caesar Cipher(ROT 3)". With the Cyberchef tool, control can be achieved via the link below:


CyberChef:

https://tinyurl.com/bdzjvep5


#### Implementation Attacks

Implementation attacks are an advanced type of attack that requires technical knowledge to implement. For example, obtaining the secret key according to the measurement of the electrical power consumption of the processor using the secret key is such an attack. In such an attack, it may be possible to obtain the secret key with signal processing techniques by following the power. In other words, such attacks are called "Side Channel Attacks".


#### Social Engineering

Social Engineering is the general name of a type of attack that is caused by the vulnerability of the person himself. Apart from Cryptology, this topic is very common and has many creative techniques. It is mostly used in terms of cryptology, which is mentioned under this title. For example, "social engineering" methods can be used to obtain the secret key necessary to obtain an encrypted text. Bribery, blackmail, and classical espionage methods can be given as examples. Using force to learn the secret key is also included in these methods. One of the frequently used methods is to persuade the person over the phone. Around a scenario, the attacker can achieve the goal based on a logical reason. For example, an attacker who says he is from the IT department may ask the person for their secret key or direct password for software updates. In order for the attacker to be successful in this attack, it is usually sufficient to convince the other party. Although it is a non-technical method and a simple method, many people can be persuaded by this type of talk. It is one of the methods that still remains popular today. In order to be protected from such an attack, people should be invested and the awareness of the employees should be increased.


In this part of the tutorial, cryptanalysis and cryptographic attacks were discussed.


# Cryptology Quiz
---

<div style="width:100%;display:flex;flex-direction:column;gap:8px;min-height:635px;"><iframe src="https://app.letsdefend.io/gtbiodrbmpsl/quiz/cryptology-quiz"style="flex:1;" frameBorder="0" allowfullscreen></iframe></div>


