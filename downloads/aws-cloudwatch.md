<!-- htb-academy-module: 493 -->

# Introduction to AWS
---

AWS, or Amazon Web Services, is a comprehensive and widely-used cloud computing platform provided by Amazon.com. It offers a variety of cloud services, including computing power, storage options, networking, databases, machine learning, analytics, and more, all delivered over the internet.

Here are some key aspects of AWS:

#### 1. Compute Services:

- Amazon EC2 (Elastic Compute Cloud): Provides scalable virtual servers in the cloud.

- AWS Lambda: Allows you to run code without provisioning or managing servers, following the serverless computing model.

#### 2. Storage and Databases:

- Amazon S3 (Simple Storage Service): Object storage service offering scalable storage for files, images, and data.

- Amazon RDS (Relational Database Service): Managed relational database service supporting various database engines like MySQL, PostgreSQL, and SQL Server.

- Amazon DynamoDB: NoSQL database service for applications that need seamless and predictable performance at any scale.

#### 3. Networking:

- Amazon VPC (Virtual Private Cloud): Lets you create isolated networks within the AWS cloud.

- Amazon Route 53: A scalable Domain Name System (DNS) web service designed to route end-user requests to endpoints.

#### 4. Developer Tools:

- AWS CodeDeploy: Automates code deployments to any instance.

- AWS CodePipeline: Helps you automate your software release process.

#### 5. AI and Machine Learning:

- Amazon SageMaker: A fully managed service that enables developers to build, train, and deploy machine learning models.

- Amazon Polly: Text-to-speech service that uses deep learning technologies to synthesize speech that sounds like a natural human voice.

#### 6. Analytics:

- Amazon Redshift: Fully managed, petabyte-scale data warehouse service in the cloud.

- Amazon QuickSight: Business analytics service to build visualizations, perform ad-hoc analysis, and get insights from diverse datasets.

#### 7. Security and Identity:

- AWS Identity and Access Management (IAM): Allows you to manage access to AWS services and resources securely.

- Amazon Inspector: Automated security assessment service to help improve the security and compliance of applications deployed on AWS.

#### 8. Internet of Things (IoT):

- AWS IoT Core: Managed cloud service that lets connected devices interact easily and securely with cloud applications and other devices.

#### 9. Content Delivery and CDN:

- Amazon CloudFront: Content delivery network (CDN) service that securely delivers data, videos, applications, and APIs to customers globally.

AWS provides flexibility, scalability, and cost-effectiveness for businesses of all sizes. It's widely used by startups, enterprises, and individuals for various purposes, including hosting websites, running applications, storing data, and leveraging advanced technologies like machine learning and big data analytics. AWS also offers a free tier with limited services for users to get started and explore the platform without incurring charges.


---
## Create AWS Account

#### 1. Visit the AWS Website:

Go to the AWS official website by typing ‘aws.amazon.com’ in your web browser.

#### 2. Click on "Create an AWS Account":

On the AWS homepage, click on the "Create an AWS Account" button.


![](images/module-493-004.png)


#### 3. Sign in to Your Amazon Account:

If you already have an Amazon.com account, you can sign in with your existing Amazon credentials. If you don't have an Amazon.com account, you'll need to create one. Follow the prompts to enter your email address and create a password.


![](images/module-493-003.png)


#### 4. Provide Account Information:

You'll need to provide some basic information, including your contact details and payment information. AWS requires a credit card or debit card to verify your identity, even if you're signing up for the free tier. However, most services within the free tier have limits that are unlikely to incur charges unless you exceed them.


![](images/module-493-002.png)


#### 5. Choose a Support Plan:

AWS offers different support plans. If you're just getting started, you can choose the free support plan. If you need more advanced support options, you can choose one of the paid plans.

#### 6. Verify Your Phone Number:

AWS will require you to verify your phone number by either receiving a text message or a phone call with a verification code. Enter the code to verify your phone number.

#### 7. Setup Two-Factor Authentication (Optional but Recommended):

Setting up two-factor authentication (2FA) enhances the security of your AWS account. You can set it up during the registration process or after your account is created.

#### 8. Complete the Registration:

Once you've provided all the necessary information, your AWS account will be created. You might need to wait a few moments for the account setup to complete.

#### 9. Access the AWS Management Console:

After your account is set up, you can access the AWS Management Console, which is the web-based interface for managing your AWS resources. You can start creating and managing services from here.

Remember to follow AWS's best practices for security, such as not sharing your access credentials, setting up proper permissions, and enabling billing alerts to monitor your usage. Good luck with your AWS learning journey!


![](images/module-493-001.png)


This part of the training provides a brief introduction to AWS. In the next part of the training, `Introduction to CloudWatch` is explained.


# Introduction to CloudWatch
---

