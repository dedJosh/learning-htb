<!-- htb-academy-module: 532 -->

# Introduction to Identity and Access Management
---

The most basic requirement in ensuring the security of information security assets is to protect them against unauthorized access. Identity and Access Management (IAM) addresses this need.

Identity and Access Management (IAM) is the set of policies, processes, and technologies supporting the creation, maintenance, and use of digital identities [NIST Special Publication 800-63-3].

When identity and access management is mentioned, authentication applications usually come to mind. However, as the definition suggests, IAM is a broad topic including many concepts, methods, and protocols.

This module will cover the basics of Identity and Access Management that every information security expert should know.

The topics to be discussed in this context are given below:

- Basic Definition for Identity and Access Management

- Type 1 Authentication: Something You Know

- Type 2 Authentication: Something You Have

- Type 3 Authentication: Something You Are

- Centralized Access Control and Implementation

- Federated Identity Management

- Centralized Remote Authentication Services (AAA Protocols)

- Conclusion

In the next section, the basic concepts and concepts related to the subject will be discussed.


# Basic Definitions and Concepts
---

Identity and Access Management is a very comprehensive field. To understand this field better, some definitions and concepts, that are given below, must first be in place.


---
## IAAA Concept

IAAA stands for "Identity, Authentication, Authorization, and Accounting". It is a fundamental concept of Identity and Access Management (IAM).

The components of IAAA can also be considered as individual stages within a sequential access control process.


![](images/module-532-005.png)


Definitions for each component of IAAA are given below, along with examples:

- `Identification:` This is the first step and it involves verifying one’s identity. It doesn't necessarily confirm their right to access anything, but it establishes their identity. Examples of identification methods include usernames, email addresses, social security numbers, fingerprints, and facial recognition.

- `Authentication:` This step builds on identification and goes further to confirm whether the identified user has the right to access a particular system or resource. At this stage, passwords, PINs, security tokens, and other credentials come into play. The user must provide valid credentials to pass the authentication check.

- `Authorization:` Even if a user is authenticated, they may not have permission to perform all actions within a system. Authorization determines what specific actions a user is allowed to perform based on their roles, privileges, and predefined access control policies. For instance, a regular user might be authorized to read files, while an administrator might have the authority to modify them.

- `Accounting (Audit):` This final stage involves recording and tracking user activity within a system. This information can be used for various purposes, such as billing for services, troubleshooting security incidents, and ensuring compliance with regulations. Logs, timestamps, and audit trails are key elements of accounting.

The IAAA components are simply summarized in the figure below:


![](images/module-532-004.png)

