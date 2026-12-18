<!-- htb-academy-module: 520 -->

# Definitions for Cryptographic Algorithms
---

## Cryptographic Algorithm

A cryptographic algorithm is a set of mathematical rules and procedures used to transform plaintext data into ciphertext and vice versa, ensuring the information's confidentiality, integrity, and authenticity.

These algorithms are fundamental in the field of cryptography, providing the basis for secure communication and data protection in various applications, including online transactions, secure messaging, and data storage.


![](images/module-520-003.png)

( Image Source : https://www.researchgate.net/ )


For example, implementing the AES algorithm would be a wise idea.


---
## Cryptographic Protocol

A cryptographic protocol is a set of rules and procedures for securely exchanging information over a network or channel.

These protocols define how encryption, authentication, and other security mechanisms are applied to ensure the confidentiality and integrity of data during transmission, making them essential for secure online communication, such as HTTPS for web browsing and TLS/SSL for secure connections.

Although DNS, TCP, UDP, and ICMP protocols are not considered cryptographic protocols, they can be considered good examples of protocols for IT operations.


![](images/module-520-002.jpg)

( Image Source : https://wentzwu.com/ )


---
## Keyspace

Keyspace is the range of potential keys that can be used to encrypt and decrypt data and refers to the total number of possible encryption keys within a cryptographic system.

For example, a key of length 4 can have 16 different key values. In this example, the key space value is 16. Formula: 2n


---
## Kerckhoff Law

The Kerckhoffs' principle, formulated by the Dutch cryptographer Auguste Kerckhoffs in the late 19th century, states that the security of a cryptographic system should not depend on the secrecy of the algorithm, but rather on the secrecy of the cryptographic key.

In other words, even if all the details of the encryption method except the key are publicly known, a cryptographic system should remain secure.


---
## Transposition Cipher

In cryptography, transposition is a technique where characters’ positions in the plaintext are rearranged or shuffled according to a specific pattern or key.

This rearrangement does not change the characters themselves but alters their order, making it a form of permutation-based encryption.

The transposition technique is not used in modern cryptographic algorithms. However, it is useful to know how cryptographic algorithms work.


---
## Substitution Cipher

Substitution in cryptography is a technique in which each character or symbol in plaintext is replaced with another character or symbol based on a predefined rule or key. This replacement can be done on a one-to-one basis (monoalphabetic substitution) or using a more complex mapping (polyalphabetic substitution) to obscure the original message.

Substitution ciphers are a fundamental concept in classical cryptography, with examples such as the Caesar cipher and the Vigenère cipher.


---
## Block Cipher

A block cipher is a type of symmetric key encryption algorithm that processes data in fixed-size blocks, typically 64 or 128 bits long. It divides the input data into these fixed-size blocks and encrypts each block individually, making it suitable for securing large amounts of data in various cryptographic applications.


---
## Stream Cipher

Stream ciphers, a type of symmetric-key encryption, are cryptographic algorithms designed to encrypt and decrypt data one bit or one byte at a time.

In a stream cipher algorithm, the encryption process involves applying an XOR operation between the plaintext data and a keystream, which is a random or pseudorandom data stream. This process encrypts each bit or byte of data by sequentially using the keystream, ensuring that each piece of data is encrypted with a different key, thereby achieving non-repeatability.


![](images/module-520-001.png)

( Image Source : https://www.javatpoint.com/ )


This section introduces some basic concepts that should be known about cryptographic algorithms. In the next section of the module, `The Historical Development of Cryptographic Algorithms` will be explained.


# Historical Development of Cryptographic Algorithms
---

As science and technology have advanced, so have the cryptographic algorithms and the applications of these algorithms.

Many methods and algorithms have been invented in the process. The following is a list of some of the most important developments and applications:


---
## Ancient Times

The origins of cryptography date back to ancient civilizations, where early encryption methods such as Egyptian hieroglyphs and Roman ciphers were used.

However, we have no concrete information about the practices of those times.


---
## Development of Caesar Cipher (1st Century BC)

This cipher encrypts text by shifting each letter by a fixed number of positions. It is one of the simplest ciphers ever used.

The system is very simple. To encrypt a message, you simply shift each letter of the alphabet according to the key value. When you reach the end of the alphabet, you simply wrap around to the beginning. For example, if the key is 19,

- A will become T

- B will become U


![](images/module-520-009.png)

(Image Source: https://caesarcipher.net/caesar-cipher-what-it-is-and-how-it-works/ )


ROT13 is an important algorithm as a specific instance of the Caesar cipher. The popularity of ROT13 is since it involves shifting characters by exactly half the number of characters in the English alphabet, which is 13.

This means that if you encrypt a character by shifting it 13 characters, and then reverse the process by shifting it another 13 characters, you can easily restore the original text.


![](images/module-520-008.png)

( Image Source : www.wikipedia.com )


---
## Development of Vigenère Cipher (16th Century)

Invented by Blaise de Vigenère, this cipher introduced a more complex encryption method by using different keys instead of simple letter shifts.

The Vigenère cipher is a polyalphabetic substitution cipher that adds an extra layer of complexity to the Caesar cipher.

The Vigenère cipher uses a Vigenère table, which functions similarly to an encryption table. This table arranges the letters of the alphabet sequentially, representing each letter differently in different alphabets.

To encrypt, a key of the same length as the plaintext data is generated. The ciphertext is then created by finding the intersections of characters in the plaintext and the key in the Vigenère table.


![](images/module-520-007.png)


![](images/module-520-006.png)


The Vigenère cipher was considered unbreakable for a long time until the development of more advanced cryptanalysis techniques. The Vigenère Cipher was widely used and remained valid in Europe and the world until the 20th century.


---
## Development of Enigma Machine (20th Century)

The Enigma machine, used by the Germans during World War II, was a complex electromechanical encryption device, and its decryption marked a significant turning point.

Furthermore, the Enigma machine was so significant that it had an impact on the outcome of the Second World War.

The cryptographic algorithm used in the Enigma machine was known as the "Rotor Cipher" or "Rotor Machine". It was a symmetric stream cipher algorithm because the same key was used for both encryption and decryption. The Rotor Cipher employed letter-by-letter encryption through a system of rotors and performed letter transformations based on the rotation of a key. This algorithm had a complex structure where each letter was encoded into a different letter, contributing to the strength of the Enigma machine.


![](images/module-520-005.png)

( Image Source : https://themilitarymuseums.ca/ )


---
## Development of Asymmetric Cryptography (1976)

Whitfield Diffie and Martin Hellman published "New Directions in Cryptography" and showed for the first time that a cryptographic operation could be implemented without sharing the secret key.

This method was the first step in the revolution that allowed cryptography to be used in everyday life.

Until then, cryptography had been a limited application that could only be used by governments or very critical organizations.


![](images/module-520-004.png)


---
## Development of RSA Algorithm (1977)

Developed by Ron Rivest, Adi Shamir, and Leonard Adleman, RSA introduced the concept of public-key cryptography, marking the beginning of modern cryptography.


---
## Publication of the DES algorithm as a standard by NIST

In 1977, the DES algorithm was published as an international standard by NIST. This was the first step for NIST to become the international authority on cryptology.

The AES algorithm, which is the most widely used cryptographic algorithm today, was also selected as a standard by NIST in a convention in 2000.


---
## Development of MD5 and Hash Algorithms: (The early 1990s)

Hash algorithms were developed in the early 1990s. They differed from the classical algorithms in that they did not make use of the key parameter and the data resulting from the algorithm could not be retrieved through decryption.

The development of hash algorithms was a critical turning point for the successful implementation of many applications such as data integrity, data integrity and authentication.

In this section, the historical development of cryptographic algorithms was explained. In the next section of the module, `Classification of Cryptographic Algorithms` will be covered.


# Classification of Cryptographic Algorithms
---

## Why We Need Different Cryptographic Algorithms Are Needed

Looking at academic materials, we can see that cryptographic algorithms have many structures and names. This begs the question:

#### Why are there so many different cryptographic algorithms?

The main reason is that different information security components require different services. Information security is not just a matter of confidentiality. It also has aspects like integrity, accessibility, and non-repudiation.

Therefore, different cryptographic services and algorithms are needed to support each component.

The table below provides examples of the use of different cryptographic services and algorithms for different information security needs.


![](images/module-520-011.png)


The diversity of cryptographic services and algorithms is also driven by the following requirements:

`Security needs:` Different algorithms are designed to meet different security requirements. Some algorithms are designed for high levels of security, while others are designed for lower-level applications, allowing users to choose the appropriate level of protection.

`Diverse use cases:` Cryptography is used in various domains such as communications, data storage, authentication, and more. Different algorithms are tailored to meet the specific needs and constraints of these diverse applications.

`Advances in technology:` As computing power and technology evolve, older cryptographic algorithms may become vulnerable to attacks. New algorithms are developed to stay ahead of potential threats and maintain security.

`Research and Innovation:` Cryptographers are constantly researching innovative approaches to encryption and decryption. This research leads to the development of new algorithms that may offer improved efficiency, speed, or resistance to future cryptographic attacks.

`Standardization and interoperability:` Standardization organizations and industries adopt specific cryptographic algorithms to ensure compatibility and interoperability across different systems and devices.


---
## Basic Classification Diagram for Cryptographic Algorithms

Cryptographic algorithms can be classified in various ways based on different perspectives. However, the most reasonable classification would be as follows. The classification is first shown in the diagram below. Starting with the next section, detailed information will be provided according to the classes.


![](images/module-520-010.png)


This section explains why different cryptographic algorithms are needed and discusses how to classify cryptographic algorithms. The next section will cover `Symmetric Algorithms`.


# Symmetric Algorithms
---

When you think of cryptographic applications and algorithms, symmetric algorithms are the first to come to mind.

Their most fundamental characteristic is that they encrypt and decrypt data with the same key.


![](images/module-520-013.png)


Symmetric algorithms are still widely used in general modern cryptography.

Below are the basic characteristics of symmetric algorithms that are considered the most important for cryptographic applications.


---
## Critical Symmetric Algorithm


#### DES (Data Encryption Standard)

DES (Data Encryption Standard) is a symmetric key block cipher algorithm that was widely used for secure data encryption until it was superseded by more advanced encryption algorithms.

It was developed by IBM and adopted as a federal standard in the United States in the 1970s.

`Key Points` :

- DES works with 64-bit data blocks and uses a 56-bit key for encryption and decryption.

- It uses a fixed number of 16 rounds of the Feistel network to perform data encryption.

- DES encryption involves an initial permutation, 16 rounds of processing, and a final permutation.

- Although groundbreaking then, DES is considered insecure against modern cryptographic attacks due to its short key length.


#### TDES (3DES)

Triple DES (3DES), also known as TDES or TDEA, is a symmetric key block cipher algorithm that increases security by applying the Data Encryption Standard (DES) algorithm three times with different keys. It is used to encrypt and decrypt data and is considered more secure than the original DES.

#### Key Points:

- It was developed by IBM to improve the security of the original Data Encryption Standard (DES) algorithm. It was completed in the 1990s, and TDES has been in widespread use since 1998 to provide a stronger form of encryption.

- For better security, Triple DES uses the DES algorithm three times in a row with three different keys.

- It operates on 64-bit blocks of data, similar to DES, but the effective key length is extended to 168 bits (three 56-bit keys) and can also be used with 2 keys (112 bits - two 56-bit keys).

- Triple DES is more secure than single DES and is still used in some legacy systems and applications.

- In particular, the 3-key version is still considered fundamental for security in the field.


![](images/module-520-012.png)


#### AES (Advanced Encryption Standard)

AES (Advanced Encryption Standard) is a symmetric key block cipher algorithm widely used for secure data encryption. It is known for its high level of security and efficiency, making it the standard encryption choice for many applications and organizations.

`Key Points` :

- The U.S. National Institute of Standards and Technology (NIST) selected AES as the encryption standard in 2001, replacing DES and 3DES.

- AES operates on fixed-size data blocks, with key lengths of 128, 192, or 256 bits

- It uses a substitution-permutation network (SPN) structure that involves multiple rounds of substitution, permutation, and mixing operations.

- AES is highly secure and resistant to known cryptographic attacks when used with an appropriate key length.

- It is widely used to secure data in various applications, including secure communications, data storage, and more.

- AES encryption and decryption processes are fast and efficient, making it suitable for software and hardware implementations.

- AES is considered one of the most secure encryption algorithms available today, and it is an integral part of modern encryption protocols and systems.


#### IDEA (International Data Encryption Algorithm)

IDEA (International Data Encryption Algorithm) is a symmetric key block cipher algorithm used for secure data encryption. It is designed to provide strong security and efficient encryption and decryption processes.

#### Key Points:

- IDEA was developed by James Massey and Xuejia Lai. It was first released in 1991.

- IDEA works with 64-bit data blocks and uses a 128-bit key for encryption and decryption.

- To ensure data security, it uses a combination of substitution, permutation, and modular arithmetic operations.

- Known for its effectiveness, IDEA has been widely used in various applications, including secure communications and data storage.

- While IDEA provides strong security, it is less widely used today and its use has declined in favor of more modern encryption algorithms such as AES.

- It is important to note that IDEA is subject to patent restrictions that may limit its use in certain applications and jurisdictions.


#### Skipjack

Skipjack is a symmetric key block cipher algorithm developed by the U.S. government for secure data encryption, primarily related to the controversial Clipper chip. It uses a 64-bit block size and an 80-bit key.

#### Key Points:

- Skipjack was developed by the U.S. National Security Agency (NSA) in the 1990s as part of the Clipper Chip initiative.

- It uses a 32-round Feistel network structure to perform encryption and decryption.

- Skipjack's main purpose was to provide secure communications while allowing government access for law enforcement and national security purposes, leading to debates about privacy and security.

- The algorithm was initially classified, but was later declassified and its specifications made public.

- Due to security concerns and the controversy surrounding government backdoors, Skipjack is not widely used in modern encryption applications, and more transparent encryption algorithms are preferred.


#### RC5

RC5 is a symmetric key block cipher algorithm designed for secure data encryption. It is known for its simplicity and adaptability, allowing for variable block sizes and key lengths.

#### Key Points:

- RC5 was developed by Ronald Rivest in 1994 as an improvement over previous algorithms (such as RC4).

- It is highly customizable, supporting various block sizes and key lengths to meet different security requirements.

- RC5 uses a variable number of encryption rounds, with a minimum of 12 rounds recommended for strong security.

- The algorithm utilizes simple operations such as modular addition and bitwise XOR to ensure data security.

- While RC5 has some advantages in flexibility, it is not as widely used as more established encryption algorithms such as AES due to its relatively limited adoption and lack of extensive analysis.


---
## Strengths and Weaknesses of Symmetric Algorithms

Symmetric algorithms are very powerful in terms of ease of application and speed. On the other hand, it is weak in terms of key management. Below are the strengths and weaknesses in more detail.


#### Strengths

- `Speed and Efficiency:` Symmetric encryption algorithms are often very fast and can encrypt large amounts of data quickly. This makes them suitable for applications such as online communication and data storage.

- `Strong Encryption:` In combination with secure key management, symmetric algorithms can provide strong encryption even with shorter key lengths.


#### Weaknesses

- `Complexity of Key Management` : Symmetric encryption requires secure key management to provide strong security. Securely sharing, storing, and rotating keys can be challenging.

- `Key Distribution Issues` : Transporting and securely sharing keys can be difficult when secure key sharing is required between two remote parties.


---
## Applications of Symmetric Algorithms

In general, symmetric algorithms can be used anywhere to ensure data security during storage, transmission, and processing.

The following are examples of common applications for better understanding.

`Data Encryption:` Symmetric encryption is often used to secure data at rest, such as encrypting files and folders on a computer's memory or databases containing sensitive information.

`Communication Security:` Symmetric encryption is applied to secure communication channels, ensuring that data transmitted between two parties remains confidential. This is commonly used in protocols like HTTPS for secure web browsing.

`Password Storage:` Symmetric encryption can be used to securely store passwords in databases by encrypting them. When a user enters a password, the system can decrypt and compare the password to authenticate the user.

`Secure Messaging:` Messaging applications often use symmetric encryption to encrypt the content of messages between users, ensuring privacy during communication.

`File/Disk Encryption:` Encrypting entire disks or specific files and folders is a common application, ensuring that data remains secure even if physical access to a device is gained.

`Data Backup:` Symmetric encryption can be used to protect sensitive data in transit and at rest when backing it up to remote servers or cloud storage.

These are just a few examples of the many uses where symmetric encryption plays a critical role in securing data and communications. Symmetric encryption is known for its efficiency and speed, making it suitable for various security scenarios.

This section of the module introduces some symmetric algorithms, their properties, strengths and weaknesses, and various applications of symmetric algorithms. The next section will cover `Asymmetric Algorithms`.


# Asymmetric Algorithms
---

Since ancient times, cryptography has been used as a security technique. However, the methods used were symmetric, meaning that the same key was used to encrypt and decrypt.

This method had significant limitations, which are illustrated in the following 2 cases:


![](images/module-520-020.png)


![](images/module-520-019.png)


Whitfield Diffie and Martin Hellman published the article "New Directions in Cryptography" in 1976. With this article, they showed for the first time that a cryptographic operation could be implemented without sharing the secret key.

The published article introduced the concepts of "public key" and "private key".


![](images/module-520-018.png)


Based on the difficulty of factoring large primes, they proved mathematically that private keys are inaccessible from public keys and data.

This article, which laid the foundation for asymmetric algorithms, solved the problems associated with key sharing. Thus, it enabled the use of cryptography in everyday life and commercially.


![](images/module-520-017.png)


#### Diffie Hellman Protocol

The same article ("New Directions in Cryptography") also introduces the Diffie-Hellman protocol for sharing keys using a public and private key pair. The Diffie-Hellman protocol is not an algorithm. However, it plays an important key role in understanding asymmetric cryptography and asymmetric algorithms.


![](images/module-520-016.png)


#### Here is how it works:

- In the first step, both parties choose a large prime number (p) and another number (g) that is a primitive root modulo p. These parameters are publicly known.
- Both parties generate their private keys, which are random numbers known only to themselves.
- Using their private keys, both parties compute their public keys. This calculation is done as g^a mod p and g^b mod p.
- Both parties exchange their public keys, but at this point, the keys are still encrypted.
- They each use the received public keys and their own private keys to calculate a shared secret key, which includes performing an exponential operation on the received public keys and their private keys.


---
## Critical Asymmetric Algorithm


#### RSA

RSA (Rivest-Shamir-Adleman) is a widely used asymmetric encryption algorithm that uses a pair of keys, consisting of a public key for encryption and a private key for decryption, to ensure secure data communication.

Although RSA is a relatively old design and implementation, it is still one of the most widely known and used algorithms in modern cryptography.

#### Key Points:

- The RSA algorithm was developed in 1977 by Ron Rivest, Adi Shamir, and Leonard Adleman at the Massachusetts Institute of Technology (MIT) and Stanford University.
- The security of RSA is based on the difficulty of factoring the product of two large prime numbers, which makes it computationally difficult to derive the private key from the public key.
- RSA is widely used for secure communications, digital signatures, and key exchange in various applications.
- It enables secure data transmission over an insecure network, such as the Internet.
- RSA key lengths are chosen based on the desired level of security, with longer keys providing stronger protection against attacks.
- RSA is considered a secure encryption method when used with sufficiently long keys, and it remains a fundamental component of modern cryptography.

The RSA algorithm can perform both encryption and digital signing using the public/private key pair.


![](images/module-520-015.png)


#### Elliptic Curve

Elliptic Curve Cryptography (ECC) is a modern asymmetric encryption algorithm that relies on the mathematics of elliptic curves to provide strong security with relatively short key lengths and smaller block sizes.

#### Key Points:

- The elliptic curve cryptographic algorithm is the work of Neal Koblitz and Victor Miller, independently. Koblitz published his work in 1987, while Miller worked on the subject in 1986. Elliptic curve cryptography has been used extensively in security applications and cryptographic protocols since its formal publication.
- ECC uses the mathematical properties of elliptic curves over finite fields to perform encryption, digital signing, and key exchange.
- ECC provides a high level of security while requiring shorter key lengths (e.g., 256 bits) than other encryption types such as RSA, making it computationally efficient.
- Block sizes in ECC depend on the specific cryptographic scheme used but they are typically smaller because ECC deals primarily with point operations on elliptic curves.
- It is widely used in secure communications, mobile devices, and Internet of Things (IoT) applications because of its efficiency and strong security.
- The security of ECC is based on the difficulty of solving the Elliptic Curve Discrete Logarithm Problem (ECDLP), considered a difficult computation problem.
- The adoption of ECC has grown in recent years because it provides robust security with lower computational resources, making it suitable for resource-constrained devices and applications.


#### El Gamal

ElGamal is an asymmetric encryption algorithm that uses the mathematics of discrete logarithms to provide secure communication. It enables secure data exchange using a public key for encryption and a private key for decryption.

The ElGamal encryption algorithm was developed by cryptographer Taher ElGamal in 1985 and was officially made public in the same year.

At the time of its disclosure, one of ElGamal's major advantages over the RSA algorithm was that it was in the public domain.

Dr. El Gamal did not obtain a patent on his extension of Diffie-Hellman, and it is freely available for use, unlike the then-patented RSA technology. (RSA released its algorithm into the public domain in 2000.)

However, El Gamal also has a major drawback-the algorithm doubles the length of any message it encrypts. This is a major problem when encrypting long messages or data to be transmitted over a narrow bandwidth communication line.

#### Key Points:

- ElGamal encryption involves three key elements: a public key, a private key, and a random session key.
- It is used for secure data transmission, digital signatures, and key exchange.
- The security of ElGamal is based on the difficulty of solving the discrete logarithm problem in a finite field.
- While it provides strong security, ElGamal encryption is generally slower and requires larger key sizes than some other encryption algorithms such as RSA or ECC.


---
- Strengths and Weaknesses of Asymmetric Algorithms
- The strengths and weaknesses of asymmetric algorithms are outlined below:

#### Strengths:

- `Key Exchange without Prior Sharing:` Asymmetric algorithms address a major limitation of symmetric encryption by allowing secure key exchange between parties without the need for a pre-shared secret.

#### Weaknesses:

- `Computational Complexity` : Asymmetric encryption is computationally intensive compared to symmetric encryption, making it slower and less efficient for encrypting large amounts of data.
- `Key Length` : Longer key lengths are required to achieve equivalent security compared to symmetric encryption, which can be resource-intensive.
- `Vulnerability to Quantum Computing` : Future quantum computers could break many current asymmetric encryption algorithms, which would pose a long-term security risk.


---
## Applications of Asymmetric Algorithms

With their flexible structures, asymmetric algorithms provide services to various components of information security.


![](images/module-520-014.png)


As a result, they are used in many different places in IT infrastructures. Below are examples of some key application areas:

`Secure Communication:` Asymmetric encryption is widely used to secure communication channels such as email, messaging applications, and virtual private networks (VPNs).

`SSL/TLS Security:` Asymmetric algorithms in SSL/TLS contribute to security by enabling secure key exchange between a client and a server, ensuring that the session's symmetric encryption keys can be securely established, preventing eavesdropping and man-in-the-middle attacks.

`Identity Verification:` Asymmetric encryption can be used to authenticate users, particularly to confirm that a user is authorized to access a system or service.

`E-commerce:` E-commerce transactions use asymmetric encryption to ensure the security of both the buyer and the seller, especially by protecting sensitive data such as credit card information.

`Electronic Signatures` : Asymmetric encryption facilitates the creation of e-signatures, ensuring the authenticity and integrity of electronically signed documents.

`Digital Certificates:` Public key infrastructure (PKI) relies on asymmetric encryption to issue digital certificates that validate the identity of individuals or entities in online transactions.

In this section, we have covered specific asymmetric algorithms, the properties of these algorithms, the strengths and weaknesses of asymmetric algorithms, and examples of applications of asymmetric algorithms. `Hash Algorithms` will be covered in the next section of the module.


# Hash Algorithms
---

A hash algorithm is a mathematical function that takes an input (or "message") and returns a fixed-size string of bytes, which is typically a hexadecimal number. Hash functions are commonly used in cryptography and data integrity verification.

Hash algorithms differ from classical cryptographic algorithms in that they are primarily designed for one-way data transformation, generating fixed-size hash values, whereas classical cryptographic algorithms involve encryption and decryption processes with the goal of secure communication or data protection.


---
## Basic Characteristics of Hash Algorithms

- Hash algorithms are deterministic, meaning that the same input will always produce the same output (hash value).
- They are designed to be fast to compute, making them suitable for various applications, including password storage, data verification, and digital signatures.
- A small change in the input data will result in a significantly different hash value, making hash functions useful for detecting even minor alterations in data.


![](images/module-520-026.png)


---
## Critical Hash Algorithm


#### MD5

MD5 (Message Digest Algorithm 5) is a widely used cryptographic hash function that generates a 128-bit (16-byte) hash value from input data.

`Key Points` :

- It was developed in 1991 by Ronald Rivest.
- It is no longer considered secure for cryptographic purposes due to vulnerabilities that allow collision attacks.
- MD5 has been largely replaced by more secure hash functions such as SHA-256 in security-critical applications.
- It is still used in non-cryptographic applications where high security is not a primary concern.


![](images/module-520-025.png)


#### SHA-1

SHA-1 (Secure Hash Algorithm 1) is a cryptographic hash function that produces a fixed-size 160-bit (20-byte) hash value from input data.

#### Key Points:

- Developed by the National Security Agency (NSA) in 1993, it was once widely used but is now deprecated.
- SHA-1 is used for data integrity verification, digital signatures, and certificate authorities.
- It is considered weak for security purposes due to vulnerabilities that allow collision attacks.
- SHA-1 has been succeeded by more secure hash functions like SHA-256 and SHA-3 for cryptographic applications.


#### SHA-2

SHA-2 (Secure Hash Algorithm 2) is a family of cryptographic hash functions that includes SHA-224, SHA-256, SHA-384, SHA-512, SHA-512/224, and SHA-512/256. These algorithms produce fixed-size hash values from input data.

#### Key Points:

- The SHA-2 family was developed by the National Security Agency (NSA) and published by the National Institute of Standards and Technology (NIST).
- SHA-2 was introduced in 2001 as an improvement over previous hash functions.
- It provides a higher level of security than previous hash functions such as SHA-1 because it is resistant to collision attacks.
- It offers a higher level of security compared to earlier hash functions like SHA-1, as it is resistant to collision attacks.
- SHA-2 hash functions produce hash values with various bit lengths (e.g., 256 bits for SHA-256, 512 bits for SHA-512).
- It is considered one of the most secure hash functions recommended for most cryptographic applications today.


#### SHA-3

SHA-3 (Secure Hash Algorithm 3) is a family of cryptographic hash functions designed to provide secure and efficient hashing for various applications. It includes hash functions with different output lengths.

#### Key Points:

- SHA-3 was selected through a public competition initiated by NIST (National Institute of Standards and Technology) and announced as the winner on October 2, 2012.
- It offers strong security properties and is designed to be resistant to various cryptographic attacks.
- The SHA-3 family includes hash functions with different output lengths, such as SHA3-224, SHA3-256, SHA3-384, and SHA3-512.
- SHA-3 provides a new approach to hashing using a construction based on the Keccak sponge construction.


#### HMAC

The HMAC algorithm differs from classic hash algorithms in that it is a keyed operation. However, other than the key, the algorithm used is a hash algorithm. Therefore, the term "HMAC implementation" can be used instead of "HMAC algorithm".

HMAC uses a secret key to process data with a hash function, generating a unique code. This code is used to verify that the data being transmitted has not been tampered with and is from the correct source. HMAC is particularly useful for ensuring data security during transmission and for authentication.

#### Key Points:

- HMAC was developed in 1996 by Mihir Bellare, Ran Canetti, and Hugo Krawczyk.
- HMAC requires a secret key, known only to the sender and receiver, to generate and verify the authentication code.
- HMAC is compatible with a variety of hash functions, allowing users to choose the one that best meets their security needs. Common hash functions used with HMAC include SHA-256 and MD5.
- The HMAC code is non-reversible, meaning it cannot be used to recover the original data or the secret key.
- The security of HMAC depends on the length and strength of the secret key. Longer and more complex keys enhance security.


![](images/module-520-024.png)


#### Windows Hash

Windows password hashes are the cryptographic representations of user passwords that the Windows operating system stores for authentication purposes. These hashes increase security by eliminating the need to store plaintext passwords.

#### Key Points:

- Windows uses various hashing algorithms to store password hashes, including NTLM (NT LAN Manager) and LM (LAN Manager).
- `NTLM Hash:` The NTLM hash is typically used in the NTLMv1 and NTLMv2 authentication protocols. NTLMv1 is an older version that derives the NTLM hash using the MD4 (Message Digest 4) algorithm.

NTLMv2, on the other hand, is a more secure version and derives the hash using the HMAC-MD5 (Hash-based Message Authentication Code using MD5) algorithm.

- `LM Hash:` LM hash is an outdated and insecure method of storing passwords and is not recommended for modern Windows systems.
- LM hash divides passwords into seven-character blocks, converts each block to uppercase, and then uses the Data Encryption Standard (DES) algorithm to convert it into two different password hashes. Due to its security weaknesses, LM hash is no longer used in modern versions of Windows.


---
- Strengths and Weaknesses of Hash Algorithms
- The strengths and weaknesses of hash algorithms are summarized below:

#### Strengths:

- `Fast Computation` : Hash algorithms are generally fast to compute, which is beneficial for such tasks as high-volume data clustering and digital signature verification.
- `Fixed Length` : Hash functions produce fixed-length output regardless of the input size. This ensures that hash values are consistent and makes it easier to compare data of different sizes.

#### Weaknesses:

- `Precomputed Tables` : Hash algorithms can be vulnerable to attacks using precomputed "hash tables" (rainbow tables). These tables match specific hash values to corresponding inputs.
- `Collision Issues` : Weak hash algorithms may generate the same hash value for different inputs, leading to security issues.


---
## Applications of Hash Algorithms

In general, the "integrity" component of information security is provided by hash algorithms.

Because of their capabilities, they enable many applications in IT infrastructures and daily life.

Some of the most critical applications of hash algorithms are listed in the following:


#### Digital Signature

Digital signature operation is a service provided by asymmetric algorithms. However, asymmetric algorithms are known to be relatively slow due to the mathematical functions they use. Therefore, signing large data is a significant challenge.

To overcome this, large data is hashed before it is signed. The output of the hash operation, a fixed and concise text, is signed. A similar process is performed on the recipient side, where the received large data is compared to the hash value of the signature to ensure its integrity.


![](images/module-520-023.png)

( Image Source: X @ExonumPlatform )


#### Secure Software Downloads

Hash algorithms are used to secure software downloads from the Internet by providing a way to verify the integrity of downloaded files. Here's how it works:

`1. File Hashing:` Before making a software file available for download, the software supplier calculates the hash value (checksum) of the file using a hash algorithm (e.g., SHA-256). This hash value is unique to the contents of the file.

`2. Publishing the hash:` The software supplier publishes this hash value on their website or a trusted platform along with the software download link.

`3. Download:` Users download the software from the Internet.

`4. Verification:` After downloading, users can calculate the hash value of the downloaded file using the same hash algorithm.

`5. Comparison:` Users compare the calculated hash value of the downloaded file with the hash value published on the provider's website. If the two hash values match, it means that the file has not been tampered with during the download process.


![](images/module-520-022.png)


If the hash values match, users can trust that the downloaded software is authentic and hasn't been tampered with. If they don't match, it's an indication that the file may be corrupt or malicious, and users should avoid installing it. This process ensures that users can safely obtain software from the Internet.


#### Secure Credential Management

Hash algorithms are commonly used to store passwords securely in databases. Here's a brief explanation of their use:

`1. Password Hashing:` When a user creates or updates their password, the system applies a hash algorithm (e.g. MD5, SHA) to convert the plaintext password into a fixed-size hash value.

`2. Hash storage:` The system stores the hash value in the database instead of storing the actual password.

`3. Verification:` When the user attempts to log in, the system creates a hash of the password that was entered and compares it to the stored hash value.

`4. Security:` Access is granted if the two hash values match. Since the original password is never stored, even if the database is compromised, attackers cannot easily retrieve plaintext passwords.

This practice enhances security by protecting user passwords from exposure in case of a data breach or unauthorized database access.


![](images/module-520-021.png)


The first part of the module introduces hashing algorithms, their properties, their strengths and weaknesses, and examples of their applications. The next section will cover `Monitoring the Security Status of Cryptographic Algorithms`.


# Monitoring the Cryptographic Algorithms
---

The security of cryptographic algorithms is constantly evolving with technological advances and new situations in the field. In this context, it is crucial to keep track of which versions of algorithms are secure, and this should be done from reliable sources. Relying on speculation can be misleading.

One of the most important sources for this purpose is the "NIST SP 800-57" guide. ( https://csrc.nist.gov/pubs/sp/800/57/pt1/r5/final ).

Below are sample information tables from the NIST SP 800-57 guide that are critical to the process.


![](images/module-520-029.png)


`SHA-1` : SHA-1 has been shown to provide less than 80 bits of security for digital signatures that require collision resistance. As of the release of this section, the security strength against digital signature collisions remains a matter of speculation.

Key size is one of the critical aspects of algorithm security. The correct approach to this problem is as follows:

- Larger key sizes for the same algorithm usually imply greater security.

- Different key sizes for the same algorithm do not necessarily mean that the one with the smaller key size is insecure. For example, AES-256 is considered secure, but AES-128 also provides a strong level of security.

- It cannot be said that a larger key size is always more secure when considering different algorithms. For example, AES-128 is much stronger than RSA-1024.


![](images/module-520-028.png)


![](images/module-520-027.png)


# Conclusion of This Module
---

This module focuses on cryptographic algorithms, one of the critical and specific areas for information security. Although cryptographic algorithms are a specific area, it is also important as a component of many applications in information security. For example, when providing network security, making the right choices for cryptographic algorithms in the protocols that provide security is critical.

The module aims to provide an information security professional with a basic understanding of these algorithms and the infrastructure to make the right technical decisions in these applications.

#### This module explains:

- The basic concepts and definitions of cryptographic algorithms.
- How cryptographic algorithms have evolved historically.
- The most basic classification approach for cryptographic algorithms and defined symmetric, asymmetric, and hash algorithm groups.
- Symmetric algorithms in-depth and elaborates on algorithms such as AES and DES.
- Weaknesses and strengths of symmetric systems and application areas with examples.
- Asymmetric algorithms and examples like RSA and Elliptic Curve.
- Weaknesses and strengths of asymmetric systems and examples of applications.
- Information about hash algorithms and their application areas with examples.
- The authorities and resources are given to follow the security and currency of cryptographic algorithms.


# Cryptographic Algorithms
---

<div style="width:100%;display:flex;flex-direction:column;gap:8px;min-height:635px;"><iframe src="https://app.letsdefend.io/gtbiodrbmpsl/quiz/cryptographic-algorithms"style="flex:1;" frameBorder="0" allowfullscreen></iframe></div>


