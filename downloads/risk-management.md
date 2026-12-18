<!-- htb-academy-module: 506 -->

# Introduction to Risk Management
---

There are constant threats to the security of the information assets for which organizations are responsible. It is not realistic to expect organizations to invest in and manage to eliminate all of these threats. This is when "Risk" and "Risk Management" make an entrance.

There are many short and concise definitions of the term “risk”. You can find two definitions below:

- Risk is the likelihood or probability of an event occurring that would have an adverse impact on the organization or system (NIST SP 800).

- Risk is the effect of uncertainty on objectives (ISO 31000)

Risk management is the management of risks that are likely to occur at various levels in a way that will cause the least cost loss to the organization. This statement is already supported by short definitions in important guidelines about the subject.

- `Risk Management` : The program and supporting processes to manage information security risk to organizational operations (including mission, functions, image, reputation), organizational assets, individuals, other organizations, and the Nation (NIST SP 800).

- `Risk Management` : Coordinated activities to direct and control an organization with regard to risk (ISO 31000).

- Risk management is the process of identification, analysis, and acceptance or mitigation of uncertainty in investment decisions (Investopedia).

Risk management is at the core of information security management. In fact, many experts use the phrase "managing information security risks" as the shortest definition of information security management.

Organizations that cannot perform systematic risk management cannot be considered successful in information security management because:

- Risk management prevents corporate information security risks from being overlooked.

- It prevents unnecessary financial loss by ensuring that the right investments are made and the right measures are taken based on the level of risk.

- It ensures that information security risks are converted into reports that can be evaluated by decision-makers such as senior management, rather than complex thoughts and specific conversations of IT and information security teams.

- Risk management also prevents risks from becoming the sole responsibility of the IT and information security team.

In this regard, risk management is one of the topics that information security professionals should become proficient in.

This module provides a step-by-step approach to risk management and methods that can be used in the process.


# Risk Management Terminology
---

## Threat

Threats are potential hazards that can damage information systems or information belonging to organizations or individuals. It must be noted that threats can come in many forms. Cyber-attacks, malware, lack of awareness, or malicious employees are some examples of threats. In addition, factors such as natural disasters that are not caused by an attacker but have the potential to damage information assets are also examples of threats.


---
## Vulnerability

It refers to the open and weak points of information systems or mechanisms that protect information. Vulnerabilities make information systems and information defenseless against threats. As a consequence, vulnerabilities are weaknesses that can be exploited by cyber-attackers and other threat actors.


---
## Safeguard

Safeguard refers to all security measures and controls implemented to protect information systems and data. Examples include authentication, physical protection, backup, training, and awareness activities.


---
## Exposure

It refers to the susceptibility of an entity to a threat. Essentially, it is the answer to the question "What is the worst that could happen?" in response to a threat.


![](images/module-506-001.png)

( `Image Source` : CISSP Official Study Guide)


---
## Attack

Attack refers to the malicious and deliberate attempts by threat agents against an organization's information systems, data or the organization's security infrastructure.

Attacks may include actions by hackers, malware, malicious employees, or other malicious actions of malicious individuals. These actions can compromise the organization's information security and lead to information leaks, data loss, service interruptions or other security breaches.


---
## Breach

The term Breach refers to a situation where an organization's information security measures have failed or are weak. Eventually, it leads to unauthorized access or exposure of the organization's information assets, data leakage as a result of a malicious attack, loss of sensitive information or unauthorized access to systems.


---
## Leakage

Leakage means the dissemination of an organization's information assets in environments accessible to unauthorized individuals. Leakage can be caused by external threat agents or by unaware or malicious employees.

In this section, important terms related to Risk Management have been explained. The next section will cover the topic `Risk Management Framework`.


# Risk Management Framework
---

A systematic approach is essential for successful risk management. The implementation of consistent frameworks (or guidelines with different names) is the only way to achieve this objective. These frameworks can be categorized under 2 different headings.

- International General Risk Management Frameworks

