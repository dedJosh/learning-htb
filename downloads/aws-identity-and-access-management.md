<!-- htb-academy-module: 509 -->

# Introduction to AWS IAM
---

Welcome to our AWS Identity and Access Management (IAM) module. This program is your gateway to mastering the core of AWS security. Throughout this journey, we'll navigate IAM fundamentals, explore best practices, and engage in hands-on exercises to empower you in managing identities, controlling access, and enforcing security policies within AWS. By delving into IAM principles, practical applications, and real-world scenarios, you'll be equipped to fortify our cloud infrastructure and effectively mitigate potential security risks.


![](images/module-509-001.png)


After completing this module, you'll possess the skills and resources to confidently create, monitor, and strengthen security measures within AWS configurations.


# IAM Basics and Concepts
---

## What is IAM?

AWS IAM (Identity and Access Management) is a service provided by Amazon Web Services (AWS) that enables you to securely manage access to various AWS services and resources. It allows you to control access to particular resources and define the actions that users can take within your AWS environment.

IAM helps you create and manage users, groups, and roles to control access to AWS services and resources.


![](images/module-509-003.png)


Here are the key components and capabilities of IAM:

`Users` : IAM enables you to create and manage individual users within your AWS account. Each user can possess unique security credentials, such as access keys or passwords, along with specific permissions to access AWS resources.

`Groups` : You can organize users into groups to manage their permissions collectively. Groups allow you to assign permissions to multiple users simultaneously, simplifying access management.

`Roles` : “IAM Roles” define a set of permissions that an entity (such as an AWS service, user, or application) can assume. They are helpful for granting temporary access to resources, facilitating secure cross-account access, or enabling applications to access AWS resources without needing access keys.

`Policies` : IAM policies are JSON documents that define permissions. These policies can be attached to users, groups, or roles to specify what actions are allowed or denied on specific AWS resources. Policies follow the least privilege (Security) principle, granting only the necessary permissions required to perform actions.


---
## IAM Workflow


![](images/module-509-002.png)