AWS CloudWatch is a fundamental service offered by Amazon Web Services (AWS) that plays a crucial role in ensuring the reliability, performance, and security of your AWS resources and applications. Whether you're responsible for managing infrastructure, applications, or both, CloudWatch is an indispensable tool for monitoring and gaining insights into your AWS environment.


![](images/module-493-005.png)


---
## Why AWS CloudWatch Matters

In the dynamic world of cloud computing, understanding what's happening within your AWS environment is essential. Without the right monitoring and observability tools, identifying issues, optimizing performance, and ensuring the security of your resources can be incredibly challenging. This is where AWS CloudWatch comes into play.

AWS CloudWatch allows you to collect and track metrics, collect and monitor log files, and set alarms. It provides a unified view of your AWS resources and applications, making it easier to gain real-time insights, troubleshoot problems, and respond to events as they occur. Here are some key reasons why AWS CloudWatch matters:

`1. Proactive Monitoring:` CloudWatch enables you to monitor the performance of your AWS resources and applications in real-time, so you can identify and address issues before they impact your users.

`2. Customizable Alarms:` You can set up alarms to automatically notify you when certain thresholds are breached, allowing you to take immediate action to resolve issues.

`3. Centralized Logging:` CloudWatch Logs allow you to collect and store log data from your applications and AWS resources in one place, making it easier to troubleshoot and analyze issues.

`4. Dashboards:` With CloudWatch Dashboards, you can create custom visualizations of your metrics, providing a clear and intuitive way to monitor the health of your AWS environment.

`5. Event-Driven Insights:` CloudWatch Events and EventBridge allow you to respond to changes in your AWS environment or application state by triggering actions in real-time.

`6. Cost Optimization:` CloudWatch helps you understand resource utilization and identify opportunities for cost optimization by analyzing historical data and trends.


---
## Who Should Use AWS CloudWatch

AWS CloudWatch is a versatile service that can benefit a wide range of AWS users, including:

- `System Administrators` : CloudWatch provides system administrators with the tools they need to monitor server and application performance, set up alerts, and troubleshoot issues efficiently.

- `Developers` : Developers can use CloudWatch to gain visibility into the behavior of their applications, capture and analyze logs, and monitor custom application metrics.

- `DevOps Teams` : DevOps teams can use CloudWatch to automate responses to events and alarms, ensuring the continuous availability and performance of their applications.

- `Security Teams` : CloudWatch can be a valuable tool for security teams to detect and respond to security-related events and anomalies within their AWS environment.

- `Business and Operations Managers` : CloudWatch's customizable dashboards and reporting capabilities provide business and operations managers with insights into the overall health and performance of their AWS resources.

In this training, we will delve deeper into the various components of AWS CloudWatch, explore its capabilities, and learn how to use it effectively to monitor and manage your AWS resources and applications.

By the end of this training, you'll have the knowledge and skills necessary to harness the full power of AWS CloudWatch and ensure the reliability and security of your AWS infrastructure. Let's get started!

In this part of the training, it was mentioned what AWS Cloudwatch is, its importance and who should use it. In the next part of the training, `AWS CloudWatch Components` is explained.


# AWS CloudWatch Components
---

AWS CloudWatch is comprised of several essential components that work together to provide comprehensive monitoring and observability capabilities for your AWS environment. Understanding these components is crucial for effectively using CloudWatch. Here are the core components:

#### Metrics:

- Metrics are the foundation of AWS CloudWatch. They are essentially data points that represent the performance of various AWS resources and services. Metrics can be thought of as time-series data that capture the behavior and state of AWS resources over time.

- AWS provides a wide range of pre-defined metrics for its services, such as CPU utilization for EC2 instances or request count for an S3 bucket. You can also create custom metrics to monitor specific aspects of your applications or resources.

- Metrics can be collected at regular intervals, and CloudWatch retains this data for a specified retention period, allowing you to analyze historical trends.

#### Alarms:

- Alarms in CloudWatch are used to monitor metrics and trigger automated actions when certain conditions are met or thresholds are crossed. They are a proactive way to respond to issues and take corrective action.

- For example, you can set up an alarm to notify you when the CPU utilization of an EC2 instance exceeds a specified threshold. Alarms can trigger actions like sending notifications via Amazon SNS, stopping or terminating instances, or invoking AWS Lambda functions.

- Alarms can help you maintain the desired operational state of your AWS resources and applications.

#### Dashboards:

- CloudWatch Dashboards provide a customizable and visual way to monitor the health and performance of your AWS environment. You can create and arrange widgets on a dashboard to display metrics, logs, and alarms that are most relevant to your monitoring needs.

- Dashboards allow you to create a centralized view of your AWS resources, making it easy to track and analyze metrics in real-time. They are especially useful for teams that need a high-level overview of their infrastructure.

#### Logs:

- CloudWatch Logs allow you to collect, store, and analyze log data from your applications, services, and AWS resources. Logs provide valuable insights into what is happening within your environment.