- and Enterprise Risk Management Frameworks.


---
## International General Risk Management Frameworks

Risk management is one of the fundamental aspects of information security. For this reason, organizations such as ISO and NIST, which have developed information security guidelines, have also developed risk management guidelines.

These guidelines are a resource for the effective implementation of risk management in organizations. In many cases, following these frameworks is also recommended by regulatory bodies or experts.

It should be noted, however, that these frameworks are general in nature. Therefore, they cannot specifically define the required implementations of organizations for risk management. Instead, they can only serve as a source of inspiration and broad guidance for "Enterprise Risk Management Frameworks" that must be created for each organization.

Therefore, these frameworks should be viewed as a support for the organization's overall approach and "Enterprise Risk Management Frameworks" rather than as guides that can solve all problems related to risk management.

The most important guidelines in terms of scope of application and effectiveness in "International General Risk Management Frameworks" are listed below.

Institutions and professionals may choose to focus on one of them, depending on their location and the approach of the authorities to which they are subject.


#### NIST Special Publication 800-37

NIST Special Publication 800-37 is a guide published by the United States National Institute of Standards and Technology (NIST) that provides a framework for risk management of federal information systems.

NIST 800-37 provides a risk management framework that consists of the following six phases:

- `Categorizing/Determining Systems` : At this phase, information systems are categorized and determined according to their criticality and sensitivity.

- `Selection` : At this phase, appropriate security controls are selected for the information systems.

- `Implementation` : At this phase, the selected security controls are implemented.

- `Evaluation:` At this phase, the effectiveness of the implemented security controls is evaluated.

- `Authorization` : At this phase, the use of information systems is authorized or denied.

- `Monitoring:` At this phase, information systems are monitored and risks are regularly assessed.

NIST 800-37 is designed to help ensure the security of federal information systems, but can also be used by other organizations.


![](images/module-506-004.png)