( Image Source : https://docs.aws.amazon.com/images/IAM/latest/UserGuide/images/intro-diagram%20_policies_800.png )


#### Authentication Process

#### 1. Sign-in Credentials

Human users or applications use sign-in credentials such as usernames and passwords, access keys, temporary security tokens, or other authentication mechanisms to authenticate with AWS.

#### 2. Match to a Principal

AWS authenticates these credentials against a principal entity trusted by the AWS account. This principal can be an IAM user, federated user, IAM role, or even an application with necessary permissions.


#### Authorization Process

#### 1. Request for Access

Once authenticated, the principal makes a request to access specific AWS resources or services.

#### 2. Authorization Check

The service or resource being accessed performs an authorization check to determine if the authenticated principal has the necessary permissions to perform the requested action.

This authorization check involves:

- Checking if the identity is on the list of authorized users for that resource.

- Evaluating policies associated with the authenticated identity (user, role, or federated user) to verify the level of access granted.

- Reviewing other relevant policies in effect that impact access control.


#### Access Decision

Based on the outcome of the authorization check:

- If the policies permit the requested action, access is granted to the resource or service.

- If the policies deny the action or if there's no explicit permission granted, access is denied.


---
## Cross-Account Authorization

Authorization requests can originate not only within the same AWS account but also from other trusted AWS accounts (cross-account access).

Trusted accounts can define roles or permissions to allow access to specific resources, enabling secure sharing of resources between accounts.

This process ensures that authenticated entities are only granted access to the resources for which they have explicit authorization, based on the policies and permissions defined within IAM. It forms the core of secure access control within AWS environments.

IAM allows for granular control over access to AWS services and resources, emphasizing security best practices such as the principle of least privilege. This principle ensures that users and entities have only the permissions necessary for their tasks, minimizing potential security risks.

Overall, AWS IAM serves as a foundational service for managing access control and ensuring the security of your AWS infrastructure and resources.

In this section, we covered IAM basics, and in the next section, we'll delve into "User Management."


# User Management
---

## Create User

Creating a user in AWS IAM involves several steps. Here's a general guide on how to create an IAM user through the AWS Management Console:


#### 1. Access the AWS Management Console

Log in to your AWS account at https://console.aws.amazon.com/ using your credentials.


#### 2. Navigating to IAM

Once logged in, navigate to the IAM service. IAM is typically located in the "Security, Identity & Compliance" section, or you can find it by searching for "IAM" in the AWS Management Console.


![](images/module-509-011.png)


#### 3. Accessing the Users Section

Within the IAM console, select the "Users" option from the left-hand menu.


![](images/module-509-010.png)


#### 4. Creating a New User

Click on the "Add user" or "Create user" button, depending on the console's layout.


![](images/module-509-009.png)


#### 5. User Details

Provide the user details:

`User Details` : Enter the username for the new user.

`Access Type` : Choose between programmatic access (for API access) and AWS Management Console access (for logging in through the console).


![](images/module-509-008.png)


#### 6. Setting Permissions

You can add the user to existing groups with predefined permissions or attach policies directly to grant specific permissions.

During this step, AWS offers options to create new groups or policies.


![](images/module-509-007.png)


![](images/module-509-006.png)


#### 7. Completing the User Creation

Once the user details and permissions are set, review the information, and click on the "Create user" or "Add user" button.


![](images/module-509-005.png)


#### 8. Access Keys (if applicable)

If you select programmatic access, AWS will provide you with an option to create an access key and secret key pair. These are crucial for programmatic access to AWS services via the API or CLI.


#### 9. Accessing User Information

After creation, AWS will display the user details, including the user ARN (Amazon Resource Name) and important information. You can also download the user's credentials if access keys were created.


![](images/module-509-004.png)


---
## User Permissions

The importance of AWS IAM user permissions lies in their significant role in shaping the security and operational landscape of an AWS environment. User permissions determine the actions individuals or systems can perform within AWS services, ensuring a fine-tuned access control strategy.

Adhering to the principle of least privilege, granting users only the essential permissions required for their tasks, organizations enhance security by minimizing the potential impact of security breaches and reducing the attack surface.

Additionally, precise permissions enhance operational efficiency, allowing users to fulfill their responsibilities effectively while preventing unauthorized access or misuse of critical resources.

Overall, user permissions in AWS IAM are a cornerstone in achieving a secure, compliant, and well-managed cloud environment.


---
## What is the principle of least privilege?

The principle of least privilege in AWS IAM revolves around granting users or roles only the minimum permissions essential for their specific tasks or responsibilities.

It ensures that access is finely tailored, limiting users' capabilities to precisely what they need, and minimizing the risk of unauthorized actions, accidental misuse, or potential security breaches. By employing granular permissions, effectively using IAM groups, regularly reviewing and refining access rights, and leveraging AWS tools for fine-grained control, organizations can adhere to this principle. This approach enhances security and mitigates risks within their AWS environments.

Here are all the details you need to know at a basic level for User Management. In the next section, we’ll cover Group and Role Management.


# Group and Role Management
---

## What are AWS IAM User Groups?

IAM user groups in AWS are a means of simplifying and streamlining permission management by grouping IAM users based on shared responsibilities, tasks, or access requirements.

These groups allow for centralized permission assignment, making it easier to manage permissions for multiple users collectively rather than individually.

By associating users with specific groups, administrators can assign common permissions to the entire group at once, reducing the complexity of access management.

AWS IAM user groups offer several benefits:

`Simplified Permission Management:` User groups streamline access control by allowing administrators to assign permissions to a group rather than individual users. This simplifies the management of permissions, especially in scenarios where multiple users require the same level of access.

`Efficiency in Access Assignment:` Instead of assigning permissions to each user separately, assigning permissions to a group ensures that any new user added to that group automatically inherits the group's permissions, reducing administrative overhead.

`Consistency and Uniformity:` User groups enable consistent access across users with similar roles or responsibilities. This ensures that users within a group have uniform permissions, reducing the risk of inconsistent or erroneous access assignments.

`Ease of Maintenance:` Making changes to permissions or access levels becomes more straightforward when applied to a group. Modifying permissions for a group immediately impacts all users within that group, ensuring swift and consistent updates.

`Enhanced Security:` By following the principle of least privilege, user groups allow administrators to assign the minimum required permissions to users based on their roles or functions. This limits the risk of granting excessive access and helps enforce stringent security controls.

`Scalability and Flexibility:` As an organization grows or roles evolve, managing access through user groups offers scalability and flexibility. New users can be easily added to relevant groups, inheriting the necessary permissions without requiring individual permission assignments.


![](images/module-509-016.png)

( Image Source : https://docs.aws.amazon.com/images/IAM/latest/UserGuide/images/Relationship_Between_Entities_Example.diagram.png )


---
## Creating a User Group


#### 1. Access the AWS Management Console

Log in to your AWS account using your credentials.


#### 2. Navigate to IAM

In the AWS Management Console, go to the IAM service.


#### 3. Access the "Groups" Section

From the left-hand menu in IAM, select "User Groups."


![](images/module-509-015.png)


#### 4. Create a New Group

Click on the "Create group" button.


![](images/module-509-014.png)


#### 5. Group Details

`Group Name` : Enter a name for the new IAM group (e.g., "Developers," "Administrators," etc.).

`Attach Policy` : You can attach an existing policy to the group to define its permissions or proceed without attaching a policy initially.

`Review and Create` :

After specifying the group name and policies, review the details to ensure they are accurate.


![](images/module-509-013.png)


#### 6. Create the Group

Click on the "Create group" button to finalize and create the IAM group.


#### 7. Add Users to the Group

Once the group is created, you can add users to it. From the "Groups" section in IAM, select the group you just created and navigate to the "Add users to group" tab. Then, select the users you want to add to this group. Users can be assigned to multiple groups.

You can also add users while creating the group.


![](images/module-509-012.png)


In this section of the module, we've covered the process of creating an AWS IAM User Group. The rest of this topic, `Group and Role Management-2,` will be explored in the next part of the module.


# Group and Role Management - 2
---

## What is an AWS IAM Role?

In AWS IAM, a role is a set of permissions that define what actions an entity (such as an AWS service, user, or application) can perform within your AWS environment. Think of an IAM role as a set of policies that specify what actions are allowed or denied for its assigned entities. Roles are not associated directly with users but are assumed by users, applications, or AWS services to temporarily gain permissions and carry out specific tasks, or access resources.

Roles are used to delegate access across different AWS accounts, services, or resources securely. They help manage permissions effectively by following the principle of least privilege, granting only the necessary permissions required for a specific task or service.

For example, you can create an IAM role that allows an AWS Lambda function to access an S3 bucket, or you can create a role that permits an EC2 instance to manage resources within an AWS account.

Roles facilitate secure access management and enable various entities within AWS to perform tasks or access resources without the need to share long-term credentials, enhancing security and reducing potential risks associated with excessive access or credential exposure.


---
## Common Scenarios


#### Cross-Account Access

`Use Case` : An organization ("Account A") has separate AWS accounts for development and production purposes. The development team, operating in the development account, requires access to specific resources (e.g., S3 buckets) within the production account for testing purposes. However, direct access with long-term credentials is not preferred due to security concerns.

#### Solution with IAM Roles:

#### 1. Setup in Production Account (Account B)

In the production account, create an IAM role (e.g., "DevTeamRole") with permissions allowing read-only access to the required S3 buckets.

Define a trust policy for this role that specifies the development account (Account A) as a trusted entity, allowing roles from Account A to assume this role.

#### 2. Assuming the Role from Development Account (Account A)

In the development account, configure IAM roles for the development team users.

Define policies granting the necessary permissions to assume the "DevTeamRole" in the production account.

When users from the development team need access to the production resources, they assume the "DevTeamRole" in the production account through the IAM console, CLI, or SDK.

#### 3. Accessing Production Resources

Once assumed, users temporarily obtain credentials associated with the "DevTeamRole" in the production account.

They can now access the specified S3 buckets or other permitted resources in the production account based on the defined permissions of the assumed role.


#### Application Services Access

`Use Case` : A serverless application running on AWS Lambda needs to access an S3 bucket to process and store data. However, providing long-term access keys within the application for accessing the S3 bucket poses security risks.

#### Solution with IAM Roles:

#### 1. Creating an IAM Role

- Go to the IAM console in your AWS Management Console.

- Select "Roles" and then click on "Create role."

- Choose the service that will use this role (AWS Lambda).

- Click on “Next”.


![](images/module-509-020.png)


Select the AWS-managed policies `AWSLambdaBasicExecutionRole` and `AWSXRayDaemonWriteAccess`, and click on “Next”.


![](images/module-509-019.png)


Enter a Role name and then choose “Create role.”


![](images/module-509-018.png)


#### 2. From the list of IAM roles, choose the role that you just created.


![](images/module-509-017.png)


The trust policy needs to enable Lambda to assume the execution role by including “lambda.amazonaws.com” as a trusted service. To achieve this, access the “Trust Relationships” tab, select “Edit trust policy”, and update the policy with the following content:

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
     "Effect": "Allow",
     "Principal": {
     "Service": "lambda.amazonaws.com"
    },
  "Action": "sts:AssumeRole"
  }
 ]
}
```

If the trust policy is correct you can skip this part.


![](images/module-509-023.png)


Choose “Update policy.”


#### 3. In the Permissions tab, select “Create inline policy.


![](images/module-509-022.png)


#### 4. Choose the JSON tab.


![](images/module-509-021.png)


#### 5. Enter a resource-based IAM policy that grants access to your S3 bucket.

This IAM policy offers access to a particular Amazon S3 bucket specifically for obtaining permissions using the Get action. When accessing objects within the bucket, ensure accurate path specification or utilize a wildcard character ("*").

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "ExampleStmt",
      "Action": [
        "s3:GetObject"
      ],
      "Effect": "Allow",
      "Resource": [
        "arn:aws:s3:::/*"
      ]
    }
  ]
}
```

