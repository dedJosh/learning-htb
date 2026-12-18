<!-- htb-academy-module: 497 -->

# Introduction to Confluence
---

Atlassian Confluence is a powerful collaboration and documentation platform designed to facilitate teamwork and information sharing within enterprises. It is a central hub for creating, sharing, and organizing content, making it an invaluable tool for teams looking to streamline their communication and knowledge management processes. Confluence provides a user-friendly interface that allows teams to create and edit pages easily, fostering a collaborative environment where team members can contribute their insights, ideas, and expertise in real time.

In enterprises, Confluence is used for various purposes that enhance productivity and efficiency. One of its primary functions is to serve as a documentation repository, where teams can create and store project documentation, meeting notes, technical specifications, and other critical information. The platform's robust version control ensures the most up-to-date information is readily accessible, reducing the risk of outdated or conflicting data. Furthermore, Confluence provides a platform for team collaboration, enabling seamless communication through comments, feedback, and inline discussions. Its integration with other Atlassian tools, such as Jira and Bitbucket, enhances the synergy between project management, documentation, and development efforts. Confluence's ability to create interconnected pages, organize content with labels and spaces, and implement permissions and access controls makes it a versatile solution for enterprises seeking a comprehensive and secure knowledge-sharing platform. Overall, Confluence plays a vital role in fostering a collaborative and organized work environment, ultimately driving innovation and productivity across diverse teams within an enterprise.

Securing Atlassian Confluence instances is imperative for enterprises due to its critical role in collaboration, documentation, and knowledge sharing. As a platform where teams create, edit, and store sensitive project documentation, technical specifications, and other vital information, Confluence becomes a treasure trove of intellectual property and confidential data. Enterprises, therefore, must prioritize security measures to safeguard against unauthorized access, data breaches, and potential intellectual property theft. We will discuss recently disclosed highly critical CVEs for confluence and how we can detect these exploits.

In the next few sections, we will go through two CVEs; “CVE-2023-22515” and “CVE-2023-22518”. We will explain in detail the root causes of these vulnerabilities, and how they can be detected and hunted for during threat hunts.


# Explaining CVE-2023-22515
---

On October 4, 2023, Atlassian released an advisory regarding a CVE assigned as “CVE-2023-22515”. This is a broken access control vulnerability allowing attackers to create unauthorized administrator accounts and access all confluence instance assets. This CVE received a CVSS score of 10, the highest possible rating for a CVE.

This vulnerability only affects on-prem versions of Confluence. Versions <8.3.3,<8.4.3,< 8.5.2. and versions before 8.0.0 remain unaffected.


![](images/module-497-003.png)


`Credit` : https://confluence.atlassian.com/security/cve-2023-22515-broken-access-control-vulnerability-in-confluence-data-center-and-server-1295682276.html

Attackers can exploit this flaw to create an administrator account without the need for any prior information about the target. This vulnerability can lead to RCE and other security issues too.


---
## Vulnerability

When a Confluence instance is installed and set up for the first time, the software issues some configurations and basic information regarding the installation. The initial setup can be completed at http://your-confluence-ip:8090/setup/ .

After the setup is completed and the instance is running, we cannot start the initial setup procedure again because it's already done. If we click on the above link again, we will get this response:


![](images/module-497-002.png)


This is how confluence behaves normally and is the expected response.

The CVE we are talking about abuses this and allows the attackers to go through the initial setup procedure again, allowing them to create administrator accounts.

This is possible because Confluence uses the Apache Struts framework, incorporating the XWork package. XWork allows you to define Actions as a form of Java class. Each Action can be invoked through a URL, and the related Java class will manage the request, perform the necessary action, and respond.

In simpler terms, suppose we have a login form running on a website at “/login.php”. If we visit the website at http://website.com/ it automatically redirects to “login.php”. We can think of this as an action that is triggered to redirect to http://website.com/login.php when a user visits the website's "/" without logging in.

The CVE exploits this by calling the parameter that causes the Confluence setup completed flag to be false, thus enabling attackers to repeat the admin account creation process.

- http://confluence-ip:8090/server-info.action?bootstrapStatusProvider.applicationConfig.setupComplete=false

