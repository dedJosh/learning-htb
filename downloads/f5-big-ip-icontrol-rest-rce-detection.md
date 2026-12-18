<!-- htb-academy-module: 443 -->

# Introduction to CVE-2022-1388
---

F5 issued a security advisory on May 4, 2022, regarding a vulnerability found in the iControlREST component of their BIG-IP product. This vulnerability, identified as CVE-2022-1388, allows unauthorized individuals to execute code remotely and bypass authentication on systems that have not been updated with the necessary patches. Given its severity, this vulnerability requires urgent attention, as it has received a CVSS score of 9.8. Since the advisory was released, there has been an increase in scanning activities aimed at identifying unpatched systems, and instances of exploitation in real-world scenarios have been observed. This vulnerability can be exploited by an unauthorized individual who has network access. The exploit grants them the ability to execute arbitrary commands using either the management port or the self-IP address.


Specifically, the "/mgmt/tm/util/bash" service in F5 BIG-IP is a feature that enables users to run commands as the root user of the BIG-IP device. Notably, this service does not require a password or any form of authentication. Consequently, if adversaries have network access to affected F5 BIG-IP products, they can remotely execute commands with elevated privileges.


# What is the Impact of the CVE-2022-1388 Vulnerability?
---

F5 Networks is a company that specializes in providing networking and security solutions. They offer a range of products, including their flagship product called BIG-IP, which is an application delivery controller (ADC) platform. F5's products are widely used by organizations of various sizes, including enterprises, government agencies, service providers, and cloud providers.


F5 products are utilized by 48 out of the top 50 companies in the Fortune ranking. Given their extensive adoption, the exploitation of CVE-2022-1388 could have severe repercussions. This vulnerability enables unauthorized attackers to execute arbitrary code on F5 BIG-IP products without requiring authentication. Consequently, the CVSSv3 base score for CVE-2022-1388 is classified as 9.8 Critical, emphasizing its significance.


The CVE-2022-1388 vulnerability permits the execution of remote code on systems running vulnerable versions of F5 BIG-IP. Exploiting this vulnerability grants the attacker complete control over the compromised server. For instance, threat actors can take advantage of CVE-2022-1388 to execute malicious code and establish webshells as covert backdoors on susceptible systems, enabling them to maintain access and conduct post-exploitation activities.


# Check If You’re Vulnerable - BIG-IP
---

The F5 product susceptible to CVE-2022-1388 is BIG-IP, specifically in the following versions. This vulnerability is present in the iControl REST framework utilized by BIG-IP.


- BIG-IP 16.1.0 to 16.1.2

- BIG-IP 15.1.0 to 15.1.5

- BIG-IP 14.1.0 to 14.1.4

- BIG-IP 13.1.0 to 13.1.4

- BIG-IP 12.1.0 to 12.1.6

- BIG-IP 11.6.1 to 11.6.5


# Example Payloads
---

To exploit the CVE-2022-1388 vulnerability, the following conditions must be met:


1. A POST request needs to be sent to the vulnerable endpoint, which is "/mgmt/tm/util/bash".
2. The header "X-F5-Auth-Token" must be included in the request.

`Example:` X-F5-Auth-Token: 0


3. The "Authorization" header must contain the username "admin" and any password. This should be encoded in Base64 format.

`Example:` Authorization: Basic YWRtaW46

In this example, the username is "admin" and the password is "" (empty).


4. The "Connection" header must contain the "X-F5-Auth-Token" header field.

`Example:` Connection: X-F5-Auth-Token


5. The "Host" header must be either "localhost" or "127.0.0.1". Alternatively, if the "Connection" header includes "X-Forwarded-Host", it can contain any value.

`Example:` Connection: X-F5-Auth-Token, X-Forwarded-Host


6. The value of the "command" parameter in the POST request must be set to "run".

`Example:`command": "run"


7. The value of the "utilCmdArgs" parameter in the POST request must be a valid Linux command.

`Example:`utilCmdArgs": " -c 'whoami' "


You can evaluate your F5 BIG-IP devices for potential exploitation of the CVE-2022-1388 vulnerability by using the following POST request:


# Mitigation and IOCs
---

## Mitigation

While waiting to install a fixed version, you can employ the following temporary mitigations as a means to address the issue. These mitigations involve restricting access to iControl REST solely to trusted networks or devices, thus minimizing the attack surface:


1. Block iControl REST access through the self IP address.
2. Block iControl REST access through the management interface.


By implementing these measures, you can enhance the security posture of your F5 BIG-IP devices until a permanent solution is available.


---
## IoC

The following information is derived from evidence collected by F5 and is believed to provide reliable indicators of compromise. To assess the intent and potential impact of BIG-IP logs, utilize this comparison. For instance, you might come across the following entries in the logs:


Entry in '/var/log/audit':

`May 00 00:00:00 hostname notice icrd_child[11111]: 11111111:5: AUDIT - pid=11111 user=admin folder=/Common module=(tmos)# status=[Command OK] cmd_data=run util bash -c id`


Entry in '/var/log/restjavad-audit.0.log':

`[I][1111][00 May 0000 00:00:00 UTC][ForwarderPassThroughWorker] {"user":"local/admin","method":"POST","uri":"http://localhost:8100/mgmt/tm/util/bash","status":200,"from":"nnn.nnn.nnn.nnn"}`


If you encounter log entries similar to these examples, it may suggest that a REST request from IP address nnn.nnn.nnn.nnn is triggering the command "run util bash -c id" (please note that "id" is used here as an example). It is essential to thoroughly analyze any entries in '/var/log/restjavad-audit.`.log' and '/var/log/audit`' and compare them against legitimate REST calls made to the device.


Furthermore, indicators of compromise may include unexpected modifications to files, configurations, or running processes. F5 has implemented iHealth heuristics to identify the following:

1. Detection of unknown running processes (H511618)
2. Exposure of the Configuration utility's iControl REST interface to the internet through the management interface (H444724)
3. Instances where a self IP address has Port Lockdown set to "Allow All" (H458565)


It is crucial to remain vigilant for these indicators and promptly investigate any potential compromises.


# CVE-2022-1388 and SOC Analysts
---

From the perspective of a SOC analyst, actually detecting this vulnerability is relatively straightforward. As explained in the exploit section, exploiting this vulnerability requires using a specific path: "/mgmt/tm/util/bash". Therefore, by monitoring logs, such as Nginx logs or any logging application, we can identify attempts to exploit this vulnerability by examining the audit logs for requests targeting this specific path, as mentioned in the IoC (Indicators of Compromise) section.


Here is an example of how an entry in an Nginx log file might look when logging requests to the "/mgmt/tm/util/bash" path:

`2023-07-20T12:34:56+00:00 192.168.0.1 GET /mgmt/tm/util/bash 200 0.123 - Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/99.0.9999.99 Safari/537.36`


To exploit this vulnerability, a POST request is required, not a GET request. Therefore, generating an alarm based solely on a GET request to the "/mgmt/tm/util/bash" path could potentially result in a false positive. It is important to examine all the necessary conditions and logs that satisfy the requirements for exploiting this vulnerability.

`2023-07-20T12:34:56+00:00 192.168.0.1 POST /mgmt/tm/util/bash 200 0.456 - Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/99.0.9999.99 Safari/537.36`


We can simplify the regex pattern to “\S+.`POST\s\/mgmt\/tm\/util\/bash\b.`”. This pattern will match any line that includes a POST request to the "/mgmt/tm/util/bash" path in Nginx logs.


Explanation of the simplified regex pattern:

- ``\S+`:` Matches one or more non-whitespace characters (representing the client IP address).

- ``.*`:` Matches any number of characters (allowing for any additional characters before the POST request).

- ``POST\s\/mgmt\/tm\/util\/bash\b`:` Matches the exact POST request with the "/mgmt/tm/util/bash" path.

- ``.*`:` Matches any number of characters (allowing for any additional characters after the path).


Please keep in mind that this pattern assumes a basic log format, and you may need to modify it to align with your specific log structure and variations.