- You can configure log groups to organize log streams, which are individual sources of log data. For example, you might have log streams for different parts of your application.

- Log data can be searched, filtered, and analyzed using CloudWatch Logs Insights or integrated with other AWS services like Amazon Elasticsearch or AWS Lambda for advanced analytics and processing.


#### Events and EventBridge

- CloudWatch Events (formerly CloudWatch Events) and EventBridge allow you to respond to events and changes in your AWS environment in real-time. Events can be generated by AWS services, custom applications, or third-party sources.

- You can create rules to match specific events and define targets to trigger actions, such as invoking AWS Lambda functions, starting AWS Step Functions, or sending events to Amazon SNS topics.

- Events and EventBridge enable event-driven architectures and are essential for automating responses to changes in your AWS environment.


#### Synthetic Monitoring (Canary)

- AWS CloudWatch Synthetics allows you to set up canaries, which are configurable scripts that simulate user interactions with your applications. Canaries monitor the availability and performance of your applications and provide data for creating custom metrics and alarms.

Understanding how these components work together is key to implementing effective monitoring and observability in your AWS environment. In the subsequent sections of this training, we will dive deeper into each of these components, explaining how to create and configure them to meet your specific monitoring needs.

Let's proceed with exploring each of these components in more detail and learn how to leverage them for better AWS resource management and application performance monitoring.


---
## Metrics in AWS CloudWatch

Metrics are the fundamental building blocks of AWS CloudWatch. They are numerical data points that provide insight into the performance and behavior of your AWS resources and services. Metrics are collected over time, allowing you to monitor, analyze, and respond to changes in your AWS environment.


#### How Metrics Are Collected

`- Data Collection:` Metrics are collected at regular intervals, typically every minute, and sent to CloudWatch. AWS services and resources automatically send predefined metrics to CloudWatch.

`- Custom Metrics:` To monitor specific aspects of your applications or resources, you can create custom metrics. This involves using the CloudWatch API or AWS SDKs to publish metric data. Custom metrics are essential for tracking application-specific performance indicators or business KPIs.


#### Demonstrating Custom Metric Creation

`1. Install AWS SDK:` If you want to create custom metrics, first ensure that you have the AWS SDK or CLI installed, which allows you to interact with CloudWatch programmatically.

`2. Publish Custom Metrics:` Use the SDK or CLI to publish custom metric data to CloudWatch. You'll need to specify the metric's name, namespace, and dimensions (if applicable).

`3. Set Up Metric Filters:` To enable CloudWatch to process and analyze log data, set up metric filters within CloudWatch Logs. Metric filters extract data and convert it into custom metrics.

`4. Create a Custom Dashboard:` Once you have your custom metrics, create a custom dashboard to visualize and monitor these metrics. Dashboards allow you to create custom views of your data.

Custom metrics give you the flexibility to monitor and respond to specific aspects of your AWS resources and applications that are unique to your use case.


---
## CloudWatch Alarms

CloudWatch Alarms are a powerful feature that allows you to monitor metrics and take automated actions when specific conditions or thresholds are met. Alarms are a proactive way to manage your AWS resources and applications.


#### Concept of CloudWatch Alarms

`- Thresholds:` Alarms are set based on metric thresholds. You define a threshold value, and when the metric crosses that value (e.g., CPU utilization exceeding 90% for five minutes), the alarm triggers.

`- Actions:` When an alarm is triggered, you can configure actions to take. These actions can include sending notifications via Amazon SNS, stopping or terminating EC2 instances, invoking AWS Lambda functions, or running Auto Scaling policies.


#### Creating and Configuring Alarms

`1. Select a Metric:` Choose the metric you want to monitor with an alarm. This could be a predefined AWS metric or a custom metric you've created.

`2. Define the Threshold:` Set the threshold value for the metric that will trigger the alarm.

`3. Specify Actions:` Define the actions to be taken when the alarm is triggered. You can set up notification actions to alert your team or automate responses.

`4. Set Up Additional Alarm Configuration:` Configure optional settings, such as the alarm's name, description, and evaluation period.

`5. Create the Alarm:` Once you've configured the alarm, create it. The alarm will start monitoring the metric immediately.

CloudWatch Alarms ensure that you're proactively alerted to issues and can respond swiftly to maintain the health and performance of your AWS environment.


---
## CloudWatch Dashboards

CloudWatch Dashboards provide a visual way to monitor and customize the presentation of your metrics. Dashboards allow you to create customized views that display the most important data for your monitoring needs.


#### Purpose of CloudWatch Dashboards

`- Customization:` Dashboards enable you to create tailored views of your AWS environment. You can arrange widgets to display specific metrics, alarms, or logs that are relevant to your use case.

`- Real-Time Monitoring:` Dashboards provide real-time visualizations, allowing you to track the health and performance of your AWS resources at a glance.


#### Creating Custom Dashboards

`1. Access the CloudWatch Console:` Log in to the AWS Management Console and navigate to CloudWatch.