Replace "arn:aws:s3:::<bucket_name>" with your S3 buckets Amazon Resource Name (ARN).

#### 6. Choose Next.

Enter a name for your policy.

Select “Create policy.”


![](images/module-509-024.png)


#### 7. Set up the IAM role as the execution role for your Lambda functions.

- Access the Lambda console.

- Select your Lambda function.

- Under "Execution role," choose the existing IAM role you created.

- Save your changes.

#### 8. Verify the S3 bucket policy.

The following example IAM S3 bucket policy grants a Lambda execution role access to an S3 bucket.

```json
{
  "Id": "ExamplePolicy",
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "ExampleStmt",
      "Action": [
        "s3:GetObject"
      ],
      "Effect": "Allow",
      "Resource": [
        "arn:aws:s3:::/*"
      ],
      "Principal": {
        "AWS": [
          "arn:aws:iam:::role/Lambda_allow_S3"
        ]
      }
    }
  ]
}
```

After completing these steps, your Lambda function will have the necessary permissions to access the specified Amazon S3 bucket. You can then write code within your Lambda function to interact with the S3 bucket using AWS SDKs or Lambda runtime environments.

That's all for the Group and Role management section. We have covered creating user groups and IAM roles. Now, let's delve into Policy Management.


# Policy Management
---

