<!-- htb-academy-module: 447 -->

# What is Authentication?
---

# What is Authentication?
---

Authentication is the process of verifying the identity of an entity, such as a user or a system, to ensure that they are who they claim to be. It is a fundamental aspect of security systems and plays a vital role in granting access privileges and protecting sensitive information.

In the context of computer systems and networks, authentication typically involves the following steps:


`1. Presentation:`The entity attempting to gain access presents their credentials, such as a username and password, a digital certificate, or a biometric characteristic (like a fingerprint or iris scan).


`2. Verification:`The system validates the presented credentials by comparing them with stored or pre-registered information. This verification process ensures that the entity's claimed identity matches the records on file.


`3. Authorization:`Once the entity's identity is successfully verified, the system grants appropriate access privileges based on predefined authorization rules. These privileges may include accessing specific resources, performing certain actions, or obtaining specific levels of authorization within the system.


Authentication mechanisms can vary depending on the specific requirements and the level of security needed. Common authentication methods include passwords, cryptographic keys, digital certificates, and multi-factor authentication (MFA) techniques that combine multiple forms of authentication, such as a password and a one-time verification code.

Overall, authentication serves as a critical foundation for ensuring the integrity and security of systems and data by establishing trust in the identities of individuals or entities seeking access.


---
## Why Authentication is Important?

Authentication is of utmost importance in the realm of security for several key reasons:


`1. Identity Verification:` Authentication ensures that the entity requesting access to a system or resource is indeed who they claim to be. By verifying identities, organizations can prevent unauthorized access by malicious actors and reduce the risk of data breaches or unauthorized activities.


`2. Access Control:` Authentication allows organizations to enforce granular access controls and determine the level of privileges granted to authenticated entities. By verifying identities, systems can apply appropriate authorization policies to ensure that users only have access to the resources they need, reducing the risk of insider threats or unauthorized access to sensitive information.


`3. Data Protection:` Proper authentication helps protect the confidentiality and integrity of data. By confirming the identity of users or systems before granting access, organizations can ensure that sensitive data remains secure from unauthorized viewing, modification, or deletion.


`4. Accountability and Auditability:` Authentication plays a vital role in establishing accountability for actions taken within a system. By associating specific actions with authenticated identities, organizations can track and trace activities, facilitating forensic investigations, compliance requirements, and auditing processes.


`5. Compliance and Regulatory Requirements:` Many industries and jurisdictions have specific regulations and standards that require strong authentication practices. Meeting these requirements is crucial for organizations to maintain compliance, avoid legal implications, and protect their reputation.


`6. Protecting User Accounts:` Authentication is essential to protect user accounts and prevent unauthorized access to personal or confidential information. By implementing strong authentication measures, such as multi-factor authentication, organizations can significantly reduce the risk of account compromise and unauthorized use.


Overall, authentication is a critical component of any security strategy. It provides a fundamental layer of defense against unauthorized access, protects sensitive data, ensures accountability, and helps organizations meet regulatory obligations. By implementing robust authentication practices, organizations can establish trust and maintain the security and integrity of their systems and resources.


---
## Authorization?

Authorization is the process of determining what actions or resources an authenticated entity is permitted to access within a system or application. It involves establishing rules and permissions to control access based on the entity's identity and assigned privileges.

Once an entity's identity has been authenticated, the authorization process begins. The system evaluates the authenticated entity's attributes, such as their role, group membership, or specific access rights, and compares them against predefined authorization policies. These policies specify the allowed actions or resources for different entities or groups.

Authentication and authorization are distinct but interconnected concepts in the realm of security. Here are the key differences between the two:


#### Authentication

- Authentication is the process of verifying the identity of an entity, such as a user or a system, to ensure they are who they claim to be.

- It focuses on confirming the authenticity of the entity's credentials, such as a username and password, digital certificate, or biometric information.

- The goal of authentication is to establish trust in the identity of the entity attempting to access a system or resource.

