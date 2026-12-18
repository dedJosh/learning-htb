<!-- htb-academy-module: 500 -->

# Introduction to Google Cloud Operations Suite
---

In today's cloud-based world, Google Cloud Operations Suite is a game-changer for organizations that want to better manage their cloud infrastructure, applications, and user behavior. This suite offers a unified platform that provides centralized monitoring, troubleshooting, and security across the entire cloud ecosystem.


---
## Google Cloud Operations Suite: A Comprehensive Toolset

Google Cloud Operations Suite is a collection of powerful tools that give organizations deep insights into their cloud environments. It provides a centralized view of critical metrics, logs, and traces, helping teams identify and resolve performance bottlenecks, application errors, and security threats quickly and efficiently.


#### Core Components of Google Cloud Operations Suite

The suite comprises several key components:

`Cloud Logging:` Centrally collects and manages logs from various GCP services, applications, and infrastructure components.

`Cloud Monitoring:` Collects and analyzes metrics data to provide insights into resource utilization, performance, and application behavior.

`Cloud Trace:` Correlates request traces across multiple services, giving detailed insights into end-to-end application performance and troubleshooting.

`Cloud Debugger:` Enables developers to step into their code during runtime to identify and resolve application issues.

`Cloud Error Reporting:` Collects and analyzes error data to track and address application-level issues.


---
## Evolution from Stackdriver to Operations Suite

Google Cloud Operations Suite was originally known as “Stackdriver”. Over time, it evolved significantly to become a more robust and unified platform. This transformation was driven by the increasing complexity of cloud environments and the growing demand for comprehensive observability and management capabilities.

The rebranding to Operations Suite reflects the suite's broader focus on encompassing all aspects of cloud operations, from monitoring and troubleshooting to security and compliance. In addition, the suite has seen the integration of new features and capabilities, such as Cloud Debugger and Cloud Error Reporting, further enhancing its value proposition.


#### Benefits of Google Cloud Operations Suite

Google Cloud Operations Suite offers numerous benefits to organizations that utilize it:

`Centralized Monitoring:` Provides a single pane of glass for monitoring metrics, logs, and traces from across the cloud environment.

`End-to-End Visibility:` Correlates data from different services and components to gain a comprehensive understanding of application behavior and performance.

`Proactive Alerts:` Generates alerts based on predefined thresholds or anomalies, enabling proactive identification and resolution of issues.

`Root Cause Analysis:` Enables deep-dive analysis of logs, traces, and metrics to pinpoint the root cause of performance bottlenecks, application errors, and security threats.

`Security and Compliance:` Integrates with security tools and provides compliance reporting to enforce security best practices and ensure compliance with regulatory requirements.


---
## How to Create a GCP Account

Creating a GCP account is a simple process that can be completed in a few steps. Here's a guide to help you create one:


#### 1. Go to the GCP Sign-Up Page

Open the link in the browser: https://cloud.google.com/ . This will take you to the GCP console where you can create an account. Click Get Started for Free.

![](images/module-500-003.png)


#### 2. Choose a Subscription Plan

GCP offers different subscription plans to fit your needs and budget. The Free Tier is a good option for beginners because it provides access to a limited number of compute resources and other services for free. If you need more, you can choose a paid plan that better suits your requirements.

![](images/module-500-002.png)


#### 3. Enter Your Account Details

Fill in your email address and create a password for your Google account. Agree to the terms of service and click "Create Account" to continue.


#### 4. Verify Your Identity

An email with a verification link will be sent to your registered email address. Open the email and click the link to confirm your identity.


#### 5. Set Up Payment Details

If you choose a paid plan, you will need to provide payment information. You can add a credit or debit card, or link your Google Wallet account.

![](images/module-500-001.png)


#### 6. Select a Billing Profile

Choose a billing profile that matches your business structure. Options include Individual, Organization, or Google Cloud Project.


#### 7. Create a Project

A project is like a container for organizing your resources and configurations in GCP. Click "Create Project" to set up your first project.


#### 8. Configure Project Settings

Give your project a name and choose a unique project ID that complies with GCP's naming conventions.


#### 9. Enable Billing

If you choose a paid plan, enable billing for your project. This will allow you to use paid GCP services.


