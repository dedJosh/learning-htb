<!-- htb-academy-module: 498 -->

# Introduction to AWS WAF
---

AWS WAF, or Amazon Web Services Web Application Firewall, is a firewall service that helps protect web applications from common web exploits and attacks. It allows you to control which traffic to allow or block to your web applications by defining customizable web security rules. These rules are designed to filter out malicious traffic, such as SQL injection and Cross-Site Scripting (XSS) attacks, before it reaches your web applications running on AWS resources, such as Amazon EC2 instances or Amazon API Gateway.


![](images/module-498-001.png)


---
## Why is AWS WAF Essential for Web Application Security?

#### Protection Against Common Web Exploits

AWS WAF helps protect your web applications from common web exploits and attacks, such as SQL injection and XSS attacks, which can compromise the security and functionality of your applications.

#### Mitigating DDoS Attacks

Distributed Denial of Service (DDoS) attacks can overwhelm your web applications with traffic, causing them to be slow or unavailable. AWS WAF can help mitigate DDoS attacks by allowing you to set rate-based rules, limiting the number of requests from a particular IP address.

#### Compliance and Data Protection

Most industries have regulatory requirements for the protection of customer data. By securing your web applications with AWS WAF, you can ensure compliance with these regulations and protect sensitive user data from being exposed or stolen.

#### Flexible and Customizable Rules

AWS WAF allows you to create custom rules tailored to your specific application's needs. This flexibility ensures that you can address unique security challenges specific to your web applications.

#### Integration with Other AWS Services

AWS WAF integrates seamlessly with other AWS services, allowing you to incorporate it into your existing AWS infrastructure easily. For example, you can combine AWS WAF with Amazon CloudFront, AWS's Content Delivery Network (CDN) service, to deliver your content securely and with low latency.

#### Real-time Monitoring and Insights

AWS WAF provides real-time monitoring of web traffic patterns and security events. This capability enables you to identify and respond to threats promptly, helping you maintain the security of your web applications.

#### Cost-effective Security Solution

By using AWS WAF, you can offload the complexities of managing and maintaining a web application firewall to AWS. By eliminating the need to invest in and manage dedicated hardware or software solutions, you can reduce costs.

In this part of the module, we’ve explained what AWS WAF is and why it is essential for web application security. "Basic Concepts of AWS WAF" will be explained in the next part of the module.


# Basic Concepts of AWS WAF
---

## Understanding Web ACLs (Access Control Lists)

AWS WAF (Web Application Firewall) ACL (Access Control List) is a powerful security feature offered by Amazon Web Services, designed to protect your web applications from various online threats. By creating a Web ACL, you can define specific rules and conditions about IP addresses, geolocation, or specific patterns within the incoming requests to allow or block incoming traffic to your web application. AWS WAF ACL acts as a shield, filtering out malicious traffic and ensuring that only legitimate users can access your web resources. It provides a robust defense mechanism, allowing you to safeguard your applications from common web attacks such as SQL injection, cross-site scripting, and DDoS attacks.

A Web ACL consists of two main components:

`Rules` : Rules are conditions that you define to allow, block, or count web requests. These rules can be based on various criteria such as IP addresses, request headers, query strings, and more.

`Rule Action` : The action associated with a rule determines what happens when a request matches the rule's conditions. Actions can include allowing the request, blocking it, or counting it (which means you're collecting data about the request without taking any action).


#### To Create a Web ACL

1. Log in to the AWS Management Console and access the AWS WAF console by visiting https://console.aws.amazon.com/wafv2/ .
2. In the menu, go to Web ACLs and select the Create a new Web ACL option.
3. Specify a Name for the web ACL to uniquely identify it.


![](images/module-498-008.png)


![](images/module-498-007.png)


---
## Rule Sets: Pre-configured Sets of Rules to Simplify the Process

Rule sets are predefined collections of rules provided by AWS WAF, simplifying the process of setting up security rules for your web applications. These rule sets are created and maintained by AWS security experts and cover common vulnerabilities and threats, such as SQL injection and XSS attacks.

By using managed rule sets, you can quickly apply a set of rules that are known to be effective against specific types of attacks, without having to manually define each rule. This simplifies the setup process and ensures that your applications are protected against common threats right from the start.