`2. Create a New Dashboard:` In the CloudWatch console, select "Dashboards" and then click "Create Dashboard."

`3. Add Widgets:` Customize your dashboard by adding widgets. Widgets can display metrics, alarms, or text/Markdown for documentation.

`4. Configure Widgets:` Each widget can be configured to display specific metrics or logs. You can adjust the time range and customize the widget's appearance.

`5. Save the Dashboard:` Give your dashboard a name and save it. You can also share dashboards with other AWS accounts or make them public.

CloudWatch Dashboards provide a centralized and visual way to monitor the health and performance of your AWS environment, making it easier to identify and respond to issues.


---
## CloudWatch Logs

CloudWatch Logs allows you to collect, store, and analyze log data from your applications, services, and AWS resources. It plays a crucial role in troubleshooting and gaining insights into your system's behavior.


#### How CloudWatch Logs Work

`- Log Groups:` Log data is organized into "log groups," which represent a logical grouping of related log streams. For example, you might have a log group for your application's access logs.

`- Log Streams:` Log streams within a log group are individual sources of log data. Each log stream can represent a different source or instance, such as an EC2 instance or Lambda function.


#### Setting Up Log Groups and Log Streams

`1. Create a Log Group:` In the CloudWatch console, navigate to "Log groups" and create a new log group. Give it a name that reflects the type of logs you'll be collecting.

`2. Configure Log Streams:` Within a log group, you can configure log streams. Log streams are typically automatically created as new log data is ingested. However, you can also create custom log streams if needed.

`3. Publish Log Data:` Use the CloudWatch Logs SDK or AWS CLI to publish log data to the appropriate log stream. Your applications and AWS resources can send log data to CloudWatch Logs.


#### Log Retention Policies

- CloudWatch Logs allows you to define retention policies for log data. This determines how long log data is retained. You can specify retention periods ranging from a few days to indefinitely.

Log data is a valuable source of information for troubleshooting, security analysis, and compliance. By centralizing logs in CloudWatch, you can easily access and analyze this data.


---
## Events and EventBridge in CloudWatch

CloudWatch Events and EventBridge are event-driven monitoring and automation tools that allow you to respond to changes and events within your AWS environment in real-time.


#### Introducing CloudWatch Events and EventBridge

`- Events:` Events are generated by AWS services, custom applications, or third-party sources. These events can signify changes in your AWS environment, such as instance launches, S3 bucket object creations, or CloudTrail log events.

`- Event Rules:` CloudWatch Events uses "rules" to match specific events based on their attributes. You can define rules to capture events that are relevant to your use case.

`- Targets:` When an event matches a rule, you can specify "targets" to define what action should be taken. Targets can include AWS Lambda.

In this part of the training, Cloudwatch metrics, alarms, dashboards, logs and Events & EventBridge are mentioned. In the next part of the training, `Best Practices for CloudWatch` is explained.


# Best Practices for CloudWatch
---

#### 1. Use AWS Identity and Access Management (IAM) for Access Control:

- Implement IAM policies to control access to CloudWatch resources. Follow the principle of least privilege to ensure that users and applications have only the permissions they need to perform their tasks.

#### 2. Enable Multi-Factor Authentication (MFA):

- Enable MFA for your AWS accounts, especially for users with administrative access to CloudWatch and other AWS services. MFA adds an extra layer of security to protect against unauthorized access.

#### 3. Centralize Logging with CloudWatch Logs:

- Use CloudWatch Logs to centralize your application and system logs. This allows for easier monitoring, troubleshooting, and auditing of log data from multiple sources.

#### 4. Implement Log Group and Stream Naming Conventions:

- Adopt a consistent naming convention for log groups and log streams to organize and categorize your log data effectively. This makes it easier to search and filter logs.

#### 5. Enable Log Encryption:

- Enable encryption for your CloudWatch Logs data. You can use server-side encryption with AWS Key Management Service (KMS) to protect log data at rest.

#### 6. Set Retention Policies:

- Define log retention policies based on your compliance and operational requirements. Regularly review and update these policies to manage log storage costs effectively.

#### 7. Monitor and Alarm on Metrics:

- Utilize CloudWatch Metrics and Alarms to proactively monitor the performance and health of your AWS resources and applications. Set up alarms to notify you when thresholds are breached.

#### 8. Create Custom Dashboards:

- Build custom CloudWatch Dashboards to create a visual representation of your most important metrics. Dashboards provide a centralized view of key performance indicators.

#### 9. Use Namespaces and Dimensions:

- When creating custom metrics, use meaningful namespaces and dimensions to categorize and distinguish between metrics. This helps in organizing and querying metric data effectively.

#### 10. Employ Metric Math and Composite Alarms:

- Use Metric Math expressions to derive new metrics from existing ones. Composite Alarms allow you to combine multiple alarms to simplify monitoring of complex scenarios.