( Image Source : https://www.f5.com/ )


Together, these components form the basis of access control mechanisms, which are essential for protecting sensitive information, preventing unauthorized access, and maintaining the security and integrity of organizational resources.


---
## Access Control Parties

In an access control process, the following three aspects should be included:

`Subject:` The subject typically refers to the entity seeking access to a resource. This can be a user, a device, an application, or any other entity within the IAM system.

Subjects are associated with unique identities and may have attributes that influence their access privileges. These attributes can include user roles, group memberships, and contextual information such as location or time of access.

Examples of subjects include employees, customers, partners, or system processes.

`Object:` The object represents the resource that the subject is attempting to access. Resources can include data files, databases, applications, services, or any other entity managed within the IAM system.

Objects are typically protected by access controls that define who can perform specific actions on them and under what conditions.

Examples of objects include documents, folders, servers, APIs, virtual machines, and network resources.

`Access Rights:` Access rights, also known as permissions or privileges, specify the actions that subjects are allowed or denied to perform on objects.

Access rights are defined based on security policies and access control mechanisms established within the IAM system.

Common access rights include:

- `Read:` Permission to view or retrieve data from an object.

- `Write:` Permission to create, modify, or update data within an object.

- `Execute:` Permission to run or execute a program or script.

- `Delete:` Permission to remove or delete an object.

- `Create` : Permission to create new objects.

- `Modify` : Permission to change the properties or attributes of an object.

Access rights can be granted or revoked based on various factors, including the subject's identity, roles, group memberships, and contextual attributes.

Below are the basic elements of access control; subject, object, and access rights:


![](images/module-532-003.png)


---
## Access Provisioning Lifecycle

The Access Provisioning Lifecycle refers to the process of managing user access to resources throughout their lifecycle within an organization. It involves granting, modifying, and revoking access rights based on the changing needs of users and the security requirements of the organization.

The lifecycle typically includes several stages:

- `Request:` The access provisioning process begins with a user requesting access to specific resources. This request may arise from various situations, such as new employee onboarding, role changes, project assignments, or system access requests.

- `Approval:` Once a request is submitted, it undergoes an approval process where designated approvers review and authorize the access request. Approvers may include managers, supervisors, department heads, or assigned administrators.

- `Provisioning:` After approval, access rights are provisioned to the user according to the approved request. Provisioning involves granting the necessary permissions, privileges, and roles to the user to access the requested resources.

- `Usage Monitoring:` Once access is provisioned, user activities and access patterns are monitored to ensure compliance with security policies and regulatory requirements. Monitoring helps detect any unauthorized or suspicious behavior that may indicate security risks or policy violations.

- `Account Review:` Periodically, access rights are reviewed and recertified to ensure that users still require the access they've been granted. This involves verifying that users' roles, responsibilities, and job functions align with their assigned access privileges.

- `Modification:` Access rights may need to be modified over time due to changes in user roles, responsibilities, or project assignments. Modifications can involve granting additional access, revoking unnecessary access, or updating existing access privileges.

- `Account Revocation:` When users no longer require access to specific resources, access rights are revoked or deactivated. This can occur when users leave the organization, change roles, or no longer need access for other reasons. Revocation should be performed promptly to prevent unauthorized access and mitigate security risks associated with dormant or unused accounts.


![](images/module-532-002.png)


---
## Access Control and Authentication Factors

Authentication methods are techniques or approaches used to verify the identity of users, devices, or entities seeking access to a system, application, or resource. These methods typically fall into three broad categories:


#### Something You Know

The most commonly used factor for authentication is something you know, such as a password or a personal identification number (PIN). However, this method is also the easiest to compromise.


#### Something You Have

The something you have factor refers to items such as smart cards or hand-held tokens. A smart card is a credit-card-sized card that has an embedded certificate used to identify the holder.


#### Something You Are

The something you are factor is a physical characteristic of a person identified with different types of biometrics. Examples of the something-you-are category include fingerprints, voice prints, retina patterns, iris patterns, face shapes, palm topology, and hand geometry.

Basic Authentication Factors are given in the following figure:


![](images/module-532-001.png)

( Image Source : https://www.hsph.harvard.edu/ )


---
## Additional Factors for Authentication

Advancements in IT infrastructures have led to the emergence of some additional factors beyond the three fundamental ones:


#### Somewhere You Are

The somewhere-you-are factor identifies a subject's location based on a specific computer, a geographic location identified by an Internet Protocol (IP) address, or a phone number identified by caller ID. This factor has emerged recently, in line with advancements in IT and communication infrastructures.


#### Something You Do

Something you do factor treats users' behavior as a method of authentication. For example, monitoring the user's behavior such as keyboard strokes, mouse movements, or touchscreen usage.

In this section, basic concepts and concepts related to the subject are discussed. In the next section, `Type 1 Authentication: Something You Know`, one of the basic applications in Identity and Access Management, will be discussed.


# Type 1 Authentication: Something You Know
---

This authentication method relies on knowledge factors, information that only the legitimate user should possess.

The subject is granted access based on something they know, such as a password or personal identification number (PIN). This is the easiest and often weakest form of authentication.


---
## Most Common Type 1 Authentication Methods

Different methods can be used for Type 1 Authentication. The most commonly used ones are given below:


#### Password

A password is a string of characters known only to the user and the authentication system. It is the most common form of authentication credential.

- Passwords are typically used in conjunction with a username or identifier to verify a user's identity.

- Users authenticate themselves by entering their password during the login process.


#### PIN (Personal Identification Number)

A PIN is a numeric code used to authenticate users.

- PINs are typically shorter than passwords and may consist of only digits.

- Similar to passwords, users authenticate themselves by entering their PIN during the login process.


#### Passphrase

A passphrase is a longer sequence of words or characters used for authentication.

- Unlike passwords, passphrases are often longer and may include spaces, making them more secure against brute-force attacks.

- Passphrases can be easier to remember for users compared to complex passwords. (Example: I missed my country, etc.)

- Users authenticate themselves by entering their passphrase during the login process.


#### Cognitive Password

A cognitive password is a type of authentication credential that relies on something the user knows but is not necessarily a string of characters.

- Instead of a traditional password or passphrase, a cognitive password may involve answering personalized questions or performing specific tasks that only the legitimate user would know or be able to do.

- Cognitive passwords may include challenge-response mechanisms, where users are presented with challenges or tasks during the authentication process that require cognitive reasoning or knowledge to complete.


---
## Password Security Problem

Passwords have traditionally served as the primary method for controlling access to IT systems. They are simple and cost-effective. Numerous online services such as banking, stock portfolios, private email, and healthcare platforms continue to rely on usernames and passwords for access control.

On the other hand, passwords have some drawbacks for several reasons:

- Attackers can obtain passwords by intercepting them in clear text or exploiting easily breakable encryption protocols during transmission, such as with network sniffers.

- Password databases are occasionally stored in publicly accessible online locations, making them vulnerable to unauthorized access.

- Users often choose passwords that are easy to remember, which unfortunately makes them easy to guess or crack.

- Many users resort to writing down randomly generated passwords since they are difficult to memorize.

- Users often share their passwords with others or forget them, compromising security measures.

- Attackers employ various methods like observation, network sniffing, or stealing security databases to obtain passwords.

- Brute-force attacks are frequently used to quickly crack weak passwords.


#### Creating Strong Passwords

One of the most important steps in password security is to create a strong password. A strong password should have the following features:

- `At least 8 characters long:` Short passwords are more vulnerable to brute force attacks. Passwords with at least 8 characters are more complex and harder to guess [NIST Special Publication 800-63B].

- `Should include uppercase and lowercase letters, numbers, and symbols:` Combining different character types reduces the chances of being guessed. A combination of uppercase and lowercase letters, numbers, and symbols is ideal. `Example` : "Fsyd843!"

- `Should not be a word or phrase:` Words found in dictionaries or easily guessed phrases should not be used as passwords.

`Bad Example` : "London123" (easy to guess)

- `Should not contain personal information:` Personal information such as date of birth, name, or address should not be used in passwords.

`Bad Example` : "Jane1985" (includes date of birth)


![](images/module-532-010.png)

( Image Source : www.omnicybersecurity.com )


#### Tips For Secure Password Management

Best practices for password management beyond creating strong passwords:

- `Use unique passwords for each account:` Never reuse the same password for multiple accounts. If one account is compromised, it could lead to all your other accounts being compromised as well.

- `Change your passwords regularly:` It is recommended to change your passwords every 90 days or so.

- `Do not share your passwords with anyone:` Not even your family members or friends.

- `Use a password manager:` A password manager is a secure application that stores all your passwords in one place. It encrypts your passwords and makes them accessible only to you with a master password.

Below are examples of commonly used password manager tools:


![](images/module-532-009.png)


- `Enable two-factor authentication (2FA):` 2FA adds an extra layer of security to your accounts by requiring you to enter a code from your phone in addition to your password. 2FA includes two different authentication factors, password and token (or SMS on mobile devices).

- `Be aware of phishing scams:` Phishing scams are emails or websites that try to trick you into revealing your personal information. Be careful not to click on any links or open any attachments in emails from unknown senders.


#### Password Store and Hashing

Secure storage of password data, which is still the most widely used authentication mechanism in IT systems and applications, is one of the fundamental problems in authentication systems.

If unauthorized individuals gain access to the database containing passwords through any means, it would result in the compromise of all password data and, consequently, the security of the corresponding systems.

This unauthorized access, caused by injection attacks, can result from physical breaches or malicious actions by authorized users.

The method recommended in the literature to address this issue is to store password data in its hashed form rather than in clear text.

- Hash algorithms process the data they receive as input and transform it into another fixed-length data.

- It is not possible to obtain the input value from the hash algorithm outputs.

- Hash algorithms always give the same output for the same input values.

Accordingly, managing password data with hash algorithms is as follows:

1. When systems store the passwords of registered users in their databases, they process them through a hash algorithm.
2. When users attempt to log in, they input their password into the hash algorithm and compare the resulting hash with the stored password data in the database.
3. If the hash value of the login password matches the hash in the database, they verify the identity.
4. Even if the database falls into the hands of unauthorized individuals, the attacker cannot directly access the passwords since it only contains hash data.

Below is a simple explanation of how to hash the password for an application:


![](images/module-532-008.png)

( `Image Source` : https://andrewlock.net/ )


---
## Attacks on Password Security

There are several attacks on password security. Here are some of the most important attacks on password security along with corresponding protection mechanisms:


#### Brute Force Attack

In a brute force attack, attackers systematically try all possible combinations of characters until they find the correct password.


#### Protection Mechanism

- `Implement account lockout policies` : After a certain number of failed login attempts, temporarily lock the account to prevent further guessing.

- `Enforce strong password policies` : Require users to create passwords with a minimum length and complexity.

- `Use rate limiting` : Limit the number of login attempts within a specific time period to block automated brute-force attacks.

- `Implement multi-factor authentication (MFA)` : Require users to provide additional verification, such as a one-time code sent to their mobile device, in addition to their password.


#### Dictionary Attack

In a dictionary attack, attackers use a predefined list of commonly used passwords or words from a dictionary to guess the password.


#### Protection Mechanism

- `Use strong password policies` : Encourage users to create passwords that are not easily guessable by avoiding common words or phrases.

- Implement account lockout policies and rate limiting as mentioned above.

- Consider implementing CAPTCHA challenges after multiple failed login attempts to differentiate between human users and automated scripts.


#### Phishing Attack

Phishing attacks involve tricking users into revealing their passwords by impersonating legitimate entities through emails, messages, or fake websites.


#### Protection Mechanism

- Educate users about phishing techniques and how to recognize suspicious emails or websites.

- Implement email filtering and spam detection mechanisms to prevent phishing emails from reaching users' inboxes.

- Use email authentication protocols like SPF, DKIM, and DMARC to verify the authenticity of incoming emails.


#### Password Spray Attacks

In credential stuffing attacks, attackers use previously leaked username-password pairs from one website to gain unauthorized access to user accounts on other websites.


#### Protection Mechanism

- Encourage users not to reuse passwords across multiple accounts.

- Monitor for large numbers of failed login attempts or unusual login patterns that may indicate a credential stuffing attack.

- Implement multi-factor authentication (MFA) to add an extra layer of security even if passwords are compromised.


#### Rainbow Attack

A rainbow attack is a type of cryptographic attack used to crack hashed passwords. It involves the use of precomputed tables called rainbow tables, which store pairs of plaintext passwords and their corresponding hash values.

By comparing the hash of a stolen password against entries in the rainbow table, attackers can quickly identify the plaintext password.


![](images/module-532-007.png)

( `Image Source` : [www.fasterthanli.me](http://www.fasterthanli.me) )


#### Protection Mechanism

- `Use Strong Passwords` : Encourage users to create strong and complex passwords that are difficult for attackers to guess or crack. Strong passwords typically include a combination of uppercase and lowercase letters, numbers, and special characters. Avoid using easily guessed or common passwords.

- `Implement Salted Hashing` : Hash passwords using a cryptographic hashing algorithm combined with a unique random value known as a "salt" before storing them in the database. Salting adds additional randomness to each password hash, making it harder for attackers to use precomputed rainbow tables or other offline attacks.


![](images/module-532-006.png)

( Image Source : https://cyberhoot.com/ )


In this section, "Type 1 Authentication: Something You Know", one of the basic applications in Identity and Access Management, is discussed. In the next section, another basic authentication type, `Type 2 Authentication: Something You Have`, will be explained.


# Type 2 Authentication: Something You Have
---

Type 2 authentication, also known as "Something You Have" authentication, is a security method that requires users to provide a physical item or token to authenticate their identity. This item could be a smartphone, a hardware security key, a smart card, or any other physical device that the user possesses.


---
## Most Common Type 2 Authentication Methods

The main factor in Type 2 Authentication is the use of an object that can only be owned by the person who will authenticate.

Below are examples of the most commonly used Type 2 factors:


#### Smartcards

Smartcards are small, portable physical devices that contain an embedded integrated circuit chip. These chips can store and process data, making smart cards capable of performing various functions such as authentication, encryption, and data storage. Smart cards come in different forms, including credit card-sized cards, and USB tokens.

Smart cards can be used for "Something You Have" authentication in the following way:

- Smartcards, each containing a unique identifier or cryptographic key associated with the user's identity, are issued to users.

- When accessing a system or service, the user inserts the smart card into a card reader and provides a PIN or biometric authentication to unlock the card.

- The system then verifies the identity of the user based on the information stored on the smart card.


#### Proximity Cards (RFID)

Proximity cards are commonly used for "Something You Have" authentication in physical access control systems. The use of this method is given below:

- When a card is inserted into the reader, it emits the radio signal that powers the card and reads its UID.

- The UID read from the proximity card is transmitted to the access control system, which compares it with a database of authorized cardholders' UIDs. If the UID matches an entry in the database, the access control system grants access to the corresponding user.


![](images/module-532-012.png)

( `Image Source` : https://blog.identityautomation.com/ )


#### Tokens

Tokens are physical or digital devices used to authenticate a user's identity in the context of authentication systems.

Tokens come in various forms, including hardware tokens, software tokens, and mobile tokens.

There are two major types of tokens for authentication:

- Synchronous Tokens

- Asynchronous Tokens

Synchronous tokens generate OTPs based on the current time and require time synchronization between the token generator and the server, while asynchronous tokens generate OTPs based on a counter or sequence number and do not require time synchronization.

Both types of tokens provide secure methods of authentication, but their suitability depends on factors such as the reliability of time synchronization and the user's preferences.

Below is an example of Asynchronous Tokens, which were widely used as a second factor in Internet banking before the widespread use of mobile applications.


![](images/module-532-011.png)

( `Image Source` : cpl.thalesgroup.com)


#### Mobile Phones

Mobile phones are commonly used for "Something You Have" authentication in various ways:

- `Mobile Authenticator Apps:` Users can install mobile authenticator apps on their smartphones, such as Google Authenticator or Microsoft Authenticator. These apps generate one-time passwords (OTPs) based on a shared secret and current time, which users enter along with their username and password during login.

The OTP is unique and changes frequently, providing an additional layer of security beyond passwords.

- `SMS-Based Authentication:` Some authentication systems send OTPs to users via SMS (Short Message Service). When logging in, users receive a text message with a unique OTP on their mobile phones. They then enter this OTP into the login interface to authenticate themselves.

- `Push Notifications:` With push-based authentication, users receive a notification on their mobile phones prompting them to approve or deny a login attempt. Upon receiving the notification, the user can verify their identity by approving the login request directly from their mobile device. This method provides a seamless and user-friendly authentication experience while maintaining security.


---
## Security Considerations For Something You Have Authentication

There are some security measures to consider for "Something You Have" authentication mechanisms:

- `Physical Security:` It's important to ensure the physical security of the devices users possess. Especially for physical devices like hardware tokens, unauthorized access should not be granted in case of loss or theft.

- `Encryption:` Encrypting data transmitted to and stored on devices helps prevent unauthorized access. Particularly for portable devices like mobile phones, encrypting stored data and ensuring secure communication is crucial.

- `Reliability Check:` Validating compliance with security standards by token manufacturers and mobile app developers, and obtaining devices from trusted suppliers is important. Reliability certificates and testing can be used to assess the security level of devices.

- `User Education:` Users should be trained to use "Something You Have" mechanisms securely. They should be educated on what to do in case of device loss or theft and be aware of secure storage methods.

In this section, "Type 2 Authentication: Something You Have", one of the basic applications in Identity and Access Management, is discussed. In the next section, another basic authentication type, `Type 3 Authentication: Something You Are`, will be explained.


# Type 3 Authentication: Something You Are
---

Type 3 authentication, also known as "Something You Are" authentication, relies on biometric characteristics or traits of the individual to verify their identity. Unlike "Something You Know" (e.g., passwords) or "Something You Have" (e.g., tokens), which can be forgotten, lost, or stolen, biometric traits are unique to each individual and difficult to replicate.


---
## Most Common Type 3 Authentication Methods

The primary distinction in Type 3 Authentication is the type of biometric factor used.

Here are the most common biometric authentication factors along with their advantages and disadvantages:


#### Fingerprint Recognition


#### Advantages:

- `Universality` : Nearly everyone has fingerprints, making this method widely applicable.

- `Accuracy` : Fingerprint recognition systems tend to have high accuracy rates.

- `Convenience` : Users don't need to carry additional devices or remember passwords.


#### Disadvantages:

- `Spoofing` : Fingerprint sensors can be fooled by high-quality fake fingerprints.

- `Environmental Factors` : Wet, dirty, or damaged fingers can affect recognition accuracy.

- `Privacy Concerns` : Some users may be uncomfortable with storing their fingerprint data.


#### Facial Recognition


#### Advantages:

- `Non-Invasive` : Facial recognition does not require physical contact, making it hygienic.

- `Convenience` : Users can be identified simply by looking at a camera, eliminating the need for additional devices.

- `Wide Application` : Facial recognition can be used in various settings, including smartphones, airports, and surveillance systems.


#### Disadvantages:

- `Accuracy` : Facial recognition systems may have difficulty recognizing faces under poor lighting conditions or from certain angles.

- `Privacy Concerns` : Facial recognition raises significant privacy concerns, as it involves capturing and storing images of individuals' faces.

- `Bias` : Some facial recognition algorithms may exhibit bias, leading to inaccuracies, particularly for certain demographic groups.


#### Iris Recognition


#### Advantages:

- `Uniqueness` : Iris patterns are highly unique and stable over time.

- `Accuracy` : Iris recognition systems tend to have high accuracy rates.

- `Non-Invasive` : Iris scanning is non-intrusive and does not require physical contact.


#### Disadvantages:

- `Cost` : Iris recognition systems can be expensive to implement due to specialized hardware requirements.

- `Limited Accessibility` : Not everyone may be comfortable with the idea of having their irises scanned.

- `Environmental Factors` : Environmental factors such as glare or reflections can affect recognition accuracy.


![](images/module-532-014.png)

( `Image Source` : [www.irisguard.com](http://www.irisguard.com) )


#### Voice Recognition


#### Advantages:

- `Accessibility` : Voice recognition is accessible to users with disabilities or impairments.

- `Convenience` : Users can authenticate themselves by speaking, eliminating the need for physical contact or additional devices.

- `Non-Invasive` : Voice recognition is non-intrusive and does not require physical contact.


#### Disadvantages:

- `Accuracy` : Voice recognition systems may struggle with accents, background noise, or variations in speech patterns.

- `Spoofing` : Voice recordings or synthesized voices can potentially be used to spoof the system.

- `Privacy Concerns` : Storing and processing voice data raises privacy concerns, particularly in terms of data security and misuse.


#### Retina Recognition


#### Advantages:

- `Uniqueness` : Retinal patterns are highly unique and remain stable throughout a person's lifetime.

- `Accuracy` : Retina recognition systems are the most accurate form of biometric authentication and can differentiate between identical twins.

- `Non-Invasive` : While the initial scan may require some level of proximity, it is non-intrusive and does not involve physical contact.


#### Disadvantages:

- `Invasiveness` : While the scan itself is non-invasive, initial enrollment typically involves shining a light into the eye, which some users may find uncomfortable.

- `Cost` : Retina recognition systems can be expensive to implement due to specialized hardware requirements.

- `Environmental Factors` : Environmental factors such as ambient light or eye health issues can affect recognition accuracy.

- `Privacy Problem` : They can reveal medical conditions, such as high blood pressure and pregnancy.

Each biometric authentication method has its own set of advantages and disadvantages, and the suitability of a particular method depends on factors such as security requirements, user preferences, and implementation considerations. Organizations should carefully evaluate these factors when selecting and deploying biometric authentication systems.


---
## Security of Biometric System and Error Rating

The crucial aspect of a biometric device lies in its accuracy. It must effectively detect minute variations in information, such as changes in the blood vessels within an individual's eye or the fingerprints on their hands, to proficiently identify people.

Because most people are similar, biometric methods often result in false negative and false positive authentications.

In this context, three basic error factors are considered when measuring the performance of biometric systems:

- False Rejection Rate (FRR)

- False Acceptance Rate (FAR)

- Crossover Error Rate (CER)


#### False Rejection Rate (FRR)

False Rejection Rate (FRR), also known as Type 1 Error, is a metric used in biometric authentication systems to measure the probability of a legitimate user being incorrectly rejected or denied access by the system.

In other words, FRR represents the probability that the biometric system fails to recognize an authorized user when they attempt to authenticate themselves. This failure occurs despite the user providing their correct biometric sample (such as a fingerprint, iris scan, or facial image).


#### False Acceptance Rate (FAR)

False Acceptance Rate (FAR), also known as Type 2 Error, is a metric used in biometric authentication systems to quantify the likelihood of the system incorrectly accepting an impostor or unauthorized user as a legitimate one.

In other words, FAR represents the probability that the biometric system incorrectly matches an impostor's biometric sample to that of a genuine user, granting unauthorized access.


#### Crossover Error Rate (CER)

The Crossover Error Rate (CER) is a key metric used to evaluate the performance of a biometric authentication system.

It represents the point at which the false acceptance rate (FAR) and the false rejection rate (FRR) are equal. In other words, it's the point where the system makes an equal number of errors by falsely accepting unauthorized users and falsely rejecting authorized users.

At the Crossover Error Rate (CER): False Acceptance Rate (FAR) = False Rejection Rate (FRR)


![](images/module-532-013.png)

( `Image Source` : [www.spiceworks.com](http://www.spiceworks.com) )


The ideal situation is to use biometric systems at the Crossover Error Rate point. Nonetheless, the sensitivity level may vary based on preferences. For instance, in organizations with high criticality levels, it is unacceptable for unauthorized individuals to inadvertently bypass the authentication mechanism. Thus, in such settings, it's anticipated that the sensitivity level and consequently the False Rejection Rate (FRR) parameter will be notably high.

In this section, we have covered "Type 3 Authentication: Something You Are", one of the basic applications in Identity and Access Management. In the next section, we will discuss `Centralized Access Control`, which is critical for Identity and Access Management, especially in corporate organizations.


# Centralized Access Control and Implementations
---

Centralized access control refers to a system or approach where the control and management of user access rights and permissions are consolidated into a single, centralized platform or service.

In this model, all access control policies, user authentication, authorization, and permission management are handled from a central location.

Using Centralized Access Control brings many advantages, some of which are listed below.

- `Single Point of Administration:` Administrators can define and manage access control policies, user accounts, and permissions from a single administrative interface or console. This simplifies administration tasks and ensures consistency across the organization.

- `Consolidated Policy Management:` Access control policies, such as role-based access control (RBAC) or attribute-based access control (ABAC), are defined centrally and applied uniformly across all resources and systems within the organization.

- `Enhanced Security:` Centralized access control enables organizations to enforce consistent security policies and protocols across all systems and resources. This helps mitigate the risk of unauthorized access and ensures compliance with regulatory requirements.

- `Auditing and Reporting:` Centralized access control systems often include robust auditing and reporting capabilities, allowing administrators to track user access activities, monitor compliance, and generate audit trails for security and compliance purposes.

On the other hand, if this centralization cannot be managed successfully, a "Single Point of Failure" situation occurs.

- `Single Point of Failure` refers to a component, system, or process within the IAM infrastructure. If it fails, can disrupt the entire authentication or authorization process, potentially leading to service downtime or security vulnerabilities.

- For example, in a centralized IAM system where all authentication requests are routed through a single authentication server, that server becomes a single point of failure. If this server experiences downtime or malfunctions, users may be unable to authenticate, leading to service disruptions.

- Similarly, suppose a critical IAM component such as the identity repository, authentication service, or authorization service experiences a failure. In that case, it can impact the entire IAM infrastructure, affecting user access to resources and compromising security.


---
## Single Sign On (SSO)

Single Sign-On (SSO) is an identity management technique that enables users to authenticate once (usually with credentials such as username and password) to access a system or application. Subsequently, they can automatically access other connected systems or applications using the same credentials.

SSO enhances user experience and productivity by eliminating the need for users to repeatedly log in. It can be considered as an implementation of Centralized Access Control.

Looking at the definition above, one may think that Single Sign On and Centralized Access Control are the same thing. However, SSO is just one aspect of Centralized Access Control, which encompasses broader aspects including user authorization and access control policy management.


---
## LDAP

LDAP stands for Lightweight Directory Access Protocol. It is not primarily an authentication protocol and SSO mechanism; rather, it is a protocol used for accessing and maintaining distributed directory information services over a network. LDAP is commonly used as a central repository for storing user authentication and authorization data, such as user credentials, group memberships, and access control lists.

SSO systems often integrate with LDAP directories to provide seamless authentication experiences for users. When a user attempts to access a protected resource, the SSO system can authenticate the user against the LDAP directory. If the user's credentials are valid, the SSO system grants access without requiring the user to log in again.

LDAP can be used as part of the authentication process within certain systems. For example, in many enterprise environments (including Microsoft Active Directory System), LDAP is used as a central repository for storing user authentication and authorization information, such as usernames, passwords, and group memberships.


---
## Kerberos

Kerberos is a network authentication protocol that provides secure authentication for users and services within a network environment. It was developed by MIT (Massachusetts Institute of Technology) and is widely used in Windows domain networks and other environments where secure authentication is required.

Kerberos is one of the most important SSO solutions for users and protects login credentials.

The Kerberos protocol consists of three main components:

`1. Client:` The user or service that utilizes the Kerberos protocol. The client securely authenticates to access other services or resources on the network.

`2. Key Distribution Center (KDC):` The central component of the Kerberos protocol, which typically comprises two sub-components:

- `Authentication Server (AS):` Responsible for authenticating clients' identities and issuing initial tickets, known as Ticket-Granting Tickets (TGTs).

- `Ticket-Granting Server (TGS):` Provides service tickets for the services that clients want to access.

`3. Service or Resource:` The network service that utilizes the Kerberos protocol. Clients obtain service tickets from the KDC to access these services.

The Kerberos logon and access process involves several steps to authenticate a user and grant access to related resources and services.


![](images/module-532-015.png)


`1. User Authentication Request:` The user initiates the logon process by sending an authentication request to the Key Distribution Center (KDC). This request typically includes the user's identity and may also include other information, such as the desired service or resource.

`2. Authentication Server (AS) Verification:` The KDC receives the authentication request and verifies the user's identity using the Authentication Server (AS) component.

`3. Send TGT:` If the user is successfully authenticated, the AS generates a Ticket-Granting Ticket (TGT) for the user and sends it back as a response.

`4. TGT Issuance:` Upon receiving the TGT from the AS, the user's client application caches the TGT locally. The TGT is encrypted using the user's secret key.

`5. Service Ticket Request:` When the user wants to access a specific network service or resource, the client application sends a request to the Ticket-Granting Server (TGS) component of the KDC. This request includes the user's TGT and the identity of the desired service.

`6. TGS Verification:` The KDC receives the service ticket request and verifies the TGT provided by the user.

`7. Send Service Ticket:` If the TGT is valid, the KDC issues a Service Ticket for the requested service and sends it back to the user's client application.

`8. Service Ticket Presentation:` The user's client application presents the Service Ticket to the network service or resource that the user wants to access.

`9. Service Ticket Validation:` The service validates the Service Ticket by decrypting it using its own secret key, which it shares with the KDC. If the Service Ticket is successfully decrypted and contains the correct user identity and service information, the service grants access to the user.

`10. Session Establishment:` Once access is granted, the user and the network service establish a secure session to communicate securely and exchange data.


---
## Microsoft Windows Active Directory

Microsoft Windows Active Directory (AD) is a directory service and identity management solution provided by Microsoft.

Microsoft Windows Active Directory is the most well-known SSO application, but it is not a specific protocol. It is a package solution that includes protocols such as LDAP, Kerberos, NTLM, and Group Policy Management.

Below are the subheadings that describe the components and operations of Microsoft Windows Active Directory.

- `Centralized Authentication:` Active Directory serves as the authentication authority within a Windows domain environment. When users log in to their computers or access network resources, Active Directory verifies their credentials using the Kerberos authentication protocol.

- `Centralized Directory Services:` Active Directory functions as the primary directory service within the domain, storing user accounts, groups, and other directory objects. LDAP is the protocol for accessing and managing directory information within Active Directory.

- `Kerberos Authentication:` Active Directory utilizes the Kerberos authentication protocol to provide secure authentication between clients and servers within the domain. Kerberos enables users to obtain a Ticket-Granting Ticket (TGT) upon initial authentication, which can then be used to request service tickets for accessing specific resources.

- `NTLM Authentication:` NTLM (NT LAN Manager) is one of the authentication protocols supported by Microsoft Active Directory for Single Sign-On (SSO) implementations within Windows domain environments.

It's important to note that while NTLM authentication provides SSO capabilities within the Windows domain environment, it has some limitations compared to more modern authentication protocols like Kerberos.

Despite these limitations, NTLM authentication remains widely used in legacy Windows environments and is supported by Microsoft Active Directory for providing SSO capabilities within the Windows domain.

- `SSO Experience:` Once users authenticate to Active Directory using their domain credentials, they can seamlessly access various resources and services within the domain without needing to re-enter their credentials. This provides a single sign-on (SSO) experience, where users only need to authenticate once to gain access to multiple resources.

LDAP integration enhances Active Directory's SSO capabilities by providing a standardized protocol for clients to access directory information. This enables seamless authentication and access to resources across the domain, as users can authenticate once to Active Directory and access multiple services without needing to re-enter their credentials.

- `Integrated Services:` Active Directory integrates with various Microsoft services and applications, such as Microsoft Exchange, SharePoint, and Office 365, to provide SSO capabilities. Users can access these services using their domain credentials, and Active Directory manages authentication and access control centrally.


#### Basic Components of Active Directory

The basic components of Microsoft Active Directory (AD) include:

- `Domain:` A domain is a logical grouping of computers, users, and resources that share a common security boundary and are managed as a single unit. Domains are the core organizational units in Active Directory.

- `Domain Controller (DC):` A domain controller is a server that stores a copy of the Active Directory database and is responsible for authenticating users, granting access to resources, and replicating directory information across the domain. Each domain has at least one domain controller.

- `Organizational Units (OUs):` Organizational units are containers within a domain that are used to organize and manage objects such as users, groups, computers, and other resources. OUs provide a way to apply Group Policy settings, delegate administrative tasks, and manage permissions more granularly.

- `Objects:` Objects represent entities such as users, groups, computers, printers, and other resources within Active Directory. Each object has a set of attributes that define its properties and characteristics.

- `Group Policy Objects (GPOs):` Group Policy Objects are sets of policies and settings that can be applied to users and computers within a domain. GPOs are used to enforce security policies, configure system settings, and manage user environments.

- `Forest:` A forest is a collection of one or more domains that share a common schema, configuration, and global catalog. Forests provide a way to establish trust relationships and share resources across multiple domains.

These components work together to provide centralized management and authentication services within Windows domain environments, enabling organizations to efficiently manage users, computers, and resources across the network.


#### How Microsoft Active Directory Works?

Microsoft Active Directory (AD) works by integrating its basic components to provide centralized directory services, authentication, and access control within a Windows domain environment. Here's a basic overview of how Active Directory works:

- `Domain Creation:` Active Directory starts with the creation of a domain, which serves as a logical grouping of computers, users, and resources within an organization.

- `Domain Controller (DC) Deployment:` Domain controllers are deployed to manage and maintain the Active Directory database. Each domain has at least one domain controller, which stores a copy of the directory database and handles authentication requests.

- `Object Creation and Management:` Objects such as users, groups, computers, and organizational units (OUs) are created within the domain to represent entities within the organization.

These objects have associated attributes that define their properties and characteristics, such as usernames, passwords, group memberships, and permissions.

- `Organizational Unit (OU) Structure:` Organizational units (OUs) are used to organize and manage objects within the domain hierarchically. OUs provide a way to apply Group Policy settings, delegate administrative tasks, and manage permissions more granularly.

- `Group Policy Application:` Group Policy Objects (GPOs) are created and linked to OUs to enforce security policies, configure system settings, and manage user environments. GPOs are applied to users and computers within the domain based on their organizational structure and membership.

- `Authentication and Authorization:` Active Directory provides authentication and authorization services, allowing users to log in to computers and access network resources securely.

When users attempt to access resources, their credentials are validated by domain controllers using authentication protocols such as Kerberos or NTLM.

Access to resources is granted based on user permissions and security policies defined within Active Directory.

By integrating these components, Active Directory provides centralized management and authentication services, enabling organizations to efficiently manage users, computers, and resources within a Windows domain environment.

In this section, we have discussed Centralized Access Control, a crucial component of Identity and Access Management, particularly vital in corporate organizations. Following this, we will delve into `Federated Identity Management`, a specialized application facilitating Single Sign-On (SSO) across domains and organizations.


# Federated Identity Management
---

Federated Identity Management (FIM) is an approach to identity management that enables users to access multiple applications and services across different organizations using a single set of digital credentials.

In a federated identity management system, user identities are shared and trusted across multiple domains or organizations, allowing for seamless access to resources without the need for separate authentication.

Federated Identity Management is a specific form of SSO which is a mechanism that allows users to authenticate once and gain access to multiple applications or services within a single organization.

Federated Identity Management (FIM), on the other hand, extends SSO capabilities across multiple organizations or domains, enabling users to access resources across organizational boundaries using a single set of credentials.

Most Common FIM solutions are given below:


---
## OAuth 2.0

OAuth 2.0 is an open standard protocol that allows users to grant third-party applications limited access to their resources without sharing their credentials directly. It is primarily used for authorization, enabling users to grant permissions to external applications to access their resources on their behalf.

OAuth 2.0 works by providing a secure and standardized way for applications to obtain access tokens, which are then used to access protected resources. The protocol defines different roles, including the resource owner (the user who owns the data), the client (the application requesting access), the authorization server (responsible for authenticating the user and granting access tokens), and the resource server (where the protected resources are stored).

OAuth 2.0 is widely used in various contexts, such as social media platforms, cloud services, and APIs, to enable secure and controlled access to user data while preserving user privacy and security. It has become the de facto standard for authorization in modern web and mobile applications.

Below is a diagram of accessing different resources via social media accounts using the OAuth 2.0 protocol.


![](images/module-532-019.png)


OAuth 2.0 improves security by allowing users to grant limited access to their resources without sharing their credentials directly with third-party applications. This reduces the risk of exposing sensitive information and credentials.


---
## OpenID Connect

OpenID Connect (OIDC) is an identity layer built on top of the OAuth 2.0 protocol, providing authentication capabilities in addition to the authorization features offered by OAuth 2.0. OIDC allows clients to verify the identity of end-users based on the authentication performed by an authorization server and obtain basic profile information about the user.


![](images/module-532-018.png)

( Image Source : www.ala.org.au )


---
## SAML

SAML (Security Assertion Markup Language) is an XML-based open standard for exchanging authentication and authorization data between identity providers (IdPs) and service providers (SPs). It enables federated identity management across different domains or organizations.

Both SAML and OAuth 2.0 are Federated Identity Management protocols. They work in a similar context but focus on different purposes:

- SAML (Security Assertion Markup Language) focuses on Single Sign-On (SSO), allowing users to authenticate once for multiple applications within a trusted network (internal organization).

- OAuth 2.0 focuses on API access authorization, granting limited access to specific resources within an application or service to third-party apps.

The diagram of an endpoint (User-Agent) accessing a service via the SAML protocol is given below as an example:


![](images/module-532-017.png)

( `Image Source` : [www.wikipedia.org](http://www.wikipedia.org) )


In the context of SAML (and the diagram above), the roles of Service Provider (SP), User Agent (UA), and Identity Provider (IdP) are defined as follows:

- `Service Provider (SP):` The Service Provider (SP) is a system or application that provides services to users. It relies on SAML for authentication and authorization of users. Examples of SPs include web applications, cloud services, and online platforms.

In the SAML flow, the SP initiates authentication requests to the Identity Provider (IdP) and consumes SAML assertions sent by the IdP to grant access to protected resources.

- `User Agent (UA):` The User Agent (UA) is the software or system used by the end user to interact with web applications or services. It typically refers to the user's web browser or client application.

The UA helps in facilitating SAML-based single sign-on (SSO) by redirecting users to the IdP for authentication and handling SAML responses from the IdP to establish user sessions with SPs.

- `Identity Provider (IdP):` The Identity Provider (IdP) is a trusted system or service that authenticates users and issues security tokens containing authentication assertions. It acts as a centralized authentication authority and provides user identity information to SPs.

In the SAML flow, the IdP authenticates users based on their credentials and generates SAML assertions containing information about the user's identity, attributes, and authentication status.

The IdP sends these SAML assertions to SPs in response to authentication requests, allowing SPs to grant access to protected resources based on the user's identity.


---
## OAuth 2.0 vs OpenID Connect vs SAML

OAuth 2.0, OpenID Connect, and SAML are protocols developed for similar purposes. However, they contain some differences in terms of their features and purposes of use.

These differences are briefly presented below:


![](images/module-532-016.png)


In this section, we have discussed Federated Identity Management, a specific application of SSO between domains and organizations. In the next section, we will focus on AAA (Authentication, Authorization, Accounting) protocols that enable centralized management of components in the enterprise network infrastructure.


# Centralized Remote Authentication Services
---

As remote access becomes a key element in an organization’s business functions, it is important to add layers of security between remote clients and the private network. Centralized remote authentication services, such as RADIUS and TACACS+ provide this extra layer of protection. These services are also known as “AAA Protocols”.

AAA stands for Authentication, Authorization, and Accounting, which are three key functions in network security and access control. AAA protocols are used to provide these functions in network environments.

AAA protocols help implement secure and uniform access controls to network resources and devices at scale. Below is how AAA protocols add value to different parties:


#### For Basic Security Protection:

- These mechanisms provide a separation of the authentication and authorization processes for remote clients from those performed for LAN or local clients. The separation is important for security because if the RADIUS or TACACS+ servers are ever compromised, then only remote connectivity is affected, not the rest of the network.


#### For Network Service Providers and Vendors:

- Feature-rich access control methods can be out of scope for network service providers or network device manufacturers. Supporting standardized protocols defers functionality and security to well-defined and acclaimed protocols.


#### For Administrators:

- It can be challenging to design proper access control solutions in a network that comprises devices from different vendors. Implementing access controls based on standard protocols helps integrate best-of-breed products from different vendors.


#### For Users:

- It can be impractical for users to have an individual account for each different network service and device. In a centralized AAA-implemented network, administrators usually implement single sign-on (SSO), allowing users to access network resources with a single identity and credential.

While Centralized Access Control (mentioned in previous sections) and AAA protocols are related concepts in network security, they serve different functions and operate at different layers of the network architecture. Centralized Access Control systems may incorporate AAA protocols as part of their functionality for managing access policies, but AAA protocols can also be used independently for providing authentication, authorization, and accounting services.

RADIUS, Diameter, and TACACS+ are the three most popular and widely implemented AAA protocols.


---
## Radius

RADIUS (Remote Authentication Dial-In User Service) is a widely-used AAA protocol originally designed for dial-up network access. It has since been adapted for use in a variety of network access scenarios, including wired and wireless LANs, VPNs, and network devices.

The basic components of RADIUS (Remote Authentication Dial-In User Service) include:

- `RADIUS Client:` The RADIUS client is typically a Network Access Server (NAS), such as a wireless access point, VPN server, or network switch, that forwards authentication requests from users to the RADIUS server for verification.

The client is responsible for initiating communication with the RADIUS server and transmitting authentication, authorization, and accounting (AAA) messages.

- `RADIUS Server:` The RADIUS server is a centralized authentication server that processes authentication requests received from RADIUS clients. It is responsible for verifying the user's credentials (e.g., username/password) and determining whether the user is authorized to access the requested network resources. The server also logs accounting information for auditing purposes.

- `User Database:` The RADIUS server maintains a user database, which contains information about user accounts, credentials, and authorization policies. This database is used to authenticate users and determine their access permissions based on their identity, group memberships, or other attributes.

- `Accounting Database:` The RADIUS server includes an accounting system that logs information about user authentication and network usage. This includes timestamps of authentication events, session durations, data transfer volumes, and other relevant details. Accounting data is used for auditing, monitoring, billing, and compliance purposes.

Below is a diagram of an IT infrastructure where the Radius protocol is implemented:

1. In the diagram, Remote and Local Users try to access corporate resources.
2. Remote Users enter their account information through the account NAS. For Local Users, the "Wireless Access Point" acts as a NAS.
3. Account data is transmitted to the Radius Server.
4. Radius Server verifies the account information via the User Database.
5. If the account verification is successful, access to all components behind the "Radius Server" is granted.
6. Radius Server saves the log of the transactions on the "Accounting Database".


![](images/module-532-022.png)

( `Image Source` : youtube/@sunnyclassroom24)


---
## Diameter

The Diameter protocol is also an AAA protocol used in network environments to provide centralized authentication, authorization, and accounting services.

Diameter is designed to address the shortcomings of RADIUS, such as limited scalability, security vulnerabilities, and lack of support for new services and technologies.

It aims to provide a more robust, extensible, and flexible AAA framework for managing network access control, authentication, and accounting.

Diameter provides the following advantages:

- `Improved Scalability:` Diameter offers better scalability compared to RADIUS, supporting larger numbers of users, devices, and transactions.

- `Enhanced Security:` Diameter incorporates stronger security mechanisms, such as Transport Layer Security (TLS) encryption and digital signatures, ensuring authentication and authorization messages are protected against eavesdropping, tampering, and replay attacks.

- `Support for Attribute-Value Pairs (AVPs):` Diameter uses a flexible attribute-value pair (AVP) format for exchanging information between clients and servers, allowing for more granular control and customization of AAA messages.

- `Support for New Services:` Diameter is designed to support a wider range of services and technologies, including Voice over IP (VoIP), 3G/4G networks, IP Multimedia Subsystem (IMS), and WiMAX.

Diameter utilizes the same architecture as Radius. Consequently, despite Diameter's widespread usage, the older and more popular Radius protocol is still commonly referenced.


---
## TACACS+

Terminal Access Controller Access-Control System (TACACS) was introduced as an alternative to RADIUS.

- Radius was designated for authenticated and logging remote network users but TACACS is used for administrator Access to network devices like routers and switches.

- Cisco later introduced extended TACACS (XTACACS) as a proprietary protocol.

- However, TACACS and XTACACS are not commonly used today. TACACS Plus (TACACS+), developed later as an open, publicly documented protocol, is the most commonly used among the three.

- TACACS+ encrypts all of the authentication information, not just the password as RADIUS does.

- TACACS and XTACACS use UDP port 49, while TACACS+ uses the Transmission Control Protocol.

The basic components of TACACS+ (Terminal Access Controller Access-Control System Plus) include:

- `TACACS+ Client:` The TACACS+ client is typically a network device, such as a router, switch, or firewall, that requires authentication, authorization, and accounting (AAA) services for controlling access to network resources.

The client initiates communication with the TACACS+ server by sending authentication, authorization, and accounting requests.

- `TACACS+ Server:` The TACACS+ server is a centralized authentication server responsible for processing authentication, authorization, and accounting requests received from TACACS+ clients.

The server verifies user credentials, determines access permissions, logs accounting information, and sends responses back to the client.

- `User Database:` The TACACS+ server maintains a user database containing information about user accounts, credentials, authorization policies, and accounting records.

This database is used to authenticate users, determine their access rights, and track their usage of network resources for auditing and accountability purposes.

- `Authentication and Authorization Mechanism:` TACACS+ uses its own authentication protocol to verify the identity of users attempting to access network resources.

Authorization policies are also defined by network administrators and enforced by the TACACS+ server based on user identities, group memberships, or other attributes.

- `Accounting System:` The TACACS+ server includes an accounting system that logs information about user authentication and network usage.

Accounting records include timestamps of authentication events, session durations, data transfer volumes, and other relevant details used for auditing, monitoring, billing, and compliance purposes.

Below is a diagram of Device Administration, the most common use case for TACACS+:

1. Terminal User requests to connect to the TACACS+ Client for administration purposes.
2. The TACACS+ Client forwards the connection request to the TACACS+ Server.
3. The TACACS+ Server then requests account information, which the TACACS+ Client requests from the Terminal User.
4. When the Terminal User provides the information, the TACACS+ Client forwards the account information to the TACACS+ Server.
5. The TACACS+ Server checks the account information in the User Database and grants access.
6. It saves the transactions in the Accounting Database.


![](images/module-532-021.png)


---
## Radius vs Diameter vs TACACS+

Radius, Diameter, and TACACS+ are protocols developed for similar purposes. However, they have some differences in terms of their features and purposes of use as presented below:


![](images/module-532-020.png)


In this section, we have explained important protocols (Radius, Diameter, TACACS+) that enable centralized management of components in the enterprise network infrastructure. The topics in this module have been completed, and in the next section, a brief summary will be provided to complete the module.


# Conclusion
---

Within the scope of this module, Identity and Access Management, one of the most important issues of information security, is discussed.

In this context, the discussion begins with important concepts related to the subject matter. IAAA (Identification, Authentication, Authorization, and Accountability) stands as a cornerstone among these concepts. Additionally, foundational components of the access control process—such as the definitions of subject, object, and access rights—are outlined. Moreover, the "access provisioning life cycle" is explored to delineate the steps involved in an access control process. Lastly, the section on definitions delves into authentication factors, crucial references in the classification of access control types.

In the subsequent sections, authentication methods utilizing authentication factors are thoroughly examined. Under headings such as Type 1, Type 2, and Type 3, detailed information is provided on various authentication methods.

The subsequent modules of the module emphasize Centralized Access Control applications. In this context, the concept of Single Sign-On (SSO) is explained, along with applications like LDAP, Kerberos, and Microsoft Active Directory.

Under the heading of Federated Identity Management, which represents a specialized application of Single Sign-On (SSO), detailed explanations are provided regarding applications such as OAuth 2.0, OpenID Connect, and SAML.

In the final section, once more focusing on Centralized Access Control applications, attention is directed toward protocols and applications like Radius, Diameter, and TACACS+.

Through this comprehensive coverage, the aim is to equip information security experts with foundational knowledge in Identity and Access Management.


# Identity and Access Management
---

<div style="width:100%;display:flex;flex-direction:column;gap:8px;min-height:635px;"><iframe src="https://app.letsdefend.io/gtbiodrbmpsl/quiz/identity-and-access-management"style="flex:1;" frameBorder="0" allowfullscreen></iframe></div>