## What is AWS IAM Policy?

An AWS IAM policy is a set of rules or permissions that define what actions are allowed or denied within an AWS environment. These policies are JSON documents that specify the resources, actions, effects (allow or deny), and optional conditions that determine access permissions for AWS users, groups, or roles.

IAM policies enable fine-grained control over access to AWS services and resources. They follow the principle of least privilege, allowing administrators to grant only the necessary permissions required for users, groups, or roles to perform their tasks or access specific resources.

IAM policies can be attached to IAM identities (users, groups, or roles) and also to AWS resources like S3 buckets, Lambda functions, or EC2 instances. They can be managed and customized to grant or restrict access to various AWS services and API actions based on specific requirements.

These policies can range from granting full administrative access to defining highly granular permissions for specific actions or resources. AWS provides predefined policies that cover common use cases, and administrators can also create custom policies tailored to their organization's needs.


---
## Policy Structure Basics


#### JSON Format

IAM policies are written in JSON format, comprising key-value pairs within curly braces {}.


#### Components

`Version` : Indicates the policy language version (e.g., "Version": "2012-10-17").

`Statement(s)` : Contains an array of individual statements, each defining a specific permission or restriction.

`Effect` : Specifies whether the statement allows ("Allow") or denies ("Deny") access.

`Action` : Describes the AWS service API actions (e.g., s3:GetObject, ec2:DescribeInstances) allowed or denied.