#### 11. Optimize Costs:

- Review your CloudWatch usage to optimize costs. Delete unnecessary alarms, reduce high-resolution metric data retention, and adjust logging levels to balance cost and visibility.

#### 12. Automate Actions with CloudWatch Events:

- Leverage CloudWatch Events and EventBridge to automate responses to specific events and changes in your AWS environment. Trigger AWS Lambda functions, Step Functions, or other actions based on events.

#### 13. Set Up Cross-Account Monitoring:

- Use CloudWatch's cross-account and cross-region capabilities to monitor AWS resources and applications in multiple accounts and regions from a central location.

#### 14. Enable Detailed Monitoring for Critical Resources:

- Enable detailed monitoring for critical resources like Amazon EC2 instances when more granular monitoring is required. Keep in mind that this may incur additional costs.

#### 15. Regularly Review and Fine-Tune Alarms:

- Periodically review your CloudWatch Alarms to ensure they are still relevant and effective. Adjust alarm thresholds and actions as needed based on changing usage patterns and requirements.

#### 16. Use CloudWatch Logs Insights:

- Take advantage of CloudWatch Logs Insights to query and analyze log data quickly. It can help identify issues and trends within your logs efficiently.

#### 17. Implement Secure Practices:

- Ensure that all CloudWatch components, including logs and metrics, are subject to secure configuration practices. Keep all components up to date with security patches and updates.

#### 18. Monitor CloudWatch Itself:

- Set up monitoring and alarms for CloudWatch itself to detect and respond to issues with the CloudWatch service.

By following these best practices, you can effectively use AWS CloudWatch to monitor and manage your AWS resources and applications, optimize performance, troubleshoot issues, and ensure the reliability and security of your environment.

In this part of the training, best practices that can be applied for Cloudwatch are mentioned. In the next part of the training, `Benefits of using CloudWatch` is explained.


# Benefits of using CloudWatch
---

As a Blue Team member or Security Operations Center (SOC) analyst, using AWS CloudWatch offers several key benefits for monitoring and enhancing the security of your AWS environment. Here are some benefits with examples:

#### Real-Time Security Visibility:

- Benefit: CloudWatch provides real-time visibility into the security posture of your AWS resources, allowing SOC analysts to detect and respond to security threats promptly.

- Example: You can create CloudWatch Alarms to monitor for unusual spikes in network traffic, indicating a potential Distributed Denial of Service (DDoS) attack. When an alarm triggers, you receive an immediate alert to investigate the issue.

#### Centralized Logging and Analysis:

- Benefit: CloudWatch Logs allows you to centralize log data from various AWS services and applications, making it easier for SOC analysts to analyze security-related events and incidents.

- Example: You can collect VPC Flow Logs, CloudTrail logs, and application logs into CloudWatch Logs. By using CloudWatch Logs Insights, SOC analysts can query these logs to identify security anomalies, such as unauthorized access attempts or changes to security group rules.

#### Automated Threat Detection:

- Benefit: CloudWatch Events and EventBridge enable automated threat detection and response. You can set up rules to trigger actions based on security events or changes in your AWS environment.

- Example: Create an event rule that triggers an AWS Lambda function when CloudTrail logs indicate a potentially malicious API call. The Lambda function can automatically isolate the affected instance or notify the SOC team for further investigation.

#### Custom Security Metrics:

- Benefit: SOC analysts can define custom CloudWatch Metrics to monitor security-related performance indicators that are specific to their organization's security posture.

- Example: Define custom metrics to track the number of failed login attempts, successful login activity, or failed authentication events. By setting alarms on these metrics, you can quickly detect and respond to suspicious login behavior.

#### Incident Response and Forensics:

- Benefit: CloudWatch Logs and Insights support incident response and forensics efforts. SOC analysts can search, filter, and analyze log data to understand the scope and impact of security incidents.

- Example: After detecting a potential security incident, SOC analysts can use CloudWatch Logs Insights to search for related log entries, gather evidence, and determine the extent of the breach, aiding in incident response and post-incident analysis.

#### Secure Configuration Monitoring:

- Benefit: CloudWatch can monitor and alert SOC analysts to changes in AWS configurations, helping to identify potential security vulnerabilities.

- Example: Set up a CloudWatch Event rule to trigger an alert when changes are made to security group rules that expose sensitive ports to the internet. SOC analysts can then review and remediate these security group changes.

#### Cost-Effective Scalability:

- Benefit: CloudWatch is designed to scale with your AWS environment. SOC analysts can monitor and analyze security data across a rapidly changing and expanding cloud infrastructure.

- Example: As your organization's AWS resources grow, CloudWatch seamlessly scales to accommodate increased log volumes and metric data, ensuring that security monitoring remains effective without causing resource constraints.

By leveraging AWS CloudWatch's capabilities, SOC analysts can enhance their ability to monitor, detect, respond to, and mitigate security threats in real-time, strengthening the security posture of their AWS environments.