1. `Choose a Managed Rule Set` :

- In the AWS WAF console, go to the Web ACLs section.

- Create a new Web ACL or edit an existing one.

- In the Web ACL editor, add a new rule group. You can choose either a regular rule group or a managed rule group.

- Select "Managed rule group" and choose from the available rule sets provided by AWS. These rule sets cover various types of threats such as SQL injection, XSS attacks, and more.

2. `Select the Appropriate Rule Set` :

- Depending on your application and its vulnerabilities, select the relevant rule set. For example, if you're concerned about SQL injection attacks, choose the “SQL Injection” managed rule set.


![](images/module-498-006.png)


![](images/module-498-005.png)


![](images/module-498-004.png)


![](images/module-498-003.png)


---
## Conditions and Rules: How to Define Conditions and Rules for Web Requests

`Conditions` : Conditions are the building blocks of rules that define the characteristics of web requests you want to match. These can include IP addresses, strings in the request, request headers, query strings, and more. For example, you can create a condition to match requests coming from a specific IP address range.

`Rules` : Rules are composed of one or more conditions. You define rules based on these conditions to specify what action AWS WAF should take when a web request matches the defined conditions. For instance, you could create a rule that blocks all requests containing a specific SQL injection pattern in the query string.

When creating rules, it's crucial to consider the specific security requirements of your application. You can create custom rules tailored to your application's needs, or you can use a combination of custom rules and managed rule sets to achieve comprehensive security coverage.


---
## Steps to Creating an AWS WAF ACL

`Sign in to AWS Console:` Log in to the AWS Management Console using your credentials.

`Access AWS WAF Console` : Go to the AWS WAF console by visiting https://console.aws.amazon.com/wafv2/ .

`Create a Web ACL` : In the AWS WAF console, go to Web ACLs in the navigation pane, and select "Create web ACL."

`Specify ACL Details` : Enter a unique and descriptive name for your Web ACL. This name will help you identify and manage the ACL easily.

`Configure Rules` : Define rules for your Web ACL based on your security requirements. You can create rules to block specific IP addresses, filter requests based on geolocation, or detect patterns indicative of attacks.

`Add Conditions` : Set conditions for the rules, specifying when they should be triggered. Conditions can be based on various factors such as IP addresses, query strings, or request headers.


![](images/module-498-002.png)


In this part of the module, we've covered the significance, usage, and components of Web ACLs, the process of creating a Web ACL on AWS, Rule Sets, and defining conditions and rule definitions for Web requests. The next part of the module will delve into "Advanced AWS WAF Configurations."


# Advanced AWS WAF Configurations
---

## Custom Rules and Rate-Based Rules


#### Creating Custom Rules for Specific Applications

When it comes to protecting specific applications, custom rules in AWS WAF are invaluable. They allow you to tailor security measures according to the unique vulnerabilities of your applications. Here's how you can create custom rules:

`1. Login to AWS Management Console` :

- Go to AWS WAF & Shield.

- Choose the web ACL where you want to add the custom rule.

#### 2. Create a Custom Rule:

- Select "Rules" from the navigation pane.

- Click on "Create rule."

- Define your conditions. For instance, you can base rules on specific query parameters or request headers associated with your application.

- Specify actions for requests that match the conditions. Common actions include allowing, blocking, or counting requests.

#### 3. Implementing Rate-Based Rules:

Rate-based rules are essential for mitigating brute-force attacks or limiting requests from specific IP addresses. Here’s how to set up rate-based rules:

- Within the AWS WAF console, go to the web ACL you want to configure.

- Select "Rate-based rules" from the left panel.

- Create a new rate-based rule.

- Define the rate limit (requests per minute) and the conditions that trigger the rule.

- Choose the action to be taken when the rate limit is exceeded, such as blocking the requests.


---
## Real-World Example: Rate-Based Rules to Prevent Brute Force Attacks

`Description` : Brute force attacks involve an attacker trying many passwords or passphrases with the hope of eventually guessing the correct one.

For detailed information on Detecting Brute Force Attacks, you can see the module below:

Detecting Brute Force Attacks
`AWS WAF Protection` :

Set up rate-based rules in AWS WAF to limit the number of login attempts from a specific IP address within a specific time frame.


![](images/module-498-017.png)


Use CAPTCHA challenges in combination with rate-based rules to distinguish between human users and automated bots.


![](images/module-498-016.png)


Monitor login patterns and set appropriate thresholds for rate-based rules to prevent account lockouts due to legitimate user behavior.

Example Screen-shot from normal user behavior:


![](images/module-498-015.png)


After making 100+ requests with the same IP address ACL will raise CAPTCHA.


![](images/module-498-014.png)


By implementing this strategy in AWS WAF, you can significantly enhance the security posture of your web applications, protecting them against brute force.


![](images/module-498-013.png)


---
## Real-World Example 2: Guarding Against Denial of Service (DDoS) Attacks

`Description` : DoS attacks overwhelm a target system with a flood of traffic, making the system slow or unresponsive.


`AWS WAF Protection` :

Implement rate-based rules in AWS WAF to limit the number of requests from a specific IP address within a specific time frame.


![](images/module-498-012.png)


For the action, we can configure it to block requests.


![](images/module-498-011.png)


After making 100+ requests with the same IP address ACL will block and return response 500 with the “You: Blocked” header.


![](images/module-498-010.png)


![](images/module-498-009.png)


---
## Regex and IP Set Matching


#### Utilizing Regular Expressions for Complex Matching Patterns

AWS WAF supports regular expressions for complex pattern matching. For instance, if you want to block SQL injection attempts, you can use a regular expression to match SQL keywords. Here’s how you can use regex in a custom rule:

- While creating a custom rule, select `Regex pattern set` as the type of condition.

- Define your regular expression pattern. For SQL injection, it could be something like: `.`(SELECT|INSERT|UPDATE|DELETE).``.

- Choose the action to be taken when the pattern is matched (usually block or count).


---
## Working with IP Sets to Block or Allow Specific IP Addresses

IP sets are powerful for allowing or blocking traffic from specific IP addresses or ranges. Here’s how you can work with IP sets:

- In the AWS WAF console, go to IP Sets.

- Create a new IP set.

- Define the IP addresses or ranges you want to include in the set.

- Use this IP set in your web ACL rules to either allow or block traffic from these addresses.

By combining custom rules, rate-based rules, regex pattern matching, and IP sets, you can create a robust defense mechanism for your applications, ensuring that only legitimate traffic is allowed while malicious attempts are effectively blocked.

This part of the module was about how to create custom rules for AWS WAF and provides real-world examples of attack prevention using these rules. The next part of the module will cover “Best Practices.”


# Best Practices for AWS WAF
---

## Rule Optimization for Effective Protection Without Blocking Legitimate Traffic


#### Regularly Review Rules

- Periodically review all rules within your Web ACLs to ensure they are still relevant to your application's security needs.

- Remove outdated rules that are no longer necessary or effective in protecting against current threats.


#### Implement Specific Rules

- Create specific rules tailored to your application's behavior and legitimate traffic patterns.

- Avoid broad rules that might inadvertently block legitimate requests. Instead, craft rules that target specific malicious patterns.


#### Use Whitelists

- Implement whitelists for IP addresses, user agents, or other legitimate traffic sources to ensure they are never blocked.

- Whitelists are particularly useful for internal services, known partners, or trusted third-party applications interacting with your system.


---
## Monitoring and Logging for WAF


#### Set Up CloudWatch Alarms

- Configure Amazon CloudWatch alarms to monitor key metrics such as blocked requests, allowed requests and rule match counts.

- Set thresholds to receive notifications when unusual traffic patterns or a high number of rule matches occur.


![](images/module-498-019.png)


With CloudWatch metrics you can see many metrics related to your web application and ACL. For example, you can see where (IP, Country, etc.) the malformed traffic comes from.


![](images/module-498-018.png)


#### Enable AWS WAF Logging

- Enable AWS WAF logging to capture detailed information about web requests, rule matches, and actions taken.

- Store logs in Amazon S3 buckets and use AWS services like Amazon Athena or Amazon QuickSight for in-depth analysis and reporting.


