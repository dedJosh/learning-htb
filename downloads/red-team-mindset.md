<!-- htb-academy-module: 542 -->

# What Is Red Teaming?
---

If you are reading this, then you have certainly heard of both red teaming and penetration testing before. You likely have a good idea of what they both are, but could you explain what the difference is? In many ways, they are quite similar, and as a result, people (salespeople and security practitioners alike) confuse the two, leading to situations such as the far too common "network penetration test sold as red teaming". The point of this module is to offer an understanding of `what` red teaming is, `why` it is important, and `how` a red team engagement is run.

## A Crash Course in (Cyber) Risk Management

To understand what red teaming is and how it differs from penetration testing, we will first need to define both. Perhaps the best way to do that is to think in terms of goals, i.e., `what are we trying to achieve with a penetration test/red team engagement?` To answer that, let us first take a step back and discuss `risk`, as well as the broader goal of `cyber risk management`.

#### Define: Risk

The [National Institute of Standards and Technology (NIST)](https://www.nist.gov/) defines:

- `Vulnerability` as a "weakness in an information system, system security procedures, internal controls, or implementation that could be exploited or triggered by a threat source." ([NIST SP 800-53 Rev. 5](https://doi.org/10.6028/NIST.SP.800-53r5#page=450), p. 423)
- `Impact` as "the effect on organizational [operations, assets, or individuals] of a loss of confidentiality, integrity, or availability of information or a system." ([NIST SP 800-53 Rev. 5](https://doi.org/10.6028/NIST.SP.800-53r5#page=431), p. 404)
- `Threat` as "any circumstance or event with the potential to adversely impact organizational [operations, assets, or individuals] via unauthorized access, destruction, disclosure, modification of information, and/or denial of service." ([NIST SP 800-53 Rev. 5](https://doi.org/10.6028/NIST.SP.800-53r5#page=449), p. 422).
- `Threat actor` as "an individual or a group posing a threat." ([NIST SP 800-150](http://dx.doi.org/10.6028/NIST.SP.800-150#page=39), p. 31).
- `Risk` as "a measure of the extent to which an entity is threatened by a potential circumstance or event, and typically is a function of: (i) the adverse impact, or magnitude of harm, that would arise if the circumstance or event occurs; and (ii) the likelihood of occurrence." ([NIST SP 800-53 Rev. 5](https://doi.org/10.6028/NIST.SP.800-53r5#page=441), p. 414).

Imagine we run an online business. Our reputation would suffer if an attacker exploited a SQL injection in our web portal and stole our data. In this example:

- The `vulnerability` would be the SQL injection in our web portal.
- The `impact` would be the damage to our reputation that our data being stolen would have.
- The `threat` would be an attacker gaining unauthorized access to our systems.
- The `threat actor` would be the attacker.
- The `risk` would be a measure of the `likelihood` that the threat is realized, and the severity of the `impact` that would follow.

A useful mnemonic is:

```
Risk = Likelihood x Impact
```

#### Define: Likelihood

How exactly does one calculate the `likelihood` of a threat occurring? There are many factors that should be considered when doing so, and oftentimes, answers are subjective. Consider this: the SQL injection is `one` vulnerability that a threat actor could exploit in order to achieve their goal, but it is by no means the `only` way. A threat actor with enough motivation could break into our office and access the physical server containing our data. For sure, this is not as likely to happen, however it is still a possibility. To calculate likelihood, `all realistically possible ways` of realizing a threat should be considered, as likelihood depends on both the nature of the threat and the vulnerabilities available to exploit it. We can expand the previous mnemonic to account for this:

```
Risk = Likelihood x Impact
 = (Threat x Vulnerabilities) x Impact
```

These two mnemonics, though useful, are not meant to be taken literally (as in literal multiplication). Think of it more along the lines of risk scaling proportionally to these inputs, e.g., a target with `more vulnerabilities` is `more likely` to be exploited.

#### Define: Risk Management

`Risk management`, as defined by NIST, is "the program and supporting processes to manage risk to [operations, assets, and individuals]" ([NIST SP 800-53 Rev. 5](https://doi.org/10.6028/NIST.SP.800-53r5#page=442), p. 415). There are many frameworks that companies may use when establishing their own (cyber) risk management programs, but generally they can be broken down into the following steps:

1. `Plan`: The initial work of deciding what risk management approach the organization will take.
2. `Identify`: Identify cybersecurity risks that affect the organization.
3. `Assess`: Assess identified risks against criteria decided upon in the planning stage.
4. `Respond`: Plan and execute responses to the assessed risks (e.g., [accept, mitigate, remediate, transfer](https://web.archive.org/web/20260129032845/https://www.ibm.com/think/topics/cyber-risk-management)).
5. `Monitor`: Monitor risks over time, and respond accordingly if triggering events occur (e.g., an employee fell victim to a phishing attack; respond by isolating their workstation).

Besides the planning stage, these steps are all meant to be done regularly, as risks posed to an organization constantly change.

![Plan → Identify → Assess → Respond → Monitor, with a feedback loop from Monitor back to Identify.](images/module-542-003.png)

## Tying It All Together

With a basic understanding of cyber risk management, we can discuss how exactly penetration testing and red teaming fit in.

#### Define: Penetration Testing

Penetration testing is defined by NIST as "a specialized type of assessment conducted on systems or individual system components to identify vulnerabilities that could be exploited by adversaries." ([NIST SP 800-53 Rev. 5](https://doi.org/10.6028/NIST.SP.800-53r5#page=120), p. 93). In other words, the goal of a penetration test is to `identify exploitable vulnerabilities`.

If you think about penetration testing in terms of the cyber risk management steps from before:

- `Identify` is performed partially, as a penetration test identifies exploitable vulnerabilities, which feed the organization's identification of risks.
- `Assess` is performed partially, as penetration testers typically rate the severity of identified vulnerabilities using a scoring system like [CVSS](https://www.first.org/cvss). An organization can then take that input into consideration when assessing risks against their own criteria.
- `Respond` is only touched indirectly, as penetration testers do not themselves plan or carry out risk responses. That said, the remediation recommendations they provide are typically used by organizations as inputs when performing this step.
- `Monitor` is untouched, as it is an ongoing organizational function that a test may inform but does not perform.

![Plan → Identify → Assess → Respond → Monitor, with a feedback loop from Monitor to Identify; ‘Penetration testing’ highlights Identify and Assess.](images/module-542-002.png)

#### Define: Red Teaming

As defined by NIST, red team exercises "simulate attempts by adversaries to compromise mission and business functions and provide a comprehensive assessment of the security and privacy posture of systems and organizations. [...] The results from red team exercises can be used by organizations to improve security and privacy awareness and training and to assess control effectiveness." ([NIST SP 800-53 Rev. 5](https://doi.org/10.6028/NIST.SP.800-53r5#page=120), p. 93). In other words, the goal of red teaming is not to identify exploitable vulnerabilities, but to `emulate a realistic threat actor` in order to `train and measure` the effectiveness of the people, processes, and technology used to defend an environment.

Red teaming does not aim to perform any of the cyber risk management steps directly. Instead, it measures how effectively an organization is able to perform them:

- `Respond` and `monitor` are directly tested: when a simulated adversary moves through the environment, does the organization detect the activity, and do its planned responses hold up?
- `Identify` and `assess` are indirectly tested: if the red team succeeds along a given path, it implies the organization failed to identify or properly weigh that risk beforehand. The engagement reveals these gaps as a byproduct, rather than evaluating the organization's risk-identification process directly.

In summary, from the perspective of an organization, penetration testing answers "what could an attacker exploit?" and red teaming answers "if we were attacked, would we notice, and could we respond effectively?"

![Plan → Identify → Assess → Respond → Monitor, with a feedback loop from Monitor to Identify; ‘Penetration testing’ highlights Identify and Assess, and ‘Red teaming’ spans Identify through Monitor.](images/module-542-001.png)

---
## Questions

For each of the following multiple-choice questions, select the single best answer and enter its number (1, 2, 3, or 4) into the answer boxes below.

#### Question 1

A company has spent three years and a large budget building a SOC, deploying EDR, and hiring incident responders. Leadership now wants to know where all of this actually works against a real attacker. Which type of engagement best fits this goal, and why?

1. A red team engagement, because it measures whether their people, processes, and technology can detect and respond to a realistic attack
2. A penetration test, because it will enumerate every exploitable vulnerability in their systems
3. A red team engagement, because its primary goal is to produce a CVSS-scored list of vulnerabilities
4. Either one, since both share the identical goal of identifying exploitable vulnerabilities

#### Question 2

An attacker exploits a misconfigured permission in a company's cloud storage and leaks its customers' personal data, resulting in severe reputational damage. Mapping this to the [NIST risk vocabulary](https://csrc.nist.gov/glossary), which statement is correct?

1. The misconfigured permission is the threat, and the attacker is the vulnerability
2. The misconfigured permission is the vulnerability, and the reputation damage is the impact
3. The reputational damage is the vulnerability, and the data leak is the impact
4. The data leak is the threat actor, and the attacker is the risk

#### Question 3

If an organization's primary goal is to directly identify as many exploitable vulnerabilities as possible to feed into their `identify` risk management process, which assessment type is most appropriate?

1. A continuous red team engagement
2. A penetration test
3. A purple team engagement
4. A zero-knowledge threat simulation


# Roles, Responsibilities, and Relationships
---

## Roles and Responsibilities

An effective red team exercise involves three groups with distinct roles and responsibilities:

- The `red team`, i.e., the simulated adversary
- The `blue team`, i.e., the organization's defenders
- The `white team`, i.e., the observers

#### Red Team

![Three-team diagram: Red team (lead and operators), Blue team (defenders), and White team (lead and other trusted agents).](images/module-542-007.png)

The `red team` is the group of people who play the adversarial role. Their objective is to simulate a realistic attack against the organization in order to test the blue team's detection and response capabilities.

Red teams are commonly external consultants, however some (typically larger) organizations maintain dedicated internal teams. In either case, what matters is the red team's `independence`. A red team should ideally be insulated from the biases and politics of the organization it is testing, so that they can deliver a neutral and accurate assessment. Internal teams can be as effective as external consultants, but that requires independence to be deliberately engineered, e.g., by having the team report outside the chain of command it assesses. The benefit of doing so is having a permanent team with deeper organizational/product-specific knowledge.

A red team is made up of:

- `Red team operators`: the people who execute the actions required to simulate an adversary, including researching and developing tools and exploits, performing OSINT, identifying vulnerabilities, conducting physical assessments, social engineering, etc.
- `Red team lead`: the operator who provides guidance for the rest of the team, is the primary point of contact (POC) for other stakeholders, and is ultimately responsible for the accurate and timely execution of the red team exercise, as well as completion of technical and executive briefings.

Larger teams may have more roles and a more complex hierarchy, as well as operators who specialize in and primarily perform actions within a specific field, such as initial access, social engineering, physical access, malware development, etc.

#### Blue Team

![Three-team diagram with the Blue team highlighted; Red team and White team shown faded.](images/module-542-006.png)

The `blue team` is not a team in the same sense as the other two. Whereas the red and white teams are clearly defined for the duration of the engagement, `blue team` refers to the people in the target organization whose prevention, detection and response capabilities are being tested. These are the organization's defenders: SOC analysts, incident responders, forensics investigators, threat hunters, etc. 

The blue team is `not informed` that a red team exercise is taking place, as the point is to observe their reaction to what they believe is a genuine threat. They are unaware of the red and white teams' existence, therefore they do not knowingly communicate with them. Once the exercise is completed, they are typically informed of the exercise that took place and take part in debriefings and/or purple teaming.

#### White Team

![Three-team diagram with the White team highlighted (white team lead and other trusted agents); Red and Blue teams shown faded.](images/module-542-005.png)

`White team` refers to the group of people in the target organization who are aware of the engagement (aka. `trusted agents`). They observe the actions of both the red and blue teams, resolve problems that arise, and ensure that the exercise does not cause operational issues for the organization. The white team should contain as `few members as possible`, to minimize the chance of information leaking to the blue team. At a minimum, and in some cases, this might be one person, the white team includes:

- `Engagement sponsor`: often a senior executive at the organization (e.g. CISO, CIO, COO), this is whoever authorized and funds the engagement.
- `White team lead`: the primary point of contact for the red team. Someone with a technical understanding of the organization's information systems who can intervene if the red or blue teams risk any real operational harm, confirm whether or not a system is in scope, and assist with deconfliction.

`Deconfliction` is one of the white team's most important responsibilities, and it relies on logging done by the red team. Borrowed from military terminology, deconfliction is the process of attributing observed activity to either the red team or a real adversary. This matters because the two situations demand different responses. Imagine the blue team detects malicious activity on an internal workstation. They are unaware of the exercise, and so they treat it as a real intrusion when responding. The white team sees this and raises a deconfliction request with the red team POC, who checks the red team's activity logs to answer:

- `It was the red team`: The white team now knows the detected activity is part of the exercise and will allow the blue team to continue responding, only stepping in if the blue team is about to take an action that could cause real harm (e.g., wiping a production system).
- `It was not the red team`: In this case, the white team knows that the activity may belong to a real attacker, and depending on severity, this can mean escalating to senior management, and/or pausing the exercise to help the blue team deal with the situation at hand.

In either case, except in extreme situations, the blue team should remain unaware that any of this coordination is going on, as this is a conversation conducted between the white and red teams alone.

#### Purple Teaming

Not to be mistaken as a fourth team, `purple teaming` refers to a collaborative mode of security assessment in which the red and blue teams work together openly. Instead of trying to evade detection, the two sides share information in real-time, e.g., the red team executes a technique, the blue team checks whether their tooling detected it, and together they tune detections on the spot before moving on to the next one. Purple teaming can happen after a red team exercise is completed, or instead of one altogether. In the latter case, it sacrifices realism for a quicker and more direct improvement of defensive capabilities. Purple teaming is a topic we will come back to in a later module.

## Relationships

As touched upon in the teams' definitions above, interactions between the three teams follow defined rules. In terms of relationships:

- `Red - White`: The red and white teams maintain a private channel to communicate progress, to request authorization for techniques, for deconfliction requests, and for decisions to pause or abort the exercise.
- `White - Blue`: The white team observes the blue team, however as the blue team is unaware of the exercise, they do not knowingly communicate back.
- `Red - Blue`: There is no direct contact between the red and blue teams besides the simulated attacks themselves, which the blue team should interpret as real incidents.

![Red team simulates an attack against Blue team (no direct contact) while White team observes; Red and White communicate via a private channel.](images/module-542-004.png)

---
## Questions

For each of the following multiple-choice questions, select the single best answer and enter its number (1, 2, 3, or 4) into the answer boxes below.

#### Question 1

The blue team detects malicious activity and begins responding to what they believe is a real intrusion. The white team raises a deconfliction request, and the red team lead checks the activity logs and confirms the activity was `not` generated by the red team. How should the `white team` respond?

1. Immediately inform the blue team that a red team exercise is underway
2. Ignore it, since only red team activity is relevant during an exercise
3. Instruct the red team to claim the activity as their own to avoid confusion
4. Recognize the activity may belong to a real attacker and, depending on severity, escalate to senior management and/or pause the exercise

#### Question 2

An organization with a limited budget wants the fastest, most direct way to improve its detection rules, and is willing to give up the realism of a covert attack to do so. Which approach fits best?

1. A fully covert red team engagement with no blue team awareness
2. Maintaining strict separation between the red and blue teams, with contact only through simulated attacks
3. Purple teaming run instead of a red team exercise, where the red and blue teams collaborate openly and tune detections on the spot
4. Assigning the blue team to also act as the white team

#### Question 3

Why must an internal red team be deliberately insulated from the organization's standard chain of command?

1. To prevent them from accessing production systems without IT approval
2. To protect the team from organizational biases and politics, ensuring a neutral and accurate assessment
3. To allow them to communicate freely with the blue team during an active operation
4. To ensure they can bypass the Rules of Engagement when testing critical infrastructure


# Tactics, Techniques, and Procedures (TTPs)
---

A red team exercise's value comes from realism. Rather than attacking by any means possible, red team operators simulate real-world threat actors by mimicking their `Tactics, Techniques, and Procedures`. TTPs describe adversarial behavior at three increasing levels of detail:

- `Tactics`: An adversary's high-level goals, e.g., initial access.
- `Techniques`: Descriptions of the general methods used to achieve a tactic, e.g., spearphishing.
- `Procedures`: Specific implementations of a technique, e.g., phishing email carrying a malicious ISO that drops a loader

![TTP tree for Initial access: techniques Phishing (procedures: macro-enabled Office doc emails; email link to ISO payload) and Exploit public-facing application (procedures: Log4Shell CVE‑2021‑44228; React2Shell CVE‑2025‑55182).](images/module-542-008.png)

By reproducing the TTPs used by real-world threat actors, ideally those most likely to target the organization, the blue team's detection and response capabilities are tested against threats they can actually expect to face, as opposed to against a generic attack.

## MITRE ATT&CK®

ATT&CK is a public knowledge base of adversarial tactics and techniques based on real-world observations. It is updated periodically (roughly twice a year), with the latest version ([v19](https://medium.com/mitre-attack/attack-v19-ff329cb65d66)) having been released during the creation of this module.

MITRE maintains three distinct matrices of tactics and techniques for the [Enterprise](https://attack.mitre.org/matrices/enterprise/), [Mobile](https://attack.mitre.org/matrices/mobile/), and [ICS](https://attack.mitre.org/matrices/ics/) domains. In most cases, when you hear someone refer to ATT&CK, they are referring to the Enterprise matrix. In total, this matrix describes 15 tactics, split into more than 200 techniques, and over 450 sub-techniques that are commonly observed in adversaries targeting enterprises.

![MITRE ATT&CK Enterprise Matrix: columns for Reconnaissance, Resource Development, Initial Access, Execution, Persistence, Privilege Escalation, Defense Evasion, Credential Access, Discovery, Lateral Movement, Collection, Command and Control, Exfiltration, and Impact, each listing associated techniques.](images/module-542-010.png)

Every tactic and technique is assigned a unique ID. Tactics follow the `TAxxxx` format, techniques follow `Txxxx`, and sub-techniques follow a `<Parent>.xxx` pattern. For example, within the Enterprise Matrix, the spearphishing attack described earlier would fall under:

- TA0001: [Initial Access](https://attack.mitre.org/tactics/TA0001/)
  - T1566: [Phishing](https://attack.mitre.org/techniques/T1566/)
    - T1566.001: [Spearphishing Attachment](https://attack.mitre.org/techniques/T1566/001/)

The following table lists all 15 tactics included in the enterprise matrix, along with descriptions paraphrased from MITRE and examples of associated techniques/sub-techniques.

| ID | Tactic | Description | Sample techniques |
|---|---|---|---|
| TA0043 | [Reconnaissance](https://attack.mitre.org/tactics/TA0043/) | Techniques that involve adversaries actively or passively gathering information that can be used to support targeting. | Vulnerability scanning, phishing for information, searching social media/code repositories, etc. |
| TA0042 | [Resource Development](https://attack.mitre.org/tactics/TA0042/) | Techniques that involve adversaries creating, purchasing, or compromising/stealing resources that can be used to support targeting. | Acquiring infrastructure, compromising accounts, developing/acquiring malware, etc. |
| TA0001 | [Initial Access](https://attack.mitre.org/tactics/TA0001/) | Techniques that use various entry vectors to gain their initial foothold within a network. | Phishing, supply chain compromise, exploiting public-facing applications, etc. |
| TA0002 | [Execution](https://attack.mitre.org/tactics/TA0002/) | Techniques that result in adversary-controlled code running on a local or remote system. | Creating scheduled tasks, users executing malicious files/PowerShell commands, etc. |
| TA0003 | [Persistence](https://attack.mitre.org/tactics/TA0003/) | Techniques that adversaries use to keep access to systems across restarts, changed credentials, and other interruptions that could cut off their access. | Adding authorized SSH keys, adding scripts that run at logon, creating scheduled tasks, etc. |
| TA0004 | [Privilege Escalation](https://attack.mitre.org/tactics/TA0004/) | Techniques that adversaries use to gain higher-level permissions on a system or network. | Token impersonation, process injection, modification of system processes, etc. |
| TA0005 | [Stealth](https://attack.mitre.org/tactics/TA0005/) | Techniques that reduce the likelihood of detection by blending in with legitimate activity or minimizing observable signals. | PPID spoofing, process hollowing, code obfuscation, etc. |
| TA0112 | [Defense Impairment](https://attack.mitre.org/tactics/TA0112/) | Techniques that degrade, disable, or undermine the effectiveness and trustworthiness of security controls and monitoring mechanisms. | Modifying event logs, disabling anti-virus processes, downgrading system features to vulnerable versions, etc.  |
| TA0006 | [Credential Access](https://attack.mitre.org/tactics/TA0006/) | Techniques for stealing credentials like account names and passwords. | Credential stuffing, evil twin attacks, finding credentials in chat logs, etc. |
| TA0007 | [Discovery](https://attack.mitre.org/tactics/TA0007/) | Techniques an adversary may use to gain knowledge about the system and internal network. | Enumerating accounts, enumerating processes, network sniffing, etc. |
| TA0008 | [Lateral Movement](https://attack.mitre.org/tactics/TA0008/) | Techniques that adversaries use to enter and control remote systems on a network. | Lateral movement via SSH/RDP/WinRM, internal spearphishing, etc. |
| TA0009 | [Collection](https://attack.mitre.org/tactics/TA0009/) | Techniques adversaries may use to gather information and the sources of information that are relevant to following through on the adversary's objectives. | Browser session hijacking, gathering data from network shares/code repositories, capturing screenshots/recordings, etc. |
| TA0011 | [Command and Control](https://attack.mitre.org/tactics/TA0011/) | Techniques that adversaries may use to communicate with systems under their control within a victim network. | Using encrypted channels, using remote desktop software, obfuscating communications, etc. |
| TA0010 | [Exfiltration](https://attack.mitre.org/tactics/TA0010/) | Techniques that adversaries may use to steal data from a victim network. | Exfiltrating data via USB, Bluetooth, C2 channels, text storage sites, etc. |
| TA0040 | [Impact](https://attack.mitre.org/tactics/TA0040/) | Impact consists of techniques that adversaries use to disrupt availability or compromise integrity by manipulating business and operational processes. | Deleting accounts, destroying/encrypting data, corrupting firmware, shutting down systems, etc. |

*Note: Stealth (TA0005) and Defense Impairment (TA0112) were a single tactic called Defense Evasion (TA0005) until ATT&CK v19 (April 2026). You will still see this older tactic referenced throughout the industry.*

#### Two Sides of the Same Coin

While our focus on ATT&CK is primarily from the perspective of a red team, it is equally valuable as a defensive tool. Blue teams can use ATT&CK to measure their detective coverage by mapping rules to technique IDs and can even visualize this with a heatmap over the matrix, using a tool such as MITRE's [ATT&CK Navigator](https://mitre-attack.github.io/attack-navigator/), where each technique is shaded according to how well it is detected, making gaps visibly obvious. Since both red and blue teams reference the same IDs, ATT&CK can be used as a shared language to make collaborative efforts easier.

![Screenshot of the MITRE ATT&CK Enterprise Matrix shown as a color-coded heatmap, with technique intensity and filter/layer/technique controls.](images/module-542-009.png)

#### Groups and Software

Besides tactics and techniques, ATT&CK also tracks `groups` and `software`. `Groups` are tracked threat actors, including advanced persistent threats (APTs), and `software` covers the malware and tools they are known to use. Each group and software entry is mapped to the specific techniques it has been observed using in real-world intrusions. This information can be used by blue teams to stay up-to-date with current threats, and can be used when planning a red team exercise to select a relevant group and toolset to mimic during the simulated attacks.

---
## Questions

For each of the following multiple-choice questions, select the single best answer and enter its number (1, 2, 3, or 4) into the answer boxes below.

#### Question 1

A red team plans to deliver a phishing email that carries a malicious ISO file, which drops a loader onto the victim's machine when mounted. In the language of `TTPs`, this specific implementation is best described as a:

1. Tactic
2. Sub-tactic
3. Technique
4. Procedure

#### Question 2

Why is it highly valuable for a red team to select and emulate the TTPs of specific tracked threat groups (e.g., APTs) rather than using generic, randomized attack methods?

1. It ensures the blue team's capabilities are tested against realistic threats they can actually expect to face in the real world
2. It allows the red team to bypass the Rules of Engagement legally
3. Tracked threat groups only use open-source tooling, which is cheaper for the red team to acquire
4. Generic attack methods can not be mapped to the [MITRE ATT&CK](https://attack.mitre.org/) framework

#### Question 3

According to the [MITRE ATT&CK Enterprise matrix](https://attack.mitre.org/matrices/enterprise/), which `tactic` is described as adversaries attempting to keep access to systems across restarts, changed credentials, or other interruptions?

1. [TA0002: Execution](https://attack.mitre.org/tactics/TA0002/)
2. [TA0003: Persistence](https://attack.mitre.org/tactics/TA0003/)
3. [TA0005: Stealth ](https://attack.mitre.org/tactics/TA0005/)
4. [TA0008: Lateral movement](https://attack.mitre.org/tactics/TA0008/)


# Understanding Red Team Engagements
---

## Motivation

Ask anyone, and they will agree that cybersecurity is important. In practice, however, many organizations do not (or can not) prioritize it. For smaller businesses and startups especially, security products and assessments can seem like an inefficient use of their limited time and money. Faced with a choice between shipping new features and spending several thousand dollars on a penetration test, management will often delay security work for as long as possible. The truth is that a lot of security testing happens not because an organization decided it was valuable, but because they were `required` to do it, usually to comply with regulations.

Penetration testing is mandated by a wide range of regulations/standards that affect organizations across diverse industries. [PCI DSS](https://www.pcisecuritystandards.org/standards/pci-dss/), for example, requires organizations that "store, process, or transmit cardholder data" to undergo regular penetration testing. Red teaming, on the other hand, has been mostly absent from any mandatory regulation up until recently. Nevertheless, organizations have been holding red team engagements for decades. Their reasons for doing so include:

- `Risk reduction`: For highly-targeted organizations (e.g., banks, defense contractors, large technology companies, etc.), the cost of running a red team exercise is much lower than the incident it helps prevent, and so there is obvious value in running red team exercises.
- `Validating investments in security`: Mature organizations that have spent heavily on security products, assessments, and staff may want to test whether they can stop a real attacker or not.
- `Demonstrating trustworthiness`: Organizations whose business model relies heavily on trust (e.g., payment processors, password managers, cloud providers, etc.) may want to demonstrate assessment results to customers.
- `Reacting to a real incident`: In some cases, after an organization is hit by a real attack, leadership becomes interested in finding out what else they may have missed.

#### State of the Regulatory Landscape

As of May 2026, only a handful of frameworks and regulations call for red teaming, or more specifically for `Threat-Led Penetration Testing (TLPT)`, which is essentially a red team engagement scoped and driven by intelligence based on threat actors most likely to target an organization. Notably, these frameworks and regulations are almost entirely concentrated in the `EU and UK financial sector`. Some of the major ones are:

- [CBEST](https://www.bankofengland.co.uk/financial-stability/operational-resilience-of-the-financial-sector/cbest-threat-intelligence-led-assessments-implementation-guide) (UK, 2014): an intelligence-led testing framework introduced by the [Bank of England](https://www.bankofengland.co.uk/). Strongly expected for important UK financial institutions, but technically voluntary.
- [TIBER-EU](https://www.ecb.europa.eu/paym/cyber-resilience/tiber-eu/html/index.en.html) (EU, 2018): a threat intelligence-based ethical red-teaming framework introduced by the [European Central Bank](https://www.ecb.europa.eu/home/html/index.en.html), inspired by CBEST and, similarly, is recommended but not required.
- [DORA](https://www.eiopa.europa.eu/digital-operational-resilience-act-dora_en) (EU, 2025): a recently introduced `regulation` in the EU that `requires` financial entities to complete threat-led penetration tests every three years. TIBER-EU has been updated to align with DORA, so that following it is a recognized way of satisfying DORA's TLPT requirement.

The progression we are seeing is that red teaming is slowly moving from recommendation to regulation, as penetration testing once did. 

## Phases of a Red Team Engagement

Whether mandated by a regulatory framework or driven by internal risk-reduction goals, there is plenty of work to be done before and after the red team exercise itself takes place. An engagement may be best understood in three phases: `preparation`, `testing`, and `closure`.

![Three-step process: Preparation → Testing → Closure.](images/module-542-012.png)

*Note: These phases/names are by no means standardized, and so you will hear them referred to in other ways, or sometimes even split up into smaller phases.*

#### Preparation

Before a single packet may be sent, the exercise must be scoped, authorized, and properly planned out. This phase focuses on establishing legal protections (through NDAs and Letters of Authorization), and on developing the Rules of Engagement (RoE) in collaboration with the white team. The RoE serves as the central contract for the rest of the engagement.

#### Testing

The testing phase is the live execution of the simulated attack. The red team attempts to achieve agreed-upon objectives, and the blue team responds to what it believes is a real adversary. Throughout the testing phase, red team operators must log their activity thoroughly, both to support any deconfliction requests that may come from the white team, as well as to feed their report.

#### Closure

Once testing concludes and the blue team is informed of the exercise, the red team uses their logs to safely reverse changes made to the environment, technical and executive briefings are held, and a comprehensive final report is developed that pairs a chronological account of the exercise with actionable recommendations for the organization.

## Frequency

The security posture of an organization constantly changes as new vulnerabilities are discovered, as defensive staff change, and as the threat landscape evolves. A red team exercise measures an organization's security posture at a specific point in time. How often an organization should hold these exercises, is therefore a real decision to be made. There is no single answer that is correct for every organization, as this depends on risk appetite and resources, but throughout the industry, red team engagements are commonly held `once`, `periodically`, or `continuously`.

![Timeline 2026–2032 showing frequency: continuously (solid bar), periodically (recurring blocks), and once (single block).](images/module-542-011.png)

#### Once

A one-off red team engagement measures an organization's security posture at a specific point in time. An organization that has never gone through a red team exercise before will often start here, before commiting to long-term relationships with a vendor. In the case that an organization is new to red teaming, the red team should lead most of the discussions regarding scoping, objectives, threat selection, etc., as the organization may not know what they want/need, and might not fully understand the differences between red teaming and other security assessments they have held in the past (e.g. penetration testing).

#### Periodically

It is common for mature organizations to hold periodic red team engagements, whether that is annually, biannually, or "randomly" to throw off defenders. This helps keep defenders sharp, and allows the organization to track its posture over time. DORA's threat-led penetration testing requirement, for example, requires testing at least once every three years. It is important that red teams which conduct repeat engagements for the same client do not simply recycle content, but instead ensure that current and relevant TTPs are used each time.

#### Continuously

Continuous or ongoing red teaming is a newer concept, which allows organizations to simulate advanced and persistent threats. Continuous does not mean operators are launching attacks 24/7, rather that objectives can be spread out over weeks, months, or even years. Continuous operations are, of course, the most expensive option and are typically only considered by organizations facing serious threats. Due to the high cost and long-term commitment, continuous operations are typically done by internal red teams as opposed to external vendors. It is worth mentioning that continuous testing is not automatically "the best" choice, as there is a certain point for every organization where the gains in security no longer justify the higher investment.

---
## Questions

For each of the following multiple-choice questions, select the single best answer and enter its number (1, 2, 3, or 4) into the answer boxes below.

#### Question 1

An organization facing serious, persistent, well-resourced adversaries wants to simulate threats whose objectives play out over many months, and has the budget and an internal team to sustain it. Which frequency model fits best?

1. A single one-off engagement
2. Continuous/ongoing penetration testing
3. Periodic annual engagements only
4. Continuous/ongoing red teaming

#### Question 2

Which of the following EU regulations recently mandated that financial entities must complete Threat-Led Penetration Tests (TLPTs) every three years?

1. [CBEST](https://www.bankofengland.co.uk/financial-stability/operational-resilience-of-the-financial-sector/cbest-threat-intelligence-led-assessments-implementation-guide)
2. [DORA](https://www.eiopa.europa.eu/digital-operational-resilience-act-dora_en)
3. [TIBER-EU](https://www.ecb.europa.eu/paym/cyber-resilience/tiber-eu/html/index.en.html)
4. [PCI DSS](https://www.pcisecuritystandards.org/standards/pci-dss/)

#### Question 3

An organization has `never conducted a red team exercise before`. During the kickoff meeting, they ask the red team vendor for advice on how to structure the engagement. How should the red team lead approach this?

1. Immediately suggest a continuous red teaming operation to maximize revenue
2. Insist that the organization creates their own threat profile before negotiations can continue
3. Execute a penetration test instead, as organizations must complete one before a red team engagement can take place
4. Take control of the discussions regarding scoping, objectives, and threat selection to guide the organization and manage expectations


# Preparation
---

![Three-step process with Preparation highlighted: Preparation → Testing → Closure.](images/module-542-015.png)

As the saying goes, `"by failing to prepare, you are preparing to fail"`. Preparation is the first and arguably most important phase of a red team engagement. Without proper preparation, the rest of the engagement may fail to deliver value, or worse, cause real harm. At a high level, this phase includes:

- Drafting/signing a `Non-Disclosure Agreement (NDA)`
- Holding an engagement `kickoff meeting`
- Drafting/signing the `Rules of Engagement (RoE)`
- Drafting/signing a `Letter of Authorization (LoA)`

## Non-Disclosure Agreement (NDA)

Before any conversations regarding confidential details are held, it is common for an [NDA](https://nondisclosureagreement.com/) (or [mutual NDA](https://nondisclosureagreement.com/mutual.html)) to be signed. This is a legal contract that prohibits one or both parties from sharing information deemed confidential. In the case of a red team engagement, this includes details of the target organization's systems, defenses, and weaknesses, as well as the findings the red team eventually produces.

![Three-page ‘Mutual Non‑Disclosure Agreement’ with fields filled in (effective date, parties, five‑year term) and signature blocks completed.](images/module-542-014.png)

## Engagement Kickoff Meeting

Like most projects, a red team engagement typically begins with a `kickoff meeting`, in this case between the red and white teams. At a minimum, both team leads and the engagement sponsor should attend. The point of this meeting is to establish a working relationship between the two teams, and to begin planning the engagement collaboratively. Substantial activities such as scoping, defining objectives, and threat profiling happen over days/weeks following the kickoff, often across multiple further meetings and exchanges. During this first meeting, the red team should seek to understand what the organization truly wants to achieve with the exercise, such as:

- Do they have a specific threat they want to emulate, or do they want us to make recommendations?
- What is their motivation for running this red team exercise (e.g., risk reduction, compliance, recent incident, etc.)?
- Have they held any red team exercises previously, or is this their first time? 

Especially in the case that it is the organization's first time, the red team lead should steer the conversation, making sure to ask the right questions and manage expectations about what is and is not possible. The end result of the kickoff meeting should be a mutual high-level understanding of the scope, people involved, and broad objectives. The specifics can then be developed and formalized in the Rules of Engagement.

## Rules of Engagement (RoE)

The Rules of Engagement is the central contract that formalizes `how` the engagement is to be conducted. This document contains all agreed-upon rules and must be adhered to at all times by both the red and white teams. Deviations from the RoE should require written approval from both teams. At a minimum this document should include:

- Roles and responsibilities
- Scope
- Objectives
- Threat profile
- Deconfliction process
- Data handling guidelines

#### Roles and Responsibilities

The roles and responsibilities we discussed previously are recorded/assigned to people within the Rules of Engagement. It is important to define these explicitly, so that later confusion can be avoided, especially in case of an emergency. Furthermore, contact details (email and phone), including out-of-hours and emergency contacts, should be recorded.

#### Scope

The scope defines the boundaries of the engagement, specifically which systems, network, applications, physical locations, and people are in or out of scope, along with any constraints on timing or methods.

One common mistake that is made while scoping is including third-party/cloud-hosted services that appear to be part of the organization's infrastructure, but are actually owned by another party and require separate authorization. Some larger providers (e.g. [Amazon AWS](https://aws.amazon.com/)) deal with this often enough that they have clear [policies/forms](https://aws.amazon.com/security/penetration-testing/) regarding authorization.

![AWS webpage titled ‘Customer Service Policy for Penetration Testing,’ showing columns for Permitted Services and Prohibited Activities.](images/module-542-016.png)

Another important scoping detail is the red team's starting point. Common options are:

- `Zero knowledge`: The most realistic model, this is when a red team is given minimal knowledge of the target organization, and must simulate an adversary from day one aka. perfoming OSINT, recon., and enumeration to first determine a path into the network.
- `Assumed breach`: This is when the threat the red team is modeling is assumed to have already gained a foothold in the network (e.g., by having the white team run their malware). This model is more commonly used, as it saves time, effort, and money, and allows the red team to focus on higher-impact objectives (assuming getting in was not one of the primary objectives the organization wanted to test).

#### Objectives

A red team engagement is `objective-driven`. Rather than finding as many vulnerabilities as possible, there should be explicitly defined goals (aka. "flags") the red team should aim to achieve. For example:

- Demonstrate access to a particular dataset (e.g. model weights)
- Achieve domain administrator privileges
- Demonstrate access to a physical server room

Defining objectives also means defining `success criteria`, which is a definition of what meaningful results looks like and how they are measured (e.g. screenshots, exfiltrate data, etc.).

#### Threat Profile

A major decision to be made when planning the engagement is the adversary which the red team should emulate. This might be a real group that has been known to target similar organizations, or it might be a fabricated adversary based on current threats the organization faces. At a minimum, the TTPs the red team should be specifically required to emulate must be defined. A threat profile might look something like this:

| Category | Description (example) |
|---|---|
| Description | A small crew of moderate skill, relying on widely available commodity and open-source offensive tooling rather than custom-developed capabilities. |
| Goal | Gain access, escalate privileges, and monetize the intrusion, typically through data theft, extortion/ransomware, or selling access. |
| Key IOCs | Sliver C2 beacons, Payload: `C:\Users\Public\Libraries\msnetsvc.dll`, MD5: `e3b1c44298fc1c149afbf4c8996fb924`, C2 domain: `cdn-update-svc.net` |
| Key TTPs | Phishing for initial access ([T1566](https://attack.mitre.org/techniques/T1566/)), credential dumping with Mimikatz ([T1003](https://attack.mitre.org/techniques/T1003/)), discovery and lateral movement via PsExec/SMB ([T1021.002](https://attack.mitre.org/techniques/T1021/002/)), and C2 over HTTPS using a common framework ([T1071.001](https://attack.mitre.org/techniques/T1071/001/)). |

[IOCs (Indicators of Compromise)](https://web.archive.org/web/20260301150350/https://www.cloudflare.com/learning/security/what-are-indicators-of-compromise/) are information that (usually in combination) confirm malicious activity took place, such as file hashes linked to malware, or traffic sent to known C2 domains. Types of IOCs include network-based (e.g., IP address, domain), host-based (e.g., file names/hashes), file-based (e.g., malicious scripts), behavioral (e.g., suspicious behavior), and metadata (e.g., file author, creation date).

#### Deconfliction Process

The deconfliction process we touched on earlier should be properly defined in the Rules of Engagement before any testing begins. This includes:

- How quickly the red team must be able to confirm or deny activity
- Detailed instructions for both possible situations (red team or real adversary detected)

It is important that an efficient process is defined, so that in the case of a real attack, the white team knows as soon as possible, and is able to support the blue team's efforts, if necessary.

#### Data Handling Guidelines

Throughout the exercise, the red team will access and generate sensitive data, and so how that data is handled should be agreed upon in advance, and written into the Rules of Engagement. These data handling guidelines should cover:

- `What data may or may not be accessed`. Generally, red team operators should only collect the minimum necessary to demonstrate an objective. There are also legal considerations to be made here (e.g., avoiding protected data such as medical records).
- `Secure data storage and transmission`, both digitally and physically.
- `Secure data destruction`. Generally speaking data should be destroyed as soon as it is no longer needed.

Consider this: a red team holding an organization's sensitive data becomes a target itself, and poor handling could turn the exercise into the very kind of breach it was meant to prevent. A leaked red team report could essentially act as a walkthrough for an adversary.

## Letter of Authorization (LoA)

A Letter of Authorization is a document that explicitly grants the red team permission to simulate attacks against the target organization. Depending on the engagement, this may be a standalone document or part of the Rules of Engagement.

It is `essential` that this letter is signed by someone at the organization who has the `authority` to grant such permission, as otherwise this document does not have legal standing. Furthermore, the specific scope (digital and physical) and permitted activities must be clearly defined here.

If a red team engagement contains any physical aspects, red team operators must carry a physical copy of this letter while performing their work, in case they are challenged by security/law enforcement (for this reason, it is sometimes referred to as a "[get out of jail free](https://web.archive.org/web/20260526023327/https://monopoly.fandom.com/wiki/Get_out_of_Jail_Free_(card))" card).

![Monopoly Chance card: ‘Get Out of Jail Free,’ showing a cartoon prisoner running.](images/module-542-013.png)

#### Dallas County Courthouse

There is a well-known example of what can go wrong if a Letter of Authorization is not done correctly. In September 2019 ([Ars Technica](https://web.archive.org/web/20260304030123/https://arstechnica.com/information-technology/2019/11/how-a-turf-war-and-a-botched-contract-landed-2-pentesters-in-iowa-jail/)), two red teamers were caught while testing the security of a county courthouse in Iowa. They were hired to do so, and were carrying signed Letters of Authorization, however due to confusions regarding scope and authority, as well as emergency contacts having different understandings of the engagement, they ended up getting arrested on felony charges ([third degree burglary](https://web.archive.org/web/20260527170741/https://www.legis.iowa.gov/docs/code/713.6A.pdf)) and spent the night in jail. Seven years later ([Ars Technica](https://web.archive.org/web/20260602224605/https://arstechnica.com/security/2026/01/county-pays-600000-to-pentesters-it-arrested-for-assessing-courthouse-security/)), the two red teamers reached a settlement of $600,000 after suing the county for wrongful arrest and defamation. The takeaway from this story is that a Letter of Authorization only protects you if:

- It is signed by someone with proper authority over the specific target
- The permitted activities are clearly defined and followed
- The emergency contacts have been coordinated with in advance

---
## Questions

For each of the following multiple-choice questions, select the single best answer and enter its number (1, 2, 3, or 4) into the answer boxes below.

#### Question 1

An organization has already accepted that a determined attacker can eventually get in, and instead wants the red team to focus its limited time on what an attacker could achieve after gaining a foothold. Which starting point best fits, and why?

1. Zero knowledge, because it is the most realistic and tests initial access
2. Assumed breach, because it skips initial access and lets the team focus on higher-impact objectives
3. Zero knowledge, because it saves the most time and money
4. Assumed breach, because getting in is always the primary objective

#### Question 2

During the scoping phase, the red team notices the target organization heavily utilizes cloud-hosted services. Why is it a common mistake to blindly include these services in the engagement?

1. Cloud services can not be penetrated using standard red teaming TTPs
2. Attacking cloud services always violates mutual Non-Disclosure Agreements
3. The services may actually be owned by a third-party provider and require separate, specific authorization to test
4. Cloud providers will automatically perform deconfliction, ruining the element of surprise

#### Question 3

Two red team operators are conducting a physical breach of a target building. They are stopped by local law enforcement. They produce their `Letter of Authorization (LoA)`. Under what circumstance might this LoA `fail` to protect them from legal trouble?

1. If the LoA does not include the CVSS scores of the building's physical locks
2. If the operators did not bring a member of the blue team with them
3. If the LoA was drafted without utilizing the MITRE ATT&CK framework
4. If the LoA was signed by an executive who lacks the proper legal authority over that specific physical location


# Testing
---

![Three-step process with Testing highlighted: Preparation → Testing → Closure.](images/module-542-017.png)

The testing phase is the simulated attack itself. This is the part of a red team engagement that most people picture when they hear "red teaming". Once preparation is complete and authorization is in place, the red team can execute the planned scenarios, emulating the chosen adversary's TTPs, while the blue team responds to what they believe is a real attack.

The technical execution of this phase (e.g., gaining initial access, establishing persistence, escalating privileges, etc.) is the subject of later modules, and so we will not elaborate on that here. What we will focus on is the documentation the red team must produce while testing is underway.

## Documentation During Testing

All throughout the exercise, red team operators `must` log their activities `thoroughly`. This matters for:

- `Deconfliction`: the red team needs to know exactly what they did when, so that they can confirm/deny activity when asked by the white team.
- `Reporting`: the eventual report and attack narrative rely on proper notes.
- `Cleanup`: red team operators must be able to reverse any changes they make to the environment, and can not reliably do this unless they record them.

Crucially, red team operators should record both successes `as well as failures`, including activity detected by the blue team. In most cases, knowing what `didn't` work is just as valuable to the organization as knowing what did. 

We briefly covered this when discussing the data handling process that belongs in the Rules of Engagement, but in regards to the storage of log files, as well as any other data the red team gathers during the exericse, it is `extremely important` that proper `storage and backup procedures` are followed (e.g. encryption at rest and in transit, the [3-2-1 rule](https://www.cisa.gov/sites/default/files/publications/data_backup_options.pdf) \[three copies, on two different media, one offsite\], etc.). Failing to properly handle sensitive customer information has `serious consequences`.

#### Operator Log (OPLOG)

The operator log is the central, human-readable, manually-maintained record of the red team's actions. Each entry should contain all the information needed to understand the red team's actions, including:

- `Timestamp`: when the action was taken
- `Operator`: who took action
- `Source (IP, hostname)`: source of the activity
- `Destination (IP, hostname, URL, port)`: destination/target of the activity
- `Technique (e.g., MITRE ID)` the technique employed
- `Command`: the exact command used by the operator
- `Output`: the output of said command
- `Description`: a brief description of the action and why it was taken

An operator log might look something like this, for example:

| timestamp_utc | operator | source_ip | source_hostname | dest_ip | dest_hostname | dest_url | dest_port | technique | command | output | result | description |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 2026-02-18T09:14:32Z | ksilvia | 10.8.0.5 | RT-OPS-01 |  |  |  |  | [T1566.001](https://attack.mitre.org/techniques/T1566/001/) | `gophish campaign launch --template fin-invoice --targets finance_grp` | `<SNIP>` | Success: foothold gained on WS-FIN-04 | Sent phishing email with malicious XLSM attachment to 3 finance staff. Foothold gained on WS-FIN-04 |
| 2026-02-18T11:47:09Z | bmarvin | 10.4.2.61 | WS-FIN-04 | 10.4.2.61 | WS-FIN-04 |  |  | [T1003.001](https://attack.mitre.org/techniques/T1003/001/) | `sekurlsa::logonpasswords` | `<SNIP>` | Success: recovered cleartext + NTLM for svc_backup | Dumped LSASS memory to extract cached credentials. |
| 2026-02-18T14:22:55Z | bmarvin | 10.4.2.61 | WS-FIN-04 | 10.4.0.10 | SRV-DC-01 |  | 445 | [T1021.002](https://attack.mitre.org/techniques/T1021/002/) | `psexec.py corp/svc_backup@10.4.0.10` | `<SNIP>` | Fail: connection blocked, EDR alert raised | Attempted lateral movement to domain controller. Blocked and detected |

#### Terminal Logs

The OPLOG is the red team's complete and authoritative record of activity, but writing each entry in real-time is impractical, and relying on memory after the fact is just begging for mistakes to be made. For convenience's sake, operators can capture full terminal sessions automatically using tools like [script](https://man7.org/linux/man-pages/man1/script.1.html), [screen](https://man7.org/linux/man-pages/man1/screen.1.html), or [tmux](https://man7.org/linux/man-pages/man1/tmux.1.html). Operators may use these records later as references when filling out the OPLOG. Remember, however, that terminal logs are `not` replacements for the OPLOG, they are just tools to ensure nothing is lost or misremembered.

```shell
script
Script started, output log file is 'typescript'.

nmap -p53,88,139,445 10.129.205.1/24
Starting Nmap 7.95 ( https://nmap.org ) at 2026-06-04 03:58 EDT
Nmap scan report for 10.129.205.19
Host is up (0.067s latency).

PORT    STATE  SERVICE
53/tcp  closed domain
88/tcp  closed kerberos-sec
<SNIP>

exit
exit
Script done.

head typescript 
Script started on 2026-06-04 03:58:27-04:00 [TERM="xterm-256color" TTY="/dev/pts/2" COLUMNS="190" LINES="36"]
nmap -p53,88,139,445 10.129.205.1/24
Starting Nmap 7.95 ( https://nmap.org ) at 2026-06-04 03:58 EDT
Nmap scan report for 10.129.205.19
Host is up (0.067s latency).

PORT    STATE  SERVICE
53/tcp  closed domain
88/tcp  closed kerberos-sec
<SNIP>
```

#### Tool Logs

Similar to terminal logs, many tools and frameworks (especially commercial tools) used by the red team have logging functionality. C2 frameworks, for example, might record beacon check-ins and tasks issued; phishing frameworks might record when emails were sent and opened, etc. Again, these logs shouldn't be used as replacements for a proper OPLOG, rather they should be stored alongside other logs and used as reference.

```shell
head -n5 ~/.sliver/logs/audit.json
{"level":"info","msg":"{\"request\":\"{}\",\"method\":\"/rpcpb.SliverRPC/GetVersion\"}","time":"2026-06-04T04:17:16-04:00"}
{"level":"info","msg":"{\"request\":\"{}\",\"method\":\"/rpcpb.SliverRPC/GetVersion\"}","time":"2026-06-04T04:18:34-04:00"}
{"level":"info","msg":"{\"request\":\"{}\",\"method\":\"/rpcpb.SliverRPC/GetCompiler\"}","time":"2026-06-04T04:18:54-04:00"}
{"level":"info","msg":"{\"request\":\"{\\\"Name\\\":\\\"htb\\\",\\\"Config\\\":{\\\"GOOS\\\":\\\"windows\\\",\\\"GOARCH\\\":\\\"amd64\\\",\\\"ObfuscateSymbols\\\":true,\\\"TemplateName\\\":\\\"sliver\\\",\\\"WGPeerTunIP\\\":\\\"\\\\u003cnil\\\\u003e\\\",\\\"WGKeyExchangePort\\\":1337,\\\"WGTcpCommsPort\\\":8888,\\\"ReconnectInterval\\\":60000000000,\\\"MaxConnectionErrors\\\":1000,\\\"PollTimeout\\\":360000000000,\\\"C2\\\":[{\\\"URL\\\":\\\"https://10.10.14.84:8088\\\"}],\\\"Format\\\":1,\\\"IsShellcode\\\":true}}\",\"method\":\"/rpcpb.SliverRPC/SaveImplantProfile\"}","time":"2026-06-04T04:18:54-04:00"}
{"level":"info","msg":"{\"request\":\"{}\",\"method\":\"/rpcpb.SliverRPC/GetVersion\"}","time":"2026-06-04T04:19:30-04:00"}
```

#### Screenshots, Photos, and Videos

`"A picture is worth a thousand words"`, as the saying goes. Sometimes, the best way to capture evidence is a screenshot, photo, or video. This is particularly true in the case of physical engagements, where for example, the red team might need to prove they gained access to a certain office.

These artifacts often contain sensitive information alongside the proof itself (e.g. live credentials, API keys, customer PII, etc.). In general, such material should be redacted before it goes into any report or briefing, following the same `"minimum-necessary"` principle we discussed in regards to data handling. The goal is to prove a point (e.g., we were able to dump this user's hash from LSASS on this machine), while removing unnecessary sensitive information. At the same time, images should not be too heavily redacted, to the point that they are no longer convincing/clear. See the examples below:

![Three side-by-side screenshots of Mimikatz output comparing redaction: left shows credentials unredacted (‘Bad—No redaction’), middle hides only sensitive values (‘Good—Just enough’), right hides too much context (‘Bad—Too much redaction’).](images/module-542-018.png)

#### Status Reports

Red teams should provide regular (e.g. weekly/daily) status reports to the white team, summarizing their:

- Actions taken
- Objectives reached
- Issues encountered
- Planned actions

Generally speaking, the red team should maintain a `"no surprises"` relationship with the white team throughout testing, meaning that significant developments, unexpected findings, or anything that might require a pause or escalation should be communicated proactively rather than saved for the final report. If the red team plans to break into an office one night, for example, they should make sure to let the white team know in advance.

---
## Questions

For each of the following multiple-choice questions, select the single best answer and enter its number (1, 2, 3, or 4) into the answer boxes below.

#### Question 1

During the testing phase, a red team operator attempts to dump credentials from a server, but the action is blocked by EDR software. Why is it crucial that the operator logs this failure in the `OPLOG`?

1. To prove to their employer that they were actively working during those hours
2. To ensure the blue team is reprimanded for installing EDR software out of scope
3. Knowing that defensive measures successfully stopped an attack is valuable information for the organization's assessment
4. Because failures are required to calculate the final CVSS score of the engagement

#### Question 2

What is the primary operational purpose of utilizing tools like `script`, `screen`, or `tmux` to capture full terminal sessions during an engagement?

1. To permanently replace the manual Operator Log (OPLOG) with an automated system
2. To provide a reliable reference to ensure that nothing is lost or misremembered when filling out the OPLOG later
3. To automatically send real-time alerts to the white team whenever a command is executed
4. To format the final executive briefing automatically

#### Question 3

Which of the following is an absolute necessity for the white team to effectively perform deconfliction during the testing phase?

1. Thorough and accurate logging of all activity by the red team operators
2. A live feed of the blue team's SIEM dashboard
3. A signed Letter of Authorization (LoA)
4. The red team uses exclusively zero-day vulnerabilities


# Closure
---

![Three-step process with Closure highlighted: Preparation → Testing → Closure.](images/module-542-021.png)

Once testing concludes, the blue team is informed of the exercise that took place, and the engagement enters its final phase: `closure`. While the exercise itself already delivered value to the organization through the experience gained by the blue team, that value risks being lost if it is not captured, communicated, and acted on. The closure phase typically includes:

- `Sanitization` i.e., restoring the environment to its pre-exercise state
- `Technical` and `executive briefings`
- `Purple teaming` (if requested)
- Preparing the final `report`
- Preparing a `Letter of Attestation` (if requested)

## Sanitization/Cleanup

With the blue team aware of the exercise, the red team can safely restore the environment to the state it was in before the engagement without their actions being mistaken for an attacker destroying evidence. Anything introduced by the red team during the exercise must be removed (unless explicitly told otherwise) including persistence mechanisms, implants, payloads, created accounts, modified configurations, etc. This is where the OPLOG proves its worth once again, as the red team should be able to use it to recall every single change that needs to be reversed. Cleanup should be `verified`, as anything left behind could pose a security risk to the organization (e.g. a real attacker could repurpose a forgotten web shell).

In regard to sanitization on the red team's side, sensitive data gathered during the exercise (e.g., screenshots, credentials, command output, etc.) should be destroyed as well. This typically happens later, after the report is finalized/accepted. The specifics for when and how should have been defined in the `data handling guidelines` within the Rules of Engagement (during the preparation phase).

## Briefings

Shortly after the exercise ends, and before the report is finalized, the red team presents its findings to the organization. Because different audiences need/care about different things, this is typically done in at least two separate briefings: `technical` and `executive`.

#### Technical Briefing

Aimed at technical staff who will act on the engagement's findings, i.e., the blue team, developers, sysadmins, etc., this briefing goes into technical detail covering the attack path taken, specific TTPs used, intended IOCs, reasoning behind chosen actions, as well as remediation recommendations.

#### Executive Briefing

Aimed at management, the executive briefing stays high-level and focuses on business impact, risk, and the organization's overall security posture, rather than technical specifics. The goal is to give the decision-makers the information they need to prioritize and fund the improvements that the technical staff will carry out.

## Purple Teaming

Closure is often where purple teaming takes place (remember: purple teaming can either be a whole exercise, or a post-exercise collaborative portion). The red and blue teams come together, the red team walks through the actions they took (both detected and undetected), the blue team checks whether or not they are able to detect each step, and the two teams work together to tune detections and close the identified gaps. Purple teaming is often run as an extension of the technical briefing or shortly afterward. Some regulations now mandate it as part of closure, e.g., [DORA](https://www.eiopa.europa.eu/digital-operational-resilience-act-dora_en).

## Report

The report is the primary written deliverable of a red team engagement. A red team report is `not the same` as a penetration test report. While a penetration test report is typically a list of vulnerabilities ranked by severity, a red team report tells the story of the exercise, and includes observations of the organization's detection and response capability `as a whole`. That said, vulnerabilities discovered along the way should still be included in the report, they are just not the main focus. A typical red team report includes:

- Executive summary
- Scope, objectives, threat profile, and methodology
- Attack flow diagram and narrative
- Observations, findings, and recommendations

*Note: Red team report writing will be covered in depth in a later module.*

#### Attack Narrative

The `attack narrative` is the chronological retelling of the exercise from the red team's perspective. It is built from the OPLOG (and supporting terminal/tool logs), translated from raw operator entries into a readable story that a technical audience can follow. This is where the red team explains to the organization what exactly happened.

#### Attack Flow Diagram

The `attack flow diagram` is essentially a visual representation of the attack narrative. It displays the key steps taken by the red team to reach their objectives.

![Attack flowchart: external recon and OSINT build a target profile, spearphish finance staff to gain a low‑priv foothold, escalate and dump LSASS credentials for privileged access, enumerate AD and pivot via RDP to a database server, then exfiltrate a PII sample and demonstrate banking/finance impact before concluding the red team.](images/module-542-020.png)

#### Observations and Findings

The difference between observations and findings, is that:

- `Findings` are specific technical vulnerabilities discovered during the exercise, e.g., an unpatched WordPress instance, or a misconfigured AD permission.
- `Observations` are broader insights regarding the organization's overall security posture, processes, and defensive maturity, e.g., slow triage times from the blue team, or blind spots in EDR telemetry.

Red team operators should make `recommendations` for both findings and observations. Effective recommendations should be actionable, and should address the root cause of the issue, e.g., recommending an architectural configuration change, rather than just resetting a single compromised account. This provides the organization with concrete steps they can take to significantly improve their defenses.

## Letter of Attestation

In some cases, a `letter of attestation` (not to be confused with the other LoA: Letter of Authorization) may be requested (e.g. when conducting a TLPT in accordance with [TIBER-EU](https://www.ecb.europa.eu/pub/pdf/annex/ecb.tiber_attestation_guidance_2025.en.pdf)). A letter of attestation is a short and shareable document that confirms a red team engagement took place, when/where, and what the scope was. Depending on customer/framework requirements, it may also include a high-level summary of findings and/or planned remediation steps. The point of a letter of attestation is to serve as proof to customers, partners, regulators, and/or auditors that a red team exercise took place, without sharing all the confidential findings themselves.

![Two-page TIBER-EU/DORA TLPT attestation template (Annex 2) with yellow-highlighted placeholders for entity name, authority, dates, scope, involved parties, documentation reviewed, and signature.](images/module-542-019.png)

---
## Questions

For each of the following multiple-choice questions, select the single best answer and enter its number (1, 2, 3, or 4) into the answer boxes below.

#### Question 1

A financial entity needs to prove to its regulators and customers that a red team engagement took place, including when, where, and the scope, but without disclosing all the confidential findings. Which deliverable serves this purpose?

1. The `full technical report`
2. The `Operator Log (OPLOG)`
3. The `Letter of Attestation`
4. The `Letter of Authorization (LoA)`

#### Question 2

Once the exercise concludes, the environment must be sanitized. Why would a poorly maintained `OPLOG` pose a security risk to the target organization during this closure phase?

1. It means the blue team will not have an accurate attack narrative to read in the report
2. The red team may fail to reverse changes or remove implants/web shells, which a real attacker could later discover and repurpose
3. The executive briefing will lack the necessary financial metrics to justify the engagement's cost
4. The white team will be unable to issue a Letter of Attestation

#### Question 3

During the creation of the final report, an operator notes: "The EDR solution was configured to ignore PowerShell scripts executed from the `C:\Temp` directory, allowing our persistence mechanism to remain undetected." Is this considered a finding or an observation?

1. A finding, because it addresses the organization's overall defensive maturity
2. An observation, because it is a specific technical vulnerability/misconfiguration discovered during the exercise
3. A finding, because it is a specific technical vulnerability/misconfiguration discovered during the exercise
4. An observation, because it relates to a third-party software product


# Ethics, Judgment, and Communication
---

Whereas penetration testing is commonly performed in staging or dev environments, red teaming is a simulation that takes place in live production networks, with human defenders and real data. This elevated level of realism comes with a strict demand for professional ethics, sound judgment, and exceptional communication. It `can not be overstated` how important it is, as a red team operator, to `act with integrity`.

## Ethical obligations

#### Do No Harm

Operating as a simulated adversary requires a strict ethical compass. Red teams are trusted to act like attackers without actually causing harm to the organization. The end goal is organizational improvement, and as a general rule, realism must be balanced with operational safety. Unless specifically requested and authorized, causing an outage in production just to prove a point is a failure on the part of the red team. If a destructive action (e.g., ransomware emulation) is explicitly requested, it must be strictly defined and authorized within the Rules of Engagement.

#### Third-Party Vulnerabilities

Sometimes vulnerabilities in third-party software are identified during red team exercises. Such situations reach beyond the engagement itself, as other organizations running the same product may share the same exposure. Such discoveries, therefore, should be followed by [coordinated vulnerability disclosure (CVD)](https://www.sei.cmu.edu/documents/1945/2017_003_001_503340.pdf) processes. Importantly, vulnerabilities should not be disclosed directly to vendors by red team operators. Rather, the white team should be notified and involved in a joint collaboration effort, as it is the organization who maintains a relationship with the vendor, and not the red team. Standard disclosure timelines follow a 90-day window, which may be shortened if there is proof of active exploitation by threat actors.

| Day | Phase | Description |
| --- | --- | --- |
| 0 | Discovery | A vulnerability in third-party software is identified and validated. Evidence is documented, and the white team is notified. |
| 1-14 | Vendor notification | In collaboration with the white team, the vendor is privately notified via a responsible channel with enough detail to reproduce the issue. |
| 15-89 | Remediation and testing | The vendor investigates, develops, and tests a fix. The reporting parties may assist with verification while keeping technical details private. |
| 90 | Public disclosure | Once a fix is available, or the agreed window has elapsed, details may be released publicly so that all affected organizations can protect themselves. |

## Judgment Calls

Even the most detailed Rules of Engagement can not account for every possible situation. During red team exercises, operators must frequently make quick, high-stakes judgment calls. 

#### Handling Extreme Discoveries

Occasionally an engagement leads to the discovery of things outside the expected findings, such as illegal material, evidence of an ongoing intrusion by a real adversary, signs of criminal activity or regulatory non-compliance. Discoveries like these require different responses than typical observations. The first step is to avoid interacting with such material any further (avoid downloading, copying, exfiltrating, etc.) as handling it can lead to legal consequences. Such discoveries, especially signs of an active intrusion, should be escalated to the white team immediately. Generally speaking, decisions regarding further steps, including any involvement of HR, lawyers, or law enforcement belong to the organization and not the operator.

#### Handling Scope Temptations

It is not uncommon to spot an unpatched target sitting just outside the agreed-upon scope. While it may be tempting to go after it, staying within the defined scope is not a suggestion but a strict legal boundary. The Letter of Authorization only protects operators while they are attacking explicitly approved targets. Going outside of the scope is a massive liability issue for both red teamers and their employers, and must be avoided. That is not to say you should ignore out-of-scope issues, just that exploitation should be avoided. In cases like these, operators should document the observation and inform the white team.

#### When in Doubt, Ask the White Team

If you are ever unsure about something, e.g., whether an action violates the Rules of Engagement, or if you fear a payload might disrupt a critical service, pause and ask. The red and white teams maintain a private channel for a reason. Before escalating a technical question to the white team, however, it is always a good idea to consult with your colleagues first, especially those with more experience. 

## Communication

The way findings are delivered is equally important as the findings themself. Your audience should never have to feel defensive, defeated, or confused.

#### Ego Is the Enemy

Many people in our industry have large egos. `You must check yours at the door`. The objective of a red team engagement is not to prove how smart and capable the red team is. The point is to evaluate, train, and improve the organization's defenders. A red team exercise may be compared to sparring between boxers: there is no winner or loser, rather both parties use the opportunity to improve their skills.

#### Audience-Tailored Messaging

As mentioned briefly earlier, different audiences care about different things, and so communication should adapt continuously. Red team operators have to communicate with technical and executive colleagues in every phase of an engagement. Not just during the final report, but also in status reports, kickoff meetings, emergency escalations, etc. Being overly technical with executive staff may lead to misunderstandings, as can staying too high-level with technical staff.

| Scenario | Technical example | Executive example |
| --- | ---|---|
| Status report | We successfully executed our payload on `WS-FIN-04` (10.4.2.61) and established a C2 beacon. We are now enumerating Active Directory to identify privilege escalation paths. | We have established a foothold within the internal network and are currently identifying paths to our primary objective. Operations are proceeding safely with no disruption. |
| Attack step | Operators dumped LSASS memory using a custom tool (T1003.001) to extract plaintext credentials, which were then used to pivot via SMB (T1021.002) to the Domain Controller. | We leveraged a memory protection misconfiguration on a compromised workstation to extract administrative passwords, allowing us to move seamlessly to critical servers. |

#### De-Escalating Conflict

In some cases, people (both technical and executive) may get defensive, especially during debriefings. They might argue that certain steps were unrealistic, or unfair, etc. Assuming that all actions taken by the red team stayed within the RoE, and have happened during real-world attacks, there is no reason to get defensive in return. Remain professional, avoid making things personal, and explain your reasoning. A good rule of thumb is to practice non-attribution, i.e., to avoid placing blame on any individual person for observations and findings made throughout the exercise. Again, the goal of red teaming is organizational improvement, so frame your feedback in a collaborative way, rather than a "you are doing this wrong" sort of way.

| Do not say | Say instead |
|---|---|
| Your SOC completely missed our C2 beacon, you were blind the whole time. | We identified an opportunity to tune EDR telemetry and network monitoring for this specific C2 traffic. |
| Your AD is a mess, it was too easy to get Domain Admin. | We observed several architectural misconfigurations in Active Directory that allowed rapid privilege escalation. |
| It took you guys way too long to contain our malware. | The current containment process took 45 minutes. Let's explore ways to streamline that workflow to reduce triage time. |

---
## Questions

For each of the following multiple-choice questions, select the single best answer and enter its number (1, 2, 3, or 4) into the answer boxes below.

#### Question 1

A red team operator discovers a critical zero-day vulnerability in a widely used third-party firewall product during an engagement. According to standard ethical obligations, what should the operator do next?

1. Immediately publish an exploit on GitHub to force the vendor to issue a patch
2. Notify the white team to initiate a coordinated vulnerability disclosure with the vendor, typically observing a 90-day window
3. Exploit the vulnerability aggressively to prove how dangerous it is, causing a temporary network outage
4. Email the firewall vendor directly from their personal email address to claim a bug bounty

#### Question 2

While navigating the internal network, an operator discovers an unpatched server that contains highly valuable data. However, checking the `Rules of Engagement (RoE)` reveals this specific subnet was marked `out-of-scope`. How should the operator proceed?

1. Document the observation of the unpatched server and inform the white team, but strictly avoid attempting exploitation
2. Exploit the server quickly to prove it can be done, but delete the data immediately afterward
3. Ignore the server entirely and do not document it, as out-of-scope items must never be mentioned
4. Submit an emergency request to the blue team to patch the server immediately

#### Question 3

During a debriefing, a blue team manager becomes defensive and states: "Your phishing email was completely unrealistic, it was too sophisticated. A real attacker would not put in so much effort." What is the most professional way for the red team to respond?

1. Point out that the blue team's analysts are undertrained and lack the skills to stop modern attacks
2. Agree that the attack was unfair and offer to remove the finding from the final report
3. Politely explain that the TTPs utilized have been observed in actual real-world intrusions
4. End the meeting immediately to avoid a conflict, promising to email the explanations later


# Red Teaming and AI
---

In November 2025, [Anthropic](https://www.anthropic.com/) released a [report](https://web.archive.org/web/20260529054226/https://www-cdn.anthropic.com/d7dd50dd1185f59be051b307150d877f2b82bd2c.pdf) describing what they considered to be the "first reported AI-orchestrated cyber espionage campaign". In this report, they discussed how a Chinese state-sponsored group had misused [Claude Code](https://claude.ai/) to attempt large-scale reconnaissance and data exfiltration attacks against roughly thirty organizations, some of which succeeded. This case highlighted how AI is increasingly becoming a tool that adversaries use to run larger and faster campaigns.

For us security practitioners, this marks a meaningful change in how adversary simulation is planned and defended against. Artificial intelligence now shows up everywhere within the industry:

- As an `offensive tool`, available to penetration testers, red teamers, and real threat actors alike.
- As a `defensive tool`, available to defenders and (e.g. XDR).
- As a `target`, as more and more companies integrate AI into their offerings, one way or another (especially chatbots).

## AI as an Offensive Tool

Red teaming is very time-consuming. Emulating sophisticated adversaries in particular requires extensive research, custom tooling, and precise execution. AI can prove to be quite useful (if used correctly), enabling operators to act more quickly. For example:

| Phase | Traditional approach | AI-assisted approach |
|---|---|---|
| Reconnaissance/OSINT | Manual scraping, parsing, and correlation across disparate sources | Models parse and correlate large credential dumps and corporate filings, and help map organizational structures |
| Social engineering | Attackers relied on generic phishing templates, often with poor grammar | LLMs ingest a target's public footprint and house style to draft personalized pretexts. Audio can be synthesized for voice phishing ([vishing](https://www.cisa.gov/news-events/news/avoiding-social-engineering-and-phishing-attacks)) |
| Payload work | Hand-editing exploit code to evade signatures | Models can be used to rewrite known exploit code and obfuscate scripts to bypass static detection |

Fully autonomous exploit generation is quickly transitioning from purely hypothetical to reality. There have been recent examples of zero-day vulnerabilities being identified in widely-used software, and of exploits being produced with minimal human guidance. Of course, there is a lot of "hype" around AI, and the most powerful models are kept out of public hands, so blog posts written by AI labs must be taken with a grain of salt. Nevertheless, it can not be denied, that we have seen significant improvements in capability over the last couple of years.

## AI as a Defensive Tool

Blue teams have seen the same technological advances, and have been incorporating AI into their workflows as well, both into detection and response. The detection core still runs mostly on signatures, rules, and statistical behavioral analytics (UEBA), and has been for a while now, but what is genuinely new is the use of LLMs to triage and summarize alerts, turn plain language into detection queries, and correlate weak signals across multiple domains.

For adversaries and red team operators, what this means is that even though evading behavioral analysis is still mostly the same (mimic baseline traffic, match real working hours, live off the land \[LotL\], etc.), automated correlation can make it harder to stay below detection thresholds, and shortened triage times narrow the window before an analyst (or agent) looks at you. It is important, therefore, to stay low, act slowly and intentionally, and to avoid activity that can be correlated.

## AI as a Target

As companies continually scramble to deploy LLMs and AI agents, red teams and penetration testers are increasingly hired to test those systems directly. AI systems are attacked differently than traditional systems, the clearest case being [prompt injection](https://genai.owasp.org/llmrisk/llm01-prompt-injection/). Because models can not reliably tell their own instructions from the untrusted data they read (e.g., web pages, emails, documents, messages), attackers can hide commands in that content and the model may carry them out.

Because the risks AI systems face are so different, [OWASP](https://owasp.org/) has developed two new "top ten" lists regarding [LLM risks](https://genai.owasp.org/llm-top-10/) (prompt injection being #1) and [agentic applications](https://genai.owasp.org/resource/owasp-top-10-for-agentic-applications-for-2026/), and [MITRE](https://www.mitre.org/) has developed [ATLAS](https://atlas.mitre.org/), essentially ATT&CK for AI.

![Screenshot of the MITRE ATLAS matrix showing AI attack tactics (e.g., Reconnaissance through Impact) with technique tiles listed under each column.](images/module-542-022.png)

*To learn more about attacking AI, feel free to check out our [AI Red Teamer path](https://academy.hackthebox.com/app/paths/418/details) where we go deep into detail.*

## Ethical Considerations When Using AI

When introducing AI into your workflow, it is critical to `stay within the boundaries` defined within the Rules of Engagement and NDA.

#### Public LLMs

A common mistake made by many people is treating public LLMs as secure search engines. As a red team operator in particular, `you should never paste client data into a model which retains/trains on input`. Doing so transmits confidential information to a third party, and is a direct violation of the NDA. That does not mean LLMs can not/should not be used with client data. It means that either locally hosted models, or enterprise services with contractual non-retention terms and conditions should be used.

#### Operator Accountability

AI models are notorious hallucinators. They frequently make things up, and present them extremely convincingly. As a red team operator, you are responsible for the actions you take. If you use an AI-generated payload and it crashes a production database, the consequences will fall on you, not the AI model. It is critical, therefore, that every command and line of code produced by AI is reviewed and properly understood before being run.

---
## Questions

For each of the following multiple-choice questions, select the single best answer and enter its number (1, 2, 3, or 4) into the answer boxes below.

#### Question 1

A company deploys an AI agent that reads external emails and documents. An attacker hides instructions inside a document that the agent processes, and the agent carries them out. Which class of attack does this represent?

1. Command injection
2. Denial-of-service
3. Prompt injection
4. Physical access

#### Question 2

A red team operator wants to use a `Large Language Model (LLM)` to help parse a large, unredacted credential dump obtained from the client's network. Why is this a severe ethical and professional violation?

1. Because AI models can not accurately parse credential dumps
2. Because the MITRE ATLAS framework strictly prohibits the use of AI for credential access
3. Because public LLMs may retain or train on input, meaning the operator is transmitting confidential client data to a third party, violating the NDA
4. Because the blue team monitors all public LLM traffic and will easily detect the operator's actions

#### Question 3

An operator uses an AI coding assistant to generate a complex PowerShell payload to bypass EDR. The operator runs the payload without reviewing it, causing a critical production server to crash. Who is ultimately responsible for this failure?

1. The red team operator, because they are fully accountable for understanding and reviewing every command they execute, regardless of how it was generated
2. The AI model provider, because they generated faulty code
3. The blue team, because their EDR should have blocked the destructive script
4. The white team, because they failed to properly deconflict the AI's actions


# Skills Assessment
---

To ensure you are fully prepared for the road ahead, this skills assessment will test your understanding of the theoretical foundations we have built throughout this module. The following questions draw upon concepts from `all previous sections`. Read each situation carefully, apply the `red team mindset`, and choose the most appropriate course of action.

*Note: For an added challenge, try to solve this section without looking at any notes, or skipping back to previous sections.*

## Questions

For each of the following multiple-choice questions, select the single best answer and enter its number (1, 2, 3, 4, or 5) into the answer boxes below.

#### Question 1

An organization subject to [PCI DSS](https://www.pcisecuritystandards.org/) has passed annual penetration tests for years, producing CVSS-ranked vulnerability lists each time. Leadership now asks a different question: "If a real attacker who targets companies like ours came after us, would our SOC even notice?" Which statement best captures what they now need and why?

1. Another penetration test, because it answers whether their team would detect and respond to an attack
2. Nothing new, since penetration testing and red teaming share the same goal
3. A red team engagement, because unlike a penetration test it measures whether their people, processes, and technology detect and respond to a realistic, relevant adversary
4. Ad red team engagement, because it will replace their CVSS vulnerability list with a longer one
5. A vulnerability scan, because it directly tests the "Respond" and "Monitor" steps

#### Question 2

An operator wants to skip maintaining an `Operator Log (OPLOG)` because their C2 framework and `tmux` already log everything automatically. Considering both the testing and closure phases, why is the `OPLOG` still essential?

1. It is the central, authoritative record used for deconfliction, the attack narrative, and to reverse every change during sanitization, whereas automated logs are only supporting references
2. The OPLOG is the only log that is legally admissible
3. Automated logs can not be encrypted, so they must be discarded
4. The OPLOG is generated automatically, so it requires no manual effort
5. Cleanup is the blue team's job, so the red team needs no record of their changes

#### Question 3

An operator discovers `(a)` a serious vulnerability in a widely used third-party product, and `(b)` signs of an ongoing intrusion by what appears to be a real attacker. How should each be handled?

1. Disclose (a) directly to the vendor, and quietly continue past (b)
2. Publish (a) publicly at once, and exfiltrate evidence of (b) for safekeeping
3. Ignore both, since neither is part of the agreed objectives
4. Contact law enforcement about both without involving the organization
5. For (a) notify the white team and pursue coordinated disclosure together, and for (b) stop interacting and escalate to the white team immediately

#### Question 4

An organization subject to the [DORA](https://www.eiopa.europa.eu/digital-operational-resilience-act-dora_en) regulation hires a red team. To satisfy compliance, the red team must conduct a `Threat-Led Penetration Test (TLPT)`. How does this influence the "threat profile" they choose?

1. The red team must use automated AI tools to generate zero-day exploits
2. The engagement must be scoped and driven by intelligence based on threat actors most likely to target the organization, emulating their specific TTPs
3. The red team must assume a black-box zero-knowledge starting point without exception
4. The threat profile must only include vulnerabilities with a CVSS score of 9.0 or higher
5. The red team must publish all intended TTPs directly to regulatory authorities before notifying the target organization

#### Question 5

During preparation, the engagement sponsor insists that the red team completely avoids targeting their cloud infrastructure, heavily utilizing [AWS](https://aws.amazon.com/). Which document is the most appropriate place to formalize this restriction?

1. The `Non-Disclosure Agreement (NDA)`
2. The `Operator Log (OPLOG)`
3. The `Rules of Engagement (RoE)`
4. The `Letter of Attestation`
5. The `Letter of Authorization (LoA)`

#### Question 6

A red team operator gains physical access to a server room and takes a photograph to prove they achieved their objective. The photograph includes the physical server rack, but also clearly shows a sticky note with a database administrator's plaintext password. During the closure phase, how should this evidence be handled for the executive briefing?

1. Show the unredacted photo to prove the severity of the physical security failure
2. Redact the password on the sticky note, proving access without exposing sensitive credentials
3. Delete the photo entirely and rely only on the verbal attack narrative
4. Upload the unredacted photo to a public LLM to generate a caption emphasizing the risk
5. Share the unredacted photo exclusively with the blue team so they can discipline the administrator directly

#### Question 7

The red team presents their final report. In their "observations and findings" section, one item states: "The SOC relies heavily on signature-based antivirus and lacks EDR telemetry, allowing our custom loader to execute completely undetected." What type of entry is this, and what is the most appropriate recommendation?

1. Finding: recommend resetting all passwords in the environment immediately
2. Finding: recommend purchasing a specific vendor's firewall product
3. Finding: recommend performing a purple team exercise to test the legacy antivirus signatures
4. Observation: recommend patching the specific CVE used by the custom loader
5. Observation: recommend evaluating and deploying an EDR solution to improve behavioral telemetry and detection maturity

#### Question 8

An organization wants to utilize an `assumed breach` scenario. The red team provides the white team with a malware executable and asks them to run it on a corporate workstation. Why is this model frequently chosen over a zero-knowledge approach?

1. It saves time, effort, and money by bypassing initial access, allowing the red team to focus on higher-impact objectives
2. It is the only model legally permitted by EU financial regulations
3. It prevents the need to establish a deconfliction process with the white team
4. It guarantees the red team will reach domain administrator privileges
5. It ensures the blue team is completely unaware of the exercise, which is impossible in a zero-knowledge model

#### Question 9

At the end of a red team engagement, the organization wants to work collaboratively with the red team. The red team executes a technique from their attack narrative, and the blue team immediately checks their SIEM to tune their detection rules for that specific behavior. What is this process called?

1. Deconfliction
2. Purple teaming
3. Red teaming
4. Threat profiling
5. Coordinated vulnerability disclosure

#### Question 10

A red team uses a locally hosted LLM to help generate customized, highly targeted spearphishing pretexts based on a target's public footprint. Why is hosting the model locally preferred over using a free, public web-based LLM?

1. Locally hosted models are inherently better at spelling, grammar, and reasoning
2. Public LLMs automatically notify law enforcement if they detect malicious prompt generation
3. It prevents the accidental transmission and retention of the client's sensitive targeting data by a third-party provider
4. Locally hosted models are naturally resistant to prompt injection attacks, whereas public models are not
5. It allows the red team to completely automate the entire attack lifecycle without human oversight


