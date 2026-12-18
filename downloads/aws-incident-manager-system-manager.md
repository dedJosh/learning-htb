<!-- htb-academy-module: 507 -->

# Introduction to AWS Incident Management
---

We will explore AWS incident management to empower our blue team members with the skills and insights needed to effectively handle incidents in AWS environments. Whether it's security breaches, operational disruptions, or other incidents, our ability to manage and mitigate these events defines our resilience and the trust our stakeholders place in us.

This module focuses on two key components: “AWS Systems Manager” and “AWS Incident Manager”, proprietary tools for incident management. These tools are not just additions to our AWS toolset; they are force multipliers that facilitate incident response, enabling us to detect, investigate, and solve problems in an agile manner.

Throughout this module, we will examine how AWS Systems Manager serves as a cornerstone for operational excellence in AWS environments, and we will specifically delve into AWS Incident Manager to understand how it elevates our incident response capabilities.


![](images/module-507-001.png)


In this part of the module, a brief introduction to the module is covered. `What is AWS System Manager` will be explained in the next part of the module.


# What is AWS System Manager?
---

AWS Systems Manager simplifies the management of operational data across multiple AWS services, automating tasks in both AWS and multicloud or hybrid environments. It allows you to group resources logically, enabling you to monitor API activity, configuration changes, notifications, alerts, software inventory, and patch compliance for each resource group. This centralized platform gives you complete visibility and control over your operations, facilitating efficient resource management and enhancing security in both AWS and multicloud or hybrid environments.

Improve your ability to see and manage operations across cloud, on-premises, and edge environments. Cut down on the time it takes to find and fix operational problems. Make sure that your instances meet patching, configuration, and custom policy requirements. Automate the setup and continuous management of your applications and resources.


![](images/module-507-007.png)