`Resource` : Specifies the AWS resources (e.g., ARNs, resource identifiers) the statement applies to.

`Condition (Optional)` : Allows for specifying additional conditions under which the policy is applicable (e.g., time, IP address).


---
## Example IAM Policy in JSON

Here's a simple example illustrating the structure of an IAM policy in JSON:

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": "s3:GetObject",
      "Resource": "arn:aws:s3:::example-bucket/*"
    },
    {
      "Effect": "Deny",
      "Action": "s3:DeleteObject",
      "Resource": "arn:aws:s3:::example-bucket/confidential-file.txt",
      "Condition": {
        "IpAddress": {
          "aws:SourceIp": "192.168.1.1/32"
        }
      }
    }
  ]
}
```

`Version` : Specifies the policy language version ("2012-10-17").

`Statement 1` : Allows “s3:GetObject” action on all objects within the “example-bucket”.

`Statement 2` : Denies “s3:DeleteObject” action for a specific file (confidential-file.txt) within the bucket, but only if the request doesn't originate from the specified IP address (192.168.1.1).


---
## Policy Types

In AWS IAM, there are primarily three types of policies: “Identity-Based Policies”, “Resource-Based Policies”, and “ACLs (Access Control Lists)”. Each serves a distinct purpose in managing access within the AWS environment.


#### 1. Identity-Based Policies

These policies are attached to IAM identities—users, groups, or roles—and define what actions are allowed or denied when those identities interact with AWS resources.

`Examples` : Managed policies (AWS-defined or custom), inline policies (directly attached to a single user, group, or role), and customer-managed policies.


#### 2. Resource-Based Policies

These policies are attached directly to AWS resources (e.g., S3 buckets, Lambda functions), governing access to those resources.

`Examples` : S3 bucket policies, Lambda resource policies, and SNS topic policies.


#### 3. ACLs (Access Control Lists)

ACLs are legacy mechanisms for controlling access to S3 buckets and objects. They provide a simple way to manage access by defining which AWS accounts can access the resources.

`Examples` : S3 bucket and object ACLs which specify access permissions for individual AWS accounts.


#### Differences and Usage

`Identity-Based Policies` : Used to control access for IAM users, groups, or roles within an account. They define what actions these entities can perform on AWS resources.

`Resource-Based Policies` : Applied directly to AWS resources, allowing external entities to access those resources. For instance, an S3 bucket policy can grant access to users from different accounts or public access.

`ACLs` : Less commonly used than resource-based policies. They manage access control for S3 buckets and objects but are less flexible compared to resource policies.


---
## Creating Policies

Let’s create a custom policy granting permissions for managing EC2 instances.

#### Steps to Create Custom Policies and Attach Them:


#### 1. IAM Console

- Access the IAM Management Console: https://console.aws.amazon.com/iam/

- Select "Policies" from the left-hand menu.

- Click "Create policy."


![](images/module-509-025.png)


#### 2. Write Custom Policy

Here is the policy that we can create:

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": [
        "ec2:DescribeInstances",
        "ec2:StartInstances",
        "ec2:StopInstances",
        "ec2:RebootInstances",
        "ec2:TerminateInstances"
      ],
      "Resource": "*"
    }
  ]
}
```

