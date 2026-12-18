<!-- htb-academy-module: 511 -->

# Introduction to Practical GCP Cloud Armor
---

Welcome to our module on Practical GCP Cloud Armor, a strong security service that helps keep your web applications and services safe in the ever-changing cloud environment. In this module, we'll go through important topics like using pre-configured Web Application Firewall (WAF) rules, setting up rate-limiting rules, exploring bot management with Cloud Armor, and understanding the best practices to improve your cloud security. This module focuses more on the practical aspects of GCP Cloud Armor. Please check our previous module related to [GCP Cloud Armor](https://app.letsdefend.io/training/sections/cloud-armor-network-security) .

Whether you're new to Google Cloud Armor or want to improve what you already know, this module will give you practical tips and strategies to secure your applications in the complex world of cloud security. Let's get started!


# Using Pre-Configured WAF Rules
---

Google Cloud Armor's preconfigured WAF rules are advanced web application firewall settings with numerous signatures gathered from widely accepted industry standards. Each signature represents a rule for detecting potential attacks within the ruleset. Google provides these rules as they are, allowing Google Cloud Armor to efficiently analyze various traffic signatures through conveniently named rules. This eliminates the necessity for manually defining each signature. The preconfigured Web Application Firewall (WAF) rules in Google Cloud Armor are sourced from the ModSecurity Core Rule Set (CRS) versions 3.0 and 3.3. These rules are incorporated to enhance the security capabilities of Google Cloud Armor, aligning with recognized industry standards provided by ModSecurity.

Before jumping into the pre-configured rules, it’s important to understand what the ModSecurity Core Rule Set is.


---
## What is ModSecurity?


![](images/module-511-008.png)