( Image Source: https://aws.amazon.com/systems-manager/ )


AWS Systems Manager acts as the central operations center for your AWS applications and resources, consisting of four essential feature groups:


---
## 1. Operations Management

`Explorer` : This feature provides a visual representation of your AWS resources and their configurations, which helps you understand the relationships and dependencies between them.

`OpsCenter` : It serves as a central location for tracking and resolving operational issues. OpsCenter integrates with AWS CloudWatch and other AWS services, streamlining the incident response process.

`Incident Manager` : This feature facilitates a consistent and automated incident resolution process, enabling efficient coordination and communication during incidents.


![](images/module-507-006.png)

( Image Source: https://aws.amazon.com/systems-manager/features/#Incident_Manager )


---
## 2. Application Management

`Application Manager` : A service for creating, versioning, and deploying applications. It helps you define and deploy application configurations, ensuring consistency across your environment.

`AppConfig` : Allows you to create, manage, and quickly deploy application configurations. It helps you keep configurations separate from code, facilitating easier updates.

`Parameter Store` : A secure, hierarchical storage for configuration data management, including plaintext data and sensitive information like passwords.


---
## 3. Change Management

`Automation` : Enables you to create workflows to automate manual tasks, providing consistent and repeatable execution of operational tasks.

`Change Manager` : Helps you plan, track, and execute changes to your infrastructure. It provides a centralized view of changes and their approval status.

`Maintenance Windows` : Allows you to define a schedule for when operational tasks, such as patching, can be performed on your resources.


---
## 4. Node Management

`Fleet Manager` : Provides a simplified way to view and manage your instances at scale, allowing you to perform tasks such as system inventory, monitoring, and troubleshooting.

`Session Manager` : Offers secure and auditable instance management without the need for SSH/RDP access. You can manage instances through an interactive, browser-based shell.

`Patch Manager` : Automates the process of patching your instances with the latest security updates, making it easier to maintain a secure and compliant environment.

These features collectively contribute to effective management, monitoring, and automation of AWS resources across various aspects of your infrastructure.


---
## Contribution to Security and Compliance


#### Security

By automating tasks like patch management and enforcing configurations, Systems Manager helps improve the security posture of your AWS environment. Timely patching and consistent configurations reduce the attack surface and mitigate potential security threats.


#### Compliance

Systems Manager contributes to compliance by providing a centralized view of your system configurations and patch compliance status. This visibility simplifies the process of demonstrating adherence to security and regulatory requirements.


#### Auditability

With features like Automation Runbooks and Session Manager, Systems Manager enhances auditability by providing detailed logs and records of changes made to instances. This is crucial for tracking system changes and meeting compliance standards.

For investigating all of the features please check the [official](https://aws.amazon.com/systems-manager/features/?pg=ln&sec=hs) document.

In summary, AWS Systems Manager is an essential tool for managing and automating operational tasks, improving security, and streamlining compliance in your AWS environment. As we continue our incident management journey, understanding the capabilities of the System Administrator creates a solid foundation for effective incident response.


---
## How to Enable AWS Systems Manager?

Activating AWS Systems Manager requires various steps, and the procedure might differ based on your particular usage scenario and AWS setup. Here's a basic guide to activate AWS Systems Manager:

#### 1. Access AWS Management Console

- Log in to the AWS Management Console

#### 2. Navigate to Systems Manager

- In the AWS Management Console, go to the "Services" dropdown and select "Systems Manager" under the "Management & Governance" section.

`Note` : With your Amazon AWS account, you can access the section where these operations are performed at the URL below.

`URL` : https://us-east-1.console.aws.amazon.com/systems-manager/


![](images/module-507-005.png)


Or use search bar


![](images/module-507-004.png)


#### 3. Check IAM Permissions

- Ensure that your IAM (Identity and Access Management) user or role has the necessary permissions to use AWS Systems Manager. At a minimum, the IAM entity should have the “AmazonSSMFullAccess” or the specific permissions required for the Systems Manager features you intend to use.

#### 4. Verify AWS Region

- Confirm that you are working in the correct AWS region where you want to enable Systems Manager. The region selection is in the upper-right corner of the AWS Management Console.


![](images/module-507-003.png)


#### 5. Click Get Started and Enable Systems Manager

- Once in the Systems Manager console, you may see a welcome page or an option to "Get Started." Follow any prompts or navigate to the specific Systems Manager feature you want to use. (For this training Incident Manager only feature that we’ll use.)


![](images/module-507-002.png)


#### 6. Setup Systems Manager Agent (SSM Agent) on Instances

- If you plan to manage on-premises servers or EC2 instances, ensure that the Systems Manager Agent (SSM Agent) is installed and running on those instances. This agent facilitates communication between your instances and Systems Manager.

#### 7. Configure Systems Manager Features

- Depending on your use case, configure the specific Systems Manager features you want to use, such as Automation, Patch Manager, or Run Command.

`Note` : Always refer to the AWS documentation for the most up-to-date and detailed information.

In this part of the module, it is explained what AWS Systems Manager is, its features and how to enable it. `AWS Incident Manager` will be explained in the next part of the module.


# AWS Incident Manager
---

Impactful incidents can disrupt and degrade the performance of applications hosted on AWS. “AWS Incident Manager”, a vital feature of AWS Systems Manager, is specifically designed to assist in mitigating and recovering from such incidents.

In the AWS context, an incident refers to any unexpected disruption or deterioration in service quality that could have a significant impact on business operations. Therefore, it is crucial for organizations to develop a response strategy to efficiently manage and recover from incidents promptly, while also implementing measures to prevent future occurrences.

Incident Manager helps to decrease the time it takes to solve incidents by:

- Providing automated plans to effectively involve the people responsible for handling incidents.

- Giving relevant troubleshooting information.

- Allowing automated response actions through predefined Automation runbooks.

- Offering ways to work together and communicate with all parties involved.

The features and processes included in Incident Manager are based on the best practices for incident response that Amazon has been improving since it started. Additionally, Incident Manager smoothly connects with important AWS services like Amazon CloudWatch, AWS CloudTrail, AWS Systems Manager, and Amazon EventBridge.


![](images/module-507-010.png)


---
## Key Components and Features

This segment outlines the primary components and features within Incident Manager that facilitate the establishment of comprehensive incident response plans.


#### Response Plan

- Functions as a model that shows important parts during an incident.

- Contains information like who should respond, the automatic response to reduce the incident, and the chosen tool for communication and automatic notifications.


#### Incident Detection

- Customizable Amazon CloudWatch alarms and Amazon EventBridge events make problems when things go wrong with AWS resources.


#### Runbook Automation Support

- Start Automation Runbooks in Incident Manager for automatic replies, providing clear steps to the first responders.


#### Engagement and Escalation

- Engagement plans show who to tell when something happens and make sure important people know about it and get involved.


#### On-call Schedules

- Involves taking turns with as many as 30 people to make sure there is always someone available.

- Used in plans for when things get more serious to decide who gets contacted when there's a problem that needs immediate attention.


#### Active Collaboration

- The people who respond to incidents use AWS Chatbot to communicate in chat channels like Slack, Microsoft Teams, or Amazon Chime. This allows them to talk directly, get automatic notifications, and in Slack and Microsoft Teams, carry out certain Incident Manager CLI operations.


#### Incident Diagnosis

- In the Incident Manager, people who respond to problems can see the latest information while things are happening. When the information changes, they make new tasks and fix things using Automation runbooks.


#### Post-Incident Analysis

- After an incident is resolved, a review is done to find ways to improve how incidents are handled, such as how quickly they are detected and resolved.

- This review helps to figure out the main reasons for the incidents, and the Incident Manager suggests things to do to make incident response better.


![](images/module-507-009.png)

(Image Source: aws.amazon.com )


---
## Benefits of Using Incident Manager

Learn about how Incident Manager can help with detecting and responding to incidents. This part shows the good things that happen in a company when they use an Incident Manager response plan.

Incident Manager is a tool that automatically creates incidents based on Amazon CloudWatch alarms and EventBridge events in response to unplanned interruptions or reductions in service quality. CloudWatch alarms detect changes to metrics, while EventBridge events result from specified changes in an environment, application, or service. Actions for incident creation and the appropriate response plan can be specified during alarm or event configuration.

Incident Manager enables the automatic collection and tracking of incident-related metrics through CloudWatch metrics. In addition to the metrics generated by CloudWatch alarms at incident creation, real-time manual addition of metrics provides extra context and data for responders.

The Incident Manager incident timeline is used to chronologically display points of interest. Responders can contribute to the timeline by adding custom events describing their actions. Automated points of interest include incident creation, metric reporting, responder engagement, and successful completion of runbook steps.

Incident Manager brings together incident responders through contacts, on-call schedules, escalation plans, and chat channels. Individual contacts, along with their preferences (email, SMS, or voice), are defined directly in Incident Manager. On-call schedule rotations, which include added contacts, determine responder engagement during specific periods. Defined contacts and on-call schedules contribute to the creation of escalation plans, ensuring the engagement of necessary responders at the right time during an incident.

Utilizing an AWS Chatbot client configured for Slack, Microsoft Teams, or Amazon Chime, responders can collaborate in their preferred chat channels, interacting directly with the incident and each other. Incident Manager displays real-time actions of incident responders in the chat channel, providing context to all involved.

Incident Manager's Automation runbooks enable responders to focus on critical tasks for incident resolution. These runbooks, predefined series of actions, combine automated and manual steps as needed, allowing responders to concentrate on analyzing and responding to impact.

Post-incident analysis in Incident Manager supports iterative learning and improvement of runbooks, response plans, and metrics, helping to prevent future incidents and downtime. It enables the development of more robust response plans and the implementation of changes across applications, thus preventing future incidents.


![](images/module-507-008.png)

(Image Source: https://docs.aws.amazon.com/ )


---
## AWS Incident Manager Use Cases


#### Security Incidents

`Situation` : When a security breach occurs in an AWS environment, potentially exposing sensitive data, Incident Manager can automatically trigger response plans. It notifies security teams via SMS and phone calls, executes runbooks from AWS Systems Manager to isolate affected resources, and initiates investigation processes. This swift and automated response helps contain the security incident and minimizes the impact on data integrity.


#### Operational Incidents

`Situation` : If there's an unexpected surge in traffic causing performance degradation in an application, AWS Incident Manager can respond to CloudWatch alarms triggered by performance metrics. It engages the operations team through designated chat channels using AWS Chatbot, and runbooks are executed to scale resources horizontally. This ensures a prompt response to operational issues, reducing downtime and maintaining a positive user experience.


#### Compliance-Related Incidents

`Situation` : In cases where an AWS environment must adhere to specific compliance standards and an audit identifies configuration drift, Incident Manager can automatically respond to compliance-related alarms. It notifies the compliance team through integrated communication channels and executes runbooks to remediate the configuration drift, ensuring compliance is maintained. This proactive approach to compliance incidents helps organizations avoid penalties and maintain a secure posture.


#### Infrastructure Failures

`Situation` : When critical infrastructure components experience failures, impacting the overall availability of services, Incident Manager can respond to AWS Health events or CloudWatch alarms indicating infrastructure issues. It engages the appropriate teams via SMS and phone calls, initiates runbooks to diagnose and resolve the failures, and provides real-time updates through designated chat channels. This rapid and automated response minimizes downtime and accelerates the recovery of affected services.


#### Collaborative Incident Response

`Situation` : Incidents that require collaboration among multiple teams, including development, operations, and security, are effectively managed with Incident Manager. It serves as a centralized hub for collaboration, integrating with AWS Chatbot to notify teams and providing a unified interface for incident tracking through OpsCenter. This collaborative approach ensures that all stakeholders have real-time visibility into incident details, facilitating coordinated efforts and faster resolution.


#### Post-Incident Analysis and Improvement

`Situation` : After resolving an incident, organizations aim to analyze the root cause and implement improvements. Incident Manager suggests post-incident actions, such as automating specific runbook steps or adding new alarms based on best practices. This continuous improvement cycle enhances the overall incident response process, making it more resilient and adaptive to evolving challenges.

In each of these scenarios, AWS Incident Manager demonstrates its versatility and effectiveness in automating responses, improving collaboration, and facilitating a structured approach to incident resolution in AWS environments. The service's ability to integrate with various AWS components ensures a comprehensive and cohesive incident response strategy.

In this part of the module, what AWS Incident Manager is, its features, benefits and use cases are mentioned. `AWS Incident Manager Real-World Example` will be explained in the next part of the module.


# AWS Incident Manager Real-World Example
---

## Responding to a Security Incident with AWS Incident Manager

`Situation` : A company is hosting a website on AWS, and the security team has set up monitoring using CloudWatch Alarms to identify unusual access patterns. One day, an alarm is triggered, indicating a potential security breach.


---
## Setup


#### CloudWatch Alarm Configuration

A CloudWatch Alarm is arranged to monitor access logs for the website. The alarm is programmed to activate when it detects an abnormal number of failed login attempts.


#### Configuration of AWS Incident Manager

An incident response plan is formulated in AWS Incident Manager, outlining the actions to be taken when the CloudWatch Alarm is triggered. This plan includes informing the security team via SMS and initiating an AWS Systems Manager Automation runbook to isolate the compromised resources.


---
## Generating Alerts


#### Activation of the CloudWatch Alarm

The unusual login attempts trigger the CloudWatch Alarm, signaling a potential security incident.


---
## Execution of Response Workflow


#### Automatic Notification

AWS Incident Manager automatically identifies the CloudWatch Alarm trigger and activates the predefined incident response plan.

The security team is immediately notified via SMS about the security incident.


#### Integration with Chatbot

AWS Incident Manager integrates with AWS Chatbot, connecting the security team to a designated chat channel.

Team members collaborate in real-time, exchanging information and insights about the incident.


#### Runbook Execution

The predefined AWS Systems Manager Automation runbook is executed automatically.

The runbook isolates the compromised resources, preventing further unauthorized access.


#### Tracking Incidents

OpsCenter provides a centralized interface for tracking the incident, documenting actions taken, and collaborating on resolution efforts.

Team members have visibility into the incident's status and can communicate efficiently within the OpsCenter console.


---
## Key Learnings and Best Practices


#### Automated Incident Response

Incident Manager's automation capabilities enable a rapid and coordinated response to security incidents. Automation ensures that predefined steps are executed promptly, reducing manual intervention and response time.


#### Collaboration and Communication

Integration with AWS Chatbot facilitates real-time collaboration among team members. Communication channels are established quickly, allowing for effective information sharing and decision-making.


#### Predefined Runbooks

Creating and utilizing predefined runbooks within AWS Systems Manager ensures consistency in incident response. Runbooks automate tasks such as isolating compromised resources, following security best practices.


#### OpsCenter for Visibility

OpsCenter provides a centralized and unified view of the incident, helping teams track progress, document actions, and maintain visibility into the incident lifecycle.


#### Continuous Improvement

After resolving the incident, the organization reviews Incident Manager's post-incident recommendations. This could include automating additional steps in the runbook or enhancing monitoring with new alarms.


---
## Sections Learned


#### Proactive Monitoring is Key

Early detection through proactive monitoring, such as CloudWatch Alarms, is crucial for minimizing the impact of security incidents.


#### Collaboration Streamlines Response

Integrating AWS Chatbot ensures that team members collaborate efficiently during incident response, enhancing communication and decision-making.


#### Automation Enhances Speed and Consistency

Automated response plans and runbooks significantly reduce response time and ensure consistent execution of predefined steps.


#### OpsCenter Simplifies Incident Management

Utilizing OpsCenter provides a centralized location for tracking and managing incidents, offering a more streamlined and organized approach to incident resolution.

This example demonstrates how AWS Incident Manager can be a valuable tool in responding to security incidents, underscoring the importance of proactive monitoring, collaboration, and automated incident response workflows. Organizations can adapt these practices to their specific use cases to strengthen their overall incident management strategy in AWS environments.


---
## Real World Example

Navigate to the Incident Response Manager page and select the "Prepare" option.


![](images/module-507-027.png)


We must set up general configurations, provide contact details, establish escalation plans, and define response plans.


![](images/module-507-026.png)


Select the "Set up" option.


![](images/module-507-025.png)


Agree to the terms and conditions, then choose the preferred region.


![](images/module-507-024.png)


Assign a name tag; for this example, designate it as "LetsDefend-Test."


![](images/module-507-023.png)


As you can see from the screen-shot the Incident Response Manager is currently accessible in the “us-east-1” region.


![](images/module-507-022.png)


Select the option to create contact to provide contact details.


![](images/module-507-021.png)


In this instance, designate the Contact Name as "LetsDefendExampleContact."


![](images/module-507-020.png)


Choose a contact channel, such as SMS, Email, or Voice, and input the relevant contact details. Additionally, configure an engagement plan as needed.


![](images/module-507-019.png)


Amazon initiates an SMS to activate the provided phone number.


![](images/module-507-018.jpg)


Once your phone number is activated, proceed to create a response plan by providing a name and title for it.


![](images/module-507-017.png)


Set up engagements.


![](images/module-507-016.png)


The response plan has been successfully created.


![](images/module-507-015.png)


Initiate an incident by clicking the "Start Incident" button on the Incident Manager page.


![](images/module-507-014.png)


![](images/module-507-013.png)


Clicking "Start" will initiate the incident.


![](images/module-507-012.png)


Additionally, notifications are sent to the designated phone via SMS, as configured for notification delivery.


![](images/module-507-011.png)


---
## Conclusion

In summary, the module has provided a comprehensive overview of AWS Incident Manager and its pivotal role in incident response within AWS environments. It has emphasized the need for a robust strategy to address security, operational, and compliance-related incidents. The training has also recognized the role of AWS Systems Manager in managing and automating operational tasks, laying the groundwork for a solid foundation in AWS Cloud management. Moreover, it has focused on the primary goals of AWS Incident Manager, such as facilitating incident resolution, minimizing downtime, and integrating seamlessly with other AWS services.

Additionally, the module has showcased various use cases where AWS Incident Manager proves invaluable, streamlining the incident response process, improving collaboration, and automating critical tasks. The hands-on approach and step-by-step walkthrough have illustrated the service's capabilities in real-world scenarios, emphasizing best practices and sections learned. Overall, AWS Incident Manager emerges as a powerful tool for organizations aiming to fortify their incident response capabilities in the AWS Cloud, positioning it as a key asset in maintaining the resilience and security of cloud-based operations.


