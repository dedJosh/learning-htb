<!-- htb-academy-module: 526 -->

# Introduction to AWS Shield
---

In this module, we’ll look at the AWS Shield. Today, every organization is moving their solutions (Web Applications, APIs) to the cloud environment, and so are the threats against your AWS applications. In this ever-changing environment, understanding and implementing robust defense mechanisms is crucial. Throughout the module, we will delve into the topics briefly outlined below.

#### Overview of AWS Shield

In our introductory segment, we'll unravel the layers of AWS Shield, exploring its fundamental purpose, core functionalities, and pivotal role in fortifying your digital assets against various cyber threats.

#### Setting Up AWS Shield

Whether you're safeguarding EC2 instances, Elastic Load Balancers, or leveraging the cloud's content delivery capabilities through Amazon CloudFront, we'll guide you through the essential configurations and best practices to fortify your defenses.

#### Monitoring and Incident Response

We will dive into the AWS Shield Dashboard – your watchtower against DDoS.

#### Advanced Strategies and Optimization

As we culminate our series, we venture into the realm of advanced AWS Shield features. Discover optimization strategies tailored to the unique characteristics of your applications and gain insights from real-world case studies. Elevate your defense game and fortify your AWS stronghold with sections from the front lines of cybersecurity.


# Overview of AWS Shield
---

## What is DDoS?

A DDoS (Distributed Denial-of-Service attack) is a malicious attempt to disrupt the normal traffic of a website, online service, or network. It's like a digital mob that overwhelms the target with excessive traffic, rendering it unable to function properly. Here's how it works:

#### Imagine a busy restaurant:

Normally, customers come in, order food, and enjoy their meal. In a DDoS attack, it's like thousands of fake customers suddenly flooding a restaurant. Without placing any orders, they occupy tables, congest the kitchen, and prevent real customers from being served. Eventually, the restaurant becomes overwhelmed and stops serving everyone.

#### In the digital world :

The "restaurant" is a website, server, or network.

The "fake customers" are a flood of internet traffic from many different sources.

This traffic can be anything from simple ping requests to complex data packets.

When the target is overwhelmed, it slows down or crashes, preventing legitimate users from accessing it.


---
## How DDOS Works?

`A DDoS attack unfolds in several stages` :


#### Preparation

`1. Building the botnet` : The attacker gathers an army of compromised devices, often through malware infections, exploiting vulnerabilities in IoT devices, or even paying individuals to lend their systems for the attack.

`2. Command and Control` : The attacker sets up a command and control server to issue orders to the botnet. This server tells the compromised devices when and where to launch the attack.


#### The Attack

`1. Triggering the flood` : The command and control server instructs the botnet to bombard the target with traffic. This traffic can take various forms, depending on the attack type:

- `Volume-based attacks` : A massive burst of simple requests overwhelms the target's bandwidth.

- `Protocol attacks` : Malformed or invalid requests exploit vulnerabilities in network protocols to crash the target server.

- `Application-layer attacks` : Complex requests target specific vulnerabilities in web applications to render them inaccessible.

`2. Overwhelming the target` : As the traffic surges, the target's resources become overwhelmed causing legitimate users to experience slowdowns, disconnections, or complete service outages.


#### Outcome

`1. Disruption and damage` : The attack's impact depends on its duration and intensity. It can range from mild inconvenience to significant financial losses and reputational damage.

`2. Mitigation and response` : The target works to filter out attack traffic, mitigate the damage, and identify the attacker.

`Additional factors` :

`Attack vectors` : DDoS attacks can aim at various aspects of the target's infrastructure, including its network, servers, or applications.

`Reflection attacks` : In some cases, attackers use intermediary services to reflect traffic at the target, making it harder to distinguish malicious traffic from legitimate sources.

`Evolving tactics` : Attackers are constantly developing new techniques, so defense systems need to adapt and keep up.


---
## What is AWS Shield?

AWS Shield is a service designed for managed protection against distributed denial of service (DDoS) attacks, ensuring the security of applications hosted on AWS. This service offers active detection and automatic mitigations, effectively reducing application downtime and latency. The advantage lies in its autonomy, eliminating the need for AWS Support to access DDoS protection. AWS Shield is available in two tiers: “Standard” and “Advanced”.


#### AWS Shield Standard