`Version` : Specifies the policy language version.

`Statement` : Contains an "Allow" statement with various EC2 actions.

- `Actions` : Permits actions such as “DescribeInstances”, “StartInstances”, “StopInstances”, “RebootInstances”, and “TerminateInstances” for EC2 instances.

- `Resource` : The wildcard (*) signifies permission to perform these actions on all EC2 instances.

This policy grants the capability to describe instances and perform lifecycle operations (start, stop, reboot, terminate) on EC2 instances across the entire AWS account. Adjust the actions and resource constraints according to your specific requirements for managing EC2 instances within your AWS environment.

Choose the "JSON" tab and paste your custom policy.


![](images/module-509-029.png)


Copy and paste the policy into the "Policy Editor" and click on “Next”.


![](images/module-509-028.png)


#### 3. Give a name to the policy


![](images/module-509-027.png)


Click on “Create policy”.


![](images/module-509-026.png)


---
## AWS Managed Policies

AWS Managed Policies are predefined sets of permissions created and managed by AWS. These policies are designed to provide commonly needed access permissions for various AWS services and resources, ensuring security best practices and adherence to the principle of least privilege.

Key aspects of AWS-managed policies include:

`1. Managed by AWS:` Created, updated, and managed by AWS itself, these policies ensure alignment with AWS service updates, best practices, and security standards.

`2. Ready-to-Use:` Readily available within the AWS Management Console, these policies cover a wide range of permissions needed for typical scenarios.

`3. Least Privilege Principle:` Follow the principle of least privilege, granting only the necessary permissions required for common use cases without providing unnecessary access.

`4. Granular Permissions:` Offer fine-grained control over access to AWS services and resources by defining actions and resources that can be accessed.


#### Types of Managed Policies

`AWS Managed Policies` : Policies curated and maintained by AWS.

`Customer Managed Policies` : Custom policies created by AWS users to meet specific organizational needs.

`Inline Policies` : Policies attached directly to a single IAM user, group, or role.


#### Examples of AWS Managed Policies

`AmazonS3ReadOnlyAccess` : Provides read-only access to Amazon S3 buckets and objects.

`AmazonEC2FullAccess` : Grants full access to Amazon EC2 resources.

`AmazonDynamoDBReadOnlyAccess` : Allows read-only access to Amazon DynamoDB tables.

These policies offer a convenient way to manage access control within AWS, allowing administrators to assign permissions efficiently without creating policies from scratch. By using AWS Managed Policies, users can adhere to established security best practices and easily apply permissions to IAM entities within their AWS environment.

In this section, we've delved into IAM policy details. In the next section, let's explore Access Keys and Multi-factor Authentication.


# Access Keys and Multi-factor Authentication (MFA)
---

## Access Keys

AWS IAM access keys serve as secure credentials for programmatically accessing AWS services through APIs, command-line tools, and SDKs. Each access key consists of an access key ID and a secret access key.


#### Understanding Access Keys

`Access Key ID` : It's the identifier used to reference the access key and is often embedded within API requests or AWS CLI commands.

`Secret Access Key` : This constitutes the confidential component linked to the access key ID and should be handled with utmost secrecy. It is used to sign requests and authenticate the identity of the requester.


#### Rotating Access Keys

Rotating access keys regularly improves security. AWS recommends key rotation as a security best practice to reduce the risk of unauthorized access. You should generate new IAM access keys no later than 90 days after the previous ones were created.


#### Key Points about Access Keys

`Programmatic Access` : Access keys are used primarily for programmatic access to AWS services and resources. They're commonly utilized by applications, scripts, or tools to programmatically interact with AWS.

`Access Control` : Access keys are linked to an IAM user and inherit the user's permissions. They determine what actions an entity can perform on AWS resources.

