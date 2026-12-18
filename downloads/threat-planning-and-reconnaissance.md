<!-- htb-academy-module: 543 -->

# Introduction to Threat Planning
---

In the previous module ([Red Team Mindset](https://academy.hackthebox.com/app/module/542)), we learned that red teams emulate the tactics, techniques, and procedures (TTPs) of real-world threat actors against target organizations in order to test their detection and response capabilities. This leads us to the question: `How do red team operators decide which threat actors/TTPs to emulate?`

## Adversary Simulation vs. Adversary Emulation

There are two main styles of red teaming: `adversary simulation` (aka. "classic red teaming"), and `adversary emulation`. One is not better than the other, rather, they are different approaches to slightly different questions:

- `Adversary simulation` defines an `objective` and lets the red team decide how to reach it. From the organization's perspective, an example scenario would be: `"Could a motivated adversary gain access to our SWIFT transaction terminal?"`.
- `Adversary emulation` selects a specific `adversary` and requires the red team to mimic their observed behavior. An example scenario here could be: `"If APT38 attacked us, could we detect them and respond effectively?"`

<div class="card bg-light mb-6">
    <div class="card-body">
	  <p class="mb-0"><strong>Note: </strong>These two terms are used inconsistently throughout the industry. For this module, as well as those that follow, we will stick to the convention above.</p>
          </div>
</div>

Most red team engagements are structured as `adversary simulations`, but it is important to understand both approaches, as `adversary emulation` is becoming more common. Under the EU's [Digital Operational Resilience Act (DORA)](https://www.eiopa.europa.eu/digital-operational-resilience-act-dora_en), for example, significant financial entities identified by authorities must undergo `threat-led penetration testing (TLPT)` every three years, following frameworks such as [TIBER-EU](https://www.ecb.europa.eu/paym/cyber-resilience/tiber-eu/html/index.en.html).

## Threat Planning Process

In the previous module, the concept of a `threat profile` was introduced, albeit briefly. As a refresher, a threat profile describes the adversary the red team should play the part of, including a description of its `objectives, motivation, and capabilities`. Both `simulations` and `emulations` require threat profiles, but the way they are built differs.

#### Adversary Simulation

On a classic red team engagement, the red and white teams collaborate to develop a threat profile that describes the `type` of adversary to be simulated.

A key part of this is developing `clear objectives` for the red team. Reaching domain admin is a common suggestion, but it is `not a great one`. Consider the true motives of an adversary: their end goal might be to steal credit card data, so that they can sell it online. Reaching domain admin may be a step they take along the way, but it is not always required. A better objective would be: `"demonstrate access to our internal database which contains credit card data"`.

In this case, the threat profile is more like `"guidance"`. It does not tell the red team exactly what to do, but how to act. For example, a red team operating under a `"typical ransomware group"` profile should not spend months hunting a zero-day RCE in [Google Chrome](https://www.google.com/chrome/), as this is typically not how such groups operate.

#### Adversary Emulation

On an adversary emulation engagement, there is much more research going on beforehand, as the point is to emulate a `specific threat actor`. The process looks more like this:

1. `Gather cyber threat intelligence` specific to the target organization.
2. `Select a relevant threat actor` who poses an identified risk to the organization.
3. `Identify and understand the TTPs` of the chosen threat actor.
4. `Develop a threat profile, attack scenario(s), and emulation plan` from those TTPs, mimicking the chosen threat actor as closely as possible.

The resulting threat profile, scenarios, and emulation plan are `rigid`, specifying in detail what the red team should do. An important note is that red teams are often not the ones doing most of this planning. On `TLPTs` under `TIBER-EU`, for instance, the threat intelligence and red teaming phases are performed by `separate providers`. In such cases, the `red team provider` receives a [Targeted Threat Intelligence Report](https://www.ecb.europa.eu/pub/pdf/annex/ecb.tiber_targeted_threat_intelligence_report_guidance_2025.en.pdf) from the `threat intelligence provider`, describing the exact threat actor to emulate, as well as multiple attack scenarios.

![](images/module-543-001.png)

In the next few sections, we will focus primarily on understanding the `adversary emulation` process, including gathering cyber threat intelligence, and identifying `TTPs`. Following that, we will look at developing threat profiles for both styles.

---

For the following questions, answer with `"adversary emulation"`, `"adversary simulation"`, or `"not enough information"`, depending on the type of red teaming being described.


# Threat Landscape
---

## Threat Actor Taxonomy

There are many kinds of threat actors, ranging from opportunistic individuals to nation-sponsored groups of highly skilled professionals. Threat actors vary primarily in `motivation`, but also in `resource level` and `capability`. There is no universally agreed-upon set of threat actor types, but common categorizations include: `nation-state actors`, `cybercriminals`, `hacktivists`, `insider threats`, and `script kiddies`.

![](images/module-543-002.png)

#### Nation-State Actors

`Nation-state actors` are groups that operate on behalf of a government, typically military or intelligence units, or contractors acting under state direction. Typical motivations of nation-state actors are `cyber-espionage` and `sabotage`. Note that financial gain is rarely a goal, except in cases such as North Korea's state-sponsored [Lazarus Group](https://attack.mitre.org/groups/G0032/), known for headlining attacks such as the [Bangladesh Bank Heist](https://cyber.uk/areas-of-cyber-security/cyber-security-threat-groups-2/nation-state-hackers-case-study-bangladesh-bank-heist/) (2016) and [WannaCry](https://www.cloudflare.com/learning/security/ransomware/wannacry-ransomware/) (2017).

As certain activities carried out by these groups could be interpreted as acts of war, nations rarely claim responsibility for attributed actions, and therefore much publicly known information about these groups is `speculation`.

Well-known examples of nation-state actors are:

- [APT1](https://services.google.com/fh/files/misc/mandiant-apt1-report.pdf): A threat actor linked to `Unit 61398` of `China's People's Liberation Army (PLA)`. Active since at least 2006, APT1 have been attributed to over 140 security breaches around the world, primarily targeting companies in english-speaking countries.
- [Equation Group](https://media.kasperskycontenthub.com/wp-content/uploads/sites/43/2018/03/08064459/Equation_group_questions_and_answers.pdf): A highly-sophisticated threat actor commonly believed to be the [Tailored Access Operations (TAO)](https://en.wikipedia.org/wiki/Tailored_Access_Operations) division of the United States' [National Security Agency](https://www.nsa.gov/). Equation Group has been linked to attacks against a wide variety of industries in over thirty countries including Iran, Russia, Pakistan, and Afghanistan. Although unconfirmed, it is believed that Equation Group is linked to the infamous [Stuxnet](https://www.wired.com/2014/11/countdown-to-zero-day-stuxnet/) worm, which caused centrifuges used by Iran to enrich Uranium gas to fail.
- [APT29](https://attack.mitre.org/groups/G0016/): A threat actor commonly known as `Cozy Bear`, attributed to `Russia's Foreign Intelligence Service (SVR)`. APT29 has been linked to multiple headling cybersecurity breaches, including the [SolarWinds supply chain compromise](https://cloud.google.com/blog/topics/threat-intelligence/evasive-attacker-leverages-solarwinds-supply-chain-compromises-with-sunburst-backdoor) as well as the [Microsoft Corporate Email Breaches of 2024](https://www.microsoft.com/en-us/security/blog/2024/01/25/midnight-blizzard-guidance-for-responders-on-nation-state-attack/).

#### Cybercriminals

`Cybercriminals` are a wide range of `financially-motivated` threat actors, including ransomware groups, [initial access brokers](https://arcticwolf.com/resources/glossary/what-are-initial-access-brokers/), and cryptocurrency thieves. They range from skilled individuals to organized groups operating like businesses.

Two well-known examples are:

- [FIN7](https://www.fbi.gov/contact-us/field-offices/seattle/news/stories/how-cyber-crime-group-fin7-attacked-and-stole-data-from-hundreds-of-us-companies): An international group operating out of Eastern Europe, known for stealing millions of credit and debit card numbers from hundreds of companies, primarily in the United States.
- [LockBit](https://www.cisa.gov/news-events/cybersecurity-advisories/aa23-165a): An infamous [Ransomware-as-a-Service (RaaS)](https://www.ibm.com/think/topics/ransomware-as-a-service) group, whose malware has been used to extort hundreds of millions of US dollars from thousands of victims around the world. LockBit was [disrupted in 2024](https://www.weforum.org/stories/cybersecurity/lockbit-ransomware-operation-cronos-cybercrime/), when law-enforcement agencies from ten countries cooperated to take down their servers, close rogue accounts, freeze cryptocurrency accounts, and make arrests.

#### Hacktivists

`Hacktivists` are `ideologically or politically motivated` threat actors who use cyberattacks to protest or publicize a cause. They favor high-visibility tactics, such as denial of service (DoS), website defacement, doxxing, and leaking stolen data. Their technical capabilities typically range from low to moderate.

Hacktivist activity spikes sharply around geopolitical conflict, on all sides. Recent events, such as the `Russia-Ukraine` and `Israel-Hamas` conflicts, resulted in the formation of multiple prolific groups, most notably [KillNet](https://www.hhs.gov/sites/default/files/killnet-analyst-note.pdf): a pro-Russian hacktivist group known for launching `DDoS` campaigns against [NATO](https://www.nato.int/en) countries supporting Ukraine.

Other well-known examples of hacktivists include:

- [Anonymous](https://en.wikipedia.org/wiki/Anonymous_(hacker_group)): A decentralized international collective known for multiple high-profile cyberattacks targeting governments, corporations, religious groups, and international agencies. In 2010, Anonymous claimed responsibility for [Operation Payback](https://www.npr.org/2010/12/09/131937254/-operation-payback-targets-wikileaks-foes), a series of DDoS attacks targeting [Visa](https://www.visa.com) and [Mastercard](https://www.mastercard.com) after both entities stopped payment processing for [WikiLeaks](https://wikileaks.org/).
- [Jeremy Hammond](https://en.wikipedia.org/wiki/Jeremy_Hammond): An american hacktivist who notably [hacked into Stratfor](https://www.justice.gov/usao-sdny/pr/jeremy-hammond-sentenced-10-years-prison-hacking-stratfor-website-and-other-company) (a private intelligence firm) and stole confidential information including employee emails and credit card details. His claimed motivation was purely ideological, [stating](https://www.theguardian.com/technology/2013/nov/15/jeremy-hammond-anonymous-hacker-sentenced) that he believed the public had a right to know what the company was doing.

#### Insider Threats

`Insider threats` are threat actors who abuse `legitimate access` to a target organization (e.g., employees or contractors). Insider threats are commonly motivated by `grievance` or `personal financial gain`. There are also `espionage-planted insiders` who purposefully gain employment at targeted organizations in order to facilitate cyberattacks. The level of technical sophistication of insider threats varies widely.

Two well-known examples of insider threats are:

- [Edward Snowden](https://en.wikipedia.org/wiki/Edward_Snowden): An [NSA](https://www.nsa.gov/) contractor who, in 2013, exfiltrated and leaked classified surveillance material, exposing what he viewed as unconstitutional mass surveillance by the U.S. government. Snowden was motivated by a personal belief that the public had a right to know about the government's surveillance operations. He was charged under the [Espionage Act](https://constitutioncenter.org/the-constitution/historic-document-library/detail/espionage-act-of-1917-and-sedition-act-of-1918-1917-1918) alongside theft of government property, and currently resides in Russia, where he was granted citizenship.
- [Nickolas Sharp](https://cyberscoop.com/fbi-hack-ubiquit-nikolas-sharp/): A former senior-level [Ubiquiti](https://ui.com/) employee who in 2020 abused his access to exfiltrate company data and posed as an anonymous external hacker, demanding $2 million in Bitcoin for its return. He was caught when his VPN briefly dropped and exposed his home IP address, and was ultimately sentenced to six years in prison.

#### Script Kiddies

`Script kiddies` are opportunistic, low-skill attackers who generally target low-hanging fruit using pre-built tools, scripts, and exploits they don't fully understand. Motivations for this type vary from `curiosity` to `thrill-seeking` to `(minor) financial gain`.

Although script kiddies may not be the most technically capable threat actors, `they should not be discounted`. Automation and sheer volume mean they generate constant background noise and occasionally succeed against weak defenses.

## Advanced Persistent Threat

`APT`, standing for `Advanced Persistent Threat`, is an acronym you will frequently encounter. It refers to any adversary that possesses the technical sophistication to breach complex defenses (`"advanced"`), and the strategic patience to maintain a hidden, continuous presence inside a target network for `months or years` to achieve long-term objectives (`"persistent"`).

`APT` is a `designation` assigned to threat actors and `not a distinct category`. Historically, only nation-state actors were considered APTs; however, many organized cybercrime groups now fit the bill as well, such as [FIN7](https://attack.mitre.org/groups/G0046/).

## Threat Actor Naming Conventions

As you may have noticed, there is no universal naming format for threat actors. This is due to the fact that different cybersecurity vendors track threat actors independently, and assign names according to their own conventions. As a result, threat actors will often have multiple names. For example, the russian threat actor `APT29` is also known as [Cozy Bear (Crowdstrike)](https://www.crowdstrike.com/en-us/adversaries/cozy-bear/), [Midnight Blizzard (Microsoft)](https://www.microsoft.com/en-us/security/security-insider/threat-landscape/midnight-blizzard), and [Iron Hemlock (Secureworks/Sophos)](https://www.sophos.com/en-us/threat-profiles/iron-hemlock), among other names.


# Fundamentals of Cyber Threat Intelligence
---

`Cyber Threat Intelligence (CTI)` is the collection, analysis, and contextualization of data regarding current and emerging cyber threats. `Targeted threat intelligence` is CTI focused on threat actors relevant to a `specific organization or industry`. 

As mentioned earlier, gathering `targeted threat intelligence` is a key step of `adversary emulation`, as it enables the red team to emulate the TTPs of a threat actor relevant to the organization being tested. While threat intelligence is often supplied by a `separate team`, understanding the fundamentals of CTI remains an extremely useful skill for red teamers.

## Levels of (Cyber) Threat Intelligence

`Threat intelligence` is commonly broken down into four distinct categories, based on `technical detail (low-level or high-level)`, and `relevance over time (short-term or long-term)`.

![](images/module-543-004.png)

<div class="card bg-light mb-6">
    <div class="card-body">
	  <p class="mb-0"><strong>Note: </strong> Some models merge technical into tactical, resulting in only three categories.</p>
          </div>
</div>

#### Strategic Threat Intelligence

`Strategic threat intelligence` is high-level information designed for `executive leadership and non-technical stakeholders`. It focuses on long-term trends, business impacts, and geopolitical motives to help audiences make informed decisions on managing overall risk. Many cybersecurity vendors, for example, release `annual threat intelligence reports` summarizing a full years worth of data to draw out broader trends on adversary motives and targets (e.g., [Crowdstrike's Global Threat Report](https://go.crowdstrike.com/rs/281-OBQ-266/images/CrowdStrikeGlobalThreatReport2025.pdf) and [Mandiant's M-Trends Report](https://services.google.com/fh/files/misc/m-trends-2025-en.pdf)).

#### Operational Threat Intelligence

`Operational threat intelligence` is (real-time) information relating to `specific threat actors and/or campaigns`. It is used by incident responders and security analysts to understand which threat actors are more or less likely to target their organization, as well as the immediate actions they should take to stop them. [CISA Cybersecurity Alerts & Advisories](https://www.cisa.gov/news-events/cybersecurity-advisories), for example, is a publicly-accessible source of operational threat intelligence.

#### Tactical Threat Intelligence

`Tactical threat intelligence` is information about the `TTPs` used by threat actors to achieve their objectives. It is typically used by security managers and SOC employees to make decisions about security controls and create proactive defense strategies. [MITRE ATT&CK&reg;](https://attack.mitre.org/) is an excellent example of tactical threat intelligence.

#### Technical Threat Intelligence

`Technical threat intelligence` provides information about specific `indicators of compromise (IOCs)` and technical details associated with attacks. It is used by SOC and incident response teams to rapidly detect and respond to malicious activity. [URLhaus](https://urlhaus.abuse.ch/browse/), for example, is a well-known database of malware URLs that defenders can feed into firewalls/SIEM platforms to automatically flag or block malicious activity.

## Threat Intelligence Lifecycle

![](images/module-543-003.png)

The process of gathering cyber threat intelligence typically follows a structured, continuous cycle: 

1. `Direction`: Define requirements, for example "identify threat actors most likely to target the European financial sector, and the TTPs they are known to use".
2. `Collection`: Gather raw data from available threat intelligence sources.
3. `Processing`: Normalize the data and structure it into a usable format.
4. `Analysis`: Analyze the formatted data and prepare it for delivery.
5. `Dissemination`: Deliver the analyzed threat intelligence.
6. `Feedback`: Review feedback concerning the delivered threat intelligence.

As you may have noticed, during an `adversary emulation`, the red team only receives one threat intelligence report. So why is this referred to as a lifecycle, when there is a defined end? The answer is that adversary emulation is a specific use case for threat intelligence, and that most work done by `intelligence analysts` is ongoing (circular).

## Threat Intelligence Sources

There are many different sources of `cyber threat intelligence`, ranging from open-source knowledge bases, to companies' own internal threat intelligence teams. Of course, when gathering threat intelligence, one should make use of all resources available to make the most well-informed decisions possible.

#### Open-Source Threat Intelligence

`Open-source threat intelligence` is information that is available to anyone and is an invaluable resource. [MITRE ATT&CK](https://attack.mitre.org/), of course, is a very well-known example, but there are many more sources including cybersecurity blogs, GitHub repositories, and independent research. Some additional examples are:

- [Public reports](https://thedfirreport.com/reports/) published by [The DFIR Report](https://thedfirreport.com), a commerical threat intelligence provider.
- [Abuse.ch](https://abuse.ch), a Swiss non-profit supported by [Spamhaus](https://www.spamhaus.com/), which maintains multiple useful threat intelligence resources including [URLhaus](https://urlhaus.abuse.ch/) (malware URLs), and [ThreatFox](https://threatfox.abuse.ch/) (malware IOCs).
- [OpenPhish](https://openphish.com/phishing_feeds.html) maintains a freely-available [phishing URL feed](https://raw.githubusercontent.com/openphish/public_feed/refs/heads/main/feed.txt), alongside paid options.


<div class="card bg-light mb-6">
    <div class="card-body">
	  <p class="mb-0"><strong>Note: </strong> There is a popular GitHub repository called <a href="https://github.com/hslatman/awesome-threat-intelligence">awesome-threat-intelligence</a> which aims to maintain a list of open-source threat intelligence resources. Definitely worth checking out.</p>
          </div>
</div>

#### Commercial Threat Intelligence Providers

`Commercial threat intelligence providers` are companies who gather, analyze, and sell threat intelligence as a business, often providing access to proprietary telemetry and dedicated analyst support. Some well-known providers are [Mandiant](https://cloud.google.com/security/mandiant), [Crowdstrike](https://www.crowdstrike.com), and [Recorded Future](https://www.recordedfuture.com/).

#### Information Sharing and Analysis Centers

`Information Sharing and Analysis Centers (ISACs)` are industry-specific sharing communities that provide relevant, sector-focused threat data. Note that these are typically closed communities requiring formal application and verified employment within a qualifying organization. Examples include: [FS-ISAC](https://www.fsisac.com/) (financial sector), [Health-ISAC](https://health-isac.org/) (health sector), [MS-ISAC](https://www.cisecurity.org/ms-isac) (U.S. states, local, tribal, and territorial government organizations).

#### Government and CERT Advisories

Many `government agencies` and `CERTs (Computer Emergency Response Teams)` maintain public advisory boards where they publish reports on active campaigns and threat actors.

- [CISA](https://www.cisa.gov/): the United States' Cybersecurity & Infrastructure Security Agency frequently publishes [cybersecurity alerts and advisories](https://www.cisa.gov/news-events/cybersecurity-advisories).
- [NCSC](https://www.ncsc.gov.uk/): the United Kingdom's `National Cyber Security Centre` frequently publish [reports and advisories](https://www.ncsc.gov.uk/section/keep-up-to-date/reports-advisories).
- [CERT-EU](https://cert.europa.eu/): the dedicated CERT for EU institutions, bodies, offices, and agencies maintain a feed of [security advisories](https://cert.europa.eu/publications/security-advisories).

#### Internal Threat Intelligence Teams

Some (typically larger) companies have `dedicated internal threat intelligence teams`, who constantly gather and analyze threat intelligence relevant to their organization specifically. Internal teams have access to telemetry regarding current and past attacks against their organization, and therefore are often the most relevant sources for themselves, `especially for an adversary emulation`.

## Threat Intelligence Platforms

`Threat Intelligence Platforms (TIPs)` are centralized repositories used to aggregate, manage, and share threat intelligence. Two open-source examples are [MISP](https://github.com/misp/misp) and [OpenCTI](https://github.com/opencti-platform/opencti). There are also plenty of commercial options, of course, such as [ThreatQuotient](https://www.threatq.com/) and [Anomali ThreatStream](https://www.anomali.com/products/threatstream).

![](images/module-543-005.png)

Threat intelligence platforms collect data from all the sources mentioned above, often using the CTI-specific protocol [TAXII (Trusted Automated eXchange of Intelligence Information)](https://oasis-open.github.io/cti-documentation/taxii/intro.html) to pull structured threat data packaged in the [STIX (Structured Threat Information eXpression)](https://oasis-open.github.io/cti-documentation/stix/intro.html) format.

## Example: Picking a Threat Actor to Emulate

Let us imagine that we were selecting a threat actor to emulate for a certain engagement. For example, let us say we were hired specifically by a `healthcare network` operating multiple `hospitals and clinics` across `California`. Assuming there is no internal threat intelligence team for us to consult, let us do a bit of research based on `industry` and `location` to generate a list of `threat actors` who are known to target such organizations.

There are many ways we could do this, and in practice `you should not limit yourself to one source`, but for demonstration purposes let us use the [MISP Galaxy Threat Actor Cluster](https://misp-galaxy.org/threat-actor/); specifically, the [JSON representation](https://raw.githubusercontent.com/MISP/misp-galaxy/80f9e8e2402abc5f412baec2250fece668e89ab0/clusters/threat-actor.json) available in their GitHub repository. We can download this file using [curl](https://curl.se/) like so (*using a specific commit for reproduction's sake*):

```shell
curl https://raw.githubusercontent.com/MISP/misp-galaxy/80f9e8e2402abc5f412baec2250fece668e89ab0/clusters/threat-actor.json -o threat-actor.json

 % Total    % Received % Xferd  Average Speed   Time    Time     Time  Current
 Dload  Upload   Total   Spent    Left  Speed
100 1243k  100 1243k    0     0  4484k      0 --:--:-- --:--:-- --:--:-- 4487k

head -n 50 threat-actor.json

{
 "authors": [
 "Alexandre Dulaunoy",
 "Florian Roth",
 "Thomas Schreck",
 "Timo Steffens",
 "Various"
 ],
 "category": "actor",
 "description": "Known or estimated adversary groups targeting organizations and employees. Adversary groups are regularly confused with their initial operation or campaign. threat-actor-classification meta can be used to clarify the understanding of the threat-actor if also considered as operation, campaign or activity group.",
 "name": "Threat Actor",
 "source": "MISP Project",
 "type": "threat-actor",
 "uuid": "7cdff317-a673-4474-84ec-4f1754947823",
 "values": [
 {
 "description": "PLA Unit 61398 (Chinese: 61398部队, Pinyin: 61398 bùduì) is the Military Unit Cover Designator (MUCD)[1] of a People's Liberation Army advanced persistent threat unit that has been alleged to be a source of Chinese computer hacking attacks",
 "meta": {
 "attribution-confidence": "50",
 "cfr-suspected-state-sponsor": "China",
 "cfr-suspected-victims": [
 "United States",
 "Taiwan",
 "Israel",
 "Norway",
 "United Arab Emirates",
 "United Kingdom",
 "Singapore",
 "India",
 "Belgium",
 "South Africa",
 "Switzerland",
 "Canada",
 "France",
 "Luxembourg",
 "Japan"
 ],
 "cfr-target-category": [
 "Private sector",
 "Government"
 ],
 "cfr-type-of-incident": "Espionage",
 "country": "CN",
 "refs": [
 "https://en.wikipedia.org/wiki/PLA_Unit_61398",
 "http://intelreport.mandiant.com/Mandiant_APT1_Report.pdf",
...SNIP...
```

We can use [jq](https://github.com/jqlang/jq) to filter the JSON file for threat actors who have been known to target the `Healthcare` industry within the `United States` specifically by looking for relevant `cfr-suspected-victims` and `cfr-target-category` metadata values:

```shell
jq '.values[] | select ((.meta["cfr-suspected-victims"] | index("United States")) and (.meta["cfr-target-category"] | index("Healthcare"))).value' threat-actor.json

"Molerats"
"WIZARD SPIDER"
"APT41"
"Tortoiseshell"
"APT9"
"APT42"
"BANISHED KITTEN"
```

<div class="card bg-light mb-6">
    <div class="card-body">
        <p class="mb-0"><strong>Note:</strong> Fields beginning with <code>cfr-</code> come from the <a href="https://www.cfr.org/">Council on Foreign Relations</a>, specifically from their public <a href="https://www.cfr.org/cyber-operations/">Cyber Operations Tracker</a> database. These fields contain historical data imported into the galaxy and are not always up-to-date.</p>
    </div>
</div>

With a list of seven threat actors, we can begin looking into each one manually to see whether they are relevant to our specific target organization. [Molerats](https://attack.mitre.org/groups/G0021/), for example, is probably not the most relevant threat actor we could emulate, as it is a politically motivated group that would be unlikely to target a healthcare network in California.

```shell
 jq '.values[] | select (.value == "Molerats")' threat-actor.json

{
 "description": "In October 2012, malware attacks against Israeli government targets grabbed media attention as officials temporarily cut off Internet access for its entire police force and banned the use of USB memory sticks. Security researchers subsequently linked these attacks to a broader, yearlong campaign that targeted not just Israelis but Palestinians as well. and as discovered later, even the U.S. and UK governments. Further research revealed a connection between these attacks and members of the so-called “Gaza Hackers Team.” We refer to this campaign as “Molerats.”",
 "meta": {
 "cfr-suspected-state-sponsor": "Palestine",
 "cfr-suspected-victims": [
 "United States",
 "Israel",
 "Palestine",
 "Middle East",
 "Europe"
 ],
 "cfr-target-category": [
 "Government",
 "Defense",
 "Energy",
 "Finance",
 "Healthcare",
 "Pharmaceuticals",
 "Education",
 "Media",
 "NGOs",
 "Civil Society",
 "Legal",
 "Military"
 ],
 "cfr-type-of-incident": "Espionage",
 "country": "PS",
...SNIP...
 "synonyms": [
 "Gaza Hackers Team",
 "Gaza cybergang",
 "Gaza Cybergang",
 "Operation Molerats",
 "Extreme Jackal",
 "Moonlight",
 "ALUMINUM SARATOGA",
 "G0021",
 "BLACKSTEM"
 ]
 },
...SNIP...
 "uuid": "f7c2e501-73b1-400f-a5d9-2e2e07b7dfde",
 "value": "Molerats"
}
```

Going through the rest of the list, [WIZARD SPIDER](https://attack.mitre.org/groups/G0102/) stands out as a relevant threat actor, as they have been known to conduct `ransomware campaigns` against a wide variety of organizations, including `hospitals in the United States`.

![](images/module-543-006.png)

As you can imagine, threat intelligence requires heavy research, and there is no single "correct way" to do it. There might be a more relevant threat actor to emulate than `WIZARD SPIDER` (there definitely is, considering [they broke apart in 2022](https://eurepoc.eu/wp-content/uploads/2023/07/Conti-Wizard-Spider-EN.pdf)), but let us pretend we did our homework, checked multiple sources, and decided emulating them specifically would provide the most value to our target hospital.

An important aspect to consider when evaluating threat actors, is to `ensure the chosen adversary's sophistication matches the maturity of the blue team`. Half the point of red teaming is to train the blue team, after all, and emulating a nation-state actor against a mid-level SOC provides less educational value than emulating a noisy ransomware group.

---

Refer to the following description of `Northmark Group` for the final question:

Northmark Group operates 180 department stores across Canada, plus a high-volume e-commerce platform headquartered in Toronto. In-store card terminals run on aging [POS](https://en.wikipedia.org/wiki/Point_of_sale) hardware. Their most sensitive asset (their "crown jewels") is cardholder data. They have a mid-sized SOC, as well as EDR deployed, but have limited detection engineering capacity, and no internal threat intelligence function.


# Identifying TTPs
---

## The Pyramid of Pain

The [Pyramid of Pain](https://detect-respond.blogspot.com/2013/03/the-pyramid-of-pain.html) is a well-known model that describes the relationship between different types of `indicators` belonging to an adversary and the amount of "pain" caused to the adversary if a defender detects or blocks them. Note that the lower tiers (up to network/host artifacts) are `indicators of compromise (IOCs)`, whereas the top two tiers (tools and TTPs) are `behavioral indicators`, a.k.a. [indicators of attack (IOAs)](https://www.crowdstrike.com/en-us/cybersecurity-101/threat-intelligence/ioa-vs-ioc/).

![](images/module-543-009.png)

<div class="card bg-light mb-6">
    <div class="card-body">
	  <p class="mb-0"><strong>Note: </strong>Tools can be IOCs or IOAs depending on how they are detected. For example, <a href="https://learn.microsoft.com/en-us/sysinternals/downloads/psexec">psexec</a> on its own is not an IOC until it is used maliciously.</p>
          </div>
</div>

Blocking a specific `domain name` that an adversary uses to deliver malware is fairly easy for a defender to do, but it is also quite simple for an adversary to register a new one and carry on. Consider, however, back in [2022](https://learn.microsoft.com/en-us/microsoft-365-apps/security/internet-macros-blocked), when Microsoft started `blocking VBA macros by default` in Office documents downloaded from the internet. Suddenly, threat actors were prevented from using one of their most common techniques, and dealing with that change was significantly more difficult, as it meant they had to switch to something else entirely.

To emulate an adversary as closely as possible, we should theoretically reproduce `all indicators` of said adversary (`IOAs and IOCs`), but this is obviously unrealistic. We do not control the domain names and IP addresses used by threat actors, and even if we did, they would quickly change, causing us to waste time testing static detections. The point is not that you should ignore IOCs when mimicking adversarial behavior, but that it is important to `focus on the TTPs at the top of the pyramid`; those are the slowest-changing indicators, from which the blue team gains the most value when learning how to deal with them.

## (Starting with) MITRE ATT&CK Navigator Layers

Let's say we selected a threat actor to emulate. We now need to gather as much data as possible regarding their TTPs, so that we can faithfully emulate their behavior. This is falls under `tactical` and `technical` threat intelligence, so the same sources from the previous section apply. We will focus primarily on gathering techniques in this section, but it is also important to watch for procedure-level details and IOCs, which are typically typically found in the these same resources.

A great place to start is [MITRE ATT&CK](https://attack.mitre.org/), specifically the relevant `group page` for the chosen threat actor. MITRE lists every technique associated with the threat actor here, including procedures (see the `"Use"` column) and citations. Furthermore, MITRE provides [ATT&CK Navigator](https://mitre-attack.github.io/attack-navigator/) layers for each threat actor, which visualize associated techniques as a heatmap.

![](images/module-543-016.png)

[Navigator](https://mitre-attack.github.io/attack-navigator/) was briefly introduced in the previous module ([Red Team Mindset](https://academy.hackthebox.com/app/module/542)), but to recap, it is a web-based tool for annotating and visualizing MITRE ATT&CK matrices. In the case of these threat actor layers specifically, observed techniques are highlighted and include links to primary sources. Navigator is a great tool for both red and blue teams alike, and taking a few minutes to familiarize yourself with its operation is highly recommended.

![](images/module-543-015.png)

## Filling In Gaps

Although the layers MITRE provide are very useful, they are far from comprehensive (some more than others). There are often gaps in mapped techniques, and specific implementations or other IOCs are frequently missing.

Take [APT1's layer](https://mitre-attack.github.io/attack-navigator//#layerURL=https%3A%2F%2Fattack.mitre.org%2Fgroups%2FG0006%2FG0006-enterprise-layer.json) for example: the [Windows Command Shell (T1059.003)](https://attack.mitre.org/techniques/T1059/003/) sub-technique is the only marked technique under the [Execution (TA0002)](https://attack.mitre.org/tactics/TA0002/) tactic. At the same time, both the [Spearphishing Attachment (T1566.001)](https://attack.mitre.org/techniques/T1566/001/) and [Spearphishing Link (T1566.002)](https://attack.mitre.org/techniques/T1566/002/) sub-techniques are marked. Logically, one would expect [Malicious Link (T1204.001)](https://attack.mitre.org/techniques/T1204/001/) and [Malicious File (T1204.002)](https://attack.mitre.org/techniques/T1204/002/) to be marked, yet they are not.

![](images/module-543-014.png)

The point once again is that you should not rely solely on one source of threat intelligence. Fortunately, there are plenty of ways we can fill in the gaps and create a more complete representation of the threat actor we want to emulate.

<div class="card bg-light mb-6">
    <div class="card-body">
	  <p class="mb-0"><strong>Note: </strong>The following five strategies are listed roughly in order of preference. Citations are always preferred to inference, as every technique added by inference is a technique the actor may not actually use. Too much guessing, and you might end up simulating a generic adversary instead of the intended one.</p>
          </div>
</div>

#### Parsing Threat Intelligence Reports

One of the best ways to fill in gaps is to reference recent threat intelligence reports about the specific threat actor and extract TTPs ourselves. You will notice that some reports ([example below](https://thedfirreport.com/2026/06/29/from-bing-search-to-ransomware-bumblebee-and-adaptixc2-deliver-akira-3/)) explicitly list TTPs, IOCs, and [Yara](https://virustotal.github.io/yara/) rules, while others do not. Both types of reports are useful.

![](images/module-543-013.png)

[This](https://www.microsoft.com/en-us/security/blog/2026/03/31/whatsapp-malware-campaign-delivers-vbs-payloads-msi-backdoors) report from Microsoft, for example, does a great job describing a specific malware campaign delivered via [Whatsapp](https://www.whatsapp.com/), but does not explicity list specific techniques (though high-level tactics, IOCs, and hunting queries are included). Extrapolating TTPs manually can be somewhat tedious, especially if you do not have the entire [Enterprise matrix](https://attack.mitre.org/matrices/enterprise/) (or other relevant matrix) memorized, but as shown below, we managed to pull eight unique techniques out of these two short paragraphs alone.

![](images/module-543-012.png)

<div class="card bg-light mb-6">
    <div class="card-body">
	  <p class="mb-0"><strong>Note: </strong>You can use AI/LLMs to extract TTPs from threat intelligence reports and blog posts quickly. <code>Just remember to keep client and confidential information out of public models.</code></p>
          </div>
</div>

#### Adding Techniques from Associated Custom Software

Another good way to gather techniques is by looking at software associated with the threat actor (e.g. on the MITRE group pages), and then determining the techniques implemented in that software. It is best to focus on `specific` and especially `custom` tools, as the implemented techniques are more likely to be used by the threat actor. For example, on [APT1's group page](https://attack.mitre.org/groups/G0006/), we can see they have been observed using `Cachedump` (presumably the [Metasploit module](https://github.com/rapid7/metasploit-framework/blob/master/documentation/modules/post/windows/gather/cachedump.md)). Given that this tool has only one specific use case (dumping cached domain credentials), it is fairly safe to attribute this technique to the threat actor.

![](images/module-543-008.png)

It is better to avoid commonly used "multi-feature" software unless you can find further details about the specific way it was used by the threat actor. APT1 has been observed using [Mimikatz](https://github.com/gentilkiwi/mimikatz), for example, but that could mean a lot of things since there are about 20 techniques associated with Mimikatz, it is unlikely APT1 utilized every one.

![](images/module-543-011.png)

#### Filling in Missing Dependencies

Filling in missing technique dependencies is another strategy you can use, as demonstrated earlier in this section (e.g., [Spearphishing Link (T1566.002)](https://attack.mitre.org/techniques/T1566/002/) implies [User Execution: Malicious Link (T1204.001)](https://attack.mitre.org/techniques/T1204/001/)). Keep in mind, however, that this involves an element of guesswork.

#### Referring to Peer Threat Actors

Filling in missing techniques based on those known to be used by similar threat actors is another strategy we can use. For example, suppose we want to emulate [FIN7](https://attack.mitre.org/groups/G0046/), an eastern European financially motivated threat actor that pivoted to focusing primarily on ["big-game"](https://www.crowdstrike.com/en-us/cybersecurity-101/ransomware/big-game-hunting/) ransomware in 2020. We might look at the techniques associated with [WIZARD SPIDER](https://attack.mitre.org/groups/G0102/) and [INDRIK SPIDER](https://attack.mitre.org/groups/G0119/), as these are two other examples of `"big-game"` ransomware groups.

Navigator can overlay multiple threat actor layers (as explained in [this document](https://attack.mitre.org/docs/training-cti/Comparing%20Layers%20in%20Navigator.pdf)). Combining all three, we can see that there is some overlap (green and yellow techniques) as well as techniques associated with only a single group. We can go through these and use our professional judgment to determine whether incorporating them makes sense to fill in gaps.

![](images/module-543-010.png)

#### Referring to Common Techniques

Finally, we can look at common or trending techniques across the entire threat landscape to fill in any remaining gaps. Many cybersecurity vendors, for example, publish yearly "Top 10 TTPs" lists based on their own telemetry (e.g., [Picus](https://www.picussecurity.com/resource/the-top-ten-mitre-attack-techniques), [Red Canary](https://redcanary.com/blog/threat-detection/2025-threat-detection-report-midyear/)).

This is the weakest of the five strategies precisely because these lists are not actor-specific, and instead cover techniques from all kinds of threat actors. Therefore, we must ensure that we only use plausible techniques given our actor's known objectives and sophistication.

![](images/module-543-007.png)

By this point, we should have a much clearer understanding of the techniques the threat actor we intend to emulate might use.

---

Refer to the following paragraph for the third question:

After gaining an initial foothold, `HTB-03` retrieved its second-stage loader from the group's command-and-control server at `telemetry-eu-cloud[.]net`, saving it to `C:\ProgramData\Intel\Drivers\WinRingUpdate.exe`. The loader ships packed so that AV engines see only high-entropy bytes at rest. A lightweight, heavily string-obfuscated `PowerShell` launcher, dropped as `C:\Windows\Temp\sysmon-helper.ps1`, decodes the embedded Base64 blob back into the executable payload immediately before running it.


# Profiles and Plans
---

So far, we have focused on `adversary emulation`, using `cyber threat intelligence` to both `select an adversary` and `gather their TTPs`. In this section, we will discuss the artifacts red teams actually work with, beginning with `threat profiles`, which define `who` the red team is portraying and apply to both `simulations` and `emulations`. Afterward, we will cover `emulation plans`, which define `how` a specific adversary is emulated, before concluding with the planning process that accompanies `adversary simulation`.

## Threat Profiles

`Threat profiles` serve as roadmaps for red teams, defining the threat actor they are playing the role of. Both `simulations` and `emulations` utilize threat profiles, however the way they are designed and implemented is slightly different.

<div class="card bg-light mb-6">
    <div class="card-body">
	  <p class="mb-0"><strong>Note: </strong>Red team planning is by no means standardized, and so you will frequently encounter conflicting information on both terminology and structure. This section is meant to illustrate common practice, and not a fixed routine that is always followed by every red team.</p>
          </div>
</div>

#### Adversary Simulation

A threat profile created for an `adversary simulation` defines the `type of threat actor` to be simulated, as opposed to any specific one. It serves primarily as `guidance` on how to act, and the focus is on the `objective` defined in collaboration with the white team. The goal of the red team is to achieve that objective while staying `"in character"`, as defined in the profile.

A threat profile used for an adversary simulation might look something like this:

| Field | Description | Example |
|---|---|---|
| Objective(s) | The simulated adversary's objective(s) | Demonstrate access to and the ability to encrypt the backup infrastructure. |
| Perspective | The "starting point" of the red team (e.g., outsider, assumed breach, insider threat) | Outsider, but fall back to assumed breach if the red team can not obtain a foothold within 30 days. |
| Capability | The simulated adversary's capabilities and constraints | Moderate capability: comfortable living off the land, but no zero-days, custom implants, or APT-level infrastructure. |
| Tempo | The simulated adversary's attack tempo (e.g. smash-and-grab, slow-and-low) | Smash-and-grab |

Depending on the engagement, team, or client, simulation profiles may be more or less detailed than the one above, but generally speaking, they stay relatively high-level. With no specific TTPs to emulate, `the red team is free to choose how they achieve their objective(s), as long as they 1) stay in character and 2) adhere to the rules of engagment (RoE)`.

#### Adversary Emulation

Threat profiles created for `adversary emulation` describe a `specific threat actor` built directly from `targeted threat intelligence`. Such profiles are `highly detailed`, describing precisely `who` the red team must emulate.

A threat profile used for an adversary emulation may look something like this:

| Field | Description | Example |
| --- | --- | --- |
| Name/Aliases | The names and aliases the threat actor is known by | LAPSUS$, Strawberry Tempest ([Microsoft](https://www.microsoft.com/en-us)), Slippy Spider ([Crowdstrike](https://www.crowdstrike.com/en-us/adversaries/slippy-spider/)), G1004 ([MITRE](https://www.mitre.org/)) |
| Description | A description of the threat actor | A loosely organized, extortion-focused threat group that gained notoriety in late 2021. Known for loud social engineering tactics and targeting large, high-profile organizations |
| Objective(s) | The threat actor's inferred objective(s) | Large-scale data theft, proprietary source code exfiltration |
| Motivation | The threat actor's inferred motivation | Financial extortion and public notoriety |
| Targeted Sector(s) | The sectors/industries targeted by the threat actor | Technology, Telecommunications, Gaming, Government, Media, and Healthcare (Global) |
| Tempo | The threat actor's observed attack tempo | Smash-and-grab. The group moves aggressively from initial access to exfiltration, often publicly taunting victims on [Telegram](https://telegram.org/) while the intrusion is still active |
| Threat Scenario(s) | Attack path(s) the red team should aim to emulate, based on observed/predicted threat actor behavior | *See example below* |
| TTPs |  TTPs the threat actor has been observed using | *See Navigator layer below* |

Example threat scenario based on observed `LAPSUS$` behavior:

1. `Reconnaissance, Resource Development`: Purchase valid employee credentials and session tokens from infostealer logs and initial access brokers, then enrich a target list of employees from public sources.

2. `Initial Access`: Authenticate to an internet-facing service (e.g., VPN, VDI, Citrix, SSO IdP) with the purchased credentials. Defeat MFA by flooding the user with repeated push notifications until one is approved, and/or SIM-swap the user to intercept an SMS code or replay a stolen session token.

3. `Discovery`: Enumerate the IdP and cloud tenant (users, groups, roles, and privileged accounts), then search through SharePoint, Confluence, Jira, Slack, Teams, and code repositories for network layout, remote-access instructions, and the path to the crown jewels.

4. `Credential Access, Privilege Escalation, Persistence`: Mine repositories, scripts, and chat histories for hardcoded secrets and privileged credentials, dumping credentials where endpoint access allows. Escalate via over-privileged accounts and unpatched internal systems, then entrench by registering an attacker-controlled MFA method on a compromised account and weakening MFA policy.

5. `Collection, Exfiltration`: Locate and stage the target data (primarily source-code repositories and sensitive business data), then exfiltrate it to attacker-controlled infrastructure behind a commercial VPN to blend in with legitimate traffic.

Example Navigator layer describing observed TTPs ([source](https://attack.mitre.org/groups/G1004/G1004-enterprise-layer.json)):

![](images/module-543-017.png)

In comparison to the simulation profile, emulation profiles are much more detailed. The red team still aims to achieve the set objectives, however they are not as free to pick how to achieve them, rather they must mimic the observed TTPs of the chosen threat actor as closely as possible.

## Emulation Plans

In `adversary emulations`, the threat profile describes `who` is being emulated, and the emulation plan defines `how`. The red team is responsible for developing this plan, operationalizing the agreed-upon threat scenarios by setting up infrastructure that mimics the chosen threat actor's, as well as obtaining/developing tooling to be able to execute the required TTPs.

Of course, the `exact` steps a threat actor took to compromise `"organization A"` might not work with `"organization B"`, and so most adversary emulations afford red teams a sliver of creative liberty. Some scenario steps (such as purchasing infostealer logs) may not be possible or even legal to perform, in which case the red and white teams might collaborate to simulate the result. The red team should adapt scenarios to the environment they are attacking, based on how they believe the chosen threat actor would behave. After all, it would be foolish to imagine a threat actor would reproduce their past actions 1:1 against a different target.

#### MITRE CTID Adversary Emulation Library

MITRE's [Center for Threat-Informed Defense (CTID)](https://ctid.mitre.org/) publishes and maintains a library of various adversary emulation plans on [GitHub](https://github.com/center-for-threat-informed-defense/adversary_emulation_library), including detailed `intelligence summaries`, `threat scenarios`, and `emulation plans`. These are `highly specific`, providing the exact commands to be run, and are definitely worth checking out.

![](images/module-543-018.png)

## ...simulation plans?

`Classic red teaming` is more loosely defined than `adversary emulation`, but that certainly does not mean that there is a lack of planning involved. Red teams develop internal attack plans based on the threat profiles given to them, making use of any and all information available. These plans are dynamic, and go through many changes over the course of the exercise as the red team conducts reconnaissance/enumeration and discovers further initial access/privilege escalation vectors.


# Reconnaissance for Red Teamers
---

<div class="card bg-light mb-6">
    <div class="card-body">
	  <p class="mb-0">
      "Reconnaissance consists of techniques that involve adversaries actively or passively gathering information that can be used to support targeting. Such information may include details of the victim organization, infrastructure, or staff/personnel. This information can be leveraged by the adversary to aid in other phases of the adversary lifecycle, such as using gathered information to plan and execute <a href="https://attack.mitre.org/tactics/TA0001/">Initial Access</a>, to scope and prioritize post-compromise objectives, or to drive and lead further <a href="https://attack.mitre.org/tactics/TA0043/">Reconnaissance</a> efforts." (<a href="https://attack.mitre.org/tactics/TA0043/">MITRE ATT&CK</a>)
      </p>
    </div>
</div>

## Knowledge is Power

The primary objective of reconnaissance is to identify potential ways "into" the target organization. The more information an adversary can gather on a target organization and its operations, the more likely it is to identify weak points it can exploit. A large percentage of successful cyberattacks involve phishing (either to gather information, or as an initial access vector), so there is certainly a large emphasis on identifying employees, emails, and business relationships, however this is only a small portion of all the useful information that can be gathered. For instance, an adversary might gather information on:

| Category | Examples |
|---|---|
| `Network/Infrastructure` | IP addresses, [ASNs](https://www.cloudflare.com/learning/network-layer/what-is-an-autonomous-system/), hosting providers, physical locations |
| `Domains/DNS` | [WHOIS](https://en.wikipedia.org/wiki/WHOIS), [RDAP](https://www.icann.org/en/contracted-parties/registry-operators/resources/registration-data-access-protocol), subdomains, virtual hosts, DNS records (incl. email configurations) |
| `SSL/TLS Certificate Data` | [Subject Alternative Names (SANs)](https://support.dnsimple.com/articles/what-is-ssl-san/), [Certificate Transparency (CT) logs](https://letsencrypt.org/docs/ct-logs/), subject/issuer metadata |
| `Hosts/Services` | Open ports, service banners, operating systems, exposed devices |
| `Web applications` | Technology stacks, hidden files/directories, APIs |
| `Defensive architecture` | Web Application Firewalls (WAFs), load balancers, mail filtering gateways, VPN/remote access gateways, physical locations/security controls |
| `People/Organization` | Employee contact information, corporate hierarchies, social media footprints, public code repositories |
| `Corporate/Supply Chain` | Third-party vendors, managed service providers (MSPs), recent mergers/acquisitions |
| `Credentials/Breach Data` | Historically compromised passwords, infostealer logs, leaked internal documents |

`Reconnaissance` is the `first step` of most red team exercises, with the exception being `assumed breach` scenarios, where it can be mostly skipped. However, reconnaissance also happens `before the exercise even begins`, during threat intelligence and planning activities (with scoping and authorization, of course). Information about the target organization and its employees is used to help dictate the (type of) threat actor to be simulated or emulated. Under [TIBER-EU](https://www.ecb.europa.eu/paym/cyber-resilience/tiber-eu/html/index.en.html), for example, threat intelligence providers must gather and provide a long list of actionable intelligence (using `strictly passive techniques`).

![](images/module-543-021.png)

#### Active and Passive Techniques

Information can be gathered in one of two ways: `actively or passively`.

- `Active reconnaissance techniques` gather information through `direct interaction` with target infrastructure, systems, or people.
- `Passive reconnaissance techniques` gather information on the target organization `indirectly`.

Generally speaking, more capable adversaries try to gather information passively rather than actively, because the chance of being caught/detected is much lower. A lot of information does not require strictly active or passive techniques to be gathered. For example, determining the ports that are open on a target machine connected to the internet could be done with an [Nmap](https://nmap.org/) scan (an `active` technique), but the same information could also be found passively, by using services such as [Shodan](https://www.shodan.io) or [Censys](https://censys.io) who perform internet-wide scans and provide free/paid access to anybody (ATT&CK: [Search Open Technical Databases: Scan Databases (T1596.005)](https://attack.mitre.org/techniques/T1596/005/)). In both cases the adversary determines the open ports, but in the latter case they did so without ever interacting with the target system.

![](images/module-543-020.png)

In adversary simulations, red teams should gather information using reconnaissance techniques they deem appropriate/necessary, and in adversary emulations, red teams should target information and use techniques based on the specific threat actor (e.g., if the threat actor being emulated gets in through phishing attacks 90% of the time, then the red team should not spend their time scoping out physical branches for open windows).

## Operational Security

`Operational Security (OPSEC/OpSec)`, or `Operations Security` is yet another term borrowed from the military. Specifically, it is a systematic process for identifying and denying information to adversaries, in order to protect your team and achieve your objectives. In a red-teaming context, OPSEC usually means `evading detection by the blue team`, but it also includes things like protecting client data and red team infrastructure from real threats. For now we will focus on the evasion aspect.

On standard penetration tests, OPSEC (in the evasion sense) is typically not a concern, as the organization's defenders are fully aware of the testing going on and will usually create firewall/AV exceptions, etc. This leads to many pentesters developing the habit of running ultra-noisy tools to gather as much information as quickly and efficiently as possible. This is `not something we can do as red teamers`.

<div class="card bg-light mb-6">
    <div class="card-body">
	  <p class="mb-0"><strong>Note: </strong>It is assumed that students of this module are already familiar with common reconnaissance techniques (we have a lot of modules that cover these already), and so the focus of these next few sections will not be on teaching specific tools or techniques, but rather on building OPSEC awareness.</p>
          </div>
</div>

![](images/module-543-019.png)

As shown in the image above, the `OPSEC` process is a cycle composed of five steps (you may have noticed it's quite similar to the risk management cycle from [last module](https://academy.hackthebox.com/app/module/542)). When applied in the context of a red team exercise (again, evasion-specifically), it looks something like this:

| Step | Description | Red Team Example |
|---|---|---|
| `1. Identify critical information` | Identify information important to your team, which if exposed, could be useful to an adversary | C2 IP addresses/domains, team identities/locations, etc. |
| `2. Analyze threats` | Evaluate potential threats (anyone with the intent/capability to cause harm) | The blue team, automated AV/EDR solutions, security guards, etc. |
| `3. Analyze vulnerabilities` | Examine the vulnerabilities of your team | Essentially, what indicators will you leave behind, which could turn into useful IOCs |
| `4. Assess risk` | Calculate and assess the risks your team face (remember, `Risk = Threat x Vulnerabilities x Impact`) | Determine the risk of taking an action, based on all of the above information |
| `5. Apply countermeasures` | Respond to identified risks (accept, mitigate, remediate, etc.) | Using disposable redirectors, proxies, obfuscating payloads, using sacrificial child processes, etc. |

Put simply, `good OPSEC limits the creation of useful IOCs`. As a red teamer, OPSEC should be considered before `every action taken`.

<div class="card bg-light mb-6">
    <div class="card-body">
	  <p class="mb-0"><strong>Note: </strong>If the threat actor being simulated/emulated has poor OPSEC, the red team should take that into account and act accordingly.</p>
          </div>
</div>

## Don't forget to (OP)LOG!

In the [previous module](https://academy.hackthebox.com/app/module/542), the concept of an `Operator Log (OPLOG)` was introduced. It is important to start logging from the very beginning of the exercise, even if information is gathered indirectly. The point of the OPLOG is to provide a `complete and timestamped record of all actions taken by the red team`. If the red team passively identifies and then exploits a vulnerability in an obscure subdomain, then the blue team will want to know how this subdomain was identified in the first place.


# Domains and Certificates
---


<div class="card bg-light mb-6">
    <div class="card-body">
	  <p class="mb-0"><strong>Note: </strong>As you follow along with the examples shown in these next few sections, feel free to use the script at <code>/home/htb-student/reset-logs.sh</code> to reset the log files at any point (run with sudo).</p>
          </div>
</div>

---

There is a wealth of information pertaining to domains that adversaries can find useful during initial reconnaissance:

- `FQDNs, subdomains, virtual hosts`: Every additional application, service, or machine that a threat actor can identify grants them additional sources of information, as well as a larger attack surface. 
- `DNS records`: Can reveal additional domains, IP addresses, technologies in use (e.g. via verification records), and e-mail security configurations.
- `SSL/TLS certificates`: Can expose additional domains, employee details, and underlying technology.
- `RDAP/WHOIS`: Registration records can expose employee names, emails, and organizational units. While global privacy policies now redact much of this data, some TLDs like [.us](https://www.about.us/) do not allow redaction of whois details.

HTB Academy has several modules that cover specific tools and techniques for gathering this information:

- [Information Gathering - Web Edition](https://academy.hackthebox.com/app/module/144) (part of [CPTS](https://academy.hackthebox.com/app/paths/16) and [CWES](https://academy.hackthebox.com/app/paths/17))
- [OSINT: Corporate Recon](https://academy.hackthebox.com/app/module/28)
- [Footprinting](https://academy.hackthebox.com/app/module/112) (part of [CPTS](https://academy.hackthebox.com/app/paths/16))

## Case Study: Active DNS Reconnaissance

As penetration testers, domain reconnaissance should be very familiar. While some projects provide a strictly defined scope where mapping additional attack surface is unnecessary or disallowed, others assign a `*.target.tld` scope requiring you to map out subdomains independently.

Attempting a DNS zone transfer ([AXFR](https://datatracker.ietf.org/doc/html/rfc5936) or [IXFR](https://datatracker.ietf.org/doc/html/rfc1995)) is a classic reconnaissance technique. If successful, an adversary can quickly gain a wealth of information about the domain, including subdomains and configuration records. Nowadays, most admins and defenders are well aware of the security risks associated with unrestricted zone transfers. However, misconfigured nameservers still persist (around 8% of all nameservers, according to [Recon Wave, 2024](https://reconwave.com/blog/post/alarming-prevalence-of-zone-transfers)).

```shell
dig axfr greycliffbank.htb @10.129.201.127

; <<>> DiG 9.20.18-1ubuntu2.1-Ubuntu <<>> axfr greycliffbank.htb @10.129.201.127
;; global options: +cmd
greycliffbank.htb.  300 IN  SOA ns1.greycliffbank.htb. hostmaster.greycliffbank.htb. 2026080101 43200 900 345600 7200
greycliffbank.htb.  300 IN  NS  ns1.greycliffbank.htb.
greycliffbank.htb.  300 IN  A   10.129.201.127
api.greycliffbank.htb.  300 IN  A   10.129.201.127
mail.greycliffbank.htb. 300 IN  A   10.129.201.127
ns1.greycliffbank.htb.  300 IN  A   10.129.201.127
www.greycliffbank.htb.  300 IN  A   10.129.201.127
greycliffbank.htb.  300 IN  SOA ns1.greycliffbank.htb. hostmaster.greycliffbank.htb. 2026080101 43200 900 345600 7200
;; Query time: 590 msec
;; SERVER: 10.129.201.127#53(10.129.201.127) (TCP)
;; WHEN: Sat Aug 01 23:39:30 PDT 2026
;; XFR size: 8 records (messages 1, bytes 268)
```

Zone transfer requests often fail because the attacker's IP isn't whitelisted. A common follow-up technique is subdomain bruteforcing, using tools such as [gobuster](https://github.com/Oj/gobuster) or [ffuf](https://github.com/ffuf/ffuf).

```shell
./gobuster dns --domain greycliffbank.htb --resolver 10.129.201.127 -w seclists/Discovery/DNS/bitquark-subdomains-top100000.txt

===============================================================
Gobuster v3.8.2
by OJ Reeves (@TheColonial) & Christian Mehlmauer (@firefart)
===============================================================
[+] Domain:     greycliffbank.htb
[+] Threads:    10
[+] Resolver:   10.129.201.127
[+] Timeout:    1s
[+] Wordlist:   seclists/Discovery/DNS/bitquark-subdomains-top100000.txt
===============================================================
Starting gobuster in DNS enumeration mode
===============================================================
www.greycliffbank.htb 10.129.201.127
mail.greycliffbank.htb 10.129.201.127
ns1.greycliffbank.htb 10.129.201.127
api.greycliffbank.htb 10.129.201.127
Progress: 101 / 100000 (0.10%)^C
```

#### IOCs

Although effective, most of the standard tools used for active reconnaissance are heavily signatured and easily detected. Zone transfers stand out because they require TCP rather than UDP (due to payload size restrictions), and specifically use [rrtypes](https://en.wikipedia.org/wiki/List_of_DNS_record_types) 251 (IXFR) or 252 (AXFR).

```shell
sudo tail -f /var/log/named/zone_transfers.log

02-Aug-2026 06:39:30.549 xfer-out: info: client @0x7f323c1fc288 10.10.16.12#45917 (greycliffbank.htb): transfer of 'greycliffbank.htb/IN': AXFR started (serial 2026080101)
02-Aug-2026 06:39:30.549 xfer-out: info: client @0x7f323c1fc288 10.10.16.12#45917 (greycliffbank.htb): transfer of 'greycliffbank.htb/IN': AXFR ended: 1 messages, 8 records, 268 bytes, 0.001 secs (268000 bytes/sec) (serial 2026080101)
```

Similarly, subdomain bruteforcing with standard tools and configurations results in hundreds of [NXDOMAIN](https://datatracker.ietf.org/doc/html/rfc8020) responses within seconds, all pointing to the same client IP:

```shell
sudo tail -f /var/log/named/queries.log

02-Aug-2026 06:40:28.801 queries: info: client @0x7f323c1f0b18 10.10.16.12#50587 (8a7ed6dd-942e-491e-910e-5eba5324599e.greycliffbank.htb): query: 8a7ed6dd-942e-491e-910e-5eba5324599e.greycliffbank.htb IN AAAA +E(0) (10.129.201.127)
02-Aug-2026 06:40:28.949 queries: info: client @0x7f323c1f0b18 10.10.16.12#57680 (8a7ed6dd-942e-491e-910e-5eba5324599e.greycliffbank.htb): query: 8a7ed6dd-942e-491e-910e-5eba5324599e.greycliffbank.htb IN A +E(0) (10.129.201.127)
02-Aug-2026 06:40:29.281 queries: info: client @0x7f323c1f0b18 10.10.16.12#54019 (greycliffbank.htb): query: greycliffbank.htb IN AAAA +E(0) (10.129.201.127)
02-Aug-2026 06:40:29.281 queries: info: client @0x7f323c1df808 10.10.16.12#54642 (greycliffbank.htb): query: greycliffbank.htb IN A +E(0) (10.129.201.127)
02-Aug-2026 06:40:29.665 queries: info: client @0x7f323c1df808 10.10.16.12#57984 (ns2.greycliffbank.htb): query: ns2.greycliffbank.htb IN AAAA +E(0) (10.129.201.127)
02-Aug-2026 06:40:29.665 queries: info: client @0x7f323c1f0b18 10.10.16.12#34728 (www.greycliffbank.htb): query: www.greycliffbank.htb IN AAAA +E(0) (10.129.201.127)
02-Aug-2026 06:40:29.665 queries: info: client @0x7f323c1e3c78 10.10.16.12#36193 (blog.greycliffbank.htb): query: blog.greycliffbank.htb IN AAAA +E(0) (10.129.201.127)
02-Aug-2026 06:40:29.665 queries: info: client @0x7f323c1e8158 10.10.16.12#56215 (smtp.greycliffbank.htb): query: smtp.greycliffbank.htb IN AAAA +E(0) (10.129.201.127)
02-Aug-2026 06:40:29.665 queries: info: client @0x7f323c1d7438 10.10.16.12#36268 (webmail.greycliffbank.htb): query: webmail.greycliffbank.htb IN AAAA +E(0) (10.129.201.127)
02-Aug-2026 06:40:29.665 queries: info: client @0x7f323c1d4648 10.10.16.12#52168 (www.greycliffbank.htb): query: www.greycliffbank.htb IN A +E(0) (10.129.201.127)
02-Aug-2026 06:40:29.665 queries: info: client @0x7f323c068508 10.10.16.12#50182 (mail.greycliffbank.htb): query: mail.greycliffbank.htb IN AAAA +E(0) (10.129.201.127)
...SNIP...
```

Defenders routinely use software like [Suricata](https://suricata.io/) (an open-source IDS/IPS) to alert on or block such activity. These solutions typically rely on large curated rule sets (such as the [Emerging Threats Ruleset](https://rules.emergingthreats.net/)), alongside context-specific custom rules, to detect malicious activity.

<div class="card bg-light mb-6">
    <div class="card-body">
	  <p class="mb-0"><strong>Note: </strong>Suricata works by monitoring network activity and not by ingesting log files, such as the ones listed above.</p>
          </div>
</div>

```shell
sudo cat /var/lib/suricata/rules/suricata.rules 

...SNIP...
## Detect zone transfers by AXFR or IXFR rrtypes
alert dns $EXTERNAL_NET any -> $HOME_NET 53 (msg:"DNS Zone Transfer (IXFR)"; flow:established,to_server; dns.rrtype:251; classtype:attempted-recon; gid:1; sid:1; rev:1;)
alert dns $EXTERNAL_NET any -> $HOME_NET 53 (msg:"DNS Zone Transfer (AXFR)"; flow:established,to_server; dns.rrtype:252; classtype:attempted-recon; gid:1; sid:2; rev:1;)

## Detect dns subdomain bruteforcing by >100 nxdomain responses within 1 minute
alert dns $HOME_NET 53 -> $EXTERNAL_NET any (msg:"DNS Subdomain Bruteforcing"; flow:established,to_client; dns.rcode:3; threshold: type threshold, track by_dst, count 100, seconds 60; classtype:attempted-recon; gid:1; sid:3; rev:1;)
...SNIP...

sudo tail -f /var/log/suricata/fast.log

...SNIP...
08/02/2026-16:50:33.017145  [**] [1:2:1] DNS Zone Transfer (AXFR) [**] [Classification: ...SNIP...] [Priority: 2] {TCP} 10.10.16.12:44859 -> 10.129.201.127:53
08/02/2026-16:50:42.525768  [**] [1:3:1] DNS Subdomain Bruteforcing [**] [Classification: ...SNIP...] [Priority: 2] {UDP} 10.129.201.127:53 -> 10.10.16.12:50910
08/02/2026-16:50:43.626812  [**] [1:3:1] DNS Subdomain Bruteforcing [**] [Classification: ...SNIP...] [Priority: 2] {UDP} 10.129.201.127:53 -> 10.10.16.12:33588
...SNIP...
```

<div class="card bg-light mb-6">
    <div class="card-body">
	  <p class="mb-0"><strong>Note: </strong>Zone transfers are not inherently malicious. If preventing zone transfers is the goal, defenders can disable or restrict them (which is the default setting in most cases). The rule above is for demonstration purposes.</p>
          </div>
</div>

#### Why worry about IOCs?

The point is that the standard penetration testing methodology many of us are used to is usually noisy and easily detectable. But, while performing reconnaissance activities we are usually still outside the target network, so what is the harm in "being loud"?

- `IP/Infrastructure burning`: If activity from our attack IP or domain is flagged during reconnaissance, that infrastructure may be categorized as malicious or added to blocklists. Subsequent actions (e.g., phishing, exploitation, C2) from those IPs will be difficult or impossible, forcing us to set up new infrastructure.
- `Historical context for incident response`: When the blue team eventually investigates an alert resulting from something we did during the exercise, they will likely look at historical SIEM logs. Loud reconnaissance traffic could act as an anchor point, allowing them to correlate activity and uncover additional attack infrastructure.
- `Losing the element of surprise`: One of the biggest advantages a red team has during an exercise is the element of surprise. Initially, the blue team is unaware that they are under attack, so generating unnecesary alerts could prompt them to increase their monitoring and concentrate their efforts.

#### Countermeasures (Theory)

So what can we do as red teamers to minimize the IOCs we leave behind for the blue team? There are generally three options:

- `Substitution`: Choosing a quieter source for the same information, e.g., [Shodan](https://www.shodan.io/)/[Censys](https://censys.com/) instead of an active scan, [CT logs](https://certificate.transparency.dev/) instead of DNS bruteforcing, passive tech fingerprinting instead of fuzzing.
- `Tuning`: Using the same source/tool, but generating fewer or less recognizable IOCs by throttling, randomizing timing, changing default user-agents, distributing requests across sources/proxies, etc. This is OPSEC-informed operation of tools we are already familiar with, not to evade any specific control, but to make sure we are not making it too easy for the blue team by generating signatured default IOCs.
- `Evasion`: Defeating a specific security control, e.g. encoding a payload to bypass a particular WAF ruleset, or evading a specific EDR, etc. Evasion is highly target-specific and usually very time-consuming.

Evasion is not always the best path, as it often demands disproportionate time and effort. An important red team skill is exercising sound operational `judgment`; that is to say, selecting techniques that achieve the objective while remaining `quiet enough` (keyword being `enough`).

#### Countermeasures (Substitution)

So, in the specific examples of zone transfers and subdomain bruteforcing, the end goal is to identify additional DNS records and subdomains to get a better idea of the organization's attack surface. Instead of running noisy bruteforcing techniques and interacting directly with the organization's nameserver, we could `substitute` them with strictly passive techniques and achieve comparable results.

There are many passive techniques for DNS enumeration (passive reconnaissance is basically an entire field on its own). [Certificate Transparency](https://certificate.transparency.dev/) logs, for example, are public, append-only, cryptographically verifiable logs of `public SSL/TLS certificates issued`, and can be used to quickly identify additional subdomains via their [subject and SAN values](https://knowledge.digicert.com/solution/what-extensions-and-details-are-included-in-a-ssl-certificate#subject-alternative-name). Common services such as [crt.sh](https://crt.sh/), [Shodan](https://ctl.shodan.io/), [Censys](https://censys.com/), and [CertObserver](https://certobserver.com/ct-search) all provide massive, searchable databases of CT logs, allowing you to gather subdomains without ever directly interacting with target infrastructure:

![](images/module-543-023.png)

<div class="card bg-light mb-6">
    <div class="card-body">
	  <p class="mb-0"><strong>Note: </strong>When using third-party tools such as CertObserver (above), the targeted organization can not log your activity, as you never interacted with them directly. That does not mean, however, that there is no trace whatsoever, as it's possible the services you used have their own logs. Determining trustworthy sources of information is yet another judgment call red teamers must make.</p>
          </div>
</div>

[Google dorking](https://www.splunk.com/en_us/blog/learn/google-dorking.html) (or \<other search engine\> dorking) is another well-known passive reconnaissance technique, allowing red teamers and threat actors to use search operators (e.g. `inurl:`, `intext:`, `ext:`) to find additional information on a target organization within Google's massive search databases. For example, to find additional subdomains for `hackthebox.com`, we can do an initial search for `site:hackthebox.com`, and then iteratively remove subdomains from the results using the minus operator, e.g. `-site:www.hackthebox.com`:

![](images/module-543-022.png)

<div class="card bg-light mb-6">
    <div class="card-body">
	  <p class="mb-0"><strong>Note: </strong>The same disclaimer as before applies in this case. Google is <a href="https://www.lydiaoncybersecurity.com/p/yes-the-fbi-can-use-your-google-search">known to provide search histories to governmental authorities</a>, but on a red team engagement specifically, where actions taken are done with authorization, the real operational risk is getting your IP blocked/rate-limited by Google for automation.</p>
          </div>
</div>

Yet another passive reconnaissance technique is the use of [passive DNS (pDNS)](https://www.circl.lu/services/passive-dns/) services, which are large repositories of historical DNS information. Operators can use them to identify (among other things) historical IP addresses associated with domains, and historical domains associated with IP addresses. Passive DNS databases can be extremely valuable sources of information, as organizations frequently clean up active DNS records, yet the historical information remains.

There are a few well-known open-source tools, such as [subfinder](https://github.com/projectdiscovery/subfinder), which combine various passive techniques to generate subdomain lists. These are great tools, and certainly worth using, it is just important to make sure you truly understand how they operate before running them in an engagement, as it would be a shame to carelessly run a scan without realizing e.g., the packets it send have signatured user-agents/fingerprints.

```shell
./subfinder -d hackthebox.com -s crtsh,commoncrawl,rapiddns,sitedossier

 __    _____           __         
 _______  __/ /_  / __(_)___  ____/ /__  _____
 / ___/ / / / __ \/ /_/ / __ \/ __  / _ \/ ___/
 (__  ) /_/ / /_/ / __/ / / / / /_/ /  __/ /    
/____/\__,_/_.___/_/ /_/_/ /_/\__,_/\___/_/

 projectdiscovery.io

[INF] Current subfinder version v2.14.0 (latest)
[INF] Loading provider config from ~/.config/subfinder/provider-config.yaml
[INF] Enumerating subdomains for hackthebox.com
resources.hackthebox.com
www.hackthebox.com
academy.hackthebox.com
forum-staging.hackthebox.com
fygapokei.hackthebox.com
referral.hackthebox.comW
profile.hackthebox.com
account.hackthebox.com
app.hackthebox.com
ctf.hackthebox.com
enterprise.hackthebox.com
forum.hackthebox.com
proxy.academy.hackthebox.com
labs.hackthebox.com
roadmap.hackthebox.com
help.hackthebox.com
jobs.hackthebox.com
affiliate.hackthebox.com
status.hackthebox.com
api.jobs.hackthebox.com
[INF] Found 20 subdomains for hackthebox.com in 41 seconds 90 milliseconds
```

#### Countermeasures (Tuning)

If passive reconnaissance techniques do not result in enough subdomains, we might go back to direct enumeration, but `carefully`. With [gobuster](https://github.com/Oj/gobuster), for example, this could mean adding delays between requests, routing packets through proxies and public DNS resolvers, using shorter/more specific wordlists, changing out user-agents, etc. For example, we can add a delay of 1000ms to enumerate 60 subdomains/min, well under the threshold of 100:

```shell
./gobuster dns --domain greycliffbank.htb --resolver 10.129.201.127 -w seclists/Discovery/DNS/bitquark-subdomains-top100000.txt --delay 1000ms --threads 1

===============================================================
Gobuster v3.8.2
by OJ Reeves (@TheColonial) & Christian Mehlmauer (@firefart)
===============================================================
[+] Domain:     greycliffbank.htb
[+] Threads:    1
[+] Delay:      1s
[+] Resolver:   10.129.201.127
[+] Timeout:    1s
[+] Wordlist:   seclists/Discovery/DNS/bitquark-subdomains-top100000.txt
===============================================================
Starting gobuster in DNS enumeration mode
===============================================================
www.greycliffbank.htb 10.129.201.127
mail.greycliffbank.htb 10.129.201.127
ns1.greycliffbank.htb 10.129.201.127
api.greycliffbank.htb 10.129.201.127
Progress: 151 / 100000 (0.15%)^C
```

With the above command, for example, the Suricata rule which detected the previous subdomain enumeration does not fire, as it doesn't meet the specific threshold of >100 NXDOMAINS/minute.

<div class="card bg-light mb-6">
    <div class="card-body">
	  <p class="mb-0"><strong>Note: </strong>In this demonstration, the fast.log file was cleared before running the tuned gobuster scan. If you are following along with the commands, fast.log will not be empty, it will just not have grown since the last scan.</p>
          </div>
</div>


```shell
sudo tail -f /var/log/named/queries.log

02-Aug-2026 18:20:30.091 queries: info: client @0x7f6c68213b88 10.10.16.12#52408 (fw.greycliffbank.htb): query: fw.greycliffbank.htb IN AAAA +E(0) (10.129.201.127)
02-Aug-2026 18:20:30.091 queries: info: client @0x7f6c6820b1c8 10.10.16.12#40101 (fw.greycliffbank.htb): query: fw.greycliffbank.htb IN A +E(0) (10.129.201.127)
02-Aug-2026 18:20:31.487 queries: info: client @0x7f6c6820b1c8 10.10.16.12#43365 (files.greycliffbank.htb): query: files.greycliffbank.htb IN A +E(0) (10.129.201.127)
02-Aug-2026 18:20:31.487 queries: info: client @0x7f6c68213b88 10.10.16.12#59862 (files.greycliffbank.htb): query: files.greycliffbank.htb IN AAAA +E(0) (10.129.201.127)
02-Aug-2026 18:20:32.923 queries: info: client @0x7f6c68213b88 10.10.16.12#32898 (proxy.greycliffbank.htb): query: proxy.greycliffbank.htb IN AAAA +E(0) (10.129.201.127)
02-Aug-2026 18:20:32.923 queries: info: client @0x7f6c6820b1c8 10.10.16.12#43359 (proxy.greycliffbank.htb): query: proxy.greycliffbank.htb IN A +E(0) (10.129.201.127)
02-Aug-2026 18:20:34.371 queries: info: client @0x7f6c6820b1c8 10.10.16.12#50060 (search.greycliffbank.htb): query: search.greycliffbank.htb IN AAAA +E(0) (10.129.201.127)
02-Aug-2026 18:20:34.371 queries: info: client @0x7f6c68213b88 10.10.16.12#40028 (search.greycliffbank.htb): query: search.greycliffbank.htb IN A +E(0) (10.129.201.127)
02-Aug-2026 18:20:35.683 queries: info: client @0x7f6c68213b88 10.10.16.12#38346 (server2.greycliffbank.htb): query: server2.greycliffbank.htb IN A +E(0) (10.129.201.127)
02-Aug-2026 18:20:35.683 queries: info: client @0x7f6c6820b1c8 10.10.16.12#51176 (server2.greycliffbank.htb): query: server2.greycliffbank.htb IN AAAA +E(0) (10.129.201.127)
02-Aug-2026 18:20:36.979 queries: info: client @0x7f6c6820b1c8 10.10.16.12#53164 (online.greycliffbank.htb): query: online.greycliffbank.htb IN AAAA +E(0) (10.129.201.127)
...SNIP...

sudo wc -l /var/log/suricata/fast.log

0 /var/log/suricata/fast.log
```

Although we managed to get away without triggering the alert, the margin was actually quite narrow. If you look closely at the log again, you will notice that gobuster actually issues `two queries` per subdomain ([A](https://www.cloudflare.com/learning/dns/dns-records/dns-a-record/) and [AAAA](https://www.cloudflare.com/learning/dns/dns-records/dns-aaaa-record/)), meaning the log was filling up twice as fast as we expected (`expected: 60 req/min, actual: 120 req/min`). You may also notice in the log file that queries were not coming in every second as the delay value suggests, due to slower round-trip time and processing due to a VPN connection. Assuming an approximate "real spacing" of about one request per 1.4 seconds, the real timing ended up at roughly 87 requests per minute, coincidentally putting us back under the alert `NXDOMAIN` threshold. This just goes to show how important it is to truly understand how the tools you use operate, before you go ahead and run them in a real engagement.

Another thing to remember, is that although we successfully avoided triggering the alert, that does not mean we were not seen. The subdomain queries are still there in the `queries.log` file, and the blue team may end up going through the file during a later investigation.

<div class="card bg-light mb-6">
    <div class="card-body">
	  <p class="mb-0"><strong>Note: </strong>It is also worth mentioning that although what we just did was presented as <code>tuning</code>, choosing a delay based specifically on the rule we were trying to avoid means it qualifies as <code>evasion</code>. The three categories presented before (<code>substitution</code>, <code>tuning</code>, <code>evasion</code>) are not hard definitions, rather they serve as a "mental framework" to help make judgment calls. On a real engagement, you usually do not know the rules by which your activity is being evaluated (threshold, timing window, etc.), and so for that reason it might be smart to err on the side of caution.</p>
          </div>
</div>

## Case Study: VHOST Fuzzing

[Virtual hosts (vhosts)](https://cloud.google.com/discover/what-is-virtual-hosting) are relevant when one web server is used to host multiple (sub)domains, replying differently based on the [HTTP Host](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Host) header. Vhosts often evade passive discovery via passive sources, if they rely on [wildcard certificates](https://www.cloudflare.com/learning/ssl/types-of-ssl-certificates/), self-signed certificates, or lack public SSL certificates entirely. In such cases, active fuzzing using tools like [gobuster](https://github.com/Oj/gobuster) becomes necessary:

```shell
cat pattern.txt 

{GOBUSTER}.greycliffbank.htb

./gobuster vhost --url http://10.129.201.127 --wordlist ./seclists/Discovery/DNS/bitquark-subdomains-top100000.txt --pattern pattern.txt 

===============================================================
Gobuster v3.8.2
by OJ Reeves (@TheColonial) & Christian Mehlmauer (@firefart)
===============================================================
[+] Url:                       http://10.129.201.127
[+] Method:                    GET
[+] Threads:                   10
[+] Wordlist:                  ./seclists/Discovery/DNS/bitquark-subdomains-top100000.txt
[+] Patterns:                  pattern.txt (1 entries)
[+] User Agent:                gobuster/3.8.2
[+] Timeout:                   10s
[+] Append Domain:             false
[+] Exclude Hostname Length:   false
===============================================================
Starting gobuster in VHOST enumeration mode
===============================================================
www.greycliffbank.htb Status: 200 [Size: 67]
api.greycliffbank.htb Status: 301 [Size: 178] [--> https://api.greycliffbank.htb/]
Progress: 311 / 100000 (0.31%)^C
```

#### IOCs

Virtual host fuzzing, like DNS enumeration, is simple to detect in many cases, based on various indicators such as:

- Large number of 404 responses within a short time to one client IP
- Many sequential requests with varying host headers
- Signatured user-agents of open-source tooling

And in this specific example, notice the subdomains being tested (`44`, `22`, `89`, etc.). Wordlist choice can be an IOC by itself if specific patterns are suspicious.

```shell
sudo tail -f /var/log/nginx/access.log

10.10.16.12 - - [02/Aug/2026:18:27:30 +0000] "ads.greycliffbank.htb" "GET / HTTP/1.1" 404 14 "-" "gobuster/3.8.2"
10.10.16.12 - - [02/Aug/2026:18:27:30 +0000] "44.greycliffbank.htb" "GET / HTTP/1.1" 404 14 "-" "gobuster/3.8.2"
10.10.16.12 - - [02/Aug/2026:18:27:30 +0000] "22.greycliffbank.htb" "GET / HTTP/1.1" 404 14 "-" "gobuster/3.8.2"
10.10.16.12 - - [02/Aug/2026:18:27:30 +0000] "ca.greycliffbank.htb" "GET / HTTP/1.1" 404 14 "-" "gobuster/3.8.2"
10.10.16.12 - - [02/Aug/2026:18:27:30 +0000] "89.greycliffbank.htb" "GET / HTTP/1.1" 404 14 "-" "gobuster/3.8.2"
10.10.16.12 - - [02/Aug/2026:18:27:30 +0000] "61.greycliffbank.htb" "GET / HTTP/1.1" 404 14 "-" "gobuster/3.8.2"
10.10.16.12 - - [02/Aug/2026:18:27:30 +0000] "63.greycliffbank.htb" "GET / HTTP/1.1" 404 14 "-" "gobuster/3.8.2"
10.10.16.12 - - [02/Aug/2026:18:27:31 +0000] "65.greycliffbank.htb" "GET / HTTP/1.1" 404 14 "-" "gobuster/3.8.2"
10.10.16.12 - - [02/Aug/2026:18:27:31 +0000] "30.greycliffbank.htb" "GET / HTTP/1.1" 404 14 "-" "gobuster/3.8.2"
10.10.16.12 - - [02/Aug/2026:18:27:31 +0000] "67.greycliffbank.htb" "GET / HTTP/1.1" 404 14 "-" "gobuster/3.8.2"
10.10.16.12 - - [02/Aug/2026:18:27:31 +0000] "47.greycliffbank.htb" "GET / HTTP/1.1" 404 14 "-" "gobuster/3.8.2"
...SNIP...
```

<div class="card bg-light mb-6">
    <div class="card-body">
	  <p class="mb-0"><strong>Note: </strong>A custom log format was configured with Nginx in the above example for demonstration. Default Nginx logging does not include the HTTP Host header value.</p>
          </div>
</div>


#### Countermeasures

In the cases where have no choice but to interact directly, everything comes down to how much "noise" we can cut out of the interactions:

- Use `short, targeted wordlists`, rather than long and generic ones
- Get rid of known tool-specific IOCs, like the user-agent `"gobuster/3.8.2"` above
- Run scans during the `target organization's working hours` to blend in temporally
- Spread out scans across `multiple source IPs`

When interacting with targets on HTTPS, [JA4+/JA3](https://developers.cloudflare.com/bots/additional-configurations/ja3-ja4-fingerprint/) fingerprints become another problem to consider. These are HTTP-client-specific fingerprints based on characteristics in the TLS/SSL handshake, and `gobuster` with a spoofed user-agent will still have the same JA4+/JA3 fingerprint.

Finally, there are some things you just can not tune out. The most obvious indicator of vhost fuzzing activity is the large number of `404s` with varying `Host` headers. This is something we can not change, and the only real thing we can tune here is the amount of attempts we make.


# Machines and Network
---

Once an organization's domain infrastructure has been mapped, a threat actor might pivot to focusing on the underlying machines and network architecture. There is plenty of information at the network level that adversaries can leverage to understand the target's perimeter and edge defenses:

- `IP addresses and ASNs`: Identifying active hosts and mapping [ASNs](https://www.arin.net/resources/guide/asn/) can reveal entire blocks of owned infrastructure (caveat for cloud-heavy organizations), uncovering unmonitored or [shadow IT infrastructure](https://www.ibm.com/think/topics/shadow-it) that lack public DNS records.
- `Open ports/running services`: Exposes the applications open to the internet (TCP and UDP). Service banners and version numbers can indicate potential entry points, vulnerabilities, or misconfigurations.
- `Operating systems`: Fingerprinting the underlying OS (e.g., via TCP/IP stack behavior) helps tailor later exploitation attempts, payload generation, and post-exploitation strategies.
- `Exposed devices/gateways`: Identifying VPN appliances, remote desktop gateways, and enterprise edge devices highlights the primary ingress points into the internal network.
- `Network-level controls`: Profiling firewalls, load balancers, and WAFs allows red teamers to understand defensive traffic routing and plan evasion strategies before launching active attacks.
- `Reverse DNS/PTR records`: Checking IP addresses for [PTR records](https://www.cloudflare.com/learning/dns/dns-records/dns-ptr-record/) can reveal domains that were missed with techniques covered in the previous section.

HTB Academy has several modules that cover specific tools and techniques for gathering this information (all part of [CPTS](https://academy.hackthebox.com/app/paths/16)):

- [Network Enumeration with Nmap](https://academy.hackthebox.com/app/module/19)
- [Attacking Common Services](https://academy.hackthebox.com/app/module/116)
- [Footprinting](https://academy.hackthebox.com/app/module/112)

## Case Study: High-speed port sweeps

On standard penetration tests, fast and wide port scans (e.g., covering all 65536 ports) are common, as the goal of a pentest is comprehensive coverage, ensuring no service is left untested. Well-known tools like [Nmap](https://nmap.org/) and [Masscan](https://github.com/robertdavidgraham/masscan) are frequently used with aggressive timing templates/high packet-per-second rates to get results quickly.

```shell
sudo masscan -p0-65535 10.129.201.127 -e tun0 --rate=10000

[sudo: authenticate] Password:               
Starting masscan 1.3.2 (http://bit.ly/14GZzcT) at 2026-08-03 22:41:17 GMT
Initiating SYN Stealth Scan
Scanning 1 hosts [65536 ports/host]
Discovered open port 22/tcp on 10.129.201.127                                  
Discovered open port 53/tcp on 10.129.201.127                                  
Discovered open port 443/tcp on 10.129.201.127                                 
Discovered open port 25/tcp on 10.129.201.127                                  
Discovered open port 80/tcp on 10.129.201.127
```

#### IOCs

Although highly useful, port scans done with standard tools and configurations are incredibly loud. A single IP responsible for hundreds or thousands of half-opened TCP connections ([TCP SYN scan](https://nmap.org/book/man-port-scanning-techniques.html)) within seconds/minutes across sequential/randomized ports is very easy for a firewall or IDS to catch.

![](images/module-543-024.png)

Defenders can use IDS/IPS tools (like [Suricata](https://suricata.io/)) to alert on or automatically block portscan activity based purely on the volume of connections originating from a single source within a given time frame (>200/10s in the example below).

```shell
sudo cat /var/lib/suricata/rules/suricata.rules

...SNIP...
## Detect TCP SYN scan by volume
alert tcp $EXTERNAL_NET any -> $HOME_NET any (msg:"TCP SYN Scan"; flags:S,12; threshold: type threshold, track by_src, count 200, seconds 10; classtype:attempted-recon; gid:2; sid:1; rev:1;)
...SNIP...

sudo tail -f /var/log/suricata/fast.log

...SNIP...
08/03/2026-00:51:38.374837  [**] [2:1:1] TCP SYN Scan [**] [Classification: Attempted Information Leak] [Priority: 2] {TCP} 10.10.16.12:58298 -> 10.129.201.127:856
08/03/2026-00:51:38.388160  [**] [2:1:1] TCP SYN Scan [**] [Classification: Attempted Information Leak] [Priority: 2] {TCP} 10.10.16.12:58298 -> 10.129.201.127:596
08/03/2026-00:51:38.516623  [**] [2:1:1] TCP SYN Scan [**] [Classification: Attempted Information Leak] [Priority: 2] {TCP} 10.10.16.12:58298 -> 10.129.201.127:93
08/03/2026-00:51:38.524238  [**] [2:1:1] TCP SYN Scan [**] [Classification: Attempted Information Leak] [Priority: 2] {TCP} 10.10.16.12:58298 -> 10.129.201.127:306
08/03/2026-00:51:38.537416  [**] [2:1:1] TCP SYN Scan [**] [Classification: Attempted Information Leak] [Priority: 2] {TCP} 10.10.16.12:58298 -> 10.129.201.127:790
08/03/2026-00:51:57.960759  [**] [2:1:1] TCP SYN Scan [**] [Classification: Attempted Information Leak] [Priority: 2] {TCP} 10.10.16.12:58317 -> 10.129.201.127:47062
08/03/2026-00:51:57.968735  [**] [2:1:1] TCP SYN Scan [**] [Classification: Attempted Information Leak] [Priority: 2] {TCP} 10.10.16.12:58317 -> 10.129.201.127:57717
08/03/2026-00:51:58.102327  [**] [2:1:1] TCP SYN Scan [**] [Classification: Attempted Information Leak] [Priority: 2] {TCP} 10.10.16.12:58317 -> 10.129.201.127:24497
08/03/2026-00:51:58.109383  [**] [2:1:1] TCP SYN Scan [**] [Classification: Attempted Information Leak] [Priority: 2] {TCP} 10.10.16.12:58317 -> 10.129.201.127:42654
08/03/2026-00:51:58.151290  [**] [2:1:1] TCP SYN Scan [**] [Classification: Attempted Information Leak] [Priority: 2] {TCP} 10.10.16.12:58317 -> 10.129.201.127:19591
08/03/2026-00:51:58.239115  [**] [2:1:1] TCP SYN Scan [**] [Classification: Attempted Information Leak] [Priority: 2] {TCP} 10.10.16.12:58317 -> 10.129.201.127:63398
...SNIP...
```

Volume was the obvious indicator, but if you go back to the Wireshark screenshot, and look closely, you will notice the TCP packets' `window of 1024`, `TTL of 255`, and lack of `TCP options`. These are [masscan](https://github.com/robertdavidgraham/masscan)-specific indicators resulting from default values, as well as the fact that masscan implements its own TCP/IP stack. These are IOCs which can not be hidden by sending packets more slowly: one masscan packet per hour is still one masscan packet per hour.

![](images/module-543-027.png)

#### Countermeasures

So, what can we do to minimize IOCs while identifying ports? Instead of actively scanning the target, we could once again turn to passive internet scanning projects like [Shodan](https://www.shodan.io/)/[Censys](https://censys.com/). These companies continuously scan the entire internet (*Note: [not all ports/protocols](https://developer.shodan.io/api)*), and by querying these databases, we can retrieve open ports (TCP and UDP), service banners, and more, all without sending a single packet to the target organization.

![](images/module-543-026.png)

Take another look at the screenshot above. This is the result of looking up the IP address `academy.hackthebox.com` resolves to. Censys tells us there are thirteen open ports: `80, 443, 2052, 2053, 2082, 2083, 2086, 2087, 2095, 2096, 8080, 8443, 8880`. These are the specific ports supported by [Cloudflare's proxy](https://developers.cloudflare.com/fundamentals/reference/network-ports/). In other words, we might have originally thought we are looking up Hack The Box's server directly, but instead we are looking at one belonging to `Cloudflare`. Recognizing this is useful, as it means we have not actually identified target infrastructure and need to ask instead `"what is the origin IP, is it reachable from the internet, and can we find it?"`. Origin discovery is whole topic of its own, with techniques such as looking up `historical pDNS records` from before the CDN was adopted, checking for `certificate mismatches`, searching for SPF/MX records pointing at `non-proxied` infrastructure, `misconfigured subdomains`, etc.

![](images/module-543-025.png)

If passive tools do not yield enough data, tools used for active scanning must be understood and strictly controlled. In the case of [Nmap](https://nmap.org) (ref: [Firewall/IDS Evasion and Spoofing](https://nmap.org/book/man-bypass-firewalls-ids.html)), for example, this means:

- Running scans with slower [timing templates](https://nmap.org/book/performance-timing-templates.html) (e.g., `-T1, -T2`)
- Strictly limiting the scan rate (e.g., `--max-rate 5`)
- Targeting only a small handful of common/expected ports (e.g., `22, 80, 443, 8443`)
- Distributing scans across multiple IP addresses using proxies or VPNs.
- Running scans during `expected working hours`

## Case Study: Nmap OS Detection and NSE scripts

Determining operating systems and exact service versions is highly useful information for adversaries. On a typical pentest, pentesters might use Nmap with the aggressive flag (`-A`) for an initial scan to quickly gain a lot of information. This option enables [OS detection](https://nmap.org/book/man-os-detection.html), [version detection](https://nmap.org/book/man-version-detection.html), default [NSE](https://nmap.org/book/man-nse.html) scripts, and [traceroute](https://nmap.org/nsedoc/scripts/targets-traceroute.html):

```shell
sudo nmap -A 10.129.201.127

Starting Nmap 7.98 ( https://nmap.org ) at 2026-08-03 15:42 -0700
Nmap scan report for mail.greycliffbank.htb (10.129.201.127)
Host is up (0.34s latency).
Not shown: 995 closed tcp ports (reset)
PORT    STATE SERVICE  VERSION
22/tcp  open  ssh      OpenSSH 8.2p1 Ubuntu 4ubuntu0.13 (Ubuntu Linux; protocol 2.0)
| ssh-hostkey: 
|   3072 71:08:b0:c4:f3:ca:97:57:64:97:70:f9:fe:c5:0c:7b (RSA)
|   256 45:c3:b5:14:63:99:3d:9e:b3:22:51:e5:97:76:e1:50 (ECDSA)
|_  256 2e:c2:41:66:46:ef:b6:81:95:d5:aa:35:23:94:55:38 (ED25519)
25/tcp  open  smtp     Postfix smtpd
|_smtp-commands: mail.greycliffbank.htb, PIPELINING, SIZE 10240000, VRFY, ETRN, STARTTLS, ENHANCEDSTATUSCODES, 8BITMIME, DSN, SMTPUTF8, CHUNKING
| ssl-cert: Subject: commonName=greycliff
| Subject Alternative Name: DNS:greycliff
| Not valid before: 2026-08-03T16:44:11
|_Not valid after:  2036-07-31T16:44:11
|_ssl-date: TLS randomness does not represent time
53/tcp  open  domain   ISC BIND 9.18.30-0ubuntu0.20.04.2 (Ubuntu Linux)
| dns-nsid: 
|_  bind.version: 9.18.30-0ubuntu0.20.04.2-Ubuntu
80/tcp  open  http     nginx 1.18.0 (Ubuntu)
|_http-server-header: nginx/1.18.0 (Ubuntu)
|_http-title: Site doesn't have a title (application/octet-stream).
443/tcp open  ssl/http nginx 1.18.0 (Ubuntu)
| http-robots.txt: 3 disallowed entries 
|_/v1/ /v2/ /.well-known/
|_http-cors: GET POST OPTIONS
| tls-nextprotoneg: 
|_  http/1.1
| tls-alpn: 
|_  http/1.1
|_http-title: Site doesn't have a title (application/json).
|_ssl-date: TLS randomness does not represent time
|_http-server-header: nginx/1.18.0 (Ubuntu)
| ssl-cert: Subject: commonName=api.greycliffbank.htb/organizationName=Greycliff Bank/stateOrProvinceName=CA/countryName=US
| Not valid before: 2026-08-03T15:12:09
|_Not valid after:  2036-07-31T15:12:09
Device type: general purpose
Running: Linux 4.X|5.X
OS CPE: cpe:/o:linux:linux_kernel:4 cpe:/o:linux:linux_kernel:5
OS details: Linux 4.15 - 5.19
Network Distance: 2 hops
Service Info: Host:  mail.greycliffbank.htb; OS: Linux; CPE: cpe:/o:linux:linux_kernel

TRACEROUTE (using port 8888/tcp)
HOP RTT       ADDRESS
1   325.20 ms 10.10.16.1
2   158.13 ms mail.greycliffbank.htb (10.129.201.127)

OS and Service detection performed. Please report any incorrect results at https://nmap.org/submit/ .
Nmap done: 1 IP address (1 host up) scanned in 38.64 seconds
```

#### IOCs

Using aggressive automation such as Nmap's `-A`, as well as similar options with other tools, is a `bad idea` in terms of IOCs. Being aggressive is often the last thing you want to do when your goal is to blend in.

In the case of Nmap, the aggressive scan option sends many packets with well-known signatures. The OS detection feature, for example, works by sending roughly `sixteen` different packets, including a `UDP` packet, heavily padded with `C` characters, to a `closed port` in order to compare the error returned against a database of error response signatures per OS.

![](images/module-543-030.png)

The default NSE scripts, while useful, tend to be incredibly noisy across all protocols, meaning they are easily detectable. Nmap has never positioned itself as a tool for covert operations, and there are plenty of indicators added to packets, such as the `SSH-1.5-Nmap-SSH1-HostKey` shown below, which makes sense for a tool which expects its users to be conducting authorized activity.

![](images/module-543-029.png)

Another example is the `"Nmap Scripting Engine"` user-agent for HTTP scripts:

![](images/module-543-028.png)

Some other examples of "built-in IOCs" can be found by grepping through Nmap's NSE scripts directory. Note that these are only examples of packets containing the string `"Nmap"` specifically. There are many other signatureable aspects to be considered.

```shell
grep -v "license" -r /usr/share/nmap/scripts | grep "Nmap"

...SNIP...
/usr/share/nmap/scripts/sstp-discover.nse:-- The last 5 bytes are "Nmap!"
/usr/share/nmap/scripts/targets-ipv6-multicast-echo.nse:  probe.echo_data = "Nmap host discovery."
...SNIP...
/usr/share/nmap/scripts/irc-brute.nse:    local msg = ("PASS %s\r\nNICK nmap_brute\r\nUSER anonymous 0 * :Nmap brute\r\n"):format(password)
/usr/share/nmap/scripts/irc-brute.nse:  local msg = ("NICK %s\r\nUSER anonymous 0 * :Nmap brute\r\n"):format(rand.random_alpha(9))
...SNIP...
/usr/share/nmap/scripts/smtp-vuln-cve2011-1764.nse:    .."Subject: Nmap Exim DKIM Format String check\r\n"
...SNIP...
/usr/share/nmap/scripts/smtp-vuln-cve2010-4344.nse:  local filler, hdrs, nmap_hdr = string.rep("X", 8 * 16), "", "NmapHeader"
/usr/share/nmap/scripts/smtp-vuln-cve2010-4344.nse:  filler = string.rep(string.rep("Nmap", 63).."XX\r\n", 1024)
/usr/share/nmap/scripts/http-vuln-cve2012-1823.nse:  local detection_session = http.post(host, port, uri.."?-d+allow_url_include%3d1+-d+auto_prepend_file%3dphp://input", { no_cache = true }, nil, "<?php system('echo NmapCVEIdentification');die(); ?>")
...SNIP...
/usr/share/nmap/scripts/ssl-heartbleed.nse:  local payload = "Nmap ssl-heartbleed"
/usr/share/nmap/scripts/ftp-vuln-cve2010-4221.nse:                        '\255'..string.rep("Nmap", 256).."\n")
...SNIP...
/usr/share/nmap/scripts/http-useragent-tester.nse:-- |     Mozilla/5.0 (compatible; Nmap Scripting Engine; https://nmap.org/book/nse.html)
...SNIP...
```

Defenders can once again use signature-based rules in tools like [Suricata](https://suricata.io/) to easily catch these exact behaviors. Note the obvious pattern used to detect the OS detection probe (specifically the one UDP packet):

```shell
sudo cat /var/lib/suricata/rules/suricata.rules

...SNIP...
## Detect TCP scan by volume
alert tcp $EXTERNAL_NET any -> $HOME_NET any (msg:"TCP SYN Scan"; flags:S,12; threshold: type threshold, track by_src, count 200, seconds 10; classtype:attempted-recon; gid:2; sid:1; rev:1;)
## Detect Nmap OS fingerprinting (source: https://rules.emergingthreats.net/open/suricata-7.0.3/emerging-all.rules)
alert udp $EXTERNAL_NET 10000: -> $HOME_NET 10000: (msg:"ET SCAN NMAP OS Detection Probe"; dsize:300; content:"CCCCCCCCCCCCCCCCCCCC"; fast_pattern; content:"CCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCC"; depth:255; content:"CCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCC"; within:45; classtype:attempted-recon; sid:2018489; rev:4; metadata:created_at 2014_05_21, confidence Low, signature_severity Informational, tag Description_Generated_By_Proofpoint_Nexus, updated_at 2019_10_08;)
## Detect Nmap scripting engine by user-agent (source: https://rules.emergingthreats.net/open/suricata-7.0.3/emerging-all.rules)
alert http $EXTERNAL_NET any -> $HOME_NET any (msg:"ET SCAN Nmap Scripting Engine User-Agent Detected (Nmap NSE)"; flow:established,to_server; http.user_agent; content:"Nmap NSE"; classtype:web-application-attack; sid:2009359; rev:6; metadata:created_at 2010_07_30, confidence High, signature_severity Informational, updated_at 2024_03_06;)
alert http $EXTERNAL_NET any -> $HOME_NET any (msg:"ET SCAN Nmap Scripting Engine User-Agent Detected (Nmap Scripting Engine)"; flow:established,to_server; http.user_agent; content:"...SNIP..."; nocase; startswith; classtype:web-application-attack; sid:2009358; rev:8; metadata:created_at 2010_07_30, confidence High, signature_severity Informational, updated_at 2024_04_13;)
...SNIP...

sudo tail -f /var/log/suricata/fast.log

08/03/2026-00:08:43.480234  [**] [2:1:1] TCP SYN Scan [**] [Classification: Attempted Information Leak] [Priority: 2] {TCP} 10.10.16.12:44536 -> 10.129.201.127:4
08/03/2026-00:08:43.628139  [**] [2:1:1] TCP SYN Scan [**] [Classification: Attempted Information Leak] [Priority: 2] {TCP} 10.10.16.12:44536 -> 10.129.201.127:16012
08/03/2026-00:08:43.769852  [**] [2:1:1] TCP SYN Scan [**] [Classification: Attempted Information Leak] [Priority: 2] {TCP} 10.10.16.12:44536 -> 10.129.201.127:2020
08/03/2026-00:08:43.774888  [**] [2:1:1] TCP SYN Scan [**] [Classification: Attempted Information Leak] [Priority: 2] {TCP} 10.10.16.12:44536 -> 10.129.201.127:5960
08/03/2026-00:08:43.912456  [**] [2:1:1] TCP SYN Scan [**] [Classification: Attempted Information Leak] [Priority: 2] {TCP} 10.10.16.12:44536 -> 10.129.201.127:24444
08/03/2026-00:08:52.412063  [**] [1:2018489:4] ET SCAN NMAP OS Detection Probe [**] [Classification: Attempted Information Leak] [Priority: 2] {UDP} 10.10.16.12:59365 -> 10.129.201.127:42487
08/03/2026-00:08:56.653521  [**] [1:2009358:8] ET SCAN Nmap Scripting Engine User-Agent Detected (Nmap Scripting Engine) [**] [Classification: Web Application Attack] [Priority: 1] {TCP} 10.10.16.12:39602 -> 10.129.201.127:80
08/03/2026-00:08:56.653522  [**] [1:2009358:8] ET SCAN Nmap Scripting Engine User-Agent Detected (Nmap Scripting Engine) [**] [Classification: Web Application Attack] [Priority: 1] {TCP} 10.10.16.12:39614 -> 10.129.201.127:80
08/03/2026-00:08:56.653541  [**] [1:2009358:8] ET SCAN Nmap Scripting Engine User-Agent Detected (Nmap Scripting Engine) [**] [Classification: Web Application Attack] [Priority: 1] {TCP} 10.10.16.12:39616 -> 10.129.201.127:80
...SNIP...
```

#### Countermeasures

To minimize IOCs we can (as we did with port scanning) lean on services like [Shodan](https://shodan.io/) and [Censys](https://censys.com/), who grab service banners, HTTP headers, version strings, and can sometimes detect operating systems if enough information is available.

Could we modify Nmap and its scripts to remove the obvious IOCs? Yes, of course, but as you can imagine this would require significant effort, and whether or not this is worth it is yet another judgment call to be made (hint: it usually isn't). Another alternative is to interact with the service(s) normally, using regular browsers/clients that the target would expect to see, and gathering information manually.


# Web Applications
---

Web applications are usually the largest part of an organization's external attack surface, and contain lots of information that threat actors can find useful, including:

- `Technology stack and versions`: Identifying specific frameworks, CMS platforms, web servers, and third-party components helps narrow down subsequent reconnaissance and targeted exploit development.
- `Directories, files, hidden endpoints, APIs, parameters`: Enumerating web applications, specifically hunting for sensitive data, hidden functionality, and potential vulnerabilities.
- `Web-facing controls`: Detecting WAFs, reverse proxies, rate-limiting, and bot management, all of which provide insight into security controls that we must adapt our activity to.
- `Authentication surfaces`: Login portals, password reset flows, SSO endpoints, and registration forms can potentially be used to validate usernames and emails, as well as reveal [IdPs](https://www.cloudflare.com/learning/access-management/what-is-an-identity-provider/) being used (covered in the next section).

We have a few modules which cover specific tools and techniques for gathering web-specific information:

- [Information Gathering - Web Edition](https://academy.hackthebox.com/app/module/144) (part of [CPTS](https://academy.hackthebox.com/app/paths/16) and [CWES](https://academy.hackthebox.com/app/paths/17))
- [OSINT: Corporate Recon](https://academy.hackthebox.com/app/module/28)
- [Web Fuzzing](https://academy.hackthebox.com/app/module/280) (part of [CWES](https://academy.hackthebox.com/app/paths/17))
- [Attacking Web Applications with ffuf](https://academy.hackthebox.com/app/module/54) (part of [CPTS](https://academy.hackthebox.com/app/paths/16))
- [Attacking Common Applications](https://academy.hackthebox.com/app/module/113) (part of [CPTS](https://academy.hackthebox.com/app/paths/16) and [CWES](https://academy.hackthebox.com/app/paths/17))

## Case Study: Content Discovery

Fuzzing and crawling for directories, files, and API endpoints are fundamental web application reconnaissance techniques, supported by a wide variety of tools and methodologies.

```shell
./feroxbuster -u https://api.greycliffbank.htb --insecure -w ./seclists/Discovery/Web-Content/DirBuster-2007_directory-list-lowercase-2.3-medium.txt -x html,json
                                                                                                                                                                                                                    
 ___  ___  __   __     __      __         __   ___
|__  |__  |__) |__) | /  `    /  \ \_/ | |  \ |__
|    |___ |  \ |  \ | \__,    \__/ / \ | |__/ |___
by Ben "epi" Risher 🤓                 ver: 2.13.1
───────────────────────────┬──────────────────────
 🎯  Target Url            │ https://api.greycliffbank.htb/
 🚩  In-Scope Url          │ api.greycliffbank.htb
 🚀  Threads               │ 50
 📖  Wordlist              │ ./seclists/Discovery/Web-Content/DirBuster-2007_directory-list-lowercase-2.3-medium.txt
 👌  Status Codes          │ All Status Codes!
 💥  Timeout (secs)        │ 7
 🦡  User-Agent            │ feroxbuster/2.13.1
 🔎  Extract Links         │ true
 💲  Extensions            │ [html, json]
 🏁  HTTP methods          │ [GET]
 🔓  Insecure              │ true
 🔃  Recursion Depth       │ 4
───────────────────────────┴──────────────────────
 🏁  Press [ENTER] to use the Scan Management Menu™
──────────────────────────────────────────────────
...SNIP...
404      GET        7l       12w      162c Auto-filtering found 404-like response and created new filter; toggle off with --dont-filter
404      GET        1l        3w       22c Auto-filtering found 404-like response and created new filter; toggle off with --dont-filter
200      GET        1l        9w       76c https://api.greycliffbank.htb/
301      GET        7l       12w      178c https://api.greycliffbank.htb/v2 => https://api.greycliffbank.htb/v2/
301      GET        7l       12w      178c https://api.greycliffbank.htb/v1 => https://api.greycliffbank.htb/v1/
200      GET        1l        9w       76c https://api.greycliffbank.htb/index.json
301      GET        7l       12w      178c https://api.greycliffbank.htb/docs => https://api.greycliffbank.htb/docs/
401      GET        1l        8w       71c https://api.greycliffbank.htb/v1/users
200      GET        0l        0w        0c https://api.greycliffbank.htb/docs/swagger-ui-bundle.js
200      GET        0l        0w        0c https://api.greycliffbank.htb/docs/swagger-ui.css
...SNIP...
```

#### IOCs

A typical content discovery scan, such as the one above (using [feroxbuster](https://github.com/epi052/feroxbuster)), is very noisy and results in a large number IOCs including:

- High volume of requests (particularly [404s](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status/404)) within a short time period from an individual client IP.
- Known scanner `user-agent`, if not changed.
- Requests to files and directories typical users do not naturally browse to (e.g., `.git/`, `wp-admin/`, `.env`).
- Consistent timing between requests (e.g. one request every 50ms for 10min straight).
- Requesting [robots.txt](https://www.robotstxt.org/robotstxt.html) and then immediately following up with requests to paths that were listed as disallowed (*Note: this behavior is easily [honeypotted](https://www.madirish.net/194)*).
- A real browser loading a webpage sends follow up requests for supporting resources (e.g., `styles.css`, `jquery.js`, images). Some crawlers do this, but many common tools do not.
- For websites served over HTTPS (most websites nowadays), `TLS/SSL client fingerprints` can be monitored, which require more effort to spoof.

Notice in the access log below how [feroxbuster](https://github.com/epi052/feroxbuster) very obviously requests all the disallowed paths from `robots.txt`, and follows up by sending long randomized strings (to calibrate 404 error responses):

```shell
sudo cat /var/www/api.greycliffbank.htb/robots.txt

User-agent: *
Disallow: /v1/
Disallow: /v2/
Disallow: ...SNIP...

sudo head -n 20 /var/log/nginx/access.log 

10.10.16.12 - - [03/Aug/2026:21:47:54 +0000] "api.greycliffbank.htb" "GET / HTTP/1.1" 200 76 "-" "feroxbuster/2.13.1"
10.10.16.12 - - [03/Aug/2026:21:47:55 +0000] "api.greycliffbank.htb" "GET /robots.txt HTTP/1.1" 200 68 "-" "feroxbuster/2.13.1"
10.10.16.12 - - [03/Aug/2026:21:47:56 +0000] "api.greycliffbank.htb" "GET / HTTP/1.1" 200 76 "-" "feroxbuster/2.13.1"
10.10.16.12 - - [03/Aug/2026:21:47:56 +0000] "api.greycliffbank.htb" "GET /v2 HTTP/1.1" 301 178 "-" "feroxbuster/2.13.1"
10.10.16.12 - - [03/Aug/2026:21:47:56 +0000] "api.greycliffbank.htb" "GET /...SNIP... HTTP/1.1" 301 178 "-" "feroxbuster/2.13.1"
10.10.16.12 - - [03/Aug/2026:21:47:56 +0000] "api.greycliffbank.htb" "GET /v1 HTTP/1.1" 301 178 "-" "feroxbuster/2.13.1"
10.10.16.12 - - [03/Aug/2026:21:47:56 +0000] "api.greycliffbank.htb" "GET /5c39a57b91c7439d908d1b9702c81dfb HTTP/1.1" 404 162 "-" "feroxbuster/2.13.1"
10.10.16.12 - - [03/Aug/2026:21:47:56 +0000] "api.greycliffbank.htb" "GET /b8ad818c285e4b65b9727e374785f6a4bdd5271fbfad4117a752a1f7eb39f07097ac5858e5364d4a8ee01cca69dfb123 HTTP/1.1" 404 162 "-" "feroxbuster/2.13.1"
10.10.16.12 - - [03/Aug/2026:21:47:56 +0000] "api.greycliffbank.htb" "GET /.htaccess8e6fd9f6050845f9b51253f7a6ef4640 HTTP/1.1" 404 162 "-" "feroxbuster/2.13.1"
10.10.16.12 - - [03/Aug/2026:21:47:56 +0000] "api.greycliffbank.htb" "GET /.htaccess36266505745f4323afa1d6ae6f608736bcd147ceb28741619062e89ad680dbd8b6c5404c7a284242a08e7b2234f2ee1e HTTP/1.1" 404 162 "-" "feroxbuster/2.13.1"
10.10.16.12 - - [03/Aug/2026:21:47:56 +0000] "api.greycliffbank.htb" "GET /admin6d85eedb66384c9ba9baeb7a0e1b9118 HTTP/1.1" 404 162 "-" "feroxbuster/2.13.1"
...SNIP...
```

Defenders commonly place `Web Application Firewalls (WAFs)` in front of applications, either self-hosted such as [OWASP's ModSecurity](https://owasp.org/www-project-modsecurity/), or cloud-based such as [Cloudflare](https://www.cloudflare.com/products/waf/) or [AWS](https://aws.amazon.com/waf/). WAFs usually end up grouping together multiple individual controls into a single product for sales purposes, but there are differences that matter:

- `Signature engines` use large rulesets (e.g. [OWASP's Core Rule Set](https://github.com/coreruleset/coreruleset)) to detect attack payloads (e.g. SQL injection, path traversal) in individual requests and typically do not care about request volume.
- `Rate limits` count requests per client (regardless of content) and block requests/ban IPs once a threshold is passed over a given timeframe.
- `Bot management` evaluates incoming connections based on protocol fingerprints, client behavior, IP reputation, and ASN metadata, issuing challenges (e.g. [Google Cloud Armor/reCAPTCHA](https://docs.cloud.google.com/armor/docs/bot-management)) or dropping connection attempts if the requestor is deemed bot-like.

The differences matter when determining how to alter our activity. If a WAF blocks our request because it was deemed malicious (`signature`), we should evaluate the wordlist we are using. If we are being `rate-limited`, we should slow down. If we are flagged by `bot management`, we need to take a look at the tool we are using, and figure out what is making it stand out.

#### Countermeasures

Without touching the target organization's infrastructure, a surprising amount of information can be gathered online, with tools like [Wayback Machine](https://web.archive.org/) archiving massive amounts of historical data. The `Sitemap` and `URLs` features are especially useful for quickly identifying potentially interesting paths/files:

![](images/module-543-032.png)

Archives contain, however, old information by definition, and so identified endpoints may be outdated/deprecated, vulnerabilities may be patched, older technologies may no longer be in use. On the other hand, information which an organization has purposefully removed from their web presence may still be archived and could prove very valuable.

There are also services which run on-demand scans for you, such as [urlscan.io](https://urlscan.io), as well as open datasets such as [CommonCrawl](https://commoncrawl.org/) which can be parsed for information.

Some websites provide API specifications, such as [Swagger](https://swagger.io/) (note that our original scan found `/docs`). Specifications can be used to greatly reduce the number of requests required to enumerate an API, as they simply list out the endpoints which exist, as well as expected request bodies/parameters. The same is true of `Javascript bundles`, `source maps`, and `webpack manifests` in modern applications which often contain API route tables that would otherwise take thousands of requests to bruteforce.

In the case where scanning is unavoidable, indicators can be minimized by essentially following the same rules we've discussed before:

- Using `smaller, more targeted wordlists` tailored to the specific target organization and tech stack
- Adding randomized delays (`jitter`) between requests
- Routing traffic through [residential proxies](https://spur.us/blog/what-is-a-residential-proxy) (*Note: this is somewhat of a legal [grey area](https://www.fbi.gov/investigate/cyber/alerts/2026/evading-residential-proxy-networks-protecting-your-devices-from-becoming-a-tool-for-criminals)*)
- Identifying and removing hardcoded strings (e.g. user-agents)

## TLS/SSL Client fingerprinting

`JA4+` and `JA3` fingerprints have been mentioned a few times as IOCs, but what exactly are they? Essentially, they are hashes generated based on specific details in the way a TLS/SSL client conducts a handshake with the server. Since different tools, software, and browsers (e.g. [Chrome](https://www.google.com/chrome/), [Firefox](https://www.firefox.com/en-US/), [requests](https://pypi.org/project/requests/), [curl](https://curl.se/)) implement negotiation packets slightly differently, unique hashes can be generated to profile clients before an HTTP request has even been sent.

![](images/module-543-031.png)

*Source: [Cloudflare](https://blog.cloudflare.com/ja4-signals/)*

`JA4` is the modern standard, however there are many different "sub-types" within the `JA4+` family, including hashes for profiling servers (this will become relevant in a later module, when we discuss infrastructure). `JA3` became less reliable after Chrome and other browsers started randomizing TLS extension order in the [ClientHello](https://www.cloudflare.com/learning/ssl/what-happens-in-a-tls-handshake/) message, which was a key input in the hash generation, however you will still see it referenced in threat intelligence/threat hunting reports.

As an example of what client fingerprinting means for us as red teamers, let us use [curl](https://curl.se/) to send two requests to <https://tls.browserleaks.com/json>. One with the default user agent, and one with a spoofed Firefox UA (taken from [useragents.io](https://useragents.io/)):

```shell
curl -s https://tls.browserleaks.com/json -o curl.1

curl -s https://tls.browserleaks.com/json -H 'User-Agent: Mozilla/5.0 (X11; Ubuntu; Linux x86_64; rv:149.0) Gecko/20100101 Firefox/149.0' -o curl.2

cat curl.1

{
 "user_agent": "curl/8.18.0",
 "ja4": "t13d3013h2_1d37bd780c83_8537cf56674e",
 ...SNIP...
 "ja3_hash": "32e4b8812cda0c0d50783b438492a769",
 ...SNIP...
}

cat curl.2 

{
 "user_agent": "Mozilla/5.0 (X11; Ubuntu; Linux x86_64; rv:149.0) Gecko/20100101 Firefox/149.0",
 "ja4": "t13d3013h2_1d37bd780c83_8537cf56674e",
 ...SNIP...
 "ja3_hash": "32e4b8812cda0c0d50783b438492a769",
 ...SNIP...
}

diff curl.1 curl.2

2c2
<   "user_agent": "curl/8.18.0",
---
>   "user_agent": "Mozilla/5.0 (X11; Ubuntu; Linux x86_64; rv:149.0) Gecko/20100101 Firefox/149.0",
```

Notice that the JA4 and JA3 hashes remain the same, regardless of the user agent. This is most relevant for `bot management` because it means defenders can determine if we are connecting to their website from a real browser, or a script with a particular HTTP library. In cases where we have modified the tool's user-agent, and the targeted application has controls which check specifically for client fingerprints, the mismatch can be a very obvious indicator of malicious activity.

#### Countermeasures

Does this mean that it is impossible to autonomously interact with websites over HTTPS without getting immediately flagged? Of course not: there are various countermeasures which can be taken. There are tools whose entire purpose is impersonating legitimate browsers, such as [curl_cffi](https://github.com/lexiforest/curl_cffi) and [surf](https://github.com/enetx/surf). It is also important to remember that client fingerprints are only one of many inputs to bot scoring, alongside other indicators we have already discussed.


# People and Organizations
---

People are a crucial part of every organization and are often the weakest link in terms of security, making them a common target (e.g., for initial access via phishing). Adversaries routinely gather information on people and organizational relationships including:

- `Names, roles, hierarchy`: Understanding the roles and relationships within an organization is valuable information which adversaries can use to determine who to impersonate/target, and who has access to what.
- `Emails, usernames`: Identity information is advantageous for targeting purposes, and observed naming conventions (e.g., `first.last@example.com`) can be used to generate comprehensive lists based on employee names (which are often publicly available).
- `Breached/reused passwords, infostealer-log data`: Historical breach data and infostealer logs can supply adversaries with valid credentials or reveal target password patterns.
- `Document metadata (authors, software, internal paths)`: Publicly-released PDFs, Office documents, and images frequently embed author names, usernames, software versions, and internal file paths in their metadata, which can be extracted with tools like [exiftool](https://exiftool.org/).
- `Third-party vendors, MSPs, SaaS, supply chain`: Third-parties trusted by an organization can be considered attack-surface. Sometimes it is easier for an adversary to "get in" through a trusted service provider rather than directly (e.g., the [SolarWinds supply-chain attack of 2020](https://www.fortinet.com/resources/cyberglossary/solarwinds-cyber-attack)).
- `Secrets in public code repositories`: Developers might leak API keys, internal hostnames, email addresses, usernames, and other information into public commits, issues, and logs.
- `Job postings`: Postings often contain details that reveal technology stacks, security tooling, and team structures, allowing adversaries to build a clearer profile of the target organization.

We have a couple of modules which cover relevant tools and techniques for gathering people- and organization-specific information:

- [OSINT: Corporate Recon](https://academy.hackthebox.com/app/module/28)
- [Footprinting](https://academy.hackthebox.com/app/module/112) (part of [CPTS](https://academy.hackthebox.com/app/paths/16))

## Case Study: Email Discovery and Verification

Many of the techniques used to gather people and organization-specific information are `passive` (e.g., trawling LinkedIn profiles, analyzing public blog posts). So, what OPSEC considerations are there to be made? Oftentimes, it is the `validation of gathered information` that can get noisy. For example, generating email addresses based on public employee profiles can be done fully offline, however checking whether specific addresses are indeed valid usually requires interaction of some sort, and can be suspicious.

Let us imagine we are gathering information on employees to generate a phishing target list, and we identified the email address `f.randolf@greycliffbank.htb` from a commit to a public repository (implying the `f.last` naming convention).

```shell
git log cec89139cc6cd1500d123a475765cb9ad97b3359

commit cec89139cc6cd1500d123a475765cb9ad97b3359 (HEAD -> master)
Author: Frank Randolf <f.randolf@greycliffbank.htb>
Date:   Mon Aug 3 09:56:20 2026 -0700

 Initial commit
```

If we wanted to validate this email/format before launching a phishing campaign, we would have a few options based on the way the organization is run, such as:

- `Verifying directly via SMTP`, in the case the organization hosts its own email server.
- `Using a third-party service to verify`, such as [hunter.io](https://hunter.io) or [ZeroBounce](https://www.zerobounce.net/).
- `Probing IdP services`, in the case the organization uses third-party providers such as [Google Workspace](https://workspace.google.com/) or [Microsoft 365](https://www.microsoft.com/en-us/microsoft-365).

In this specific example, we can use `dig` to query [MX](https://www.cloudflare.com/learning/dns/dns-records/dns-mx-record/) records related to the `greycliffbank.htb` domain and determine that the organization likely handles its own emails. In other cases, `MX` records pointing at `*.google.com` or `*.protection.outlook.com` would imply `Google` and `Microsoft` hosting respectively.

```shell
dig +short MX greycliffbank.htb @10.129.201.127

10 mail.greycliffbank.htb.
```

#### Verifying Directly via SMTP

If the organization runs its own mail server (as in our example), we can open an SMTP connection (using a tool like [swaks](https://www.jetmore.org/john/code/swaks/)) and get as far as the [RCPT TO](https://www.ibm.com/docs/en/zvm/7.4.0?topic=commands-rcptto) stage without ever sending a message. The server's response to `RCPT TO` can reveal whether the mailbox exists or not:

```shell
swaks --from nobody@greycliffbank.htb --to f.randolf@greycliffbank.htb --server mail.greycliffbank.htb --quit-after RCPT

=== Trying mail.greycliffbank.htb:25...
=== Connected to mail.greycliffbank.htb.
<-  220 mail.greycliffbank.htb ESMTP Postfix (Ubuntu)
 -> EHLO kali
<-  250-mail.greycliffbank.htb
<-  250-PIPELINING
<-  250-SIZE 10240000
<-  250-VRFY
<-  250-ETRN
<-  250-STARTTLS
<-  250-ENHANCEDSTATUSCODES
<-  250-8BITMIME
<-  250-DSN
<-  250-SMTPUTF8
<-  250 CHUNKING
 -> MAIL FROM:<nobody@greycliffbank.htb>
<-  250 2.1.0 Ok
 -> RCPT TO:<f.randolf@greycliffbank.htb>
<-  250 2.1.5 Ok
 -> QUIT
<-  221 2.0.0 Bye
=== Connection closed with remote host.
```

In the conversation above, we can see that the server responded `250 2.1.5 Ok` when we sent the `RCPT TO` command, which implies the address we supplied does exist. Even though we ended communication early and no message was sent, this is still `direct interaction with target infrastructure`, and is logged. On the defender's side of this interaction, we can see:

```shell
sudo tail -f /var/log/mail.log

...SNIP...
Sep  6 03:41:01 greycliff postfix/smtpd[46550]: connect from unknown[10.10.16.12]
Sep  6 03:41:02 greycliff postfix/smtpd[46550]: C5B2A13D: client=unknown[10.10.16.12]
Sep  6 03:41:03 greycliff postfix/smtpd[46550]: disconnect from unknown[10.10.16.12] ehlo=1 mail=1 rcpt=1 quit=1 commands=4
```

As we supplied a valid address (`f.randolf@greycliffbank.htb`), [Postfix](https://www.postfix.org/) did not log anything remarkable about the interaction. If we did the same thing, however, with an email that does not exist (`g.grayson@greycliffbank.htb`) we would see a `NOQUEUE` line in the logfile due to the address being rejected:

```shell
sudo tail -f /var/log/mail.log

...SNIP...
Sep  6 03:41:45 greycliff postfix/smtpd[46550]: connect from unknown[10.10.16.12]
Sep  6 03:41:46 greycliff postfix/smtpd[46550]: NOQUEUE: reject: RCPT from unknown[10.10.16.12]: ...SNIP... <g.grayson@greycliffbank.htb>: Recipient address rejected: User unknown in local recipient table; from=<nobody@greycliffbank.htb> to=<g.grayson@greycliffbank.htb> proto=ESMTP helo=<kali>
Sep  6 03:41:46 greycliff postfix/smtpd[46550]: disconnect from unknown[10.10.16.12] ehlo=1 mail=1 rcpt=0/1 quit=1 commands=3/4
```

Note that this line lists the `from` address, `to` address, as well as our machine's hostname, `kali`. While a single rejection is unremarkable, rejections across multiple recipients in a short timeframe coming to a single source IP is a pattern that mail gateways and anti-spam software will often detect and block.

In practice, some servers accept all recipients ([catch-all](https://www.zerobounce.net/docs/frequently-asked-questions/questions-about-our-services/what-are-catch-all-domains) configuration), or defer everything on first contact ([greylisting](https://www.sonicwall.com/support/knowledge-base/what-is-greylisting/kA1VN0000000FVR0A2) anti-spam strategy), so a `250` response from the server does not always mean the address actually exists.

Another common issue is that in practice, `outbound TCP 25 is blocked by most ISPs and cloud/VPS providers` to prevent spam, so the connection you would need to make often cannot leave your infrastructure in the first place (see [Hetzner's FAQ](https://docs.hetzner.com/cloud/servers/faq/#why-can-i-not-send-any-mails-from-my-server), for example).

![](images/module-543-038.png)

Of course, we could request that a provider unblock port `25` for us, we could set up our own infrastructure, or even route traffic through something that permits it, but these are all decisions that cost time and money and create yet another artifact linking back to us. Often it is simpler to avoid speaking with SMTP servers directly and rather `substitute` the source of information.

#### Third-Party Email Verification

Services such as [hunter.io](https://hunter.io) and [ZeroBounce](https://www.zerobounce.net/) exist precisely to identify and validate email addresses. These services are meant for `sales and marketing teams` to ["generate leads"](https://www.salesforce.com/sales/what-is-a-sales-lead/), but at the same time are very useful from a red-teaming perspective as they can be used to `discover` email addresses the service has already collected for a domain, and to `validate` email addresses, often involving a `live SMTP check` performed from the service's infrastructure rather than our own.

![](images/module-543-037.png)

Address validation performed by `hunter.io`, `ZeroBounce`, or other similar services is comparable to using `Shodan` instead of `nmap` to identify open ports, and therefore require the same considerations. The target organization still receives probes in its logs, however they arrive from a third-party instead of your own infrastructure.

#### Probing IdP Services

If an organization's `MX` record(s) point at `Google` or `Microsoft`, it is possible to determine whether a domain is managed by a given provider, and sometimes whether a specific account exists, by interacting with that provider's `login endpoint`. For example, we could validate `hackthebox.eu` emails with Google like so:

![](images/module-543-036.gif)

<div class="card bg-light mb-6">
    <div class="card-body">
	  <p class="mb-0"><strong>Note: </strong>This is not an invitation to enumerate Hack The Box accounts.</p>
          </div>
</div>

One might assume that Google/Microsoft sign-in attempts are invisible to the target organization, but that is often not the case. Depending on the configuration, logging provided by these third-parties can actually be `higher quality` than the logging of an organization who does it themselves (e.g. [Google Workspace](https://knowledge.workspace.google.com/admin/security/user-login-attempts-report)). Furthermore, there are plenty of `cloud SIEM` solutions which ingest logs from cloud-native solutions, such as [DataDog](https://www.datadoghq.com/product/cloud-siem/).

#### Don't Verify?

Whatever you do, verification always requires interaction of some sort. Therefore, the best you can do is minimize the tracks you leave behind. In practice, this means confirming the `naming convention` used by an organization against two or three addresses you already believe are good (e.g., from public commits, press releases, mailto links), and then `extrapolating` the rest offline and assuming a small percentage will simply bounce.

## Case Study: Platform-side Telemetry (LinkedIn)

Social media platforms, such as [LinkedIn](https://www.linkedin.com/), are among the richest sources of people intelligence in existence, allowing us to determine full employee names, roles, organizational hierarchies, tech stacks, relationships, vendors, and recent hires.

Job postings, in particular, are valuable sources of information regarding technologies and vendors used, which adversaries can use to narrow down the types of attacks available to them, as well as build more convincing pretexts for social engineering attacks.

![](images/module-543-035.png)

Although browsing [LinkedIn](https://www.linkedin.com/) feels very passive, activity is constantly recorded by the platform and is partially provided to the targeted employees and organizations. For example, `LinkedIn` allows users to see who viewed their profile (sometimes obscured as incentive for users to pay for [LinkedIn Premium](https://premium.linkedin.com/)).

![](images/module-543-034.png)

The risk from a red-teaming perspective is an observant employee noticing an `"offensive cybersecurity consultant"` viewing their profile, or accidentally interacting with a post or comment they made. Whether the employee would put the pieces together is a separate question, but it is better to err on the side of caution.

#### Countermeasures/Sock Puppet Accounts

This leads us to the topic of `sock puppet accounts`, which are `fictitious identities` used to conceal the true identity of the red teamer gathering intelligence. While usually legal, creating and maintaining fake accounts is more often than not `against platforms' terms of service`, and so it will not be demonstrated in this module. That said, sock puppet accounts are common practice among adversaries, red teamers, and researchers alike. Best practices include:

- `Using entirely fictitious information` when creating accounts, e.g. based on websites such as [Fake Name Generator](https://www.fakenamegenerator.com/).
- `Using burner phone/SIM cards/email addresses` for verification, so that accounts can not be tied back to you.
- `Setting the most secure privacy settings` that will allow targets to see as little information as possible.
- `Aging the account` as well as `generating realistic activity`, so that the account is not obviously fake.

Direct interaction with target employees from sock puppet accounts should always be discussed with the white team beforehand.

---

## Key Reconnaissance Takeaways

Going through these last few sections, it is easy to get the impression that scanning an organization's perimeter is `dangerous` and will lead to you getting caught. The fact is that external port-scans, DNS enumeration, web fuzzing, and other standard reconnaissance activity are all extremely common for internet-facing assets, and so the `"risk of being caught" has been slightly overstated`. Any asset with a public IP is under constant, automated scanning from services like [Shodan](https://www.shodan.io/) and [Censys](https://censys.com/), academic and commercial research projects, AI crawlers, as well as botnet traffic probing for anything exploitable. The baseline traffic you need to blend in with, therefore, is quite loud to start with, and getting `blocked or rate-limited` is a much more likely outcome than sparking an investigation.

To see this, we only need to glance at the logs of any host accessible to the internet. For example, grepping the access log of a [Docker](https://www.docker.com/) container I (the author) run on a personal VPS, for any requests with the string `.env` in them, yields tons of results from user-agents such as `crusader-worker/1.0`, `Amzn-SearchBot/1.0`, `GPTBot/1.2`, `curl/8.7.1`, and more. Reconnaissance done reasonably would be hard to single out.

![](images/module-543-033.gif)

Do not interpret this, however, to mean that the previous sections are wrong. The intended takeaways are that:

- `Attribution is the risk`: Being detected during external reconnaissance is nearly unavoidable, but at the same time, mostly harmless. The issue is when infrastructure can be linked to the rest of the operation. Therefore, infrastructure used for reconnaissance should be separate from that used for C2, etc., and should be treated as disposable, as it is likely to be "burned". *Proper infrastructure setup is something we will come back to in detail in a later module.*
- `Judgement is vital (keyword: "Enough")`: You almost never know the rules your actions are being evaluated against. The skill is in picking techniques that achieve your objective while staying `quiet enough` for the particular target.
- `OPSEC is a habit, so build it early`: OPSEC mistakes that are made externally are cheap to fix (e.g., buying a new domain or setting up a new VPS), whereas mistakes made within the target network can get expensive. It is therefore best to practice good OPSEC at all times.


# Skills Assessment I: Threat Planning
---

![](images/module-543-039.png)

`Kestrel Labs, Inc.` is a privately held industrial-automation software company headquartered in Austin, Texas. Kestrel develops the [SCADA](https://en.wikipedia.org/wiki/SCADA) and substation-control software that regional electricity transmission operators across North America and Western Europe use to monitor and switch their grids.

Kestrel's crown jewels are the source code and signed firmware for its grid-control products, which are trusted and deployed deep inside customer [operational technology (OT)](https://en.wikipedia.org/wiki/Operational_technology) networks. As a compromise of Kestrel could be leveraged to disrupt electricity transmission at its customers, Kestrel operates a regulated, above-average security program with a dedicated SOC and OT monitoring, but it has no internal threat intelligence function.

Your team has been engaged to plan and carry out an `adversary emulation` exercise against Kestrel Labs. Due to recent events, Kestrel's CISO has asked you to focus on Russian threat actors who have been known to carry out espionage and pre-positioning, rather than immediate destructive actions.

Use the resources provided to complete the questions below.

<div class="alert alert-primary fade show" role="alert">
    <i class="mdi mdi-information-outline mr-2"></i> Please use the exact versions of the resources linked below when working through this section.
</div>

---

#### External Resources

- [MISP Galaxy Threat Actor Cluster](https://raw.githubusercontent.com/MISP/misp-galaxy/b771fe410b1fe65cff2b70159af8ea89ceeeef64/clusters/threat-actor.json)
- [MITRE ATT&CK v19.2](https://attack.mitre.org/versions/v19/)

#### Threat Profile Template

```markdown
# Name/Aliases
*The names and aliases the threat actor is known by*
...

# Description
*A description of the threat actor*
...

# Objective(s)
*The threat actor's inferred objective(s)*
...

# Targeted Sector(s)
*The sectors/industries targeted by the threat actor*
...

# Tempo
*The threat actor's observed attack tempo*
...

# Threat Scenario(s)
*Attack path(s) the red team should aim to emulate, based on observed/predicted threat actor behavior*
...

# TTPs
*TTPs the threat actor has been observed using*
...
```


# Skills Assessment II: Reconnaissance
---

Throughout this module, we have discussed both `active` and `passive` reconnaissance techniques, all while keeping `OPSEC` front of mind. This section puts those skils to the test.

Pay close attention to the following:

- `Questions 1 and 2` target the live domain `kestrellabs.net`, as well as any identifed subdomains. There is no fuzzing, scanning, brute-forcing, or guessing required.
- `Question 3` targets the provided VM exclusively.

Remember that good `OPSEC` is a habit. Favor quieter techniques where you can, and keep an `OPLOG` of your activity as you work. 

The provided VM for `question 3` sits behind `active defenses`. Aggressive reconnaissance techniques, such as a high-rate port scans or noisy web fuzzing will cause your IP to be temporarily blocked. Therefore, if the target VM suddenly stops responding to you, you have most likely been blocked for being too loud. Rather than respawning the VM, simply wait about one minute for the block to clear, and then resume with quieter techniques.

<div class="card bg-light mb-6">
    <div class="card-body">
	  <p class="mb-0"><strong>Note: </strong>You are not required to emulate the threat actor chosen in the previous section. Simply apply the reconnaissance and OPSEC techniques you know to gather the requested information as quietly as each target permits.</p>
          </div>
</div>