- Successful authentication grants the entity an authenticated status, which serves as a basis for subsequent authorization decisions.


#### Authorization

- Authorization is the process of granting or denying access privileges to authenticated entities based on their verified identities and predetermined authorization rules.

- It determines what actions or resources an authenticated entity is permitted to access within a system or application.

- Authorization is based on predefined rules and policies that specify the allowed actions or resources for different entities or groups.

- It ensures that entities have appropriate levels of access based on their roles, responsibilities, and assigned privileges.

- Authorization is a critical component of access control and enforcing the principle of least privilege.


In summary, authentication verifies the identity of an entity, while authorization determines what that authenticated entity is allowed to do or access within a system. Authentication establishes trust in the identity, and authorization controls and grants appropriate access privileges based on that trust. Both processes work together to ensure secure and controlled access to systems and resources.


# JSON Web Tokens
---

JWT stands for JSON Web Token. It is an open standard (RFC 7519) that defines a compact and self-contained way of transmitting information securely between parties as a JSON object. JWTs are commonly used for authentication and authorization purposes in modern web applications and APIs.

A JWT consists of three parts: a header, a payload, and a signature, which are concatenated and encoded as a single string using Base64URL encoding. Each part contains different types of information:


`Header:` The header typically contains metadata about the type of token and the cryptographic algorithms used for signing or encrypting the token. Common algorithms include HMAC, RSA, or ECDSA.


`Payload:` The payload, also known as the claims or the body, carries the actual data or claims about the authenticated user or other relevant information. Claims can include standard claims (e.g., issuer, subject, expiration time) and custom claims defined by the application.


`Signature:` The signature is generated by combining the encoded header, encoded payload, and a secret key (or public/private key pair) using the specified cryptographic algorithm from the header. The signature allows the recipient of the token to verify its integrity and authenticity.

JWTs have gained popularity due to their statelessness and their ability to securely transmit information in a compact and portable manner. They can be easily transmitted via HTTP headers, query parameters, or within the request body. The recipient can validate the JWT's signature to ensure that the token has not been tampered with or modified during transmission. JWTs are widely used in various scenarios, including single sign-on (SSO), session management, and secure API communication. They offer benefits such as scalability, ease of implementation, and interoperability across different platforms and programming languages. However, it is important to implement proper security measures, such as secure key management and validation checks, to mitigate potential vulnerabilities and ensure the integrity of JWT-based authentication and authorization mechanisms.


`Example:``eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4gRG9lIiwiaWF0IjoxNTE2MjM5MDIyfQ.SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c`


#### Header:

Base64URL encoded header: ``eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9``

Decoded header:

```json
{
     "alg": "HS256",
     "typ": "JWT"
  }
```

The header contains information about the cryptographic algorithm used for the signature (in this case, HS256, which is HMAC-SHA256) and the type of the token (JWT).


#### Payload:

Base64URL encoded payload: ``eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4gRG9lIiwiaWF0IjoxNTE2MjM5MDIyfQ``


#### Decoded payload:

```json
{
     "sub": "1234567890",
     "name": "John Doe",
     "iat": 1516239022
   }
```

The payload contains the claims or information associated with the token. In this example, the payload includes the subject (sub) representing the user ID, the name of the user (name), and the issued at timestamp (iat).


#### Signature:

The signature is generated by combining the encoded header, encoded payload, and a secret key using the specified cryptographic algorithm (HS256). The signature ensures the integrity and authenticity of the JWT.

Overall, the JWT consists of three concatenated parts, separated by dots: header.payload.signature. It carries the necessary information about the authenticated entity and is used for secure transmission and authentication purposes. The recipient of the JWT can verify the signature using the provided secret key to ensure the token's integrity and authenticity.

Note: The example provided here uses a symmetric key (HS256) for simplicity. In practice, JWTs can also utilize asymmetric algorithms like RSA or ECDSA, where a private key is used to generate the signature and a corresponding public key is used for signature verification.