#### 10. Finish Sign-Up

Review the terms and conditions, and click "Accept and Continue" to complete your GCP account creation.

Please don’t forget that these steps can be changed in time. Check the official documentation:

`Getting Started with Google Cloud` : https://cloud.google.com/docs/get-started


---
## Conclusion

Google Cloud Operations Suite has become an indispensable tool for organizations of all sizes and industries. Its comprehensive set of features, unified platform, and continuous evolution make it a powerful asset for managing, monitoring, troubleshooting, and securing cloud environments.

In the next part of the module, `Setting Up Example Instance` will be explained.


# Setting Up Example Instance
---

## Prerequisites

- A Google Cloud Platform (GCP) account.

- A project in your GCP organization.

- Basic familiarity with the GCP Console.


---
## Setting Up Example Web Application

For this section, we need a simple web application to show cloud logging on Google Cloud. Let's start by creating a simple instance.

Creating an instance on Google Cloud Platform (GCP) involves using Google Compute Engine, which allows you to create and run virtual machines (VMs) on Google's infrastructure.

1. Log in to the Google Cloud Console.
2. Navigate to Compute Engine.

In the Google Cloud Console, go to the "Compute Engine" section.

![](images/module-500-007.png)


3. Create a New Instance.

Click on the "Create Instance" button.

4. Configure Instance Details.

`Name and Region` :

Enter a name for your instance.

Choose the region and zone where you want to use your instance.

![](images/module-500-006.png)


`Machine Type` :

Choose the machine type for your instance (e.g., n1-standard-1).

5. Configure Firewall and Networking (Optional).

Under the "Networking" section, you can configure firewall rules and networking settings if needed. We need to allow HTTP and HTTPS.

6. Ops Agent

Enable “Install Ops Agent for Monitoring and Logging”

![](images/module-500-005.png)


7. Click "Create".
8. Wait for the Instance to be Created.

It may take a few moments for your instance to be provisioned.

With these steps, we’re able to create our Instance on GCP.

![](images/module-500-004.png)


On the server, we can easily set up a basic application. In the next section, we’ll use this instance for our examples.


# What is GCP Cloud Monitoring?
---

## Importance of Monitoring in Cloud Environments

Monitoring is a critical aspect of maintaining the health, security, and performance of cloud environments. In the context of cloud computing, where resources are dynamic and distributed, monitoring becomes even more crucial.

Here are key points to emphasize the importance of monitoring in cloud environments:

Cloud environments are characterized by dynamic resource allocation and de-allocation. Virtual machines, containers, and other resources can be provisioned or decommissioned dynamically. Monitoring provides visibility into these changes, ensuring that the environment is in a healthy state.


#### Scalability Challenges

Cloud services enable organizations to scale their infrastructure based on demand. Monitoring helps in tracking usage patterns, identifying performance bottlenecks, and ensuring that the resources scale seamlessly to meet the demands of users or applications.


#### Resource Optimization

Monitoring allows organizations to optimize resource allocation and utilization. By analyzing performance metrics, teams can identify underutilized resources, scale them down, and allocate resources more efficiently, leading to cost savings.


#### Incident Detection and Response

Rapid detection of anomalies or security incidents is vital in a cloud environment. Monitoring provides real-time insights into system behavior, helping blue teams detect and respond to issues such as unauthorized access, abnormal resource usage, or potential security threats.


#### Performance Management

Continuous monitoring helps in managing and maintaining the performance of applications and services. It enables the identification of performance issues, latency bottlenecks, and other factors affecting user experience, allowing for timely optimizations.


#### Compliance and Governance

Many industries and organizations have specific compliance requirements. Monitoring helps in ensuring that cloud resources adhere to compliance standards and governance policies, providing a centralized view of the infrastructure's compliance status.


#### Cost Management

Cloud resources come with associated costs. Monitoring helps in tracking resource consumption, identifying cost-intensive components, and optimizing resource usage to control expenses effectively.


---
## Overview of GCP Cloud Monitoring Features and Capabilities

Google Cloud Monitoring (now part of the Google Cloud Operations Suite) is a set of tools and services designed to help users monitor and manage the performance, availability, and reliability of applications and infrastructure deployed on the Google Cloud Platform (GCP). The suite includes various features to collect, analyze, and visualize data, enabling users to gain insights into their cloud-based resources.