( `Image Source` : NIST 800-37 - https://nvlpubs.nist.gov/nistpubs/SpecialPublications/NIST.SP.800-37r2.pdf )


The current version of NIST 800-37 (version 2.0), published in 2018, is freely available on the official NIST website (www.nist.gov).


#### ISO 31000 Risk Management Guidelines

ISO 31000 is a standard published by the International Organization for Standardization (ISO) that addresses risk management as a systematic, integrated and continuous process. This standard is designed to help organizations manage risk to achieve their objectives.

First, the standard defines general principles for enterprise risk management. These principles include the characteristics that each organization should include in its enterprise risk management framework.


![](images/module-506-003.png)

( `Image Source` : ISO 31000:2018)


![](images/module-506-002.png)

( `Image Source` : ISO 31000:2018)


The current version of ISO 31000 is ISO 31000:2018. The current version of the standard is available on the official ISO website ( [www.iso.org](http://www.iso.org) ).


---
## Enterprise Risk Framework

While international risk frameworks are a good source for risk management, they are too general to determine the details of enterprise risk management. In this context, it is essential for reliable risk management that each organization creates a "risk management framework" that is appropriate to its own structure.

It does not matter what the risk management framework document is called. It could be "Risk Management Plan," "Risk Management Procedure," "Risk Management Guide," etc.

The risk management framework should answer the following questions:

- Who has overall responsibility for risk management and who are the supporting personnel?

- What are the steps in the risk assessment process?

- How will departments within the organization, especially IT, be involved in the process? How will the risks of different teams be defined and accumulated?

- How will risks be identified and calculated?

- How will the risk level be determined?

- What are the risk coverage methods? Which method will be used in which situation?

- How will the risk planning process be maintained? How will the senior management be involved?

In this section, risk management frameworks have been explained with examples. In the next section, risk assessment will be discussed step by step: `Risk Assessment Step by Step` .


# Risk Assessment Step By Step
---

A systematic approach to risk assessment is essential to produce solid information security results. Studies that merely discuss risks and their levels in a brainstorming session without any order or system can only be a preliminary preparation for a risk analysis.

This section provides a step-by-step example of a risk assessment process for an organization. The steps given here do not necessarily have to be implemented exactly as given in the section.

Depending on the structure of the organization, these steps may vary.

However, in order to make the theoretical aspect applicable and turn it into a concrete workflow, such a narrative has been realized within the scope of the module.

The following figure summarizes the steps involved.


![](images/module-506-012.png)


---
## Preparation of Risk Assessment

As a part of risk assessment, there are a number of preliminary steps that need to be taken before risk identification and analysis can begin.


#### Consider the Risk Framework

As mentioned in the previous section (Risk Management Framework), an organizational risk framework is essential for systematic risk analysis. The details of this framework can be found in the previous section. Sometimes in organizations, even if this framework is prepared by a unit such as a "risk management team", it cannot be implemented in practice easily. For example, IT units specifically want to do their own analysis quickly instead of thinking about systematic steps. In this case, even if an enterprise risk management framework exists, it is meaningless. If the systematic approach provided by the risk management framework cannot be implemented, it would lead to a chaotic and inefficient risk analysis process.

Therefore, the first important step to systematic risk analysis is to consider the enterprise risk management framework and its application.


#### Identify the Risk Analysis Team

The risk management framework should identify who in the organization will generally perform the risk analysis process and their respective responsibilities.

However, the risk management framework often sets out these responsibilities at the "role" level. It should be noted that more than one person may be assigned to these roles in the organization.

Therefore, when a risk analysis is to be performed, it should be clear which people will actively carry out the operation.


#### Define the Scope

Scoping is one of the priorities in any project (or study) because a project without a clear scope cannot be expected to be completed.

Therefore, the scope of the risk analysis should be defined at the beginning. Examples of scopes can be as follows:

- Risk analysis for all information assets under the responsibility of an organization

- Risk analysis for a new project under development

- Conducting risk analysis for only one or a few of the units of the organization


---
## Risk Identification

After determining the scope of risk, the next step is to identify risks. This is one of the most crucial parts of risk analysis. For risk identification, it is important that the relevant parties come together and reveal all information they have. However, bringing these parties together may not be enough because although people can think of many risks, it might be a challenge to translate those ideas into concrete bullet points.

To overcome this challenge, one can benefit from the following sub-studies and methods.

It should be highlighted that these methods are not mandatory principles for risk identification. An organization must identify risks any way that is possible. However, in all cases, the method (or methods) to be used should be presented within the Enterprise Risk Management framework, even at a basic level.

In order to concretize the process, working and commonly used methods are presented below:


#### Inventory and Grouping of Assets

In order to identify a risk, it is essential for the organization to recognise everything under its name. With this idea, we come across the concept of "asset".

An asset is all the values owned by the organization related to information security. The most basic asset in terms of information security is the information that the organization has.

Examples of information assets can include the following items:

- Personnel Personal Data

- Financial Data

- Customer Data

- Software Source Codes

- Product Design Documents

Assets can be either the information given above or the components where this information is processed or maintained. Servers, computers, UPSs, offices and even people can be considered assets.

For risk analysis, it is not feasible to consider assets one by one and try to identify the risks of each asset. Especially in large organizations, the number of assets can be over numerous. Instead, it is necessary to consider assets with similar characteristics and similar threats as a group. Web servers, file servers, desktop computers can be examples of groups.


![](images/module-506-011.png)


#### Preparing the Threat and Vulnerability List

As you may recall from the definition of risk, information security risks are generally a combination of threats and vulnerabilities.

Therefore, creating a list of threats and vulnerabilities using the studies done in this field and the overall experience of the organization is a very helpful approach to identifying risks.

The following are examples of threat and vulnerability lists.


#### Identifying the Risks

Once you have a list of threats and vulnerabilities, it is relatively easy to identify the risks.

Below are risk definitions derived from threats and vulnerabilities:


![](images/module-506-010.png)


Instead of combining threats and vulnerabilities, these components can be kept separate when expressing risk. What is important is that the methodology used is consistent and understood by the stakeholders who perform the risk analysis and use the results.


![](images/module-506-009.png)


---
## Risk Analysis

Once the risks have been identified and defined, a numerical score should be calculated for each risk.

Basically, the risk score can be obtained by multiplying the probability of the risk occurring by the impact of that risk (if it does occur).

However, different formulas can be used at this point and different approaches can be adopted to determine the "impact" and "probability".

Some of these approaches may be relatively simple, while others may be much more detailed. For this reason, the issue of risk analysis will be discussed in detail in the next section (Risk Calculation Issue).

Note, however, that as part of the risk analysis, risks should be assigned a numerical score, whether using the method described in the next section or an alternative method.


---
## Risk Levelling

According to traditional risk analysis approaches, when risks are calculated, some mathematical scores are expected to be found. Trying to manage the risks according to these scores at the end of each calculation does have its disadvantages. For example;

- It can be confusing to consider each of a large number of risks individually according to their score without grouping them.

- According to the results of the risk analysis, many decision-making parties (especially managers) may find it difficult to evaluate mathematical figures for a high number of risks.

To avoid these problems, risks are grouped into levels under general labels according to their scores.

The grouping will be done depending on the methodology set out in the organization's risk management framework.

Please note that the scores given in the tables below are examples and should be consistent with the organization's risk management framework.


![](images/module-506-008.png)


![](images/module-506-007.png)


---
## Risk Treatment (Risk Mitigation)

Once the risk analysis is complete, the next question is how to analyze the emerging risks. This is because it is not feasible to expect that an organization's measures will completely eliminate all risks. As a result, it is necessary to determine the methods of risk coverage, determine which method will be applied to each group of risks, and then plan actions accordingly.


#### Risk coverage methods

There are various risk coverage options that establish the overall action that can be taken for each group of risks. The following are the most commonly considered risk coverage methods in the studies of risk management:

- `Risk reduction:` Taking the necessary actions to reduce the likelihood and/or impact of a risk. If reduction is chosen as the method of response, it requires an action plan for the risk.

- `Risk Acceptance:` Acceptance of the existence of a risk, but no action is planned. It is especially preferred when the risk is very low or the cost of taking action to address the risk is too high relative to the impact of the risk.

However, even if a risk is accepted, it is not removed from the risk list and the risk continues to be monitored.

- `Risk Transfer:` Shifting responsibility for risk to another stakeholder. A good example of this is when organizations buy "cyber insurance" against cyber attacks. Similarly, companies that promise continuous accessibility to their customers, purchase services from organizations that promise a high level of SLA, and enter into contracts that penalize their suppliers in the event of outages are examples of transfer.

- `Risk Avoidance` : The complete elimination of the source of risk. An example of risk avoidance is when an organization completely disables a platform that has a high probability of being attacked, rather than trying to protect it.


#### Combining the Risk Analysis Results with Risk Coverage Methods

In response to the levels resulting from the risk analysis, a coverage method is determined for each risk group. This method is generally expected to be one of the methods described in the previous section.

However, it is expected that the organization's risk management framework will determine which method to use for which level. Otherwise, evaluating the coverage method for each risk is not a viable approach.


![](images/module-506-006.png)


---
## Risk Owner Determination

Once the risk analysis process is complete, it is expected that an "owner" or "responsible person" will be assigned to the risks, either before or after the method of response is determined.

Risk owners are generally responsible for monitoring the risk and referring it to relevant parties, such as the risk management team or senior management, as appropriate.

Risk owners are typically selected from the line manager, project manager and business owner positions to which the risk is related.

Risk owners are not expected to take on the task of finding the necessary resources for risk actions. Resourcing is the responsibility of the stakeholders who manage the organization's resources, such as the CEO or the board of directors.

The risk officer is expected to trigger and report to these authorities when necessary.


---
## Planning Risk Actions

The coverage method for each risk becomes clear at the risk coverage stage. However, some of the risk coverage methods (mitigation, transfer, avoidance) require actions to be taken against risks.

The actions to be taken against these risks require planning. Planning can be done on a risk basis or by grouping risks under headings.

The plan should answer the following questions:

- What action should be taken?

- Who will be responsible for the action?

- What is the estimated cost of the action?

- What is the target risk level after the action?


#### Determining Security Measures

When planning actions to reduce or eliminate risk, certain measures must be determined and implemented. When selecting these measures, it is important to make choices that are feasible, financially reasonable, and effective.

The following criteria are useful in determining security measures:

- The cost of the measure must be less than the value of the asset.

- The cost of the measure must be less than the benefit of the countermeasure.

- When security measures are in place, the cost to the attacker must be higher in order for the attack to be successful.

- The measure must provide a technically effective solution.

- The measure should be testable and its benefits provable.

- If it is possible, conditional measures should be avoided.


#### Regarding Residual Risks

Risks that are outstanding after action planning and implementation of security controls are considered residual risks.


#### Residual Risk = Total Risk - Control Gaps

This is usually the case when the security controls required to eliminate the risks completely exceed the potential harm from the risk.

Risks should no longer be identified and assessed by the risk management team, but should be presented to senior management. In this way, senior management awareness and approval should be obtained.


---
## Risk Monitoring

After risk analysis and action planning, risks need to be monitored on a regular basis. Checking the completion status of previously planned actions is an important part of risk monitoring, but all risks should be monitored on an ongoing basis. Over time, new events may occur for a risk that was previously analyzed as "low" or "acceptable. These changes may require changes to the level of risk and the actions to be taken in response.

Therefore, the risks should be updated to reflect the current situation at the end of the each risk monitoring process.


![](images/module-506-005.png)

( `Image Source` : https://www.youtube.com/watch?v=uYufFUuTxMA )


The risk monitoring schedule and responsible parties should be determined by the responsible party identified at the beginning of the risk assessment phase according to the enterprise risk framework.

In this part of the training, Risk Assessment Preparation, Risk Identification, Risk Analysis, Risk Leveling, Risk Treatment (Risk Mitigation), Risk Owner Determination, Planning Risk Actions and Risk Monitoring were mentioned and explained. In the next section, `Risk Calculation Issue` will be the main topic.


# Risk Calculation Issue
---

Risk calculation is the first topic that comes to mind when discussing risk analysis and risk management. In fact, parties who do not have sufficient knowledge about risk management may assume that risk management consists only of risk calculation.

It is a fact that risk calculation is crucial for the risk analysis process. Therefore, risk calculation and its details will be discussed separately in this section.

Risk can be calculated using a variety of approaches and methods. The calculation method described in this section is not mandatory for every organization. The purpose of this section is to illustrate the risk calculation process with the examples.


---
## Basic Risk Calculation Formula

There are many possible combinations of calculations that can be used to calculate risk. However, the basic and most commonly used method is to multiply the impact and likelihood values to obtain a result.


#### Risk = Likelihood X Impact

In this formula, the "Likelihood" and "Impact" values have a numerical score as input, and the result is a "Risk Score.


---
## Calculating Likelihood Levels

Likelihood Levels are one of the two inputs to the basic risk formula. The most basic approach to calculating the likelihood of a risk occurring is to refer to statistics and past occurrences of events. Then it is necessary to group the data into different levels and assign a score to each level.

An example of this tiering is shown below:


![](images/module-506-015.png)


---
## Determining the Impact Levels

One of the most fundamental components of the basic risk calculation formula is the "impact" value. Impact can be calculated in terms of the loss that would occur if the risk were to occur and the estimated cost to compensate for it.

A basic table for determining impact is shown below:


![](images/module-506-014.png)


Instead of a general approach to calculating impact levels, a more detailed risk analysis can be achieved by leveling the risk analysis across different specific areas such as finance, reputation, regulatory compliance, and so on. An example of such a leveling table is shown below.


![](images/module-506-013.png)


In the second example, since there is more than one impact parameter, the total impact value must be calculated first. You can take the average of each impact value or choose the maximum value. The important thing here is to find a method that is compatible with the enterprise risk management framework and consistent with the total risk score.

Therefore, the risk calculation formula would be as follows:


#### Risk = Impact X Likelihood


#### Impact = MAX (Financial, Reputational, Operational, Legal/Regulatory)

This part of the module discussed the formulas and components of risk calculation. In the next section, `Quantitative vs. Qualitative Risk Calculation` will be explained.


# Quantitative vs Qualitative Risk Calculation
---

If we look at the narratives and practices in risk analysis, we usually see a narrative like we have seen previously (Risk Calculation Issue).

According to this narrative, certain ranges are defined for likelihood levels (very high, high, moderate, etc.) and impact levels (severe, major, significant, etc.). Similarly, asset value levels are determined, but more comparatively. The data obtained is then used for risk analysis and leveling. When performed in this way, the risk analysis process is called the "qualitative" method.

The "qualitative" method is not clear-cut; however, this does not mean that it is flawed. There are already many examples of successful applications.

On the other hand, there is the "quantitative" method, which is based on clear numbers and analysis based on them.

Quantitative risk analysis measures risk with components that have clear numbers. In this way, the result obtained and the cost of risk also correspond to a clear figure. The results are much more comprehensible for all stakeholders, especially managers. So with this method, organizations can decide much more easily whether or not to make an investment to reduce or eliminate risk.

On the other hand, quantitative risk calculation requires a clear determination of many values, especially asset value. If one or more of these values are not net numbers, the study would fail. Especially in risk impact, dimensions such as reputation are very difficult to quantify.

As a result, it is far from feasible to conduct an entire enterprise-wide risk analysis using only the quantitative risk calculation technique. However, for some specific cases, assets or risk topics, this calculation can be quite useful.

The next section will provide information on the quantitative risk calculation method.


---
## Quantitative Risk Management Definitions

In order to perform a quantitative risk calculation, there are a number of parameters that need to be considered. These parameters are briefly defined below:

- `Asset Value (AV):` The numerical (often monetary) value assigned to an asset.

- `Exposure factor (EP):` Exposure factor is the potential loss rate expected to occur on the asset if a particular threat materializes.

- `Single Loss Expectancy (SLE):` The loss expected to occur in the first materialization of the risk that's associated with the asset.

- `Annualized Rate of Occurrence (ARO):` The probability that a risk will occur in a year.

- `Annualized Loss Expectancy (ALE):` The annual value of the loss resulting from the risk.

- `Total Cost Of Ownership (TCO):` The cost of measures to be taken against risk. It includes all parameters such as initial payment and annual support.

- `The Return on Investment (ROI):` It is the gain obtained when a security measure is applied.

- `SLE = EF x AV`

- `ALE = SLE x ARO`


---
## Quantitative Risk Calculation and Risk Action

The main objective of quantitative risk calculation is to obtain a clear monetary value for the action to be taken against the risk, and to decide whether it's necessary to take action.

The most basic action that can be taken here is to compare the projected annual expectancy for the risk measures with the potential loss due to the risk.

In this context, a decision can be made according to the formula below:

- If `Annualized Loss Expectancy (ALE) > Total Cost Of Ownership (TCO)` action should be taken.

- If `Annualized Loss Expectancy (ALE) > Total Cost Of Ownership (TCO)` , then action should be preferred.


![](images/module-506-017.png)


---
## Example for Quantitative Risk Calculation Parameters


![](images/module-506-016.png)


In this section, the definitions of risk management and how to perform quantitative risk calculation were explained with an example.


# Risk Management
---

<div style="width:100%;display:flex;flex-direction:column;gap:8px;min-height:635px;"><iframe src="https://app.letsdefend.io/gtbiodrbmpsl/quiz/risk-management"style="flex:1;" frameBorder="0" allowfullscreen></iframe></div>