Let's create a detailed real-world example involving CloudWatch configuration and an attack scenario.


---
## Real-World Scenario: Detecting a Brute-Force SSH Attack with AWS CloudWatch


#### Background

You are a Security Operations Center (SOC) analyst responsible for monitoring the security of an AWS environment for a financial services company. Your organization hosts critical applications and data in the AWS cloud. In this scenario, you'll set up AWS CloudWatch to detect and respond to a brute-force SSH attack.


#### Scenario Details

#### 1. Initial CloudWatch Configuration

- Metric Configuration: Configure a custom CloudWatch metric to track failed SSH login attempts on an Amazon EC2 instance. Use a custom namespace, such as "MyApp/Security," and create a dimension to identify the instance being monitored.

- Alarms: Create a CloudWatch Alarm that triggers when the custom metric crosses a predefined threshold. For example, set the threshold to three failed login attempts within one minute.

- Notification: Configure the alarm to send a notification to the SOC team via Amazon Simple Notification Service (SNS) when triggered.

#### 2. Attack Scenario: Brute-Force SSH Attack

- Attack Description: An attacker is attempting to gain unauthorized access to your EC2 instance by launching a brute-force SSH attack. The attacker is using a script to systematically guess SSH passwords.

- Attack Progress: The attacker starts by attempting to log in using common usernames and various passwords. After several failed login attempts, the attacker successfully guesses the SSH password for the "admin" user.

#### 3. Detection and Response

- CloudWatch Alarm Triggered: When the attacker's brute-force SSH attack crosses the threshold of three failed login attempts within one minute, the CloudWatch Alarm is triggered.

- Notification: CloudWatch sends an immediate notification to the SOC team via SNS, alerting them to the potential security incident.

- Investigation: SOC analysts access CloudWatch Logs Insights to query the SSH login logs for the affected EC2 instance. They identify the IP address of the attacker and gather additional context about the attack, such as the timeframe and the number of failed attempts.

- Immediate Response: Based on the findings, the SOC team takes immediate action. They initiate the following steps:

- Isolate the EC2 instance by modifying its security group rules to restrict incoming SSH traffic.

- Update the SSH keys and credentials for the "admin" user to prevent further unauthorized access.

- Block the IP address of the attacker using AWS Network ACLs or security group rules.

#### 4. Post-Incident Analysis

- Root Cause Analysis: SOC analysts conduct a post-incident analysis using CloudWatch Logs to determine how the attacker gained access. They identify that weak SSH password policies were a contributing factor.

- Mitigation Measures: The SOC team implements measures to prevent future brute-force attacks:

- Enforces strong password policies and encourages multi-factor authentication (MFA).

- Sets up CloudWatch Alarms and Lambda functions to automatically block IP addresses with repeated failed login attempts.

- Conducts security training to educate users about best practices and security awareness.

In this real-world scenario, AWS CloudWatch played a crucial role in detecting and responding to a brute-force SSH attack, allowing the SOC team to take swift action to protect the AWS environment. Additionally, post-incident analysis helped identify weaknesses in security policies and led to proactive mitigation measures.

In this part of the training, the benefits of Cloudwatch are explained with the SSH BruteForce example. In the next part of the training, `CloudWatch Logs Insights` is explained.


# CloudWatch Logs Insights
---

Amazon CloudWatch Logs Insights is an AWS service that enables real-time analysis of log data from various sources. It offers interactive querying using a -like syntax, allowing users to filter, aggregate, and visualize data efficiently. The service provides automatic parsing, seamless integration with CloudWatch, and supports a variety of chart visualizations. CloudWatch Logs Insights is cost-effective as you pay for the queries you run and offers fine-grained access control. It simplifies log analysis, helping users identify patterns, troubleshoot issues, and monitor application performance effectively.


---
## Basic Query Structure

In CloudWatch Logs Insights, you construct queries using a -like query language. The basic structure of a query involves the following components:

#### 1. Selecting Fields:

```txt
fields @timestamp, @message, @fieldName
```

Example:

```txt
fields @timestamp, @message, statusCode
```

Explanation: Specifies the fields you want to include in the query results. Common fields include `@timestamp` for the log event timestamp and `@message` for the log message. You can also include custom fields specific to your log events.

#### 2. Filtering Data:

```txt
filter @fieldName = 'value'
filter @fieldName like 'pattern'
```

Example:

```txt
filter @logStream = 'your-log-stream-name'
filter @message like 'error'
```

Explanation: Filters log events based on specific criteria. You can filter events by exact match (‘=’) or use `like` with wildcards for pattern matching. Filters can be applied to built-in fields (@logGroup, @logStream, etc.) or custom fields in your log events.

#### 3. Sorting Data:

```shell
sort @fieldName desc
```

Example:

```shell
sort @timestamp desc
```