Key features of Google Cloud Monitoring include:

`Metrics Collection` : Google Cloud Monitoring collects and stores metrics related to the performance and health of various resources on GCP. These metrics cover a wide range of data, including CPU usage, disk I/O, network traffic, and more.

`Dashboards` : Users can create custom dashboards to visualize the collected metrics. Dashboards provide a centralized and customizable view of the key performance indicators, allowing teams to monitor the state of their applications and infrastructure in real time.

`Alerting` : Google Cloud Monitoring enables users to set up alerting policies based on predefined conditions or custom criteria. When an alert condition is met, the system can trigger notifications, such as emails or SMS messages, to alert administrators or teams about potential issues.

`Logging and Analysis` : Integrated with Google Cloud's logging service, users can access and analyze logs generated by various GCP services. This log data can be crucial for troubleshooting, debugging, and security analysis.

`Uptime Monitoring` : The platform includes tools for monitoring the uptime and availability of applications and services. It performs periodic checks and alerts users when services are not meeting defined availability criteria.

`Integration with Other GCP Services` : Google Cloud Monitoring integrates with other Google Cloud services, such as Google Cloud Storage, Google Compute Engine, Google Kubernetes Engine, and more. This integration allows users to monitor specific aspects of their cloud environment and applications.

`Custom Metrics and Instrumentation` : Users can create custom metrics and instrument their applications to collect specific data relevant to their use case. This flexibility allows for a tailored monitoring approach based on the unique requirements of an application or system.

Google Cloud Monitoring plays a crucial role in helping organizations ensure the performance, reliability, and security of their applications and services hosted on the Google Cloud Platform. It provides the necessary tools for proactive monitoring, rapid incident response, and continuous optimization of cloud-based resources. Keep in mind that the specific features and capabilities may evolve over time, so it's recommended to refer to the latest Google Cloud documentation for the most up-to-date information.


---
## Setting Up Monitoring

For this section, we’ll use an instance that we created earlier. You can find the previous section below:

`Setting Up Example Instance` : [Click here.](https://app.letsdefend.io/training/lesson_detail/setting-up-example-instance)

To gather telemetry data from your Apache Web Server, it is necessary to set up the “mod_status” plugin by configuring the server's “httpd.conf” file. Most Apache installations have this plugin enabled by default. To check whether the plugin is active on your VM instance, execute the following command:

```txt
curl localhost:80/server-status?auto
```

If the plugin is enabled, the output will include lines similar to the following:

![](images/module-500-009.png)


If you receive a “404 Not Found” page, it indicates that the “mod_status” plugin is not enabled.

`Important Note` : To collect Apache Web Server telemetry, you must install the [Ops Agent](https://cloud.google.com/logging/docs/agent/ops-agent/install-index) . Since we already enabled it in the creation part we don’t need to do it.

For the Linux instances, the Google Cloud Ops Agent configuration file is available on the “/etc/google-cloud-ops-agent/config.yaml” path.

![](images/module-500-008.png)


We need to update the “config.yml” file as;

```shell
metrics:
  receivers:
    apache:
      type: apache
  service:
    pipelines:
      apache:
        receivers:
          - apache
logging:
  receivers:
    apache_access:
      type: apache_access
    apache_error:
      type: apache_error
  service:
    pipelines:
      apache:
        receivers:
          - apache_access

          - apache_error
```

and save.

![](images/module-500-010.png)


After restarting Google Cloud Ops Agent with the command:

```txt
sudo service google-cloud-ops-agent restart
```

We should be able to see Apache access logs on the [Logs Explorer](https://console.cloud.google.com/logs/) .

In the next section, we’ll focus on analyzing the logs.


# Analyzing GCP Logs
---

## GCP Logs Explorer

GCP Logs Explorer is a tool within the Google Cloud Platform designed for efficiently searching, analyzing, and visualizing log data. It's a component of the broader Google Cloud Logging service, enabling users to manage logs generated by various GCP services. With features like flexible search and filtering, advanced query capabilities using the Logging Query Language, and integration with Google Cloud Monitoring, it aids in troubleshooting, understanding trends, and gaining insights into the performance and health of applications and infrastructure. Logs Explorer supports both real-time and historical log data, offering a comprehensive solution for log analysis and monitoring.

![](images/module-500-011.png)


The Logs Explorer Query allows users to search and analyze log data using a powerful and flexible query language within the Google Cloud Platform. The query language used is often referred to as the "Logging Query Language."


#### Structure of a Logs Explorer Query

The basic structure of a query involves selecting a log type and specifying filters to narrow down the results. Here's a simplified example:

```txt
logType="gce_instance"
resource.type="gce_instance"
severity="ERROR"
```

In this example:

`logType` specifies the type of log entries to retrieve (in this case, logs related to Google Compute Engine instances).

`resource.type` filters logs based on the type of resource (Google Compute Engine instances).

`severity` narrows down the search to logs with a severity level of "ERROR."


#### More Complex Query

You can create more complex queries by combining multiple conditions and using operators. For example:

```txt
resource.type="gce_instance"
severity="ERROR" OR severity="CRITICAL"
timestamp>="2023-01-01T00:00:00Z" AND timestamp<="2023-01-31T23:59:59Z"
```

In this example:

Logs are filtered for Google Compute Engine instances.

The “severity” is restricted to "ERROR" or "CRITICAL."

The “timestamp” condition ensures logs are within a specific date range (January 2023).


#### Aggregation and Count

You can also aggregate log data for analysis. For instance:

```txt
logType="nginx-access"
| field(httpRequest.status) as status
| count() by status
```

In this example:

Log entries of type "nginx-access" are selected.

The field function extracts the “httpRequest.status” field.

The “count” function is then used to count occurrences of each status.

These are simplified examples, and the actual queries can become more complex based on the specific requirements and the structure of the log data in your environment. The Logging Query Language documentation provides comprehensive details on the available functions and syntax: [Logging Query Language](https://cloud.google.com/logging/docs/view/logging-query-language) .


---
## Analyzing Logs

Logs are records of events that happen within a system, application, or infrastructure. In the context of Google Cloud Platform (GCP) Logs, these entries capture information about the activities, errors, and other relevant events occurring in various GCP services. Logs are crucial for debugging, monitoring, and gaining insights into the behavior and performance of your applications and resources.


#### Example of a GCP Log Entry

Let's consider a simplified example of a log entry related to a Google Cloud Function:

```json
{
  "insertId": "abc123",
  "timestamp": "2023-02-15T12:34:56.789Z",
  "severity": "ERROR",
  "labels": {
    "function_name": "my-cloud-function",
    "execution_id": "xyz789"
  },
  "logName": "projects/my-project/logs/cloudfunctions.googleapis.com%2Fcloud-functions",
  "resource": {
    "type": "cloud_function",
    "labels": {
      "function_name": "my-cloud-function",
      "region": "us-central1"
    }
  },
  "textPayload": "Function execution failed: Division by zero.",
  "trace": "projects/my-project/traces/1234567890abcdef"
}
```

In this example:

`insertId` : A unique identifier for the log entry.

`timestamp` : The time when the log entry was created.

`severity` : Indicates the severity level of the log entry (e.g., ERROR).

`labels` : Additional key-value pairs providing contextual information (e.g., function name, execution ID).

`logName` : The full resource name of the log.

`resource` : Describes the resource associated with the log entry (e.g., cloud function in the us-central1 region).

`textPayload` : The actual log message providing details about the event (e.g., "Function execution failed: Division by zero.").

`trace` : A trace identifier linking the log entry to distributed tracing.

This log entry indicates that the execution of a Google Cloud Function named "my-cloud-function" in the "us-central1" region encountered an error due to a division by zero.


#### Example Real Apache Log

```json
{
  "insertId": "k990wefroc448",
  "jsonPayload": {},
  "httpRequest": {
    "requestMethod": "GET",
    "requestUrl": "/example8.php",
    "status": 404,
    "responseSize": "491",
    "userAgent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
    "remoteIp": "217.131.104.255",
    "protocol": "HTTP/1.1"
  },
  "resource": {
    "type": "gce_instance",
    "labels": {
      "instance_id": "7932188812222088247",
      "zone": "us-west4-b",
      "project_id": "letsdefendprojectshub"
    }
  },
  "timestamp": "2023-12-18T22:28:40Z",
  "labels": {
    "compute.googleapis.com/resource_name": "letsdefend-example-server",
    "logging.googleapis.com/instrumentation_source": "agent.googleapis.com/apache_access"
  },
  "logName": "projects/letsdefendprojectshub/logs/apache_access",
  "receiveTimestamp": "2023-12-18T22:28:41.675644585Z"
}
```

The provided log entry represents an Apache access log generated within the Google Cloud Platform environment. The log includes various components detailing an HTTP request. The insertId serves as a unique identifier for the log entry, while the “jsonPayload” field appears empty in this instance.

The “httpRequest” section provides insights into the HTTP request:

`requestMethod` specifies the HTTP method used (e.g., "GET").

`requestUrl` identifies the requested URL ("/example8.php").

`status` indicates the HTTP status code, with a value of 404 suggesting a not found error.

`responseSize` denotes the size of the response, measured at 491 bytes.

`userAgent` presents information about the client's browser and platform.

`remoteIp` reveals the IP address of the client making the request.

`protocol` specifies the HTTP protocol version used ("HTTP/1.1").

The `resource` section describes the associated resource:

- `type` defines the type of resource, with "gce_instance" indicating a Google Compute Engine instance.

- `labels` provides additional details about the instance, including its ID, zone, and project ID.

The `timestamp` field indicates when the log entry was created (e.g., "2023-12-18T22:28:40Z").

Additional context is provided through the `labels` section, with `compute.googleapis.com/resource_name` identifying the GCE instance as "letsdefend-example-server,"

and `logging.googleapis.com/instrumentation_source` specifying the source of the instrumentation as "agent.googleapis.com/apache_access."

The `logName` displays the full resource name of the log ("projects/letsdefendprojectshub/logs/apache_access"), and the `receiveTimestamp` indicates when the log entry was received by the logging system (e.g., "2023-12-18T22:28:41.675644585Z").

This log entry offers comprehensive information about a specific HTTP request to "/example8.php" on a GCE instance, facilitating the analysis of web server activity and aiding in the identification of potential issues.

In this part of the module, GCP log analysis is demonstrated on real logs." Detecting Web Attacks on GCP" will be explained in the next part of the module.


# Detecting Web Attacks on GCP
---

Detecting web application attacks using GCP Logs Explorer involves analyzing logs for patterns indicative of malicious activities. Below are steps and considerations for using GCP Logs Explorer to identify potential web application attacks:


---
## Understand Web Application Attack Signatures

Familiarize yourself with common web application attack signatures, such as SQL injection, cross-site scripting (XSS), and other OWASP Top Ten vulnerabilities. This knowledge will help you create effective queries.

​​Here are some examples of common web application attack signatures that you can look for in your logs using GCP Logs Explorer:


#### SQL Injection Attempt

```txt
httpRequest.status>=400 AND textPayload:"' OR 1=1 --"
```

This query looks for HTTP requests with a status code of 400 or higher and includes the SQL injection signature ' OR 1=1 -- in the log payload.


#### Cross-Site Scripting (XSS) Attack

```txt
httpRequest.status>=400 AND textPayload:"<script>alert('XSS')</script>"
```

This query identifies HTTP requests with a status code of 400 or higher and contains the XSS signature “<script>alert('XSS')</script>” in the log payload.


#### Path Traversal Attack

```txt
httpRequest.status>=400 AND textPayload:"../../../../etc/passwd"
```

This query looks for HTTP requests with a status code of 400 or higher and suspicious path traversal patterns like “../../../../etc/passwd” in the log payload.


#### Command Injection Attempt

```txt
httpRequest.status>=400 AND textPayload:"; ls -la"
```

This query targets HTTP requests with a status code of 400 or higher and includes the command injection signature “; ls -la” in the log payload.


#### Brute Force Attack

```txt
httpRequest.status>=400 AND textPayload:"Failed password for"
```

This query identifies failed login attempts by searching for logs with a status code of 400 or higher and containing the string "Failed password for."


#### Server-Side Request Forgery (SSRF) Attempt

```txt
httpRequest.status>=400 AND textPayload:"169.254.169.254"
```

This query searches for logs with a status code of 400 or higher and requests containing the IP address “169.254.169.254”, which might indicate an SSRF attempt.

These are simplified examples, and you may need to adapt the queries based on your specific log formats and the characteristics of your web application. Regularly update and refine your queries to stay effective against evolving attack techniques.


---
## Review Web Application Logs

Identify the logs generated by your web application or web server. In many cases, these logs include details about HTTP requests, responses, and various metrics. Apache access logs, Nginx logs, or application-specific logs may contain valuable information.


---
## Create Relevant Queries

Use GCP Logs Explorer to craft queries that filter logs based on criteria associated with web application attacks. For example:

Look for HTTP status codes indicative of errors (e.g., 404, 500).

Search for patterns associated with common attacks (e.g., SQL injection attempts in the URL or user agent).

Identify anomalies such as a high number of requests from a single IP address.


---
## Leverage Advanced Queries

GCP Logs Explorer supports advanced queries using the Logging Query Language. Use logical operators (AND, OR), regular expressions, and field extractions to build more complex and specific queries.

```txt
resource.type="http_load_balancer"
AND httpRequest.status>=400
AND (textPayload:"SQL" OR textPayload:"XSS")
```


---
## Detecting Fortinet FortiOS and FortiProxy: Path Traversal

Fortinet is an organization that provides cybersecurity solutions, including firewall and VPN (Virtual Private Network) products.

CVE-2018-13379 specifically refers to a vulnerability related to the improper handling of carefully crafted HTTP requests in the SSL VPN web portal of Fortinet FortiOS. Exploiting this vulnerability could allow an unauthenticated attacker to download FortiOS system files through specially crafted HTTP resource requests. For more information please check [CVE-2018-13379 Detail](https://nvd.nist.gov/vuln/detail/CVE-2018-13379) . It is also on the list of [2021 Top Routinely Exploited Vulnerabilities](https://www.cisa.gov/news-events/cybersecurity-advisories/aa22-117a) .

Utilize the Logs Explorer to identify potential attacks targeting your service by exploiting the Fortinet FortiOS and FortiProxy Path traversal vulnerability. If your service logs requests using Cloud Logging, examine the “httpRequest” fields containing user-generated content for potential exploits.

The values within the “httpRequest” fields may contain string tokens such as “sslvpn_websession”. However, it's crucial to be aware that there are numerous variations in the methods employed to exploit this vulnerability. Various techniques, including escaping or using Unicode, may be employed to evade detection. The following string provides an example indicating attempts to exploit your system:

/remote/fgt_lang?lang=/../../../..//////////dev/cmdb/sslvpn_websession

You can construct queries in the Logs Explorer to search for potential exploit strings.

resource.type="gce_instance"

(log_id("apache_access") OR log_id("apache_error")) AND httpRequest.requestUrl =~"sslvpn_websession"

![](images/module-500-013.png)


This query is designed to search for logs related to GCE (Google Compute Engine) instances where the logs match either "apache_access" or "apache_error" log types. Additionally, it includes a condition where the “httpRequest.requestUrl” should contain the substring "sslvpn_websession."

Breaking down the components of the query:

`resource.type="gce_instance` : This part filters logs to include only those related to GCE instances.

`(log_id("apache_access") OR log_id("apache_error"))` : This part uses logical OR to include logs with either "apache_access" or "apache_error" log IDs. It allows the query to match logs from both Apache access and error logs.

`AND` : This operator combines the conditions, ensuring that the logs must satisfy both the GCE instance resource type and either "apache_access" or "apache_error" log IDs.

`httpRequest.requestUrl =~ "sslvpn_websession` : This part specifies an additional condition where the “requestUrl” in the “httpRequest” field should contain the substring "sslvpn_websession."

![](images/module-500-012.png)


In summary, the query aims to find logs from GCE instances with either Apache access or error log IDs, where the “requestUrl” in the “httpRequest” field includes "sslvpn_websession." This could be useful for investigating logs related to SSL VPN web sessions on GCE instances running Apache servers.

In this training, we have provided an introduction to GCP and focused on topics such as how to create an account, how to set up an instance, and how to enable monitoring. Additionally, we covered essential aspects of GCP logging relevant to a blue team member's knowledge.


