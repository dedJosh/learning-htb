<!-- htb-academy-module: 326 -->

# Introduction
---

This module will focus on asymmetric encryption and the public key infrastructure (PKI) environment. The sections covered are:

- Introduction to CA and Certificates
- Public Key Infrastructure Management
- How to Implement PKI
- Recap Of Public Key Infrastructure

We’ll start with a brief review of encryption, followed by an introduction to the fundamentals of PKI. You will also learn important concepts related to managing a PKI.


The next section of the module will cover "`Introduction to CA and Certificates`".


# CA and Certificates
---

There are two main types of encryption, symmetric and asymmetric. Symmetric encryption uses the same key for both encryption and decryption. Asymmetric encryption, uses a pair of keys for both encryption and decryption.

In an asymmetric key pair, one key is public, and the other is private, as shown in the figure. The public key is available to everyone in the system, while the private key is kept secret by the user.

![](images/module-326-003.png)

( Image Source : https://www.codecademy.com/article/public-key-infrastructure )


<div style="width:100%;display:flex;flex-direction:column;gap:8px;min-height:635px;"><iframe src="https://letsdefend.org/Public-Key-Infrastructure/Asymmetric-Encryption.html" title=" - LD Iframe" style="flex:1;" frameBorder="0" allowfullscreen></iframe></div>





To encrypt a message, the recipient’s public key is used. The sender’s private key is used to digitally sign the message, ensuring that the sender can be identified, a concept known as non-repudiation.

The public key infrastructure (PKI) is an entire system of components designed to manage and use public and private keys. One of the basic components of this infrastructure is the certificate. Let's begin by discussing what a certificate is and its role within the PKI.

For the Security+ exam, it's important to know when to use a public key and a private key in cryptographic functions. Remember that the recipient’s public key is used to encrypt data or messages, ensuring that only the recipient’s private key can decrypt the information.

In addition, the sender's private key is used to digitally sign a message. This digital signature verifies the sender's identity because only the sender has access to his or her private key.


---
## Certificates

A certificate is an electronic file that stores a public key and associates the public key with an entity, such as a person or a company. For example, if you host a website and want to secure communications, you need to configure the web server with a public key. You obtain a certificate that contains the public key and assign it to the web server to encrypt communications.

The certificate stores not only the public key, but also information about the owner of the public key. Therefore, it is considered an electronic file that binds the public key to its owner.


A digital certificate includes the following attributes, which are fields of information stored within the certificate:

- `Public Key` : The public key of the certificate owner.

- `Algorithm` : The asymmetric algorithm used by the certificate.

- `Serial Number` : A unique serial number assigned to the certificate.

- `Subject` : The name of the organization or individual to whom the certificate is assigned.

- `Issuer` : The organization or entity that issued the certificate.

- `Valid From` : The start date of the certificate's validity period.

- `Valid To` : The end date of the certificate's validity period.

- `Thumbprint Algorithm` : The algorithm used to create a hash of the certificate to ensure it has not been altered.

- `Thumbprint` : The hash value of the certificate.

![](images/module-326-002.png)

( Image Source : https://knowledge.digicert.com/solution/what-extensions-and-details-are-included-in-a-ssl-certificate )


Certificate is an electronic document that connects an entity to a public key. It is important to note that this certificate is also signed by the Certificate Authority (CA) that issues it.


---
#### Certificate Types

There are various types of certificates, each suited for specific purposes. Here's an overview:

- `Wildcard Certificates`: Cover multiple subdomains under a single domain (e.g., `*.google.com`).

- `SAN Certificates`: Allow multiple domain names to be covered by one certificate (e.g., mail.google.com, autodiscover.google.com).

- `Code Signing Certificates`: Digitally sign application code to verify origin and integrity.

- `Self-Signed Certificates`: Created and signed by the entity itself, typically used by the root CA.

- `Machine/Computer Certificates`: Encrypt communications between computers on a network.

- `E-mail Certificates`: Use S/MIME to encrypt email messages.

- `User Certificates`: Encrypt data like files on a disk (e.g., used with Microsoft EFS).

- `Root Certificates`: Self-signed certificates used by the root CA to sign other certificates.

- `Domain Validation Certificates`: Validate domain ownership for SSL/TLS certificates.

- `Extended Validation Certificates`: Verify domain and organization details for higher assurance of legitimacy.


---
#### Certificate Formats

Certificates are stored in different file formats, depending on their encoding and use case. Common formats include:

- `DER/CER` : Distinguished Encoding Rules (DER) and Canonical Encoding Rules (CER) are binary formats for certificates. DER files typically have extensions “.der” or “.cer”.

- `PEM` : Privacy-enhanced Electronic Mail (PEM) is an ASCII format used for certificates. PEM files often have extensions “.pem”, “.crt”, “.cer”, or “.key” and are easily identified by the text that begins with “-----BEGIN CERTIFICATE-----” and ends with “-----END CERTIFICATE-----”.

- `PFX/P12` : The Personal Information Exchange (PFX) format, also known as P12 or PKCS#12, is a binary format used in Microsoft environments for importing and exporting certificates. PFX files have “.pfx” or “.p12” extensions.

- `P7B` : The P7B format, or PKCS#7, is an ASCII format for storing certificate information. These files begin with "-----BEGIN PKCS7-----" and end with "-----END PKCS7-----". P7B files have a ".p7b" or ".p7c" extension.



<div style="width:100%;display:flex;flex-direction:column;gap:8px;min-height:635px;"><iframe src="https://letsdefend.org/Public-Key-Infrastructure/Certificate-Formats.html" title=" - LD Iframe" style="flex:1;" frameBorder="0" allowfullscreen></iframe></div>




For the Security+ exam, you should be familiar with the various certificate file types listed. Keep in mind that if you need to export a certificate that contains a private key, you should use a ".pfx" file. However, if you're only exporting the public key, a .cer file will suffice.


---
## CAs

Certificate Authorities (CAs) are responsible for issuing and managing certificates within a Public Key Infrastructure (PKI). The certificate containing the public key is provided by the CA. There are two types of CAs:

- `Public CA` : Public CAs sell certificates to businesses for use in various applications. The advantage of using a public CA is that many applications, such as web browsers, automatically trust certificates from well-known public CAs like Entrust, Verisign, and GoDaddy.

- `Private CA` : When an organization sets up its own PKI, it acts as a private CA. This allows the organization to issue its own certificates without incurring costs for each certificate. Using a private CA is beneficial for internal use, as it avoids the fees associated with certificates from public CAs.

![](images/module-326-001.png)

( Image Source : https://docs.aws.amazon.com/privateca/latest/userguide/ca-hierarchy.html )


The first CA installed in a PKI infrastructure is called the root CA. The root CA has its own certificate with which it digitally signs all certificates it issues. This signature is recorded in the Issuer field of the certificates. Since the root CA is at the top of the hierarchy, it has a self-signed certificate, meaning it signs its own certificate to establish its authority.

For the Security+ exam, remember that the PKI consists of a hierarchy of CAs, with the root CA having a self-signed certificate. Also note that all objects in a PKI use object identifiers (OIDs). An OID is a globally unique name that is assigned to each object in the infrastructure.


#### Online CA vs. Offline CA

In a PKI system, subordinate CAs enable the root CA to remain offline. They enhance security by disconnecting the root CA from the network, which reduces the risk of compromise.

In the event of a CA breach, all certificates from that CA and its subordinate CAs will be affected. The root CA should be kept offline while certificate issuance is managed by subordinate CAs to help ensure the root CA is kept safe from malicious attacks.


#### Registration Authority (RA)

The RA processes certificate requests and verifies the identity of the requester according to security policies. It then forwards validated requests to the CA for certificate issuance.


---
#### Repository

The repository stores certificates and public keys, typically in an LDAP-compliant directory. It should be accessible to PKI participants for key retrieval and backed up regularly to ensure data integrity and availability.


The next section of the module will cover " `Public Key Infrastructure Management` ".

<div style="width:100%;display:flex;flex-direction:column;gap:8px;min-height:635px;"><iframe src="https://app.letsdefend.io/puobukamwoyh/quiz/ca-and-certificates"style="flex:1;" frameBorder="0" allowfullscreen></iframe></div>


# Public Key Infrastructure Management
---

Managing a Public Key Infrastructure (PKI) requires meticulous planning. This section covers certificate life cycles, revocation methods, and critical PKI operational terms.


---
## Certificate Life Cycle

Certificates progress through defined stages from creation to expiration:

- `Certificate Request`: The process begins when a request for a certificate is submitted to the RA or CA. For example, if you need to secure traffic to your intranet server, you would submit a request to the RA, who would then validate it. This is often done through a web interface set up to handle certificate requests.
    
- `Certificate Issued`: After the RA validates the request, it forwards it to the CA. The CA then creates and digitally signs the certificate, indicating its origin. The CA also sets a validity period, typically one or two years.
    
- `Renewal`: Certificates are generally valid for a fixed period of time, after which they must be renewed to extend their usability. Renewal is typically done annually or biennially. If you don't renew a certificate before it expires, it becomes unusable because applications rely on the validity period.
    
- `Suspension and Revocation`: If the CA detects fraudulent activity related to the certificate, it can suspend or revoke it. A suspended certificate is currently unusable, but can be reactivated. A revoked certificate is permanently disabled. Details about revoked certificates are covered in the next section.
    
- `Destruction/Expiration`: When a certificate reaches the end of its validity period, it must be properly destroyed to prevent unauthorized access. This includes ensuring that the associated keys are handled securely to prevent misuse. An expired certificate is no longer valid and cannot be used.


---
## Certificate Revocation Lists (CRLs) and OCSP

If a certificate needs to be revoked - perhaps due to fraud or a security issue - the CA handles that process. Here's how it works:

- `Certificate Revocation List (CRL)`: The CA maintains a CRL, which is a list of certificates that have been revoked before their expiration date. This list is regularly updated and made available on a website. Applications check this list to ensure that a certificate has not been revoked before trusting it.
    
- `Online Certificate Status Protocol (OCSP)`: Another way to check certificate status is through OCSP. Instead of downloading and checking a CRL, applications can query an OCSP responder to get real-time information about whether a certificate is valid or revoked. OCSP provides a faster and more efficient way to verify certificate status compared to CRLs.


For the Security+ exam, it's important to know that the Certificate Revocation List (CRL) is published periodically by the CA. Applications use the CRL to verify that a certificate has not been revoked before accepting it.

OCSP is another way to verify that a certificate has not been revoked. This protocol uses HTTP to communicate with the CA and check the status of the certificate in real time. It is an alternative to using CRLs.

“Stapling” is a feature associated with OCSP that increases efficiency. Instead of having clients directly query the CA for certificate status, the Web server periodically checks with the CA and caches the revocation status. During the SSL/TLS handshake, the server makes this cached status available to clients, reducing the load on the CA and speeding up the verification process for users.


---
## Other PKI Terms

#### Recovery and Key Archiving

In a PKI environment, recovery agents are designated individuals or teams who have the capability to decrypt archived private keys. This function is crucial for accessing encrypted information if an employee loses their private key or leaves the organization.

- `Key Archiving`: Involves securely backing up cryptographic keys. This ensures that if keys are lost or compromised, they can be recovered. The archiving process should include controlled access to ensure the security of the stored keys.

- `Key Recovery Policy`: Outlines procedures for the recovery of archived keys. This policy is essential for managing and securing access to encrypted data.

- `M of N Control`: A key recovery security measure that requires a minimum number of authorized individuals to participate in the key recovery process. For example, if there are three potential recovery agents (N), but only two (M) are required to complete the process, this setup is referred to as "2 of 3". This approach helps ensure that key recovery is performed securely and prevents unauthorized access.


---
## Key Escrow

For the Security+ exam, keep in mind that key escrow involves giving cryptographic keys to a third party, such as a government agency or law enforcement, who can use those keys to decrypt information when needed. This process is controversial because of the security risks associated with storing decryption keys outside the organization.


#### Trust Models/Paths, and Certificate Chaining

When implementing a Public Key Infrastructure (PKI), organizations control access to information through cryptographic key pairs. However, secure communication with external organizations presents unique challenges. While external entities may maintain their own PKI certificates, it's impractical for your internal Certificate Authority (CA) to manage certificates for external parties.

To enable secure interoperability, organizations can establish mutual trust between their respective CAs through cross-certification. This trust relationship allows applications to validate certificates issued by the external CA by following a trust path back to the trusted root authority.

The verification process, known as certificate chaining, follows a hierarchical validation sequence. For example, when a client accesses a website with a certificate issued by a subordinate CA, it first validates the website certificate's authenticity, expiration status, and trusted issuer. The client then verifies the subordinate CA certificate, and ultimately authenticates the root CA certificate that issued the subordinate CA's certificate. This chain of verification establishes the trust path.

An additional security measure, HTTP Public Key Pinning (HPKP), enables websites to specify trusted public key hashes. When clients connect, they receive these hashes and can verify subsequent connections against them. This protects against attacks where compromised CAs issue fraudulent certificates. However, modern security practices now favor Certificate Transparency over HPKP due to implementation risks.


The next section will cover "`How to Implement PKI`".


<div style="width:100%;display:flex;flex-direction:column;gap:8px;min-height:635px;"><iframe src="https://app.letsdefend.io/puobukamwoyh/quiz/public-key-infrastructure-management"style="flex:1;" frameBorder="0" allowfullscreen></iframe></div>


# How to Implement PKI
---

 In previous sections, we introduced concepts like SSL (Secure Socket Layer) / TLS (Transport Layer Security) and digital signatures. This section will explore how SSL/TLS and digital signatures function in securing communications.


---
## How SSL/TLS Works

When SSL/TLS is enabled on a website, encryption ensures secure data transmission. Here’s a breakdown of the process when a client accesses a secure website:

- `Initial Request` : The client requests a web page from the secure website using “https://” in the URL, connecting to port 443 by default.
    
- `Public Key Sent` : The server responds by sending its public key to the client.
    
- `Certificate Validation` : The client validates the server’s certificate, checking that it hasn’t expired or been revoked.
    
- `Session Key Creation` : The client generates a random symmetric session key to encrypt the web page content. This session key is then encrypted with the server's public key.
    
- `Key Exchange and Encryption` : The encrypted session key is passed to the server. The server decrypts it to obtain the session key, which is then used to encrypt the data exchanged between the client and server.



<div style="width:100%;display:flex;flex-direction:column;gap:8px;min-height:635px;"><iframe src="https://letsdefend.org/Public-Key-Infrastructure/How-SSLTLS-Works.html" title=" - LD Iframe" style="flex:1;" frameBorder="0" allowfullscreen></iframe></div>




---
## How Digital Signatures Work

Digital signatures provide non-repudiation, ensuring the sender cannot deny sending a message. Here’s how Bob sends a signed message to Sue:

- `Creating a Hash` : Bob generates a message digest (hash value) of the message.

- `Encrypting the Hash` : Bob encrypts the message digest using his private key.

- `Sending the Message` : Bob sends the message along with the encrypted message digest to Sue.

- `Decrypting the Hash` : Sue uses Bob’s public key to decrypt the message digest, verifying that it came from Bob. If the decryption is successful, it confirms that Bob’s private key was used to encrypt the digest.

- `Verifying Integrity` : Sue calculates a new message digest from the received message and compares it to the decrypted digest. If they match, she confirms that the message has not been tampered with and that its integrity has been maintained.


---
## Setting Up a PKI (Public Key Infrastructure)

Understanding PKI and asymmetric encryption is key to managing certificates. Below are common challenges and steps for installing a Certificate Authority (CA).


#### Common Certificates Issues

Administrators frequently encounter several challenges when managing certificates:

- `Renewal Requirements` : Certificates have a limited validity period and must be renewed before expiration. A key advantage of maintaining an internal CA is avoiding the costs associated with commercial certificate issuance and renewal.

- `Issuing CA` : Applications need to trust the CA that issued a certificate. Typically, applications trust certificates from well-known CAs like Entrust, Verisign, and GoDaddy. However, certificates from an internal CA might not be trusted by default. This results in warning messages indicating the certificate is from an untrusted CA. To prevent these warnings, you can use certificates from a trusted CA or import your CA’s certificate into the list of trusted certificates.

- `Subject Name Match` : Applications verify that the certificate's Subject Name (Common Name or CN) matches the website's URL. A mismatch triggers security warnings. Modern X.509 certificates support Subject Alternative Names (SANs), allowing multiple domain names (e.g., www.google.com, mail.google.com) to be secured under a single certificate.


#### Security+ Exam Focus

For the Security+ exam, you must understand these key certificate concepts:

- Certificates require periodic renewal to maintain validity

- The issuing CA must be trusted by client applications

- The certificate's name must precisely match the application's URL


Users will receive warnings about the certificate's authenticity if the CA is not recognized as a trusted entity. Additionally, the name assigned to the certificate must match the address of the application or server using the certificate. A mismatch will result in warnings that can undermine trust and security.

For a detailed explanation of how to install a Certificate Authority,  please refer to [this blogpost](https://support.n4l.co.nz/s/article/How-to-install-Certificate-Authority-CA-server-and-create-certificates).


---
## Configuring SSL/TLS

To implement certificates for securing applications like web servers, you typically request certificates from a CA. Below are the complete steps for installing an SSL/TLS certificate on a web server to encrypt traffic between clients and the server:


- `Create the Request` : Begin by generating a Certificate Signing Request (CSR) from the CA's website or directly from the application. Microsoft's IIS and Exchange Server, for example, have wizards to assist you with this process. Once created, the request is saved to a text file. You can also create a CSR by using the Certificates snap-in in the Microsoft Management Console (MMC).

- `Submit the Request` : With the CSR stored in a text file, submit it to the CA. This is usually done through the CA's Web site by pasting the contents of the text file.

- `Download the Certificate` : After the CA processes your request, you will receive a link to download the certificate. Save the certificate to your computer.

- `Install the Certificate` : Finally, install the downloaded certificate into your application to enable SSL/TLS and secure the communication between the client and server.


For the Security+ exam, it's important to know that a Certificate Signing Request (CSR) is essentially a request for a certificate. It is the first step in implementing PKI for any application.


---
## Managing a PKI

Operating a PKI involves several administrative tasks that vary by software platform. Below are the key procedures:


#### Revoking a Compromised Certificate

If a certificate is compromised, the Certificate Authority (CA) can revoke it. To revoke a certificate, follow these steps:

- Open Server Manager and navigate to “Tools → Certification Authority”.

- Select the “Issued Certificates” folder.

- Right-click the target certificate and choose “All Tasks → Revoke Certificate”.

![](images/module-326-005.png)

( Image Source : https://www.altaro.com/hyper-v/view-revoke-manually-approve-certificates/ )


---
## Publishing the CRL

Once certificates are revoked, the CA must publish the Certificate Revocation List (CRL) to a distribution point where applications can access it. To publish the CRL, follow these steps:

In the CA console, right-click “Revoked Certificates” and select “All Tasks | Publish”.

Choose the type of CRL to publish:

- `New CRL` : Use this option to publish a new, complete version of the CRL.

- `Delta CRL` : Use this option to publish only the updates to the existing CRL.

![](images/module-326-004.jpg)

( Image Source : https://www.sysadmins.lv/blog-en/designing-crl-distribution-points-and-authority-information-access-locations.aspx )


---
## Implementing Key Escrow

Key escrow involves allowing a third party to recover cryptographic keys if necessary. It's critical to handle this process with great care. You should set strict conditions under which the third party can access the keys. For example, your organization may require a court order before allowing the third party to recover cryptographic keys.


The next section of the module will cover " `Recap Of Public Key Infrastructure` ".


<div style="width:100%;display:flex;flex-direction:column;gap:8px;min-height:635px;"><iframe src="https://app.letsdefend.io/puobukamwoyh/quiz/how-to-implement-pki"style="flex:1;" frameBorder="0" allowfullscreen></iframe></div>


# Recap Of Public Key Infrastructure
---

In this module, you learned about PKI. Here are some key concepts:

- Certificate: An electronic file that links a public key to an entity. It is digitally signed by the certificate's creator.

- Roles: The Registration Authority (RA) validates requests, while the Certificate Authority (CA) creates and manages certificates.

- Certificate Revocation List (CRL): A list of revoked certificates, published by the CA.

- Digital Signing: Uses the sender’s private key to encrypt the message digest, which is then sent to the recipient.


#### 1. Introduction to CA and Certificates

- Certificates link a subject (person or computer) to a public or private key.

- The CA signs certificates digitally, allowing applications to verify its origin.

- The RA validates certificate requests, and the CA issues the certificate.


#### 2. Public Key Infrastructure Management

- Certificates have defined expiration dates.

- Renewal is possible before expiration (avoids reissuance)

- The CRL lists revoked certificates and is updated regularly.

- Applications check the validity period and CRL to confirm the validity of the certificate.

- Key recovery should include key archiving and a key recovery process that follows M-of-N control rules.


#### 3. How to Implement PKI

- With SSL/TLS, a client uses a random symmetric key for encryption and encrypts it with the Web server's public key for secure transmission.

- To digitally sign a message, the sender creates a message digest and encrypts it with their private key.


# Public Key Infrastructure (Quiz)
---

<div style="width:100%;display:flex;flex-direction:column;gap:8px;min-height:635px;"><iframe src="https://app.letsdefend.io/gtbiodrbmpsl/quiz/public-key-infrastructure"style="flex:1;" frameBorder="0" allowfullscreen></iframe></div>