#### Regularly Review Logs

- Regularly review AWS WAF logs to identify potential attacks, false positives, or evolving patterns of malicious traffic.

- Investigate any anomalies in the logs promptly to ensure that new threats are detected and mitigated on time.


---
## Regularly Updating and Fine-Tuning WAF Rules


#### Stay Informed

- Stay updated with the latest security threats and vulnerabilities relevant to your application stack.

- AWS provides security bulletins and updates; subscribe to them to remain informed about new attack vectors.


#### Test Rule Changes

- Before applying rule changes to production, test them in a staging environment to ensure they don't inadvertently block legitimate traffic.

- Use tools like AWS WAF's web ACL simulator to understand the impact of rule changes on your traffic.


#### Schedule Regular Reviews

- Schedule regular reviews of your AWS WAF configuration, at least quarterly, to assess its effectiveness against current threats.

- Update rules, conditions, and web ACLs based on the insights gathered from monitoring, logging, and ongoing threat intelligence.

By adhering to these best practices, blue team members can maintain a strong security posture, ensuring that AWS WAF is optimized to protect against threats while allowing legitimate traffic to flow smoothly to your web applications. Regular monitoring, proactive rule optimization, and staying up-to-date with the evolving threat landscape are key to a robust web security strategy.

In this part of the module, best practices that can be applied on AWS WAF for rule optimization and Monitoring and logging for effective protection are mentioned. In the next part of the module, "Blocking SQL Injection Attacks with AWS WAF" will be explained.


# Blocking SQL Injection Attacks with AWS WAF
---

SQL injection is a malicious technique that exploits vulnerabilities in a web application's database layer. Attackers insert malicious SQL code into input fields or URLs, tricking the application into executing unintended database queries. When successful, these attacks can lead to unauthorized access, data breaches, and even the complete compromise of sensitive information.

For detailed information on Detecting SQL Injection Attacks, you can see the module below:

Detecting SQL Injection Attacks
Here's how AWS WAF filters malicious traffic and provides robust protection against SQL injection:


---
## 1. Access AWS WAF Console

- Login to your AWS Management Console and go to the AWS WAF service.


---
## 2. Create a Web ACL

- In the AWS WAF console, click on "Web ACLs" in the left navigation pane.

- Click "Create Web ACL" and provide a name for your Web ACL.

- Select the AWS resources (like CloudFront distributions or Application Load Balancers) to which you want to attach the WebACL.

`Note` : Please check previous sessions for detailed ACL creation.


---
## 3. Create a Rule

- Inside the WebACL, click "Add rules" to create a new rule.

- Choose "Create a rule" and select "Contains SQL Injection Attack" on Match Type.


![](images/module-498-022.png)


---
## 4. Configure Rule Actions

- After defining the conditions, specify the actions to be taken when a SQL injection attempt is detected. Common actions include blocking the request, counting the requests, or allowing the request but logging it for further analysis.

- Configure the rate-based settings if you want to limit the number of requests from a client IP address within a specific time frame to prevent brute-force attacks.


![](images/module-498-021.png)


For this example, the rule action is returning 502 response code and adding a header like: “Blocked: Possible SQL Injection”


---
## 5. Review and Activate

- Review your rule configuration and click "Create" to save the rule.

- Once the rule is created, associate it with your WebACL.

- Review the WebACL configuration to ensure that the SQL injection rule is correctly added.

- Click "Activate" to apply the WebACL with the SQL injection rule to the selected AWS resources.

After activating and doing an example SQL Injection attack, we can see logs like the following screen-shot:


![](images/module-498-020.png)


By following these steps and regularly monitoring your AWS WAF configuration, you can effectively block SQL injection attacks and enhance the security of your web applications hosted on AWS resources.


---
## Conclusion

In this comprehensive module, we have delved into the essential aspects of AWS WAF, empowering you with the knowledge and skills necessary to enhance your web application security. From understanding core concepts like Web ACLs, rule sets, conditions, and rules to exploring real-life scenarios where AWS WAF proved its mettle in mitigating various attacks, you have gained invaluable insights into the world of web security on Amazon Web Services.