The setup page gets re-enabled because of this flag “setComplete=false” in the URL.

After these actions, if we go to “ http://confluence-ip:8090/setup/setupadministrator-start.action “, confluence would allow us to create a new administrator user for the instance.


---
## Patch

Upgrade Confluence instances to

1. 8.3.3 or later
2. 8.4.3 or later
3. 8.5.2 or later

If you cannot upgrade, then restrict access to the “/setup/*” URL, as it's unnecessary for an already configured instance. You can do this by modifying the confluence config file.

On each node, modify `/<confluence-install-dir>/confluence/WEB-INF/web.xml` and add the following block of code (just before the `</web-app>` tag at the end of the file):


![](images/module-497-001.png)


In this section, we’ve covered why this vulnerability exists and how we can restrict and mitigate exploitation of this. Next, we will put on our Blue Hat and dive deeply into artifacts and triage to hunt for IOCs for exploitation of this vulnerability.


# Attacking and Detecting CVE-2023-22515
---

In this section, we will be going through how to hunt for exploitation of “CVE-2023-22515”. We are mostly interested in confluence log files, which on Linux-based installations are located at `/opt/confluence/logs/` by default. Here’s a list of log files for confluence.


![](images/module-497-010.png)


For Windows-based installation, log files are located at: `C:\Program Files\Atlassian\Confluence\logs\`

The log most interesting to us in our case will be the confluence access logs. This is the log file starting with the name “conf_access_log.yyyy-mm-dd.log”. These access logs are rotated once one file gets fully written, and for each day a new access log is created.


![](images/module-497-009.png)


---
## Attack

Let's first exploit this CVE and then we will go over detection opportunities. We will be using a public PoC available from GitHub: https://github.com/Chocapikk/CVE-2023-22515


![](images/module-497-008.png)


Here we can see we have successfully created a backdoor admin account named “letsdefend_demo” with the password “letsdefend”.

Let's try logging in as this user to show that we have admin access. We can see we have access to all confluence pages.


![](images/module-497-007.png)


![](images/module-497-006.png)


---
## Detection

1- We need to look for requests including GET requests to “/server-info.action” with either of these parameters.

- bootstrapStatusProvider.applicationConfig.setupComplete=false

- bootstrapStatusProvider.applicationConfig.setupComplete=0

As explained in the previous section, the “setupcomplete” flag is what causes the setup to be re-enabled allowing potential attackers to create an additional administrator account.

Now you may think, what if access to this URL is legitimate and the security team mistook it as an exploitation attempt? The URL “server.info.action” with the parameters “setupcomplete” has no legitimate use case in most cases. Hence if you see such a URL and the parameters in your confluence access logs, it's most probably an exploitation attempt.

Let's perform a hands-on analysis.


![](images/module-497-005.png)


We can see a lot is going on in the log file. Let's grep for the URL parameter we are interested in.


![](images/module-497-004.png)

```txt
cat conf_access.log | grep "applicationConfig.setupComplete"
```

```txt
[05/Dec/2023:09:29:54 +0000] - http-nio-8090-exec-7 65.2.69.186 GET /server-info.action?bootstrapStatusProvider.applicationConfig.setupComplete=false HTTP/1.1 200 120ms 6484 - https://letsdefend.io
```

We get this entry. This is the first indication of exploitation. The last string is the user agent, for this demo we made it https://letsdefend.io . We get useful information from this single entry, such as:

- Timestamp, which in this case is 05/Dec/2023:09:29:54

- IP Address, which in this case is 65.2.69.186

- User-Agent, which in this case is https://letsdefend.io

According to the Datadog blog, the following few user agents are seen in the wild exploiting this:


![](images/module-497-012.png)


`Credit` : https://securitylabs.datadoghq.com/articles/confluence-vulnerability-cve-2023-22515-overview-and-remediation/

It's important to note that user agents can easily be modified, hence they are not the strongest IOC, but they can provide a lot of context. For example, the PoC we used had a default hard-coded user agent, if attackers use public PoC and don't bother to change it, it can be a good indicator to start hunting.

2 - We should also keep an eye on POST requests to “/setup/setupadministrator.action” URL. Again, this URL does not have legitimate or any good reason to appear as this only appears when installation is done for confluence which normally happens only once, when initially configuring it. This URL is accessed to start the creation of an administrator account via a setup that was enabled in the previous step of the exploit. If we see this URL after the previously discussed URL, that means the attacker has started the backdoor account creation process.

Let's again grep for this.


![](images/module-497-011.png)


```txt
[05/Dec/2023:09:29:57 +0000] - http-nio-8090-exec-2 65.2.69.186 POST /setup/setupadministrator.action HTTP/1.1 302 2638ms - - https://letsdefend.io
```

Here we can see that both URL paths we have discussed so far were accessed one after the other, indicating an exploitation attempt.


![](images/module-497-015.png)


3 - If we see a POST request to “/setup/finishsetup.action” after access to the two previously discussed URLs, that means the attacker has successfully created a backdoor admin account.


![](images/module-497-014.png)


Upon successful exploitation of this vulnerability, an administrator user is created. Attackers may also log in manually or integrate this into the exploit, to test their logon to the newly created account. Therefore we can also look for login attempts after the creation of the account.


![](images/module-497-013.png)


We can see that the username “letsdefend_demo” logged in to the system. If we see a login request after access to all the suspicious URL paths we discussed above, that makes it prominent that an attacker has successfully exploited “CVE-2023-22515” to create a backdoor admin account and has also logged successfully.

Confluence pages may contain sensitive information like credentials for admins, users, and developers for their accounts, systems, etc. If an attacker manages to get admin access they can capture the crown jewels of the organization, causing significant risk to it.

In this section, we did go through detecting and hunting for exploitation activities for “CVE-2023-22515”. In the next section, we will discuss the “CVE-2023-22518”, which is another critical vulnerability in confluence.


# Explaining CVE-2023-22518
---

On October 31, 2023, Atlassian released an advisory regarding a CVE assigned as CVE-2023-22518. This is an Improper Authorization Vulnerability allowing unauthenticated attackers to create unauthorized administrator accounts and to restore/reset confluence instances making it more dangerous. This can lead to a full loss of confidentiality, integrity, and availability. Atlassian states that successful exploitation would reset an instance’s content, thereby requiring a restore from a backup as the only way to recover the lost data. This CVE was assigned a CVSS score of 10, which is the most critical score a CVE can have. Exploitation of this can also cause loss of login access as all previous users and passwords are reset. Using this attacker can cause kind of a DOS attack as well.

This vulnerability affects all on-prem versions of confluence.


![](images/module-497-016.png)


`Credit` : https://confluence.atlassian.com/security/cve-2023-22518-improper-authorization-vulnerability-in-confluence-data-center-and-server-1311473907.html


---
## Vulnerability

The vulnerability occurs due to the inheritance of the "/json" namespace from the "/admin" namespace, thereby extending the functionality of the "/admin" namespace.

A security feature in atlassian confluence known as WebSudo, requires users to reauthenticate anytime they want to perform a critical operation. This vulnerability occurs due to the bypassing of this feature.

WebSudo performs the following checks:

1. If the request path is “/authenticate.action”, it is skipped.
2. If the request path is “/admin”, it checks whether the WebSudoNotRequired attribute is not null.
3. For any other request path, such as those in the “/json” namespace, it ensures that the WebSudoRequired attribute is null. This condition suggests that the WebSudoRequired annotation is not present. If this condition is met, the WebSudo check, which is responsible for initiating a secure admin session, is skipped.


According to item 2 above, if the path contains “/admin” websudo cannot be null hence it cannot be bypassed. But if the path is “/json” websudo can be null and it also inherits everything from the “/admin” namespace. If the path is http://confluence-ip:8090/json/setup-restore.action it does not have any condition about the webSudo feature being required. That means this endpoint can be reached out and perform critical operations without needing any authentication.


The above-mentioned pass is the vulnerable URL, but this still doesn't perform the actions fully unless a synchronous parameter, when set to true, is passed to it. So the vulnerable endpoint becomes:

- [http://confluence-ip:8090/json/setup-restore.action?synchronous=true](http://confluence-ip:8090/json/setup-restore.action)


---
## Patch

Upgrade Confluence instances to

1. 7.19.16
2. 8.3.3
3. 8.4.4
4. 8.5.3
5. 8.6.1

If you cannot patch, apply temporary mitigations:

1. Back up your instance.
2. Remove your instance from the internet until you can patch it, if possible. Instances accessible to the public internet, including those with user authentication, should be restricted from external network access until you can patch.
3. If you cannot restrict external network access or patch, apply the following interim measures to mitigate known attack vectors by blocking access on the following endpoints on Confluence instances:

- /json/setup-restore.action

- /json/setup-restore-local.action

- /json/setup-restore-progress.action

In this section, we have covered why this vulnerability exists and how we can restrict and mitigate exploitation of this. Next, we will put on our Blue Hat and dive deeply into artifacts and triage to hunt for IOCs for exploitation of this vulnerability.


# Attacking and Detecting CVE-2023-22518
---

We saw these pages on our Confluence instance, do you remember?


![](images/module-497-023.png)


For this CVE, we will again use a public PoC that creates an admin account, alongside removing all backups from the Confluence instance and deleting all other Confluence accounts, including those of administrators. This is harmful because if the proper backup is not maintained off the server, then all the data will be lost forever. Let's start.


---
## Attack

We will use this PoC: https://github.com/ForceFledgling/CVE-2023-22518/tree/main

This PoC provides a zip file, which gets uploaded and removes all other backups and data from the confluence. It also deletes all previous user accounts, making it impossible to recover and log in by sysadmins. On top of that, it creates an admin account for attackers, to do whatever on the web application.


![](images/module-497-022.png)


![](images/module-497-021.png)


We can see that the exploit was successful. One notable point to mention, if we try logging in from our letsdefend user account which was used when setting up this infrastructure, we cannot log in.


![](images/module-497-020.png)


This is because that account was deleted in the process of exploitation.


---
## Detect

Again, we will only need confluence access logs for detection. We discussed how the vulnerability abuses json namespaces and their inheritance capability from the admin namespace.

According to the confluence blog, exploitation attempts can be verified by observing json namespace URLs and the setup restore path. Also as demonstrated above we lost login access to our confluence instance.


![](images/module-497-019.png)


`Credit` : https://confluence.atlassian.com/security/cve-2023-22518-improper-authorization-vulnerability-in-confluence-data-center-and-server-1311473907.html

Let's dig into our access logs. Since we have already covered ground-up analysis in the previous CVE, I will directly grep the IP address to get rid of the noise.


![](images/module-497-018.png)


We can see in the above screenshot that we have two URL paths access, both starting with `/json/setup-restore*` which coincides with confluence security advisory and detection tips.

We get:

- Timestamps

- IP addresses

- User Agent

These all can be helpful in the incident response process. Let's take a look at the confluence web application after the exploit. We will log in using the account created by our exploit.


![](images/module-497-017.png)


Now we see that all confluence pages, including internal wikis, documentation, etc., that the organization may have had on Confluence, are gone. This is a major hit to the organization being targeted.

To summarize; to detect “CVE-2023-22518” we need to look for:

- URL starting from /json/setup-restore *

- Malicious or unknown IP addresses

- Unknown or new user accounts

- Unable to log in for confluence accounts

In this section, we have covered the Exploitation of “CVE-2023-22518” and the artifacts and logs generated because of that. This section concludes our learning on the topic and the next two sections will include practical hands-on cases where we will provide confluence logs and you have to perform analysis to detect these exploitation attempts.


# Practical Case 1 - CVE-2023-22515
---

In this practical scenario, your task is to analyze Confluence logs and answer the questions necessary to understand how attackers exploited the relevant CVE.


# Practical Case 2 - CVE-2023-22518
---

In this second practical scenario, your task is to analyze Confluence logs and answer the questions necessary to understand how attackers exploited the relevant CVE.


# Detecting Confluence CVEs
---

<div style="width:100%;display:flex;flex-direction:column;gap:8px;min-height:635px;"><iframe src="https://app.letsdefend.io/gtbiodrbmpsl/quiz/detecting-confluence-cves"style="flex:1;" frameBorder="0" allowfullscreen></iframe></div>