(Image Source: https://github.com/SpiderLabs/ModSecurity )


ModSecurity, often referred to as Modsec, is an open-source web application firewall (WAF) initially designed as a module for the Apache HTTP Server. Over time, it has evolved to offer a range of filtering capabilities for Hypertext Transfer Protocol (HTTP) requests and responses, along with additional security features. ModSecurity is compatible with various platforms, including Apache HTTP Server, Microsoft IIS, and Nginx. It is released as free software. The platform introduces a rule configuration language called 'SecRules,' enabling real-time monitoring, logging, and filtering of HTTP communications based on user-defined rules.

While ModSecurity supports various configurations, it is commonly used to protect against a wide range of vulnerabilities using the OWASP ModSecurity Core Rule Set (CRS). This set comprises open-source rules written in ModSecurity's SecRules language and is a part of OWASP, the Open Web Application Security Project. Additionally, several other rule sets are available for use.

To identify threats, the ModSecurity engine is embedded within the web server or operates as a proxy server in front of a web application. This allows the engine to scrutinize both incoming and outgoing HTTP communications to the endpoint. Depending on the rule configuration, the engine decides how communications should be handled, providing capabilities such as passing, dropping, redirecting, returning a specific status code, executing a script, and more. This flexible approach enhances the overall security posture of web applications by actively monitoring and responding to potential threats.


#### Core Rule Set (CRS)


![](images/module-511-007.png)

(Image Source: https://coreruleset.org/ )


The OWASP ModSecurity Core Rule Set (CRS) is a collection of general attack detection rules designed for use with ModSecurity or compatible web application firewalls. The primary goal of the CRS is to safeguard web applications against a broad spectrum of attacks, including those outlined in the OWASP Top Ten, while minimizing the occurrence of false alerts. The CRS offers protection across various attack categories, including but not limited to:

- SQL Injection (SQLi)

- Cross Site Scripting (XSS)

- Local File Inclusion (LFI)

- Remote File Inclusion (RFI)

- PHP Code Injection

- Java Code Injection

- …

By addressing these common attack vectors, the OWASP ModSecurity CRS plays a crucial role in enhancing the security posture of web applications, providing a robust defense against potential threats and vulnerabilities.

We got basic information about ModSecurity and Core Rule set, so we can jump into our first topic, using pre-configured WAF rules with Cloud Armor.


---
## Cloud Armor Pre-Configured Rules

The document [here](https://cloud.google.com/armor/docs/waf-rules) provides an extensive list of preconfigured Web Application Firewall (WAF) rules that can be utilized within a Google Cloud Armor security policy. These rules originate from the ModSecurity Core Rule Set (CRS) versions 3.0 and 3.3. It is recommended to opt for version 3.3 to enhance sensitivity and expand the coverage of protected attack types. Choosing this version ensures a more comprehensive defense against a wider range of potential threats.

These rules are designed to strengthen the security posture of your applications by providing predefined protections against various web vulnerabilities and attacks. Incorporating them into your security policy enhances the overall resilience of your systems against potential threats sourced from the ModSecurity CRS 3.0 and CRS 3.3.


#### Example-1: SQL Injection

`Google Cloud Armor Rule Name` : SQL injection

`ModSecurity Rule Name` : sqli-v33-stable


#### Example-2: Remote Code Execution

`Google Cloud Armor Rule Name` : Remote code execution

`ModSecurity Rule Name` : rce-v33-stable

For more information, please check the table on the [official document](https://cloud.google.com/armor/docs/waf-rules) .


#### Configuration

Please check the [previous module](https://app.letsdefend.io/training/sections/cloud-armor-network-security) for instructions on creating the environment and preparation steps.

The server hosts an application vulnerable to SQL injection, and we can exploit it using a simple payload like '1' or '1'='1'. When we send a request, such as “ http[:]//34[.]117.248.179/vulnerabilities/sqli/?id=2&Submit=Submit#”, we gain access to the details of user 2.


![](images/module-511-006.png)


If we use the payload '1' or '1'='1', we will be able to access the information of all users.


![](images/module-511-005.png)


This serves as evidence that there is a SQL injection vulnerability on this website. To enhance the security of our applications, we can leverage the power of Google Cloud Armor's pre-configured Web Application Firewall (WAF) rule named "sqli-v33-stable," specifically designed to address SQL injection vulnerabilities.

Implementing this rule is a really basic process within the Google Cloud Console. Start by accessing your Google Cloud project. Navigate to the "Cloud Armor" section, and select "Cloud Armor policies". Here you can choose or create a security policy. This rule incorporates industry best practices from ModSecurity CRS version 3.3, offering robust protection against SQL injection attacks. By integrating this preconfigured rule, we fortify our applications against potential threats without the need for manual rule definition, contributing to a more secure and resilient cloud environment.

So let’s start with choosing the Cloud Armor policy. For this module, I have created an example policy named “letsdefendpreconfiguredsqliexample”.


![](images/module-511-004.png)


After selecting the policy and seeing the details, we can enable adding new rules just by clicking “add rule.”


![](images/module-511-003.png)


We’re ready to prepare our rule. For the SQL Injection, we can utilize the “sqli-v33-stable” preconfigured WAF rule by using the “evaluatePreconfiguredWaf” command.


![](images/module-511-002.png)


After completing these steps, attempts to send SQL injection payloads to the server should be blocked. Let's verify this by testing with the same payload we used earlier:

http[:]//34[.]117.248.179/vulnerabilities/sqli/?id=1%27+or+%271%27%3D%271&Submit=Submit#


![](images/module-511-001.png)


So, that means we’re successfully utilizing pre-configured WAF rules to the server by using Cloud Armor. Here is the log format for this request:

```json
{
  "insertId": "3xq7g20xtxlv",
  "jsonPayload": {
    "cacheId": "SOF-27a6dc73",
    "enforcedSecurityPolicy": {
      "outcome": "DENY",
      "name": "letsdefendpreconfiguredsqliexample",
      "preconfiguredExprIds": [
        "owasp-crs-v030301-id942180-sqli"
      ],
      "priority": 1,
      "configuredAction": "DENY"
    },
    "cacheDecision": [
      "RESPONSE_HAS_CONTENT_TYPE",
      "CACHE_MODE_CACHE_ALL_STATIC"
    ],
    "remoteIp": "217.131.109.38",
    "securityPolicyRequestData": {
      "remoteIpInfo": {
        "regionCode": "TR"
      }
    },
    "statusDetails": "denied_by_security_policy",
    "backendTargetProjectNumber": "projects/140682665426",
    "@type": "type.googleapis.com/google.cloud.loadbalancing.type.LoadBalancerLogEntry"
  },
  "httpRequest": {
    "requestMethod": "GET",
    "requestUrl": "http://34.117.248.179/vulnerabilities/sqli/?id=1%27+or+%271%27%3D%271&Submit=Submit",
    "requestSize": "536",
    "status": 403,
    "responseSize": "294",
    "userAgent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/112.0.5615.50 Safari/537.36",
    "remoteIp": "217.131.109.38",
    "cacheLookup": true,
    "latency": "0.802076s"
  },
  "resource": {
    "type": "http_load_balancer",
    "labels": {
      "backend_service_name": "test",
      "project_id": "letsdefendprojectshub",
      "url_map_name": "test",
      "target_proxy_name": "test-target-proxy",
      "zone": "global",
      "forwarding_rule_name": "test"
    }
  },
  "timestamp": "2024-01-11T12:07:17.793465Z",
  "severity": "WARNING",
  "logName": "projects/letsdefendprojectshub/logs/requests",
  "trace": "projects/letsdefendprojectshub/traces/d6570844a0616f3eef6860b7cfd9c83b",
  "receiveTimestamp": "2024-01-11T12:07:19.937735740Z",
  "spanId": "57d697b4251eb7b3"
}
```

This log entry captures an incident where a request to the URL "http[:]//34[.]117.248.179/vulnerabilities/sqli/?id=1%27+or+%271%27%3D%271&Submit=Submit" was denied due to a SQL injection attempt. Here's a breakdown of the key information in the log:

`Timestamp` : The incident occurred on January 11, 2024, at 12:07:17.793465 UTC.

`Severity` : The log severity is marked as "WARNING."

`Status` : The HTTP request received a status code of 403, indicating a forbidden response.

`Latency` : The request took approximately 0.802 seconds to process.

`User Agent` : The request originated from a Windows-based device running Chrome version 112.0.5615.50.

`Remote IP` : The IP address of the requester is 217.131.109.38, and the geographic region is identified as Turkey (TR).

`Security Policy Enforcement` : The security policy named "letsdefendpreconfiguredsqliexample" was enforced, resulting in a denial (DENY) outcome. The specific preconfigured WAF rule "owasp-crs-v030301-id942180-sqli" was triggered, and the configured action was to deny the request.

`Cache Decision` : The log indicates decisions related to caching, such as "RESPONSE_HAS_CONTENT_TYPE" and "CACHE_MODE_CACHE_ALL_STATIC."

`Resource Information` : The request was handled by an HTTP load balancer in the "letsdefendprojectshub" project, using specific resources like the backend service, URL map, target proxy, and forwarding rule.

`Trace Information` : The log includes trace information for further analysis.

This log entry provides a detailed snapshot of a denied SQL injection attempt, demonstrating the effectiveness of the implemented security policy and preconfigured WAF rule.


---
## Conclusion

In conclusion, Google Cloud Armor's preconfigured WAF rules are a strong tool for making web applications more secure against various potential dangers. These advanced settings, which use industry standards, make it easier to detect and block attacks without needing to manually define each one. These rules come from ModSecurity Core Rule Set (CRS) versions 3.0 and 3.3, aligning with widely accepted security practices.

Understanding the basics of ModSecurity and the Core Rule Set is crucial. ModSecurity is a free, open-source web application firewall designed to enhance security on different platforms. The CRS, especially from OWASP, offers a comprehensive set of rules to protect against various attacks, like SQL injection and cross-site scripting.

The incorporation of preconfigured WAF rules into Google Cloud Armor, exemplified by "sqli-v33-stable," shows how effective the platform is in handling specific vulnerabilities. The process involves choosing the right security policy, activating the desired rule, and integrating it into the system seamlessly. This makes applications more secure by offering predefined protections against possible threats.

The practical demonstration of using a preconfigured WAF rule to stop a SQL injection attempt shows how these security measures work in the real world. The log entry from the denied request provides details about the incident, highlighting how the security policy was enforced and the specific preconfigured WAF rule that triggered the denial. This evidence emphasizes the importance of such preconfigured rules in actively watching for and responding to possible security threats, making the cloud environment more secure and resilient.

We have covered Pre-configured WAF rules in this part. In the next part of the module, we’ll look at Rate Limiting rules.


# Rate Limiting Rules
---

Google Cloud Armor offers features to help safeguard your Google Cloud applications from various Layer 3 and Layer 7 attacks. Rate-based rules are designed to shield your applications against a high volume of requests that might overwhelm your instances and hinder access for legitimate users.

Rate limiting serves the following purposes:

1. Preventing a specific client from depleting application resources.
2. Safeguarding your application instances from sudden and unpredictable surges in client request rates.

Furthermore, in situations where a resource encounters a substantial traffic influx from a small group of clients, you can ensure that other clients are not adversely affected by significant traffic spikes from that limited group. This enables your resources to efficiently manage as many requests as possible.

Google Cloud Armor incorporates two types of rate-based rules:

`Throttle` : You can impose a maximum request limit per client or across all clients by restricting individual clients to a user-defined threshold.

`Rate-based ban` : You can limit the rate of requests matching a rule on a per-client basis and temporarily ban those clients for a specified period if they surpass a user-defined threshold.


---
## Detect Clients

Google Cloud Armor employs various key types to identify individual clients for rate limiting. These key types are used to aggregate requests and enforce rate limits based on specific conditions:

`ALL` : A single key for all clients whose requests meet the rule match condition.

`IP` : A unique key for each client's source IP address whose requests satisfy the rule match condition.

`HTTP-HEADER` : A unique key for each distinct HTTP header value with a configured name. The key value is truncated to the first 128 bytes of the header value. The key type defaults to ALL if the header is not present or if you try to use this key type with an external proxy Network Load Balancer.

`XFF-IP` : A unique key for each source IP address of the client, extracted from the X-Forwarded-For HTTP header. The key type defaults to IP address if the header is absent, the value is not a valid IP address, or if used with an external proxy Network Load Balancer.

`HTTP-COOKIE` : A unique key for each HTTP cookie value with a configured name. The key value is truncated to the first 128 bytes of the cookie value. The key type defaults to ALL if the cookie is not present or if used with an external proxy Network Load Balancer.

`HTTP-PATH` : The URL path of the HTTP request. The key value is truncated to the first 128 bytes.

`SNI` : The server name indication in the TLS session of the HTTPS request. The key value is truncated to the first 128 bytes. The key type defaults to ALL in an HTTP session.

`REGION-CODE` : The country/region from which the request originates.

These keys can be used individually or in combination, allowing rate limiting based on up to three keys. You can utilize multiple HTTP-HEADER or HTTP-COOKIE keys, but only one of each other key type.

So let’s check how it works step-by-step with an example.


---
## Rate Limiting Example

Let's walk through a step-by-step example of setting up rate limiting with Google Cloud Armor to restrict requests based on the country of origin. In this example, we'll limit requests from a specific country and IP address.


#### Step 1: Create a Security Policy


#### 1. Navigate to the Google Cloud Console:

- Go to the https://console.cloud.google.com/ .


#### 2. Open Cloud Armor:

- In the left-hand navigation pane, select "Security" and then "Cloud Armor."


#### 3. Create a New Security Policy:

- Click on "Create Security Policy."

- Give your policy a name and description.


#### Step 2: Add a Rate-Based Rule


#### 4. Add a Rate-Based Rule:

- In your newly created security policy, click on "Add Rule."


![](images/module-511-013.png)


#### 5. Configure Condition:

- In the rule configuration, set the match conditions. For example, if you want to limit requests from a specific country (e.g., Turkey), set the condition to origin.region_code == 'TR'


![](images/module-511-012.png)


#### 6. Choose Action:

- Select your action type. For this example, it’s Rate Based Ban.


![](images/module-511-011.png)


#### 7. Configure Rate Limiting Parameters:

- Choose the appropriate key type, such as IP address for limiting requests based on the country of origin and IP Address.

- Set the rate limit threshold (number of requests allowed) and the interval second. (time interval for the threshold).

- Configure the exceed action. For this example, let's use "deny(429)" to return a 429 status code for requests exceeding the limit.


![](images/module-511-010.png)


#### Step 3: Review and Save


#### 8. Review and Save:

- Double-check your settings to ensure they align with your requirements.

- Click "Save" to apply the rate-limiting rule.

By following these steps, you've set up rate limiting in Google Cloud Armor to restrict requests based on the country of origin and IP address. Keep in mind that this example can be adapted based on your specific requirements, such as using different key types or adjusting rate limit parameters.


---
## Why do we need to enable Rate Limiting?

Rate limiting is important for various reasons in managing web applications and services. It helps in preventing certain types of cyber attacks, like those that overwhelm servers with too many requests. Rate limiting also stops unauthorized users from repeatedly trying to guess passwords or gain access to a system.

`Mitigating DDoS Attacks` : Rate limiting helps protect against Distributed Denial of Service (DDoS) attacks by restricting the number of requests that can be made within a specified time frame. This prevents servers from being overwhelmed by a flood of requests.

`Protecting Against Brute Force Attacks` : Rate limiting is effective in preventing brute force attacks, where an attacker systematically tries to gain unauthorized access by repeatedly attempting different passwords or authentication mechanisms.

`Preventing Resource Exhaustion` : It helps prevent resource exhaustion by limiting the rate at which clients can make requests. This is important for ensuring that server resources (such as CPU, memory, and bandwidth) are not excessively consumed by a single client or a group of clients.

`Protecting APIs` : API rate limiting is common to prevent abuse and unauthorized access. It ensures that clients, such as mobile apps or third-party services, adhere to specified usage limits and do not overwhelm the API server.

`Avoiding Overbilling` : In cloud environments where services are often billed based on usage, rate limiting can prevent unexpected spikes in traffic from causing excessive costs.


---
## Brute Forcing Example

Brute forcing is a method where attackers systematically try numerous combinations of passwords or authentication credentials to gain unauthorized access to a system. We have an application behind the Cloud Armour. In the Rate-limiting example, we created a new rule to prevent Brute Forcing attempts. So let’s try it:

We’ll use Burp Suite’s intruder to show we’re not able to brute force this example web server.


![](images/module-511-009.png)


As you can see from the screenshot, the website started responding with a 429 status code after the 10th request, in line with the configuration we set up for the rate-based rule.


#### Example warning log:

```json
{
  "insertId": "bds769e6xsfa",
  "jsonPayload": {
    "backendTargetProjectNumber": "projects/140682665426",
    "securityPolicyRequestData": {
      "remoteIpInfo": {
        "regionCode": "TR"
      }
    },
    "@type": "type.googleapis.com/google.cloud.loadbalancing.type.LoadBalancerLogEntry",
    "cacheId": "SOF-f735edbe",
    "cacheDecision": [
      "RESPONSE_HAS_CONTENT_TYPE",
      "CACHE_MODE_CACHE_ALL_STATIC"
    ],
    "remoteIp": "217.131.109.38",
    "enforcedSecurityPolicy": {
      "priority": 1,
      "outcome": "DENY",
      "rateLimitAction": {
        "key": "217.131.109.38",
        "outcome": "BAN_THRESHOLD_EXCEED"
      },
      "configuredAction": "RATE_BASED_BAN",
      "name": "ratelimitexample"
    }
  },
  "httpRequest": {
    "requestMethod": "GET",
    "requestUrl": "http://34.117.248.179/vulnerabilities/brute/?username=AP&password=123456&Login=Login",
    "requestSize": "662",
    "status": 429,
    "responseSize": "291",
    "userAgent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.6099.199 Safari/537.36",
    "remoteIp": "217.131.109.38",
    "referer": "http://34.117.248.179/vulnerabilities/brute/",
    "cacheLookup": true,
    "latency": "0.809901s"
  },
  "resource": {
    "type": "http_load_balancer",
    "labels": {
      "backend_service_name": "test",
      "zone": "global",
      "url_map_name": "test",
      "project_id": "letsdefendprojectshub",
      "forwarding_rule_name": "test",
      "target_proxy_name": "test-target-proxy"
    }
  },
  "timestamp": "2024-01-11T13:43:04.476317Z",
  "severity": "WARNING",
  "logName": "projects/letsdefendprojectshub/logs/requests",
  "trace": "projects/letsdefendprojectshub/traces/6fd620c991d52481f852b2412edb344d",
  "receiveTimestamp": "2024-01-11T13:43:06.134205460Z",
  "spanId": "94ffc914d70cf802"
}
```

This log entry reveals that a request originated from IP address "217.131.109.38" in Turkey ("TR") and attempted a "GET" request to the URL "http[:]//34[.]117.248.179/vulnerabilities/brute/?username=AP&password=123456&Login=Login." The request was subjected to rate-based banning, leading to a 429 status code (indicating the rate limit was exceeded) and a denial of access.

Key details from the log entry:

`Outcome` : The enforcement of the security policy named "ratelimitexample" resulted in a denial ("DENY") due to the configured action of "RATE_BASED_BAN."

`Rate Limit Action` : The rate limit action was triggered for the specified key ("217.131.109.38"), leading to the outcome of "BAN_THRESHOLD_EXCEED."

`HTTP Request Details` :

- `Request Method` : "GET"

- `Request URL` : "http[:]//34[.]117.248.179/vulnerabilities/brute/?username=AP&password=123456&Login=Login"

- `Status Code` : 429

- `Response Size` : 291 bytes

- `User Agent` : Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.6099.199 Safari/537.36

- `Remote IP` : 217.131.109.38

- `Referer` : "http[:]//34[.]117.248.179/vulnerabilities/brute/"

`Severity` : The log is categorized as a “WARNING”.

This log provides detailed information about the enforcement of the rate-based ban for a specific request, helping to monitor and analyze security-related events.


---
## Conclusion

In conclusion, Google Cloud Armor has strong features to keep your applications safe from Layer 3 and Layer 7 attacks. The rate-based rules are made to protect against excessive requests that might be too much for your instances and stop real users from accessing them. Rate limiting, employing actions such as throttling and rate-based bans, serves crucial purposes like preventing a single client from monopolizing resources and safeguarding your application against sudden spikes in client requests.

To find clients for rate limiting, Google Cloud Armor uses different keys like IP, HTTP header, cookie, and region code. This gives you control and protection against various threats. The example we went through showed how to set up rate limiting in Google Cloud Armor to limit requests based on the country of origin and IP Address. It also demonstrated how effective it is in preventing brute force attacks by blocking requests after a certain limit.

Enabling rate limiting is important for preventing DDoS attacks, protecting against brute force, and ensuring that resources are used fairly. It also helps keep systems secure and stable.

In this section, we have discussed Rate-limiting rules, and in the next part, we will delve into Bot management.


# Bot Management with Google Cloud Armor
---

Google Cloud Armor and reCAPTCHA Enterprise offer tools to assess and respond to incoming requests that may be from automated clients.

reCAPTCHA Enterprise employs sophisticated risk analysis methods to differentiate between human users and automated clients. It evaluates users based on the setup of reCAPTCHA WAF site keys, generating an encrypted token with attributes representing the associated risk. Google Cloud Armor interprets this token in real time, without requiring an additional request or response to the reCAPTCHA Enterprise service. Depending on the token attributes, Google Cloud Armor enables you to permit, deny, rate-limit, or redirect incoming requests. Further details can be found in the Google Cloud Armor and reCAPTCHA Enterprise integration overview.

Google Cloud Armor's bot management encompasses the following integrated functionalities.


#### Manual Challenge (reCAPTCHA challenge page)

- A security policy rule must be configured to redirect a request for reCAPTCHA Enterprise assessment.

- Creating a personalized reCAPTCHA Enterprise WAF site key and linking it to your security policy is highly recommended. You can find the instructions for this in the Implement a reCAPTCHA challenge section.

- By redirecting end-users for reCAPTCHA Enterprise assessment, you can allow only those who successfully pass the reCAPTCHA Enterprise manual challenge.


#### Enforce reCAPTCHA Enterprise Frictionless Assessment

- Various actions can be taken on incoming requests based on reCAPTCHA Enterprise's assessment of the probability that the request is from a bot. Security policy rules can be written to evaluate and filter traffic based on the token score and other token attributes.

- Implementation of reCAPTCHA Enterprise action-tokens, session-tokens, or both is necessary. reCAPTCHA action-tokens are compatible with applications on websites, iOS, and Android, while reCAPTCHA session-tokens are only supported on websites. Additional information on reCAPTCHA tokens can be found in the sections on reCAPTCHA action-tokens and reCAPTCHA session-tokens.

- Configuration of a security policy rule evaluating reCAPTCHA Enterprise tokens is mandatory.

- To prevent token theft, it is advisable to associate your own reCAPTCHA Enterprise keys for WAF with your security policy rule.

Additionally, Google Cloud Armor bot management offers the following capabilities:


#### Redirect (302)

- Requests can be redirected to a designated alternative URL by configuring Google Cloud Armor to issue an HTTP 302 response to the client.


#### Decorate Request

- Custom headers and static values can be inserted into requests before they are proxied to your backends.


---
## Example Use Cases


#### Content Scraping Prevention

`Scenario` : A content-heavy website wishes to protect its information from being scraped by automated bots for unauthorized use.

`Use Case` : Google Cloud Armor is configured to recognize and respond to reCAPTCHA Enterprise tokens. Requests exhibiting characteristics of automated scraping are either denied or redirected, safeguarding the website's content from unauthorized extraction.


#### Login Protection for Online Services

`Scenario` : An online service wants to enhance security by preventing brute-force attacks on user logins.

`Use Case` : reCAPTCHA Enterprise is integrated into the login process, introducing manual challenges for suspicious login attempts. Google Cloud Armor evaluates the reCAPTCHA Enterprise tokens and enforces additional security measures, such as temporary account lockouts or heightened authentication requirements.


---
## Configure Bot Management

Configuring bot management with Google Cloud Armor involves setting up rules and policies to identify and handle traffic from automated bots effectively. Here's a step-by-step guide:


#### Prerequisites


#### 1. Google Cloud Platform (GCP) Account

- Ensure you have access to a Google Cloud Platform account with the necessary permissions to configure Google Cloud Armor.


#### 2. Activated Google Cloud Armor

- Make sure Google Cloud Armor is activated for your project.


#### Configuration Steps


#### 1. Access Google Cloud Console

- Log in to the https://console.cloud.google.com/ .


#### 2. Navigate to Cloud Armor

- In the Google Cloud Console, navigate to the "Security" section and select "Cloud Armor."


#### 3. Choose or Create a Security Policy

- In the Cloud Armor dashboard, choose or create a security policy. A security policy defines the rules for handling traffic.


![](images/module-511-015.png)


#### 4. Configure Rule Condition

- Within the selected or newly created security policy, configure bot management rules. This can include rules for manual challenges, reCAPTCHA integration, and other actions based on the analysis of incoming requests.


![](images/module-511-014.png)


- For this example, we’ll check if the User-Agent header contains the ‘bot’ keyword.

```python
request.headers['User-Agent'].contains('bot')
```


#### 5. Specify the site keys to be used during the reCAPTCHA validation process


![](images/module-511-020.png)


#### 6. Select action type

- For this example, we’ll redirect requests that contain the “bot” keyword in the User-Agent header.


![](images/module-511-019.png)


#### 7. Select the redirect type as Google ReCaptcha.


![](images/module-511-018.png)


#### 8. Save the rule.

With these steps, you’ll successfully create a new rule. So let’s test it. If you are sending a request with standard user-agent headers like “Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/51.0.2704.103 Safari/537.36” or “Mozilla/5.0 (Windows NT 6.1; Win64; x64; rv:47.0) Gecko/20100101 Firefox/47.0”, the rule allows you to see content of the webpage.


![](images/module-511-017.png)


But if the request contains Crawler and bot User Agent strings (for example Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)), it’ll be blocked by a new rule that we created.


![](images/module-511-016.png)


As you can see from the screenshot it requires solving a captcha related to the traffic lambs.


---
## Conclusion

In conclusion, Google Cloud Armor and reCAPTCHA Enterprise collectively provide a robust solution for assessing and responding to incoming requests, particularly those originating from automated clients.

As illustrated in the example use cases, this combination of Google Cloud Armor and reCAPTCHA Enterprise is versatile and applicable to various scenarios. Whether blocking against content scraping or enhancing login protection for online services, the integrated solution proves effective in mitigating security risks.

The step-by-step guide for configuring bot management with Google Cloud Armor provides a practical example for users to implement these security measures within their environments. By following this guide, users can utilize their configurations to specific use cases, such as preventing unauthorized content scraping or enhancing login security, as demonstrated in the examples.

During this section, we have explored Bot management, and in the next part, we will delve into Best practices.


# Best Practices for Google Cloud Armor
---

Google Cloud Armor works with either the global external Application Load Balancer, the classic Application Load Balancer, or the external proxy Network Load Balancer. When you set up Google Cloud Armor, you connect a security policy to the backend service of the load balancer that you intend to secure. A security policy consists of a set of pre-configured and custom rules that you define.

Let's focus on specific best practices for Google Cloud Armor, which is a security service offered by Google Cloud Platform (GCP) for protecting web applications and services.

Here are some key best practices:


#### Provide Rule Descriptions

Use rule descriptions to offer additional context about the purpose and intended function of each rule.

As the description field is limited to 64 characters, referencing external databases or repositories is an efficient way to capture context.


#### Consider Priority Spacing

When initially configuring rules, maintain a minimum interval of 10 between each rule's priority value.

Group similar rules into blocks, leaving larger intervals between rule groups to allow for future insertions.


#### Use Preview Mode

Utilize preview mode to assess the potential impact of introducing a rule on production traffic, especially for rules like Open Web Application Security Project (OWASP) signatures, which can have unpredictable effects.


#### Enable Google Cloud Armor Adaptive Protection

Activate Adaptive Protection for additional application security, allowing it to monitor and recommend new rules for your security policies.

Implement alerting policies to notify relevant individuals about potential attacks, keeping in mind that Adaptive Protection is most effective for volumetric protection.


#### Enable JSON Parsing

If your application sends JSON content in POST requests, ensure JSON parsing is enabled to avoid noisy results and false positives from preconfigured Web Application Firewall (WAF) rules.


#### Test Your Logic

Test the logic of your rules to ensure intended behavior.

Generate synthetic traffic and use preview mode to understand which rules block traffic and verify that results align with your rule design decisions.


#### Identify Source IP Addresses of Scanners

If applicable, explicitly allow traffic from security scanners based on IP addresses or other tokens before evaluating against other rules.


#### Use reCAPTCHA Enterprise for Bot Management

Integrate Google Cloud Armor with reCAPTCHA Enterprise for effective bot detection at the WAF layer, reducing origin load and potentially lowering costs.


#### Set Rate Limiting Thresholds

When implementing rate limiting, start with enforcement in preview mode and adjust parameters based on traffic analysis.

Consider the priority assigned to rate-limiting rules, as higher priority rules may explicitly allow or deny traffic before reaching the rate-limiting rule.


#### Regularly Review and Update Security Policies

Periodically review and update your Google Cloud Armor security policies to reflect changes in your application. Stay informed about new threats and vulnerabilities, adjusting security policies accordingly.


#### Utilize Web Application Firewall (WAF) Rules Effectively

Leverage Cloud Armor's WAF capabilities to filter and allow/deny traffic based on specific rules. Regularly review and update WAF rules to protect against evolving threats. Customize WAF policies based on the specific needs and vulnerabilities of your applications.


#### Implement Defense in Depth

Combine multiple security layers, including Cloud Armor, to create a defense-in-depth strategy. Use other GCP security services such as Identity and Access Management (IAM) and VPC Service Controls along with Cloud Armor.

In conclusion, Google Cloud Armor, as a comprehensive security service for web applications and services on the Google Cloud Platform (GCP), provides a range of best practices.