---
## What is the difference between traditional methods?

JWTs are used for authentication and authorization in modern applications due to several reasons:


`- Stateless and Scalable:` JWTs are stateless tokens, meaning that servers do not need to store session information. This allows for scalability as there is no reliance on server-side session management or database lookups.


`- Decentralized and Distributed:` JWTs can be easily shared across different systems or services since they are self-contained. This enables flexible and decentralized architectures, such as microservices or APIs, where authentication can be performed by verifying the JWT without relying on a centralized session store.


`- Cross-Domain and Cross-Platform Compatibility:` JWTs are based on JSON, making them compatible with different programming languages and platforms. They can be transmitted as HTTP headers, query parameters, or within the request body, allowing for interoperability across systems and domains.


`- Reduced Database Lookups:` JWTs contain all necessary information within the token itself, eliminating the need for frequent database queries for session validation or retrieval. This improves performance by reducing the reliance on database lookups.


`- Granular Authorization and Claims:` JWTs can include custom claims in the payload, enabling fine-grained authorization decisions based on user roles, permissions, or attributes. This eliminates the need for additional database lookups for authorization purposes.


`- Security and Integrity:` JWTs are digitally signed, ensuring the integrity and authenticity of the token. Recipients can verify the signature using the secret key or public key, providing trust and security during transmission.


While JWTs offer advantages, it's important to consider their suitability for specific use cases. They introduce additional complexity, and proper security measures such as secure key management, token expiration, and revocation mechanisms are essential.

The decision to use JWTs depends on the specific requirements, architecture, and security considerations of an application or system.


# What is kid?
---

In today's interconnected digital landscape, secure authentication mechanisms are paramount to safeguarding sensitive information. JSON Web Tokens (JWTs) have emerged as a popular choice for secure authentication and authorization. Their compactness, ease of use, and ability to transmit information securely make them a widely adopted solution. However, even the most well-designed security measures are not immune to vulnerabilities. In recent times, a critical weakness in the JWT implementation, known as the "JWT Kid Injection vulnerabilities" has come to light. This vulnerability allows attackers to exploit the "kid" (Key ID) parameter within the JWT, enabling them to execute malicious SQL queries and other possible attacks.

In this training, we will delve into the intricate details of the JWT Kid Injection vulnerabilities, exploring its causes, potential impacts, and mitigation strategies. Understanding this vulnerability is crucial for developers, security professionals, and anyone involved in building or maintaining secure authentication systems.

In our previous discussion, we explored the fundamentals of JSON Web Tokens (JWTs) and their significance in modern authentication mechanisms.

We will delve into the mechanics of the JWT Kid Injection vulnerabilities, exploring the underlying reasons why this vulnerability exists. We will analyze the injection vectors, how attackers exploit the "kid" parameter, and the potential consequences if left unaddressed.


---
## What is kid?

In the context of JSON Web Tokens (JWTs), "kid" stands for Key ID. It is an optional header parameter within the JWT that is used to indicate which key was used to sign the token. The "kid" value typically corresponds to a specific key within the key management infrastructure, such as a key identifier or a thumbprint.

The purpose of the "kid" parameter is to aid in key selection and verification during token validation. When a JWT is received, the recipient can use the "kid" value to retrieve or determine the appropriate key to verify the token's signature. This allows for the dynamic rotation or updating of cryptographic keys without disrupting the authentication process.

Here's an example of a JWT header with a "kid" parameter:

```json
{
  "alg": "HS256",
  "typ": "JWT",
  "kid": "my_key_id"
}
```

In this example, the "kid" parameter is set to "my_key_id". This indicates that the JWT was signed using a specific key identified by the value "my_key_id". When the recipient of this JWT receives it, they can refer to the "kid" value to determine which key to use for verifying the signature. Let’s look at another example;

eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4gRG9lIiwia2lkIjoiMTIzNDU2Nzg5MCJ9.1LKTITDqS5FvdShvJzgOAWpH4b5R6wBqqhi_xE9zizg


#### Header

```json
{
  "alg": "HS256",
  "typ": "JWT"
}
```


#### Payload (Data)

```json
{
  "sub": "1234567890",
  "name": "John Doe",
  "kid": "1234567890"
}
```


The actual value of the "kid" parameter can vary depending on the implementation and the key management infrastructure in use. It can be a unique identifier assigned to each key or a thumbprint derived from the key's properties to ensure its integrity and uniqueness.

The "kid" parameter provides a mechanism for secure key selection and rotation, allowing for efficient management of cryptographic keys while maintaining the integrity and authenticity of the JWT.


# kid Injection
---

JWT kid injection, also known as Key ID injection or KID injection, refers to a vulnerability or attack vector that affects JSON Web Tokens (JWTs). JSON Web Tokens are a popular method for authentication and authorization in web applications.

In JWT, the header contains metadata about the token, including the algorithm used for signing the token and the Key ID (KID) that identifies the key used for signature verification. The KID is typically a unique identifier associated with a specific cryptographic key.

The JWT KID injection attack occurs when an attacker manipulates the KID value in the header of a JWT to trick the server into using a different key for signature verification than the intended key. By injecting a valid KID value corresponding to a key controlled by the attacker, they can potentially bypass the signature validation process or use a weak or compromised key, allowing them to impersonate other users, gain unauthorized access, or perform other malicious actions.The impact of a JWT KID injection attack depends on the specific implementation and how the server handles the KID value. If the server blindly trusts the KID value without proper verification, it can lead to a serious security breach.

JSON Web Tokens (JWTs) were designed to be versatile and adaptable to different scenarios, which brings opportunities for customization but also increases the likelihood of vulnerabilities due to implementation and usage errors. Here are some common vulnerabilities associated with JWTs:


#### Insecure Key Management

Improper management of cryptographic keys used for signing and verification can lead to unauthorized access or tampering of tokens. For example, if a developer inadvertently exposes the secret key used for signing JWTs, an attacker could create forged tokens to gain unauthorized access.


#### Weak Signature Algorithms

The use of weak or outdated signature algorithms can compromise the security of JWTs. For instance, if an application employs a vulnerable hashing algorithm like SHA-1 for JWT signatures, an attacker may be able to forge valid tokens and impersonate users.


#### Kid SQL Injection

Inadequate input validation and sanitization when processing the "kid" (key identifier) parameter can open the door to SQL injection attacks. For example, if the "kid" parameter is not properly validated and an attacker provides a malicious value like `' OR 1=1 --`, it could lead to unauthorized database access or data manipulation.


#### Path Traversal

Insufficient validation of input parameters, such as the token's contents, can result in path traversal attacks. If an application does not properly sanitize the token data, an attacker may be able to traverse the file system and access sensitive files outside the intended scope. For instance, if the token payload includes a filename parameter and an attacker provides `../../../etc/passwd`, it could lead to unauthorized disclosure of system files.


To mitigate these vulnerabilities, it is essential to follow secure coding practices, including proper input validation, secure key management, and using strong cryptographic algorithms. Employing frameworks or libraries that handle JWTs securely and keeping them up-to-date can also help minimize risks. Regular security assessments, penetration testing, and code reviews are crucial to identify and addressing any vulnerabilities specific to JWT implementations within your application.


# kid SQL Injection
---

If an application retrieves the key from a database using the "kid" parameter, there is a potential vulnerability to SQL injection. In this scenario, an attacker can manipulate the SQL query to control the value returned for the "kid" parameter, thereby enabling them to sign a malicious token.

Suppose the application utilizes a vulnerable SQL query to fetch its JWT key based on the "kid" parameter:

```sql
SELECT key FROM keys WHERE key='key1'
```