Explanation: Sorts the query results based on a specific field (@timestamp in this case) in ascending (`asc`) or descending (`desc`) order.

#### 4. Limiting Results:

```txt
| limit number
```

Example:

```txt
| limit 50
```

Explanation: Limits the number of results displayed to the specified number (`50` in this case). Useful for preventing large result sets.

Certainly! Advanced log queries in AWS CloudWatch Logs Insights involve utilizing more complex functions, operators, and techniques to gain deeper insights from your log data. Here's a guide to crafting advanced log queries.


---
## Advanced Log Queries

#### 1. Regular Expressions:

- Use `=~` operator to match log fields using regular expressions.

Example:

```txt
filter @message =~ /error|exception/
```

Explanation: Filters log events where the `@message` field matches the regular expression pattern, containing either 'error' or 'exception'.

#### 2. Nested Queries:

- Use subqueries to filter log data based on the results of another query.

Example:

```txt
fields @timestamp, @message
| filter @message like 'error'
| sort @timestamp desc
| limit 10
```

Explanation: In this example, a subquery is used to filter log events containing 'error', and then the outer query sorts and limits the results from the subquery.

#### 3. Mathematical and Comparative Operations:

- Utilize mathematical operators (+, -, *, /) and comparative operators (<, >, <=, >=, ==, !=) for advanced data analysis.

Example:

```txt
fields @timestamp, @responseTime
| stats avg(responseTime) as avgResponseTime
| filter @responseTime > avgResponseTime * 2
```

Explanation: Calculates the average response time and filters log events where `@responseTime` is more than double the calculated average.

#### 4. Data Aggregation and Grouping:

- Aggregate data using functions like `stats` and group log events based on specific fields.

Example:

```txt
fields @timestamp, @logLevel
| stats count(*) by @logLevel
```

Explanation: Counts log events grouped by the `@logLevel` field, providing insights into the distribution of log levels.

#### 5. Time-Based Functions:

- Utilize time-based functions to analyze data over specific time intervals.

Example:

```txt
fields @timestamp, @message
| filter @timestamp > now() - 1d
```

Explanation: Filters log events from the last 24 hours (`1d` represents 1 day) based on the ‘@timestamp’ field.


---
## Examples

#### 1. Security Incident Detection:

Scenario: Detecting Failed Login Attempts

Query:

```txt
fields @timestamp, @message
| filter @message like 'Failed login attempt'
| sort @timestamp desc
| limit 10
```

Explanation: This query filters log events where the message contains 'Failed login attempt'. It helps security teams quickly identify and investigate potential unauthorized access attempts.

#### 2. Application Performance Monitoring:

Scenario: Identifying Slow API Requests

Query:

```txt
fields @timestamp, @requestDuration
| filter @requestType = 'API' and @requestDuration > 500
| sort @timestamp desc
| limit 20
```

Explanation: This query filters log events related to API requests with a duration longer than 500 milliseconds. Monitoring such slow requests can help pinpoint performance bottlenecks in the application.

#### 3. Error Analysis in Microservices Architecture:

Scenario: Analyzing Errors Across Microservices

Query:

```txt
fields @timestamp, @message
| filter @logStream like '/microservices/'
| filter @message like 'error'
| sort @timestamp desc
| limit 15
```

Explanation: In a microservices architecture, logs might be distributed across various streams. This query filters errors from log streams related to microservices, aiding in troubleshooting issues across the architecture.

#### 4. Resource Utilization Monitoring:

Scenario: Monitoring High CPU Utilization on EC2 Instances

Query:

```txt
fields @timestamp, @message
| filter @resourceType = 'EC2' and @metricType = 'CPUUtilization' and @metricValue > 80
| sort @timestamp desc
| limit 10
```

Explanation: This query filters log events related to EC2 instances with CPU utilization exceeding 80%. Monitoring such instances can prevent performance degradation due to resource constraints.

#### 5. Anomaly Detection with Machine Learning:

Scenario: Detecting Unusual Patterns in Access Logs

Query:

```txt
fields @timestamp, @ipAddress
| stats count(*) as requestCount by @ipAddress
| filter requestCount > 100
| sort requestCount desc
| limit 10
```

Explanation: This query aggregates log events by IP address and identifies IP addresses with more than 100 requests. Sudden spikes in request counts might indicate a potential DDoS attack or other abnormal activities.

#### 6. Compliance Monitoring:

Scenario: Monitoring Access to Sensitive Data

Query:

```txt
fields @timestamp, @userName, @filePath
| filter @filePath like '/sensitive-data/'
| sort @timestamp desc
| limit 10
```

Explanation: This query filters log events related to access attempts to files containing sensitive data. Monitoring such access can help ensure compliance with data security policies.

`It's important to customize queries based on specific log formats, fields, and the context of your application or system.`

In this part of the training, what CloudWatch Logs Insights is, basic query structure, advanced log queries and examples are mentioned. In the next part of the training, `CloudWatch Real World Example` is explained.