AWS Shield Standard offers automatic protection to all AWS customers at no extra cost. This standard service is designed to defend against common distributed denial of service (DDoS) attacks targeting websites or applications, particularly at the network and transport layers. When AWS Shield Standard is integrated with Amazon CloudFront and Amazon Route 53, it extends comprehensive availability protection, guarding against all known infrastructure attacks, including those at Layer 3 and 4.

For the underlying AWS services, AWS Shield Standard employs continuous network flow monitoring. This involves scrutinizing incoming traffic and utilizing a combination of traffic signatures, anomaly algorithms, and other analysis techniques to detect malicious traffic in real-time. While Shield Standard sets static thresholds for each AWS resource type, it does not offer personalized protection for your applications.

Furthermore, AWS Shield Standard incorporates inline attack mitigation with automated techniques. These techniques are seamlessly integrated into the service, protecting against common and frequently occurring infrastructure attacks. The mitigations are applied in real-time to safeguard AWS services, ensuring there is no noticeable impact on latency. Techniques such as deterministic packet filtering and priority-based traffic shaping are employed to automatically mitigate basic network layer attacks.


#### Shield Advanced

Building upon the network and transport layer protections offered by AWS Shield Standard, Shield Advanced provides additional layers of detection and mitigation against large and sophisticated Distributed Denial of Service (DDoS) attacks. It also delivers near real-time visibility into attacks and seamlessly integrates with AWS Web Application Firewall (WAF).

#### Detection Based on Traffic Patterns

AWS Shield Advanced offers personalized detection based on traffic patterns specific to your protected Elastic IP address, ELB, CloudFront, Global Accelerator, and Route 53 resources.

#### Health-Based Detection

Shield Advanced enhances responsiveness and accuracy in attack detection and mitigation. By defining a health check in Route 53 and associating it with a Shield-protected resource, the service detects attacks impacting application health more rapidly and at lower traffic thresholds. This improves DDoS resilience by preventing false positive notifications.

#### Advanced Attack Mitigation

Shield Advanced deploys sophisticated automatic mitigations for attacks targeting applications running on protected EC2, ELB, CloudFront, Global Accelerator, and Route 53 resources. By employing advanced routing techniques, it automatically enhances mitigation capacity to safeguard against DDoS attacks.

#### Automatic Application Layer DDoS Mitigation

Shield Advanced provides automatic protection against application layer (L7) DDoS events, mitigating them without manual intervention. It can create WAF rules to automatically counter an attack or activate them in count-only mode for a quick response without causing application downtime.

#### Proactive Event Response

With proactive engagement, the SRT contacts you directly when a Route 53 health check associated with your protected resource becomes unhealthy during a DDoS event. This facilitates quicker engagement with experts when your application's availability is affected by a suspected attack.

#### Protection Groups

Shield Advanced enables bundling resources into protection groups, offering a self-service method to customize the scope of detection and mitigation for your application. This improves detection accuracy, reduces false positives, and accelerates mitigation against multiple resources.

#### Visibility and Attack Notification

Shield Advanced provides complete visibility into DDoS attacks, with near real-time notifications through Amazon CloudWatch and detailed diagnostics on the AWS WAF and AWS Shield console or APIs. A summary of prior attacks is also accessible from the console.

#### DDoS Cost Protection

Shield Advanced includes DDoS cost protection, safeguarding against scaling charges resulting from DDoS-related usage spikes on protected EC2, ELB, CloudFront, Global Accelerator, and Route 53 resources.

#### Specialized Support

Customers on Business or Enterprise support plans enjoy 24/7 access to the SRT, providing expertise in triaging incidents, identifying root causes, and applying mitigations during DDoS attacks.

#### Global Availability

Shield Advanced is globally accessible across all CloudFront, Global Accelerator, and Route 53 edge locations, allowing for the protection of web applications hosted anywhere in the world.

#### Centralized Protection Management

AWS Shield Advanced customers can use AWS Firewall Manager to apply Shield Advanced and AWS WAF protections across their entire organization, ensuring uniform application of protections and automating security management.


![](images/module-526-001.png)