An attacker can then inject a UNION SELECT statement into the kid parameter to control the key value:

```json
{

  "alg": "HS256",
  "typ": "JWT",
  "kid": "ABC' UNION SELECT 'XYZ"

},

{

  "name": "John Doe",
  "user_name": "john.doe",
  "is_admin":true
}
```

If SQL injection succeeds, the application will use the following query to retrieve the signature key:

```sql
SELECT key FROM keys WHERE key='ABC' UNION SELECT 'XYZ'
```


By executing this query, the "kid" parameter is populated with the value "XYZ" giving the attacker the ability to sign a malicious token using just "XYZ"

To prevent various injection attacks, including SQL injection, it is crucial for applications to properly sanitize and validate the value of the "kid" parameter before utilizing it. This ensures that only intended and sanitized data is used in the application's processes, mitigating the risk of unauthorized manipulation and potential security breaches.


# kid Remote Code Execution
---

The Key Id (kid) parameter in the JWT header is commonly utilized to fetch the corresponding key from a database or filesystem. This key is then used to verify the JWT's signature. However, if the kid parameter is vulnerable to injection attacks, it can introduce severe security risks. An attacker exploiting this vulnerability can potentially bypass the signature verification process and launch various attacks, including Remote Code Execution (RCE), SQL Injection (SQLi), and Local File Inclusion (LFI). It is crucial to implement robust input validation and sanitization techniques to ensure the integrity and security of the kid parameter. By doing so, the application can mitigate the risk of unauthorized access and prevent potential exploit scenarios.

```json
{

  "alg": "HS256",
  "typ": "JWT",
  "kid": "key1"

},

{

  "name": "John Doe",
  "user_name": "john.doe",
  "is_admin": false

}
```

If the kid parameter is susceptible to command injection, an attacker can manipulate its value in a way that allows the execution of arbitrary commands on the server. This type of vulnerability can lead to remote code execution, enabling the attacker to execute commands with the privileges of the application or service handling the JWT. It is crucial to implement strong input validation and sanitization measures to mitigate the risk of command injection attacks on the kid parameter. By doing so, the application can prevent unauthorized command execution and enhance the overall security of the system.


# kid Directory Traversal
---

If an application utilizes the kid parameter to fetch the key from the filesystem, it could be susceptible to directory traversal attacks. In this scenario, an attacker can manipulate the kid parameter in such a way that the application ends up using a specific file as the key for verification. By leveraging directory traversal techniques, the attacker can predict the location of a static file within the application and force its usage as the key.

For instance, let's consider the previous JWT example. An attacker may attempt to insert "/dev/null" as the key source, aiming to trick the application into using an empty key. By exploiting directory traversal vulnerabilities, the attacker manipulates the kid parameter to navigate to the specific file path they desire, in this case, "/dev/null". Since "/dev/null" is a special file that discards any data written to it, using it as the key effectively renders the signature verification process useless.

Once the attacker knows the application is using an empty key, they can craft a malicious token and sign it using this known key. As a result, the attacker can bypass the integrity check and potentially gain unauthorized access or perform other malicious actions within the system.

```json
{
  "alg": "HS256",
  "typ": "JWT",
  "kid": "../../../../../../dev/null"

},

{

  "name": "John Doe",
  "user_name": "john.doe",
  "is_admin": true
}
```

If a directory traversal attack successfully reaches the `/dev/null` file, the attacker can indeed sign a malicious token using an empty string as the key. This technique can also be applied to other known static files, such as CSS files.

Let's say an application uses the kid parameter to fetch the key from a file on the server. An attacker, aware of a potential directory traversal vulnerability, attempts to manipulate the kid parameter to access sensitive files on the system.

For example, the attacker may try to insert "../../etc/passwd" as the value for the kid parameter. This path represents the /etc/passwd file, which contains essential information about user accounts on a Linux system. By successfully traversing directories and accessing this file, the attacker can obtain user account details, such as usernames, user IDs, home directories, and shell information.