# CloudWatch Real World Example
---

We have an application running on an EC2 instance, and we've set up CloudWatch to monitor it. First, we’ll look the how do we install awslogs to the EC2. Application hosting on Apache server and log file is an default log path which is "/var/log/apache2/access.log"


---
## Install awslogs to the EC2 instance

Installing AWS CloudWatch Logs agent (awslogs) on an EC2 instance allows you to monitor and store logs centrally in Amazon CloudWatch. Here are the step-by-step instructions to install awslogs using the provided `curl` command:

#### 1. Connect to Your EC2 Instance:

Use SSH to connect to your EC2 instance. Replace `your-instance-ip` with your actual EC2 instance's public IP address.

ssh ec2-user@your-instance-ip

#### 2. Download the awslogs Agent Script:

Use the `curl` command to download the awslogs agent setup script from Amazon S3:

curl https://s3.amazonaws.com/aws-cloudwatch/downloads/latest/awslogs-agent-setup.py -O

#### 3. Run the Setup Script:

Run the downloaded setup script using Python. This script will guide you through the configuration process.

sudo python ./awslogs-agent-setup.py --region us-east-1

`Replace `us-east-1` with your desired AWS region.`


![](images/module-493-009.png)


#### 4. Follow the Configuration Wizard:

The setup script will prompt you for various configuration options. Here's what you might need to configure:

- AWS Access Key ID and Secret Access Key: Provide your AWS credentials with the necessary permissions to create CloudWatch Logs groups and streams.

- Default Region Name: Enter the AWS region where your logs will be sent.

- Default Output Format: Choose an appropriate output format. JSON is a common choice.

- Log File to Ship: Specify the log files you want to ship to CloudWatch Logs. You can specify multiple files and file patterns.

- Log Group Name: Define a name for the log group in CloudWatch Logs.

- Log Stream Name: Optionally, specify a pattern for generating log stream names.


![](images/module-493-008.png)


#### 5. Start and Enable the awslogs Service:

Once the configuration is complete, start and enable the awslogs service to ensure it starts automatically on system boot:

sudo service awslogs start

#### 6. Verify the Installation:

Check the status of the awslogs service to ensure it's running without any errors:

sudo service awslogs status

That's it! AWS CloudWatch Logs agent (awslogs) is now installed and configured on your EC2 instance, and it's shipping logs to the specified CloudWatch Logs group. Make sure to adjust configurations according to your specific use case and security best practices.


![](images/module-493-007.png)


![](images/module-493-006.png)


`Please check` [Quick Start: Install and configure the CloudWatch Logs agent on a running EC2 Linux instance](https://docs.aws.amazon.com/AmazonCloudWatch/latest/logs/QuickStartEC2Instance.html) `documentation for further information.`


---
## Detect SQL Injection with Cloudwatch Logs Insights

You can potentially detect SQL Injection (SQLi) attacks using CloudWatch Logs Insights, but it's important to understand the limitations of log-based detection methods. While log analysis can identify certain patterns indicative of SQL Injection attempts, it might not catch all sophisticated attack techniques.

To detect potential SQL Injection (SQLi) attacks in your Apache access logs using CloudWatch Logs Insights, you would need to create custom log queries that search for specific patterns or keywords indicative of SQL injection attempts. By crafting queries in CloudWatch Logs Insights, you can identify potential security threats within your log data.

1. Go to the AWS Management Console.
2. Navigate to CloudWatch.
3. In the CloudWatch dashboard, click on "Logs" in the navigation pane.
4. Choose the log group containing your Apache access logs.
5. Click on "Logs Insights" in the log group details page.
6. Write your query into the query editor.
7. Click on the "Run query" button to execute the query.

For example, you can write a query like the following to identify potential SQL Injection attacks in Apache access logs:

```txt
fields @timestamp, @message
| filter @message like 
/.*(SELECT|UNION|INSERT|UPDATE|DELETE|FROM|WHERE|DROP|AND|OR).*/
```


![](images/module-493-010.png)


It looks like indicate that our query in CloudWatch Logs Insights matched 121 records out of 746 records scanned. This means that 121 log entries in your Apache access logs contain patterns indicative of potential SQL Injection attempts, based on the query you ran.

If you want to investigate these matched records further, you can analyze the specific log entries to gain more context about the potential SQL Injection attempts. Look for details such as IP addresses, requested URLs, and other parameters in these log entries to understand the nature of the attacks.


---
## Conclusion

In the rapidly evolving landscape of cybersecurity, having a robust Security Operations Center (SOC) is paramount. Our training focused on harnessing the power of Amazon CloudWatch to bolster SOC capabilities, providing real-time insights, proactive monitoring, and efficient incident response. As we conclude this training, it’s evident that CloudWatch stands as a cornerstone in the realm of cloud-based security.