(Image Source: https://aws.amazon.com/shield/ )


Please check [this document](https://aws.amazon.com/shield/getting-started/) for more information.

In summary; AWS Shield Standard extends protection to all AWS customers, guarding against common and frequently encountered infrastructure attacks at layers 3 and 4. This includes defenses against SYN/UDP floods, reflection attacks, and others, ensuring the uninterrupted high availability of your applications on the AWS platform. AWS Shield Advanced delivers enhanced protections tailored for applications hosted on secured Amazon EC2, Elastic Load Balancing (ELB), Amazon CloudFront, AWS Global Accelerator, and Route 53 resources, specifically against larger and more sophisticated attacks. With continuous, flow-based monitoring of network traffic and active application monitoring, AWS Shield Advanced provides near real-time notifications for suspected Distributed Denial of Service (DDoS) incidents. Moreover, it employs advanced attack mitigation and routing techniques to automatically counteract attacks. Customers with Business or Enterprise support can further benefit from 24x7 engagement with the Shield Response Team (SRT) for the management and mitigation of application layer DDoS attacks.

The DDoS cost protection for scaling shields your AWS bill against potential spikes in fees attributed to usage increases from protected Amazon EC2, Elastic Load Balancing (ELB), Amazon CloudFront, AWS Global Accelerator, and Amazon Route 53 during a DDoS attack.

We have provided a basic overview of DDoS and AWS Shield. In the next section, we will delve into setting up AWS Shield.


# Setting up AWS Shield
---

AWS Shield is a managed service designed to defend applications on AWS against Distributed Denial of Service (DDoS) attacks. AWS Shield Standard is `automatically enabled` for all AWS customers at no additional cost while AWS Shield Advanced is an optional paid service that provides additional protection against more complex and larger attacks for your applications running on Amazon Elastic Compute Cloud (EC2), Elastic Load Balancing (ELB), Amazon CloudFront, AWS Global Accelerator, and Route 53.

So you don’t need to take any action to set up the AWS Shield Standard version. But for the advanced version, you need to subscribe and it costs $3000 per month.


---
## How to subscribe to AWS Shield Advanced

`Subscribing to AWS Shield Advanced involves a few steps` :


#### Decision and Preparation

`Evaluate your needs` : Assess your DDoS risk and determine whether Shield Advanced's enhanced protection suits your requirements. Consider the complexity of your applications, potential attack targets, and the financial impact of downtime.

`Review pricing` : Review the subscription fee and data transfer usage charges. ($3000 / Monthly)

`Gather resources` : You'll need IAM permissions to enable Shield Advanced and manage protected resources. Ensure you have access to the AWS Management Console and the AWS CLI.


#### Subscription Process

`1. Access the AWS Management Console` : Navigate to the Shield section.


![](images/module-526-004.png)


![](images/module-526-003.png)


`2. Create a subscription` : Click "Subscribe to Shield Advanced".


![](images/module-526-002.png)


`3. Acknowledge service terms` :

- `Pricing` : $3000 / month subscription fee for a consolidated billing family.

- `Pricing` : Data transfer out usage fees for all protected resources.

- `Commitment` : I am committing to a 12-month subscription.

- `Auto-renewal` : Subscription will be auto-renewed after 12 months. However, I can opt out of renewal 30 days prior to the renewal date.

`Important` `:` Once you have subscribed to this service, the only way to unsubscribe is by contacting the support team.


#### Post-Subscription Steps

`1. Protect resources` : Add your desired resources like EC2 instances, Elastic Load Balancers, CloudFront distributions, etc., to your AWS Shield Advanced subscription for protection.

`2. Configure protections` : Tailor application-layer and health-based detections to your specific needs.

`3. Set up SRT contact` : If you opted for Proactive Engagement, provide contact information for your security and technical teams.

`4. Monitoring and notifications` : Set up CloudWatch dashboards and alarms to monitor attack activity and receive alerts.


---
## Additional Resources

- [AWS Shield Advanced documentation](https://docs.aws.amazon.com/waf/latest/developerguide/shield-chapter.htm)

- [Getting started with AWS Shield Advanced video](https://www.youtube.com/watch?v=b1rOUehg4XA%5D(https://www.youtube.com/watch?v=b1rOUehg4XA)

Subscribing to AWS Shield Advanced is a significant decision with associated costs. It's crucial to thoroughly evaluate your needs and configure the service correctly for optimal protection.

We have covered “Setting up AWS Shield” in this section. In the next section, we’ll look at the differences between the Advanced and Standard versions of AWS Shield.


# AWS Shield Standard vs Advanced
---

## Automatic Protection for All AWS Customers

AWS Shield Standard, an integral component of AWS's security ecosystem, offers automatic protection to all AWS customers without additional charges. Tailored to counter common and frequent Distributed Denial of Service (DDoS) attacks targeting websites and applications, it ensures robust defense against prevalent network and transport layer threats.

#### Comprehensive Defense with CloudFront and Route 53

Combining AWS Shield Standard with Amazon CloudFront, Amazon Route 53, Elastic Load Balancer (ELB), and Application Load Balancer (ALB) provides users with comprehensive availability protection against all known infrastructure attacks (Layers 3 and 4). This integrated approach enhances security, safeguarding digital assets from a broad spectrum of threats.

#### Static Threshold DDoS Protection

AWS Shield Standard continuously monitors network traffic, employing traffic signatures, anomaly detection algorithms, and advanced analysis techniques to detect malicious traffic in real-time. While it sets static thresholds for various AWS resource types, it does not offer custom protections tailored to specific applications.

#### Inline Attack Mitigation: Real-Time Defense

Automated mitigation techniques integrated into AWS services provide proactive protection against common infrastructure attacks in real-time. Techniques such as deterministic packet filtering and priority-based traffic shaping ensure resilience and availability without introducing latency.


---
## AWS Shield Advanced

#### Expanded Defense Coverage & Cost Protection

For organizations seeking enhanced security, AWS Shield Advanced goes beyond basic protections. It uses advanced automatic mitigations against attacks targeting EC2, ELB, CloudFront, Global Accelerator, and Route 53 resources. Shield Advanced not only safeguards against service downtime but also provides cost protection for scaling during a DDoS attack.

#### Tailored Detection Based on Traffic Patterns

Shield Advanced offers customized detection based on traffic patterns, enabling the identification of smaller-scale DDoS attacks and application layer threats in real-time.

#### Access to the AWS Shield Response Team (SRT)

Customers with Business or Enterprise support plans gain 24/7 access to the Shield Response Team (SRT), providing expertise in incident triage, root cause identification, and mitigation application.

#### Application Layer DDoS Mitigation & Integration with AWS WAF

Shield Advanced offers automated protection against application layer (L7) DDoS events and integrates with AWS WAF for an extra layer of security, enhancing DDoS mitigation efforts.

#### Historic and Real-Time Attack Log Availability for Incident Analysis

Access to historic and real-time attack logs ensures comprehensive incident analysis, aiding in the identification of attack trends and patterns over time.

#### Centralized Protection Management

AWS Shield Advanced customers can use AWS Firewall Manager to implement protections across the entire organization, ensuring consistent application security.


![](images/module-526-005.png)

(Image Source: https://maturitymodel.security.aws.dev/en/3.-efficient/shield-advanced/ )


---
## Conclusion

The choice between AWS Shield Standard and Shield Advanced depends on an organization's specific security needs and risk profiles. Shield Standard is a cost-effective choice for most businesses, offering essential protection against common DDoS attacks. Shield Advanced is suitable for critical applications requiring advanced, tailored, and real-time DDoS protection.

So, we have explored the differences between the Advanced and Standard versions of Shield. In the next section, we’ll cover `Metrics and Events`.


# AWS Shield Event and Metrics
---

Before proceeding, let's review another critical aspect of AWS Shield. Global activity encompasses Distributed Denial of Service (DDoS) events observed across the entire spectrum of AWS customers. AWS updates this information once per hour, providing a retrospective analysis for the preceding two weeks. Within the console pane, users can visualize these insights, categorized by AWS Region and illustrated on a world heat map. Adjacent to the map, AWS Shield presents a summary that includes details such as the most substantial packet attack, highest bit rate, prevalent attack vector, overall attack count, and the threat level. The threat level gauges the current global activity against AWS's typical observations, with the default threat level set at Normal. AWS dynamically adjusts this value to High in the presence of heightened DDoS activity.


![](images/module-526-008.png)

( Image Source : https://docs.aws.amazon.com/waf/latest/developerguide/ddos-standard-event-visibility.html )


The Global Threat Dashboard extends its utility by offering time-series metrics and allowing users to switch between different time durations. For a historical perspective on noteworthy DDoS attacks, users can personalize the dashboard to display data ranging from the last day to the last two weeks. Time-series metrics furnish a comprehensive view of the largest bit rate, packet rate, or request rate for all events detected by AWS Shield, providing valuable insights into the security landscape for applications hosted on AWS during the selected time window.


---
## AWS Shield Advanced Events

Upon subscribing to AWS Shield Advanced and securing your resources, you unlock enhanced visibility features for those resources. These features include timely notifications of events identified by Shield Advanced, along with supplementary details regarding the detected events and applied mitigations.

AWS Shield conducts a thorough evaluation of traffic directed toward your protected resource across various dimensions. Upon detecting an anomaly, Shield Advanced generates distinct events for each impacted resource.

For comprehensive access to event summaries and intricate details, users can navigate to the Events page within the Shield console. The primary Events page offers a comprehensive overview of both ongoing and past events.

The provided screenshot exemplifies an Events page showcasing a singular active event. This ongoing event is conveniently highlighted in the left navigation pane for quick identification.


![](images/module-526-007.png)

(Image Source: https://docs.aws.amazon.com/waf/latest/developerguide/ddos-events.html )


AWS Shield Advanced may autonomously implement mitigations in response to attacks, depending on the traffic patterns and your configured safeguards. These mitigations serve to shield your resource from an influx of excessive traffic or traffic patterns that align with recognized Distributed Denial of Service (DDoS) attack signatures.

The screenshot below illustrates a sample Events list, showcasing instances where all events have been either mitigated by Shield Advanced or have naturally abated.


![](images/module-526-006.png)

(Image Source: https://docs.aws.amazon.com/waf/latest/developerguide/ddos-events.html )


---
## AWS Shield Advanced Metrics

Shield Advanced publishes Amazon CloudWatch event metrics for all protected resources, enhancing your resource monitoring capabilities. These metrics empower you to establish and configure CloudWatch dashboards and alarms, enabling proactive response to potential threats.


#### Shield Advanced Amazon CloudWatch Metrics

`DDoSDetected` : Indicates the presence of a DDoS event for a specific Amazon Resource Name (ARN). The metric registers a value of 1 during an event and 0 otherwise.

`DDoSAttackBitsPerSecond` : Reflects the volume of bytes observed during a DDoS event for a specific ARN. This metric is exclusive to network and transport layer (Layer 3 or 4) DDoS events, with the unit measured in bits.

`DDoSAttackPacketsPerSecond` : Denotes the number of packets observed during a DDoS event for a specific ARN. Similar to the previous metric, this applies to network and transport layer (Layer 3 or 4) DDoS events, with the unit measured in packets.

`DDoSAttackRequestsPerSecond` : Represents the count of requests observed during a DDoS event for a specific ARN. This metric is specific to application layer (Layer 7) DDoS events, with the unit measured in requests.

If there are no events to report to a CloudWatch metric, Shield Advanced publishes a zero-value metric once per day. This practice ensures that the metric remains active and available for integration into custom CloudWatch alarms and dashboards.

In this session, we explored crucial aspects of AWS Shield, starting with the Global Threat Dashboard, which provides a comprehensive view of DDoS events across AWS customers globally. We discussed how users can access retrospective analysis, visualize insights on a world heat map, and interpret key details such as the most substantial packet attack, highest bit rate, prevalent attack vector, overall attack count, and threat level.

Moving forward, we delved into the enhanced visibility features unlocked with AWS Shield Advanced, including timely notifications, detailed event summaries, and automatic mitigations in response to detected anomalies. We examined the Events page within the Shield console, showcasing ongoing and past events, and highlighted Shield Advanced's capability to autonomously implement mitigations to protect resources from DDoS attacks.

Furthermore, we explored AWS Shield Advanced Metrics published through Amazon CloudWatch, empowering users to monitor protected resources proactively. These metrics, such as “DDoSDetected”, “DDoSAttackBitsPerSecond”, “DDoSAttackPacketsPerSecond”, and “DDoSAttackRequestsPerSecond”, provide valuable insights into DDoS events at different layers.

In conclusion, this session provided a comprehensive overview of AWS Shield's global threat monitoring, advanced features with Shield Advanced, and the utilization of CloudWatch metrics for effective resource monitoring and threat response. Understanding these elements enables organizations to make informed decisions based on their specific security needs and risk profiles.