Once the attacker has access to this sensitive information, they can potentially escalate their attack by crafting malicious tokens or leveraging the compromised user accounts for further exploitation.

To protect against such directory traversal attacks, it is crucial to implement strict input validation and sanitization when processing the kid parameter. Additionally, the application should ensure that file paths used for key retrieval are properly validated, limiting access only to authorized and secure locations. Regular security assessments and keeping the system up-to-date with security patches can also help mitigate the risk of directory traversal vulnerabilities and enhance the overall security of the application.


# SOC Member Approach
---

As a Security Operations Center (SOC) member, you can follow a systematic approach to detect and respond to JWT kid injections. Here's a general outline of the approach:


#### Threat Intelligence Monitoring

- Stay updated on the latest security vulnerabilities and attacks related to JWTs and authentication mechanisms.

- Monitor threat intelligence feeds, security advisories, and industry reports to identify any known JWT kid injection techniques or indicators of compromise (IOCs).


#### Log Monitoring and Analysis

- Collect and analyze logs from relevant systems, such as web servers, application servers, and authentication servers.

- Look for anomalies or suspicious activities related to JWT usage, including requests with unexpected or malicious "kid" values.

- Correlate JWT-related logs with other security logs to identify any patterns or indicators of JWT kid injection attacks.


#### Security Event Detection

- Implement security event detection mechanisms, such as SIEM (Security Information and Event Management) or log analysis tools, to automate the detection of potential JWT kid injection attacks.

- Develop specific detection rules or use cases to identify anomalous or malicious "kid" values in JWT requests.

- Establish thresholds or baselines for normal JWT behavior and trigger alerts or notifications when deviations occur.


#### Real-Time Monitoring

- Leverage real-time monitoring tools and techniques to actively monitor JWT-related activities.

- Use tools like WAF (Web Application Firewall) or IDS/IPS (Intrusion Detection/Prevention System) to inspect incoming JWT requests for potential kid injection attacks.

- Employ behavioral analysis techniques to detect suspicious patterns or abnormal JWT usage.


#### Incident Response and Mitigation

- Develop an incident response plan specifically addressing JWT kid injection attacks.

- Define escalation procedures, response actions, and communication channels for handling such incidents.

- Collaborate with relevant teams (e.g., development, network) to investigate and mitigate the identified JWT kid injection incidents.

- Implement necessary remediation measures, such as patching vulnerable systems, updating security configurations, or revoking compromised JWT keys.


#### Post-Incident Analysis and Improvements

- Conduct post-incident analysis to understand the root cause, impact, and effectiveness of the response measures taken.

- Update security controls, detection rules, or prevention mechanisms based on the sections learned from JWT kid injection incidents.

- Share knowledge and insights within the SOC team and with other stakeholders to improve overall security posture.


Remember that this approach may vary based on your organization's specific security requirements, infrastructure, and available tools. For the detection of the JWT Kid attack;

Validate the "kid" Claim: When verifying the JWT, check the "kid" claim against a whitelist of trusted key identifiers. If the "kid" value does not match any of the trusted values or if it is missing altogether, you can consider it a suspicious or unauthorized request.

Monitor and Analyze Logs: Keep logs of JWT-related activities, including requests with the "kid" parameter. Analyze the logs for any unusual or suspicious patterns, such as repeated requests with different or invalid "kid" values or a high volume of requests targeting specific "kid" values.

Implement Rate Limiting: Apply rate limiting or request throttling mechanisms to limit the number of requests allowed per time period for a particular "kid" value. This can help prevent brute-force attacks or excessive requests targeting different "kid" values.

Implement IP-based Restrictions: Track and monitor the source IP addresses of requests with JWTs. If you notice multiple requests with different "kid" values originating from the same IP address or a suspicious IP address, you can take additional measures to verify the legitimacy of those requests.