`Security Considerations` : The secret access key must be kept confidential and should not be shared or exposed. Treat access keys with the same level of security as a password.

`Rotation` : Regularly rotating access keys is recommended as a security best practice. It involves replacing old keys with new ones to minimize the risk in case of a compromise.

`Limited Lifespan` : Access keys do not expire by default. It's essential to manage their lifecycle by rotating or revoking them when they are no longer in use.


#### Best Practices for Access Keys

`Regular Rotation` : Periodically update access keys to reduce the window of vulnerability in case of exposure.

`Unused Key Deletion` : Remove or deactivate unused access keys to mitigate potential security risks.

`Avoid Hardcoding Keys` : Instead of embedding access keys directly in code, use IAM roles or environment variables for enhanced security.

`Use IAM Roles` : Whenever possible, use IAM roles over access keys for AWS service access, as they provide temporary credentials with automatically rotated keys.

`Access Key Visibility` : Ensure access keys are securely stored and avoid sharing them unnecessarily. Consider using AWS Secrets Manager or Parameter Store for secure key storage.

`MFA for Key Management` : Enforce multi-factor authentication (MFA) for accessing key management operations to add an extra layer of security.

`Monitor Key Usage` : Implement AWS CloudTrail to monitor and log access key usage for auditing and security analysis.

Regularly rotating access keys, ensuring proper key management practices, minimizing exposure, and leveraging IAM roles are crucial steps in maintaining a secure AWS environment while using access keys for programmatic access to AWS resources.


#### Create Access Keys

#### 1. Select user

Choose the user named "lets_defend" from the list under the "User" section.

You can select another user as well.


![](images/module-509-036.png)


#### 2. Access Key Section

In the "Security credentials" tab, scroll down to the "Access keys" section.


![](images/module-509-035.png)


![](images/module-509-034.png)


#### 3. Create Access Key

Click on the "Create access key" and select the “Use Case”.


![](images/module-509-033.png)


#### 4. Add tag

You can add a tag if you want.


![](images/module-509-032.png)


Click on the “Create access key.”

#### 5. Save Access Key Information

Once the access key is generated, note down or download the Access Key ID and Secret Access Key. These are crucial and should be stored securely.


![](images/module-509-031.png)


---
## Multi-factor Authentication (MFA)

Multi-factor Authentication (MFA) is a security measure that adds an extra layer of protection to your AWS account by requiring users to present two or more forms of authentication before gaining access. It combines something the user knows (like a password) with something they have (like a security code from a device) to verify identity.


#### Implementing MFA in AWS

#### 1. MFA Device Options

`Hardware MFA Device` : A physical device that generates authentication codes.

`Virtual MFA Device` : A software-based authenticator app on a smartphone or tablet.

#### 2. Enabling MFA

- Sign in to the AWS Management Console.

- Go to the IAM dashboard.

- Select the IAM user for which you want to enable MFA.

- Navigate to the "Security credentials" tab.

- Under "Multi-factor authentication (MFA)," choose "Manage MFA device."

- Follow the instructions to link the user with an MFA device.


![](images/module-509-030.png)


#### 3. MFA Authentication

After enabling MFA, whenever a user signs in, they will be prompted for their usual credentials (username and password), followed by the MFA code generated by their device.


#### Benefits of MFA

`Enhanced Security` : Provides an additional layer of defense against unauthorized access, even if passwords are compromised.

`Regulatory Compliance` : Often required by industry regulations and compliance standards for secure access control.

`Reduced Risk of Unauthorized Access` : Helps prevent unauthorized users from gaining access to sensitive data and resources.

Enabling MFA for IAM users is a recommended best practice to enhance the security of your AWS account and protect against various threats, including unauthorized access attempts and credential theft.

In conclusion, understanding and implementing secure practices around AWS IAM access keys and Multi-Factor Authentication (MFA) are essential steps in maintaining a robust and resilient security posture for your AWS environment.


