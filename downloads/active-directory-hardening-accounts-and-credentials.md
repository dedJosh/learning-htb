<!-- htb-academy-module: 314 -->

# Introduction & Scenario

---

Hardening Active Directory (AD), remediating findings from third-party penetration tests and internal assessments, applying patches for newly disclosed vulnerabilities, performing ongoing security maintenance, and hardening tasks related to Active Directory frequently fall under the responsibility of systems administrators. These professionals are often tasked with numerous operational duties at any given time. The previous module covered the front end of an internal penetration test, including unauthenticated enumeration and misconfigurations that allow an attacker on the network to gain an initial foothold. A large portion of a real-world assessment happens after that first level of access. With a domain user account in hand, testers turn to how accounts are built, where passwords are stored, and which authentication protocols are enabled and accepted in the domain. Stale and over-privileged accounts, credentials left in the directory and on disk, legacy authentication, and service accounts configured as standard user objects often provide the initial foothold for lateral movement and domain compromise. These types of credential-related findings appear across enterprises of all sizes, regardless of industry. This includes domains that have already cleaned up null sessions, LLMNR, and the other initial access issues from the previous module.

This module walks through these types of issues similar to how they appear in a penetration test report. For each one, we will cover the background, how to validate it, how to remediate it, and what the change can potentially break in day-to-day operations. We will cover account and password hygiene, controls that limit credential theft and reuse, legacy authentication protocols, and managed alternatives to static service account passwords, including LAPS, group Managed Service Accounts (gMSA), and delegated Managed Service Accounts (dMSA). The goal of this module is to allow you to take this part of a report, confirm the finding yourself, apply a fix, and understand what to test before that fix is rolled out to the rest of the domain to limit potential negative impacts.

---

## Scenario

This module continues the fictional engagement with Wyrmwood Mining Co. from the previous AD hardening module. You are a systems administrator at Wyrmwood, a mining and logistics company that has just undergone its first internal penetration test, performed by GreyPeak Security, LLC. Until now, the focus has been on perimeter security with an annual external penetration test and quarterly vulnerability scans. Due to recent changes in IT leadership, including bringing in a more technical CISO, there is a renewed focus on internal network security, namely related to Active Directory and how far an attacker or malicious insider could go once they had a valid domain account.

We will continue to focus on the primary corporate HQ domain, `wyrmwood.local`, which is used by departments such as core IT, HR, finance, logistics, and executive teams. There are additional child domains, such as `ops.wyrmwood.local`, used by field personnel, on-site operators, and some legacy equipment, and `labs.wyrmwood.local`, which is used by the R&D division, which is developing next-gen geological sensors, mineral detection algorithms, and drone automation for underground mapping. There is also an external forest trust between `ops.wyrmwood.local` and `steelridge.industries` used by a heavy equipment and maintenance contractor for remote mining operations named SteelRidge Industrial Solutions. These will be evaluated in later modules.

The first portion of the GreyPeak report, covered in the previous module, showed how an unauthenticated attacker could enumerate `wyrmwood.local` and gain an initial foothold. The remainder of that report is the focus of this module. After obtaining a valid domain account, the consultant did not require novel exploits or advanced attacks to proceed. The environment contained service accounts with service principal names (SPNs) set to passwords that had not been changed in years, resulting in crackable Kerberos tickets through a Kerberoasting attack. The consultant recovered passwords from AD user description attributes, Group Policy Preferences (GPP) files still present on the SYSVOL share, and files on a departmental share. The consultant found that NTLM authentication was still in use across the environment, that WDigest authentication was enabled on some hosts, and that the `krbtgt` account password had never been rotated on schedule. The same local administrator password was in use on multiple workstations. A handful of vendor and demo accounts were still enabled with the credentials the application had shipped with. Membership in Domain Admins and other built-in privileged groups had grown to include accounts that no longer needed that level of elevated access. Furthermore, accounts for staff who had left the company were still enabled. IT leadership wants this list remediated and verified before GreyPeak returns for the retest.

---

## Module Layout

The module is divided into sections that examine a related set of penetration test-style findings, beginning with background context, followed by validation techniques, remediation procedures, and the operational impact of the change. The `Account Security & Hygiene` section covers stale accounts, logon restrictions, privileged group membership, the Protected Users group, SID history, and account authentication restrictions. The `Credential Theft Mitigation` section covers cached logons, plaintext credentials on shares and in event logs, Kerberoasting, passwords in the SYSVOL share and Group Policy Preferences (GPP) files, credentials in the user description field, and hardening against Pass-the-Hash and Pass-the-Ticket attacks. The `Secure Authentication Protocols & Practices` section covers legacy protocols such as SMBv1 and WDigest, NTLM auditing and blocking, `krbtgt` password rotation, and the key Active Directory security events worth forwarding. The `Managed Account Solutions & Default Credentials` section covers LAPS, gMSA, dMSA, and default credentials left on applications and services. The module concludes with a hands-on skills assessment, where you will apply this material to remediate a set of issues and verify whether the fixes have resolved them.

_**Note: Domain Admin credentials (`htb-student` user) are provided in sections 2-5 to follow along with the content and practice applying the fixes. We encourage that you practice each example while working through the sections to properly prepare for the Skills Assessment lab.**_


# Account Security & Hygiene

---

Once the GreyPeak consultant had a valid account in the `wyrmwood.local` domain, a large part of the remaining report came down to specific accounts, their group memberships, and the lack of logon restrictions. The domain password policy itself, including length, lockout, and reversible encryption at the policy level, was covered in the previous module. We will focus on issues such as not disabling a user who left the company, preventing a Domain Admin from logging in to workstations, and the risk of migrating accounts from an old domain that still carry a privileged SID.

---

## Account and Password Hygiene

A domain password policy only helps with accounts that it is actually applied to. Three flags can be set on a domain user object to exempt an account from parts of that policy, and all three of these flags consistently appear in internal penetration test reports.

- `Password never expires` sets the `DONT_EXPIRE_PASSWORD` bit, allowing the account to ignore the maximum password age set by the domain password policy. This may happen out of convenience or when setting up a service account to avoid any type of outage.

 - `Store password using reversible encryption` on an account object sets `ENCRYPTED_TEXT_PWD_ALLOWED`. When it is set in the same way via Group Policy, accounts whose passwords have been changed after this setting has been applied can be recovered in clear text from the NTDS domain database without requiring offline password cracking. 
 
 - `Password not required` sets `PASSWD_NOTREQD`, which allows a blank password even when the domain policy requires a specific length and complexity. A fourth thing worth looking at is the resultant password policy on privileged users. Fine-grained password policies were mentioned in the previous module as a way to apply more stringent password requirements to admin and service accounts than to the rest of the domain. These are not taken advantage of, so Domain Admins are subject to the same password requirements as a basic user account.

These flags can be set via the Account tab in Active Directory Users and Computers. 

We can use PowerShell to query the domain for enabled user accounts whose passwords are set to never expire.

```powershell
PS C:\htb> Get-ADUser -Filter {PasswordNeverExpires -eq $true -and Enabled -eq $true} -Properties PasswordNeverExpires, pwdLastSet, Description | Select-Object SamAccountName, pwdLastSet, Description | Format-Table -AutoSize

SamAccountName         pwdLastSet Description                                           
--------------         ---------- -----------                                           
Administrator  133948476649626639 Built-in account for administering the computer/domain
nsmith         134373210929397393                                                       
svc-sql        134373210930178919 SQL service account                                   
htb-student    133948626176742391                                                       
htb-checker    134373214074964835                                                       
svc-legacy     134373208750266568 Legacy app pool                                       
mreyes-admin   134373208751043514                                                       
fileshare.svc  134373208751984625 Wyrmwood-FileShare-19                                 
vendor.demo    134373208752451457 Vendor install account  
```

The following command can be used to query for enabled accounts that have reversible encryption set.

```powershell
PS C:\htb> Get-ADUser -Filter {AllowReversiblePasswordEncryption -eq $true} -Properties AllowReversiblePasswordEncryption | Select-Object SamAccountName, Enabled
```

Similarly, we can query for any accounts with the `PASSWD_NOTREQD` flag set by reviewing the `userAccountControl` property. 

```powershell
PS C:\htb> Get-ADUser -Filter * -Properties userAccountControl | Where-Object { ($_.userAccountControl -band 32) -ne 0 } | Select-Object SamAccountName, Enabled, userAccountControl

SamAccountName Enabled userAccountControl
-------------- ------- ------------------
Guest            False              66082
```

Lastly, we can query for fine-grained password policies applied to any account, such as an admin, using the [Get-ADUserResultantPasswordPolicy](https://learn.microsoft.com/en-us/powershell/module/activedirectory/get-aduserresultantpasswordpolicy?view=windowsserver2025-ps) cmdlet.

```powershell
PS C:\htb> Get-ADUserResultantPasswordPolicy -Identity mreyes-admin
```


### Remediating Account and Password Hygiene

If an enabled human account has `Password never expires` set and `pwdLastSet` is older than the domain's maximum password age, clearing the flag sets that password to expire on the next authentication attempt.  Clearing this flag will require a password change, so you may want to give a user a heads-up if this is done. Furthermore, this should be done carefully for any service accounts to avoid any outage if that password is stored in an application or used by a specific service. There are often cases where service accounts and others are set up this way purposefully. Furthermore, NIST no longer recommends requiring periodic password expiration, so it is up to the individual organization whether this would be seen as a finding worth remediating or an intended setting per their internal password policy. 

This can also be set via PowerShell.

```powershell
PS C:\htb> Set-ADUser -Identity jallen -PasswordNeverExpires $false -ChangePasswordAtLogon $true -Verbose

VERBOSE: Performing the operation "Set" on target "CN=Javier Allen,OU=CORP,DC=wyrmwood,DC=local".
```

When dealing with Reversible Encryption in Active Directory, keep in mind that sequencing comes into play. Clearing `AllowReversiblePasswordEncryption` prevents new passwords from being stored that way; however, the copy already stored is recoverable until the password is changed.

You can clear this setting and force a password change to ensure the old password can no longer be used with the following commands.

```powershell
PS C:\htb> Set-ADUser -Identity <user> -AllowReversiblePasswordEncryption $false
PS C:\htb> $NewPassword = Read-Host -AsSecureString "Enter the new password"
PS C:\htb> Set-ADAccountPassword -Identity <user> -NewPassword $NewPassword -Reset
```

If `Password not required` is set to `$true`, you can use `Set-ADUser` to clear the flag to avoid someone setting a blank password either intentionally or unintentionally.

```powershell
PS C:\htb> Set-ADUser -Identity <user> -PasswordNotRequired $false
```

If `Get-ADUserResultantPasswordPolicy` returns nothing for a Domain Admin, privileged accounts are using the domain default policy. A fine-grained password policy applied to a privileged group such as Domain Admins is the typical fix, requiring longer passwords and a tighter account lockout threshold than for standard users. You can create one in Active Directory Administrative Center under the domain, in `System` -> `Password Settings Container`. 

![ADAC Password Settings Container with a new password settings object applied to a privileged group.](images/module-314-002.png)

Once here, click on `New` on the right-hand side and select `Password settings` to create a policy. Here we'll set up a policy and apply it to the Domain Admins group. 

![ADAC Creating FGPP.](images/module-314-001.png)

After creating the policy, you can query for all fine-grained password policies and the identities they apply to.

```powershell
PS C:\htb> Get-ADFineGrainedPasswordPolicy -Filter * | Select-Object Name, Precedence, MinPasswordLength, AppliesTo


Name      Precedence MinPasswordLength AppliesTo                                       
----      ---------- ----------------- ---------                                       
DA Policy          1                16 {CN=Domain Admins,CN=Users,DC=wyrmwood,DC=local}
```

---

## Disabling Inactive Accounts

Enabled accounts that have not been used for months or even years can be great targets for password spraying attacks. There are even instances where a forgotten account remains a member of a key group that can enable lateral movement or domain privilege escalation. 

We can use the `Search-ADAccount` cmdlet to identify user accounts that have not logged in for 90 days, which may indicate departed employees whose accounts need to be disabled. Here we can see what appear to be three service accounts that have not logged on for over a year. This may be intentional, or otherwise can be a great cleanup task to further reduce the overall attack surface. 

```powershell
PS C:\htb> Search-ADAccount -AccountInactive -TimeSpan 90.00:00:00 -UsersOnly | Where-Object { $_.Enabled -eq $true } | Select-Object SamAccountName, LastLogonDate, DistinguishedName | Format-Table -AutoSize

SamAccountName LastLogonDate         DistinguishedName                              
-------------- -------------         -----------------                              
svc-scan       6/19/2025 11:07:40 PM CN=svc-scan,CN=Users,DC=wyrmwood,DC=local      
iisadmin       6/19/2025 11:07:40 PM CN=iisadmin,CN=Users,DC=wyrmwood,DC=local      
svc-sharecheck 6/19/2025 10:56:23 PM CN=svc-sharecheck,CN=Users,DC=wyrmwood,DC=local
```

### Remediating Inactive Accounts

When an account can be disabled, it is typically best to disable it first and then move the object to a quarantined OU such as `Disabled Accounts`. Deleting the account outright can cause orphaned SIDs due to ACLs on file servers and applications, and that deletion turns those entries into unresolved SIDs, which removes the ability to see exactly what the account has access to. It's best to leave disabled accounts in place until a proper access review can be performed, and then delete them on a schedule set by the business. 

Let's do this on the `jhopper` domain account. 

```powershell
PS C:\htb> Disable-ADAccount -Identity jhopper
PS C:\htb> Get-ADUser -Identity jhopper | Move-ADObject -TargetPath "OU=Disabled Accounts,DC=wyrmwood,DC=local"
```

We can then use the `Get-ADUser` cmdlet to confirm the action.

```powershell
PS C:\htb> Get-ADUser -Identity jhopper


DistinguishedName : CN=jhopper,OU=Disabled Accounts,DC=wyrmwood,DC=local
Enabled           : False
GivenName         : 
Name              : jhopper
ObjectClass       : user
ObjectGUID        : b5a0940f-becc-4e46-818b-1d77d4c3b892
SamAccountName    : jhopper
SID               : S-1-5-21-452337852-1897478652-133408640-1604
Surname           : 
UserPrincipalName :
```


---

## Privileged Group Membership

GreyPeak's report called out the Domain Admins group as an issue directly; however, it's worth including other groups in that review list to verify privileged group membership. This list includes:

- Enterprise Admins
- Schema Admins
- Domain Admins
- Administrators (the built-in domain-local group)
- Account Operators
- Backup Operators
- Server Operators
- Print Operators
- DnsAdmins
- Group Policy Creator Owners

Schema Admins should be empty outside of a schema change. Enterprise Admins should ideally be empty and not have any permanent or standing group membership. Account Operators, Server Operators, and Print Operators are legacy delegated groups with far more power than their names suggest and, ideally, should also be left empty unless needed for a specific task. Members of DnsAdmins can modify the DNS server configuration on a domain controller, which can potentially be used to compromise a DC. Backup Operators can read files that the account cannot otherwise open, including credential material. An account with membership in this group can be used to remotely read sensitive files such as registry hives or the NTDS database, resulting in domain compromise. 

Group membership is often nested, which does not make privileged access any less of a risk and can actually result in overlooking that a user account has privileged access. If a user is placed in the `IT Staff` group and the `IT Staff` group is a member of the Domain Admins group, then any user in the `IT Staff` group will have Domain Admin-level access. Querying against the `member` attribute or performing a non-recursive LDAP search only shows the direct list, which is how this type of issue (and broader access than intended) can go unseen in an environment. 

We can use PowerShell to recursively query members of privileged groups to uncover any nested group memberships as well.

```powershell
PS C:\htb> $groups = @('Enterprise Admins','Schema Admins','Domain Admins','Administrators','Account Operators','Backup Operators','Server Operators','Print Operators','DnsAdmins','Group Policy Creator Owners')
PS C:\htb> foreach ($g in $groups) { Get-ADGroupMember -Identity $g -Recursive -ErrorAction SilentlyContinue | ForEach-Object { [PSCustomObject]@{ Group = $g; Name = $_.SamAccountName; Class = $_.objectClass } } }

Group                       Name          Class
-----                       ----          -----
Enterprise Admins           Administrator user 
Domain Admins               Administrator user 
Domain Admins               mrb3n         user 
Domain Admins               htb-student   user 
Domain Admins               htb-checker   user 
Domain Admins               mreyes-admin  user 
Administrators              mrb3n         user 
Administrators              Administrator user 
Administrators              mreyes-admin  user 
Administrators              htb-checker   user 
Administrators              htb-student   user 
Group Policy Creator Owners Administrator user
```

Removing an account from a privileged group does not automatically reverse the security changes applied while it was a member. Active Directory uses `AdminSDHolder` to protect certain privileged accounts and groups, including accounts with indirect membership through nested groups. A background process runs every 60 minutes by default, enforcing a protected ACL, disabling permission inheritance, and setting the `adminCount` attribute to `1`.

Once an account is removed from all protected groups, these permissions are no longer enforced, but `adminCount` may remain set to `1` and inheritance remains disabled unless manually restored. This can prevent delegated administrators and management tools from properly managing the account, even though it no longer has membership in a privileged group. It can also complicate access reviews, since `adminCount = 1` does not necessarily indicate current privileged access.

We can once again use PowerShell to find all users with `adminCount` set to `1` and list out their group membership, including any users that appear with `1` but are no longer members of a privileged group, indicating that they are likely former members and the `adminCount` attribute should likely be reset.

```powershell
PS C:\htb> Get-ADUser -Filter {adminCount -eq 1} -Properties adminCount, MemberOf | Select-Object SamAccountName, @{n='Groups';e={ ($_.MemberOf | ForEach-Object { ($_ -split ',')[0] }) -join '; ' }}

SamAccountName Groups                                                                                   
-------------- ------                                                                                   
Administrator  CN=Group Policy Creator Owners; CN=Domain Admins; CN=Enterprise Admins; CN=Administrators
mrb3n          CN=Domain Admins; CN=Users; CN=Administrators                                            
krbtgt         CN=Denied RODC Password Replication Group                                                
htb-student    CN=Domain Admins                                                                         
htb-checker    CN=Domain Admins                                                                         
mreyes-admin   CN=Domain Admins 
```


### Remediating Privileged Group Membership

Remove the specific user or the nested group after confirming that modifying access is intended and will not disrupt business operations. Using the `Remove-ADGroupMember` cmdlet to remove the `IT Staff` group, for example, from the Domain Admins group would remove everyone in the `IT Staff` group, which may be intended, or may result in key members of the IT department losing access.

We can use the `Remove-ADGroupMember` cmdlet to remove users from groups they do not need membership in for day-to-day operations, and confirm this removal with the `Get-ADGroupMember` cmdlet. 

```powershell
PS C:\htb> Remove-ADGroupMember -Identity "Schema Admins" -Members <user> -Confirm:$false
PS C:\htb> Get-ADGroupMember -Identity "Schema Admins" -Recursive | Select-Object SamAccountName, objectClass
```

For accounts that were previously members of a protected group, verify they no longer have any direct or nested membership in an AdminSDHolder-protected group. Once confirmed, clear the `adminCount` attribute and re-enable ACL inheritance to restore normal delegated administration.

Clearing `adminCount` or enabling inheritance while the account is still protected, such as through Domain Admins group membership, will not resolve the issue. The SDProp process will reapply the protected permissions, disable inheritance, and set `adminCount` back to `1` during its next scheduled cycle.


Backup software is one of the more common things that can break when cleaning up privileged group membership. If a backup service account belongs to Backup Operators or Domain Admins, the goal should be to replace that membership with a dedicated group that has only the permissions needed to perform backup and restore operations on the required systems. Any changes should be validated with an actual restore test, not by merely confirming that backup jobs still run.

This also applies to accounts in the DnsAdmins group that network administrators use to manage DNS. Where possible, replace broad group membership with delegated permissions on the specific DNS zones they manage. After doing so, validate that administrators can still view the required zones and create, modify, and delete DNS records before removing their existing access.

Any changes to privileged group membership should be carefully analyzed to minimize impact. Decreasing attack surface is great, but not at the expense of an outage.

---

## Protected Users

The [Protected Users group](https://learn.microsoft.com/en-us/windows-server/security/credentials-protection-and-management/protected-users-security-group) adds authentication restrictions designed to reduce credential theft for sensitive accounts. It does not grant any additional privileges to its members. When this group is in use, domain controllers in a domain running at Windows Server 2012 R2 functional level or higher will reject NTLM authentication, prevent Kerberos DES and RC4 authentication, block constrained and unconstrained delegation, and limit Kerberos Ticket Granting Tickets (TGTs) to four hours, preventing members from renewing beyond that lifetime for members.

Supported Windows clients also apply protections that prevent credentials from being cached in ways attackers commonly exploit. This includes preventing WDigest and CredSSP from caching plaintext passwords, restricting NTLM and Kerberos credential caching, and disabling cached credentials used for offline logons. Together, these restrictions significantly reduce the exposure of privileged credentials to credential-theft attacks covered in the next section.

The domain functional level must be Windows Server 2012 R2 or higher for the domain controller-side restrictions to apply. Client-side protections can still apply on supported Windows systems at lower functional levels. Protected Users accounts must also have AES encryption keys available for Kerberos authentication. These keys are normally generated when the account password is set or changed on a domain controller running Windows Server 2008 or later. Older accounts that have never had their passwords changed on a supported domain controller may not have these keys and could be unable to authenticate after being added to the group. Be sure to verify AES support and reset the password where necessary before adding an account, then test authentication to confirm access still works.

Do not add service accounts, managed service accounts, computer accounts, `krbtgt`, or emergency break-glass accounts to Protected Users. Service accounts may rely on NTLM, Kerberos delegation, or authentication behaviors incompatible with these restrictions. Break-glass accounts should remain separate so they can be used to recover from authentication policy issues or other access problems. These accounts should be tightly controlled and reserved for emergencies rather than daily administration.

We can use PowerShell to query the domain functional level to ensure it is Windows 2012 R2 or higher, and then identify any members in the Protected Users group. 

```powershell
PS C:\htb> (Get-ADDomain).DomainMode
PS C:\htb> Get-ADGroupMember -Identity "Protected Users" | Select-Object SamAccountName, objectClass
```


### Remediating with Protected Users

We'll use the `mrb3n` Domain Admin user with the `Add-ADGroupMember` cmdlet to assign membership in the Protected Users group and then verify group membership. 

```powershell
PS C:\htb> Add-ADGroupMember -Identity "Protected Users" -Members mrb3n
PS C:\htb> Get-ADGroupMember -Identity "Protected Users" | Select-Object SamAccountName

SamAcountName
-------------
mrb3n
```

---

## SID History

The `sIDHistory` attribute exists to preserve access when users or groups are migrated between domains. It stores their previous Security Identifiers (SIDs), allowing them to continue accessing resources whose Access Control Lists (ACLs) still reference those older SIDs. When a user authenticates, the SIDs stored in this attribute can be included in their access token and used when determining permissions.

This becomes a security concern when `sIDHistory` contains the SID of a privileged account or group. For example, if a standard user has the SID of Domain Admins in wyrmwood.local or Enterprise Admins stored in this attribute, they may receive those privileges without actually being a member of either group, and traditional group membership reviews will not identify this access. SID filtering can restrict which historical SIDs are accepted across domain or forest trust boundaries, but it does not eliminate the risk within a domain or forest.

In environments that have undergone domain migrations, it is not uncommon to find `sIDHistory` values still populated years later. The original resources may have been updated with new permissions, the migration completed, and the old SIDs simply never removed. These values should be reviewed and cleared when they are no longer required.

The more concerning issue is an account that contains privileged SIDs with no legitimate migration purpose. Attackers who have already obtained sufficient privileges can manipulate SID History to maintain privileged access through an otherwise normal-looking account. This makes it an effective persistence technique, since the account may appear unprivileged during a standard group membership review while still retaining elevated access.

Using PowerShell, we can enumerate users, groups, and computers with a populated `sIDHistory` attribute. In the example below, the account `legacy.migrate` has a historical SID ending in `-512`, which is the Relative Identifier (RID) assigned to the Domain Admins group. This indicates that the account has a Domain Admins SID in its SID History, potentially granting elevated privileges without direct membership in the group.

```powershell
PS C:\htb> Get-ADObject -LDAPFilter "(sIDHistory=*)" -Properties sIDHistory, objectClass, samAccountName | ForEach-Object { [PSCustomObject]@{ Name = $_.samAccountName; Class = $_.objectClass; SIDHistory = (($_.sIDHistory | ForEach-Object { $_.Value }) -join ', ') } } | Format-List

Name       : legacy.migrate
Class      : user
SIDHistory : S-1-5-21-452337852-1897478652-133408640-512
```

### Remediating SID History

Before removing `sIDHistory`, confirm that the account no longer requires the old SID for access to resources. If file servers, applications, or other systems still rely on that SID for permissions, removing it can break access once the user's authentication tickets or sessions are refreshed. If the migration is complete and permissions have been updated to reference the new SID, the old values can be safely removed after validation.

In this example, we'll use PowerShell to remove `sIDHistory` from the `legacy.migrate` account, assuming an internal review has already confirmed that the historical SIDs are no longer required. Once removed, the attribute should be empty.

```powershell
PS C:\htb> $user = Get-ADUser -Identity legacy.migrate -Properties sIDHistory
PS C:\htb> $user.sIDHistory | ForEach-Object { Set-ADUser -Identity $user -Remove @{sIDHistory = $_.Value} }
PS C:\htb> Get-ADUser -Identity legacy.migrate -Properties sIDHistory | Select-Object SamAccountName, sIDHistory

SamAccountName sIDHistory
-------------- ----------
legacy.migrate {}
```

SID History should not be cleared in bulk without first reviewing the potential impact. An account containing a privileged SID with no legitimate explanation should be treated as a potential security issue and investigated. On the other hand, finding hundreds of accounts with SID History left over from an old domain migration is more likely a cleanup issue. Those accounts still need to be reviewed to confirm that file shares, applications, and other resources no longer depend on the old SIDs before they are removed.

SID filtering can also help restrict which SIDs are accepted across domain or forest trust boundaries, which is outside the scope of this module. However, it does not replace the need to review and remove unnecessary or privileged SID History within wyrmwood.local.

---

## Moving On

In the next section, we will cover various techniques for mitigating credential theft attacks used by both penetration testers and attackers. These attacks, which by their nature rely on storage and reuse of credentials across systems, appear in organizations of all sizes and can be difficult to control without proper planning and careful, phased rollouts.


# Credential Theft Mitigation

---

During the penetration test, after obtaining a foothold, the consultant recovered passwords and password-equivalent material that the domain was configured to store, which can make a penetration tester's job easier: service tickets that could be cracked offline to obtain the target account password, a Group Policy Preference (GPP) password sitting in the domain controller SYSVOL share, a password recorded in the description field for a user account, and credentials saved in files on a departmental share. Furthermore, the same local administrator password was used on multiple workstations, which turns one stolen hash into broader access on every machine that shares the same password, potentially greatly expanding access. There are times during internal penetration tests when theft of a single local administrator password can result in the compromise of a large portion (or all) of the Windows machines in the domain, increasing the chances of finding something during post-exploitation on one of the targeted hosts that can be used to further access, or even compromise the domain. 

---

## Credentials Held by the LSA

Three different types of credential storage are commonly referred to as "cached credentials," but they serve different purposes and require different protections against credential theft attacks. 

The Local Security Authority Subsystem Service (`lsass.exe`) manages logon sessions and authentication information on a Windows system. Interactive logons, Remote Desktop sessions, services, and scheduled tasks can leave credentials in memory for as long as their associated sessions remain active. Depending on the authentication method and system configuration, this may include NTLM hashes, Kerberos tickets, encryption keys, or even plaintext passwords.

A standard network logon, such as accessing a file share, generally does not leave the same reusable credentials on the remote system, which is why restricting where privileged accounts can log on is important. For example, a Domain Admin who connects to a workstation through a normal RDP session may expose reusable credentials on that workstation. Features such as Remote Credential Guard can reduce this exposure by keeping those credentials off the remote host.

LSA Secrets contain credentials and other sensitive information needed by the operating system. These are stored encrypted on disk and can include the computer account password, passwords for services running under domain accounts, and credentials used by scheduled tasks. A service configured to run using a standard domain user account can therefore expose that account's credentials in plain text if the host is compromised.

The third type is cached domain logon information. Windows uses this information to allow users to sign in when a domain controller is unavailable. These cached logon verifiers are stored separately from active LSASS sessions and cannot be used directly as NTLM hashes for authentication, and are typically much more difficult to "crack" offline using tools such as Hashcat than NTLM password hashes. 

Two Windows security features can help to reduce the risk of credential theft. They provide different levels of protection, but neither can invalidate credentials that have already been compromised.

### LSA Protection

LSA Protection runs `lsass.exe` as a Protected Process Light (PPL), restricting other processes from accessing its memory or injecting code. This makes common credential dumping techniques significantly more difficult, even when an attacker has local administrator privileges. However, it does not prevent every possible attack against LSASS or protect all credentials stored elsewhere on the system.

LSA Protection can be configured using the `RunAsPPL` registry value under `HKLM\SYSTEM\CurrentControlSet\Control\Lsa`. A DWORD value of `1` enables protection with a UEFI lock, while `2` enables protection without a UEFI lock on supported Windows versions.

On supported Windows builds, the same configuration is available through Group Policy:

`Computer Configuration` → `Policies` → `Administrative Templates` → `System` → `Local Security Authority` → `Configures LSASS to run as a protected process`

Where supported, `Enabled with UEFI Lock` provides stronger protection by preventing administrators from disabling the feature through a Registry or policy change. However, this also makes the setting more difficult to reverse. `Enabled without UEFI Lock` is generally preferable during initial testing.

The target host requires a reboot after enabling the setting. On older systems that do not provide the administrative template, the Registry value can be used instead. After restarting, verify that LSASS is running as a protected process rather than relying solely on the registry setting.

### Credential Guard

Credential Guard provides additional protection by using virtualization-based security (VBS) to isolate sensitive authentication material from the normal Windows operating system. Instead of keeping protected credentials directly accessible in LSASS memory, Windows uses an isolated LSA process (`LSAIso.exe`) to protect secrets such as NTLM hashes and Kerberos authentication keys.

This makes it significantly harder for an attacker with local administrator privileges to extract reusable domain credentials. However, Credential Guard does not protect everything. Local account credentials, application-managed secrets, and credentials stored outside the protected authentication mechanisms may still be accessible. It also does not replace the need to secure service account passwords and other LSA secrets stored on disk.

Credential Guard requires a supported Windows edition, operating system, and hardware capable of running VBS. It is supported on Windows Enterprise and Education editions for workstations, as well as on supported Windows Server versions. Hardware must support the required virtualization features, with UEFI, Secure Boot, and a TPM providing additional security protections.

Credential Guard can be configured through Group Policy:

`Computer Configuration` → `Policies` → `Administrative Templates` → `System` → `Device Guard` → `Turn On Virtualization Based Security`

Enable the policy, select the appropriate platform security settings, and configure Credential Guard as either `Enabled with UEFI Lock` or `Enabled without Lock`.

Using `Enabled without Lock` is recommended during testing, as the setting can be disabled remotely if compatibility issues arise. Once testing is complete, UEFI lock can provide stronger protection against unauthorized configuration changes.

Some newer Windows versions enable Credential Guard automatically when the hardware and licensing requirements are met. However, the feature should still be verified, particularly on systems that were upgraded from older Windows versions.

### Checking LSA Protection and Credential Guard

We can use PowerShell to review the LSA Protection configuration and determine whether Credential Guard is running on a target system.

```powershell
PS C:\htb> Get-ItemProperty -Path "HKLM:\SYSTEM\CurrentControlSet\Control\Lsa" -Name RunAsPPL -ErrorAction SilentlyContinue | Select-Object RunAsPPL

PS C:\htb> Invoke-Command -ComputerName MS01 -ScriptBlock {
    Get-CimInstance -ClassName Win32_DeviceGuard -Namespace root\Microsoft\Windows\DeviceGuard |
    Select-Object VirtualizationBasedSecurityStatus, SecurityServicesRunning
}

VirtualizationBasedSecurityStatus : 0
SecurityServicesRunning           : {0}
PSComputerName                    : MS01
RunspaceId                        : e25d1a88-e03c-429b-bcdf-042a97a7c6bf
```

The `RunAsPPL` value shows the configured LSA Protection setting, but it does not, by itself, confirm that LSASS started in protected mode. This can be verified using WinInit Event ID `12` in the Windows System event log.

For Credential Guard, a `VirtualizationBasedSecurityStatus` value of `2` means that VBS is running. The `SecurityServicesRunning` property identifies which security services are active, with a value of `1` in that collection indicating Credential Guard is running. Other values may also be present when additional security features are enabled.


### Remediating LSA Credential Exposure

It's best to start by enabling LSA Protection on a small group of workstations or member servers before rolling it out across the domain. Ideally, use audit mode first to identify any compatibility issues with software that interacts with LSASS. Once enabled, reboot the systems and confirm that users can still authenticate and that services continue functioning normally.

Review the **Microsoft-Windows-CodeIntegrity/Operational** event log for any LSA components that fail to load. Events `3065` and `3066` identify compatibility issues while running in audit mode, while events `3033` and `3063` indicate components that failed code integrity checks when protection was enforced.

Password filters, older single sign-on solutions, and some security agents may load components directly into LSASS. If those components do not meet the signing or security requirements for a protected process, then authentication, password changes, or related functionality may stop working. Test with a pilot OU first, address any compatibility issues, and expand the deployment gradually once testing is successful.

Credential Guard requires additional planning because it can interfere with certain authentication and delegation methods. Domain controllers are not recommended targets for deploying Credential Guard, rather focus on supported workstations and member servers, especially systems where administrators regularly log on.

Before deploying Credential Guard through Group Policy, identify member computers configured for unconstrained Kerberos delegation. Credential Guard blocks unconstrained delegation, so applications or services that depend on it may stop functioning.

Unconstrained delegation is also a security risk on its own, as a compromised server configured for unconstrained delegation may allow an attacker to extract forwarded Kerberos tickets from users who authenticate to it, potentially allowing those accounts to be impersonated.

We can use PowerShell to identify domain computers configured for unconstrained delegation, excluding domain controllers:

```powershell
PS C:\htb> Get-ADComputer -Filter {TrustedForDelegation -eq $true} -Properties PrimaryGroupID |
    Where-Object { $_.PrimaryGroupID -notin @(516, 521) } |
    Select-Object Name, DistinguishedName

Name DistinguishedName                             
---- -----------------                             
MS01 CN=MS01,OU=Member Servers,DC=wyrmwood,DC=local
```

If a member server appears in the results, determine which applications or services require unconstrained delegation before making changes. Disabling it can break applications that depend on forwarding user credentials to other services. Where delegation is still required, replace it with constrained or resource-based constrained delegation, limiting access to the specific services the application needs. Configure and test the replacement during a maintenance window before disabling unconstrained delegation.

Once the application no longer requires unconstrained delegation, we can use PowerShell to disable it on the affected computer account:

```powershell
PS C:\htb> Set-ADComputer -Identity <member-server> -TrustedForDelegation $false
```

Service accounts running under standard domain user credentials present a separate risk, because even with LSA Protection and Credential Guard enabled, Windows may still store the service account password as an encrypted LSA secret on the server. These protections help reduce credential exposure, but they do not eliminate the risk of a compromised server exposing those credentials.

Service accounts should follow the principle of least privilege and, ideally, not be members of privileged groups such as Domain Admins. Their passwords should also never be hardcoded in scripts, batch files, or files stored on network shares. Where supported, replace traditional domain service accounts with Group Managed Service Accounts (gMSAs), which automatically manage and rotate their passwords. We'll cover gMSAs and their configuration later in this module.


---

## Cached Logons

Windows caches previous domain logon information locally, allowing users to still sign in when a domain controller is unavailable. The number of cached entries is controlled by `CachedLogonsCount`, a string value under `HKLM\SOFTWARE\Microsoft\Windows NT\CurrentVersion\Winlogon\`. The default is `10`, meaning Windows can retain logon information for up to ten unique domain users.

This can also be configured through Group Policy:

`Computer Configuration` → `Policies` → `Windows Settings` → `Security Settings` → `Local Policies` → `Security Options` → `Interactive logon: Number of previous logons to cache (in case domain controller is not available)`

These cached entries are stored as password-derived verifiers in the local Security registry hive. Unlike NTLM hashes, they cannot be used directly to authenticate to other systems through Pass-the-Hash attacks. However, an attacker who obtains these values can attempt to crack them offline to recover the original passwords. If successful, those passwords may then be used to authenticate elsewhere in the domain.

This makes cached logons a security concern, particularly on systems where privileged accounts have signed in. For example, a workstation that has cached a Domain Admin logon may contain a verifier derived from that administrator's password. Although the cached value itself cannot be reused for network authentication, recovering the password could provide access to other systems. These password hashes are difficult to crack and are typically only cracked during a penetration test if the password is extremely weak, but a successful crack can be devastating if the target admin account is using weak credentials. 

We can use PowerShell to check how many previous domain logons a remote system is configured to cache:

```powershell
PS C:\htb> Invoke-Command -ComputerName MS01 -ScriptBlock {
    Get-ItemProperty -Path "HKLM:\SOFTWARE\Microsoft\Windows NT\CurrentVersion\Winlogon" -Name CachedLogonsCount |
        Select-Object CachedLogonsCount
} | Select-Object PSComputerName, CachedLogonsCount

PSComputerName CachedLogonsCount
-------------- -----------------
MS01           10 
```

The returned value indicates the maximum number of cached domain logon entries permitted on the system, not the number of credentials currently cached. Setting this value to `0` disables future domain logon caching, which can be appropriate for servers and other systems that do not require offline logon functionality.

 

### Remediating Cached Logons

Configure cached logons based on how each computer is used and whether it needs to support offline authentication. Workstations that consistently have access to a domain controller can generally be configured to cache only `1` or `2` previous logons. Setting the value to `0` disables cached domain logons entirely, which may be appropriate for systems that should require domain controller connectivity before users can sign in.

Laptops and other computers that regularly operate without reliable network connectivity still need cached logons. For example, a workstation at a remote site with intermittent connectivity may need to allow users to sign in even when the domain controller is unreachable. For these systems, `1` or `2` cached logons may provide a reasonable balance between security and usability. Keep in mind that each unique user who signs in can replace an older cached entry once the limit is reached.

Reducing `CachedLogonsCount` does not guarantee that previously stored credentials are immediately removed. After applying the new policy, restart the computer and validate that the intended users can still sign in, including when a domain controller is unavailable. If the goal is to remove previously cached privileged credentials, those entries should be addressed separately rather than relying on a cache limit change to clear them.

Avoid configuring this setting in the Default Domain Policy, since different systems have different authentication requirements. Instead, apply dedicated GPOs to the appropriate computer OUs. For example, workstations at the main office may use a lower cache count, while laptops and remote systems may require a higher value. As with other changes, test these settings before broad deployment to avoid preventing users from accessing their computers during network outages.

We can use PowerShell to configure a local system to cache two previous domain logons and verify the setting:

```powershell
PS C:\htb> Set-ItemProperty -Path "HKLM:\SOFTWARE\Microsoft\Windows NT\CurrentVersion\Winlogon" -Name CachedLogonsCount -Value "2"

PS C:\htb> Get-ItemProperty -Path "HKLM:\SOFTWARE\Microsoft\Windows NT\CurrentVersion\Winlogon" -Name CachedLogonsCount | Select-Object CachedLogonsCount

CachedLogonsCount
-----------------
2
```

The change requires a restart to take effect. When a domain GPO manages this setting, local registry changes may be overwritten during Group Policy refresh, so centralized configuration should be used for production environments.

---

## Plaintext Credentials on Shares

GreyPeak identified passwords stored on a departmental file share. Findings like this are fairly common and usually involve scripts, configuration files, or other files containing hardcoded credentials. Batch files may contain passwords used to map network drives; PowerShell scripts may define a `$password` variable; and application configuration files, such as `web.config` or INI files, may contain database credentials. Older `unattend.xml` files left on deployment shares can also expose local administrator passwords used during imaging.

NETLOGON and SYSVOL are particularly sensitive locations because their contents are generally readable by all authenticated domain users. Files containing credentials placed in these shares can therefore expose those credentials to a large number of users.

These locations should be reviewed for exposed credentials, starting with NETLOGON, SYSVOL, and any shares identified during a penetration test. Avoid immediately running recursive content searches across entire file servers, since scanning large amounts of data can generate significant network traffic and disk activity. Start with known locations and expand the search gradually as needed.

We can use PowerShell to search common script and configuration file types for potential hardcoded credentials.

```powershell
PS C:\htb> $paths = @("\\wyrmwood.local\SYSVOL", "\\wyrmwood.local\NETLOGON", "\\MS01\IT")

PS C:\htb> Get-ChildItem -Path $paths -Recurse -File -Include *.ps1,*.bat,*.cmd,*.vbs,*.xml,*.config,*.ini,*.txt,*.json -ErrorAction SilentlyContinue |
    Select-String -Pattern '(?i)\b(?:cpassword|password|passwd|pwd|connectionstring)\b\s*[=:]|\bnet\s+use\b' -ErrorAction SilentlyContinue |
    Select-Object Path, LineNumber, @{Name='MatchedField';Expression={$_.Matches[0].Value}} |
    Format-List

Path         : \\wyrmwood.local\SYSVOL\wyrmwood.local\Policies\{750C79F9-C0F4-4D97-8B4D-F23D1AAADEE8}\Machine\Preferences\Groups\Groups.xml
LineNumber   : 4
MatchedField : cpassword=

Path         : \\MS01\IT\map-drive.bat
LineNumber   : 1
MatchedField : net use

Path         : \\wyrmwood.local\SYSVOL\wyrmwood.local\Policies\{750C79F9-C0F4-4D97-8B4D-F23D1AAADEE8}\Machine\Preferences\Groups\Groups.xml
LineNumber   : 4
MatchedField : cpassword=
```

In this example, we've found a `Groups.xml` file that contains the `cpassword` attribute. This is associated with an older Group Policy Preferences (GPP) feature that allowed administrators to distribute account passwords through Group Policy. Although the passwords were encrypted, Microsoft published the encryption key, allowing anyone with access to the file to recover them.

Microsoft addressed this issue in security update [MS14-025](https://learn.microsoft.com/en-us/security-updates/securitybulletins/2014/ms14-025) by preventing administrators from configuring new passwords through the affected Group Policy Preferences settings. However, the update did not automatically remove credentials stored in existing policies. These files may still be present in older environments and should be investigated, as they can be read by any domain user regardless of their privilege level in the domain.

The search results identify files that may contain credentials, not necessarily confirmed exposures. Review each finding to determine whether it contains an actual password, whether that credential is still valid, and which systems or accounts could be affected, as this could just be a legacy file and therefore a hygiene task rather than a potential security risk. 


### Remediating Plaintext Credentials on Shares

Any password found in an accessible script or configuration file should be treated as potentially compromised, especially if it was on a file share that was broadly accessible to most or all users in the domain. Removing the file alone is not sufficient, as other users may already have accessed or copied the credential elsewhere. The recommended steps are to identify where the account is being used, replace the hardcoded password with a more secure authentication method, and rotate the exposed credential. These changes should be coordinated to avoid disrupting services or scheduled tasks that still depend on the original password.

Scheduled tasks and services should run under dedicated accounts with only the permissions they require, rather than embedding passwords in scripts or running in the context of a highly privileged account when that access is not required. Where supported, use a Group Managed Service Account (gMSA) to eliminate the need to manually manage the account's password. Otherwise, configure the service or scheduled task to run under its own identity without requiring the script to store credentials. Application credentials, such as database connection strings, should be stored using a supported secrets manager or another appropriately secured mechanism rather than in configuration files accessible to other users.

Unattended installation files, such as `unattend.xml`, should also be reviewed and removed from deployment shares, installation images, and other locations where they are no longer required. If an exposed file contains a local administrator password, assume that password may be compromised on every system deployed using it. The affected passwords should be rotated, preferably using Windows LAPS, a free but powerful tool provided by Microsoft that assigns unique, automatically managed passwords to each computer. 

The main challenge with these types of remediation tasks is identifying what still depends on the exposed credentials. A script or scheduled task could be running successfully for years in the background, and removing the password without updating the authentication method can break it. Test the replacement in a controlled environment, verify that the associated task or application still functions, and remove any remaining copies of the exposed file or credential.

It is important to note that credential searches will also identify documentation, training material, and other files that contain password-related terms without exposing actual credentials. Review and validate the results before making changes. Files should never be deleted automatically based on keyword matches alone.

---

## Kerberoasting

Kerberoasting is an attack that targets Active Directory accounts configured with Service Principal Names (SPNs). Any authenticated domain user can generally request a Kerberos service ticket for an account with an SPN configured without needing elevated privileges. A portion of the service ticket is encrypted using a key derived from the password of the account associated with the SPN. An attacker who obtains that ticket can attempt to crack it offline to recover the account's password, without generating failed logon attempts against the domain.

Computer accounts also have SPNs, but their passwords are typically long, randomly generated, and automatically rotated, making them much more difficult to crack. The bigger concern is traditional domain user accounts used to run services, particularly those with manually configured passwords that rarely change.

Accounts with SPNs, old passwords, and `Password never expires` enabled are worth reviewing, especially if they also belong to privileged groups. If an attacker successfully cracks the password of a service account that belongs to the Domain Admins group, they could gain administrative control of the domain through a relatively low-effort attack path.

The encryption type used for Kerberos service tickets also affects how easily they can be cracked. RC4-encrypted tickets are generally faster to attack offline than AES-encrypted tickets, although weak passwords can still be recovered regardless of the encryption type.

The `msDS-SupportedEncryptionTypes` attribute identifies the Kerberos encryption types an account supports. This attribute uses a bitmask, meaning multiple encryption types can be represented by a single value.

| Value (decimal) | Supported encryption |
|---|---|
| `0` or unset | Domain controller defaults apply |
| `4` | RC4 |
| `8` | AES128 |
| `16` | AES256 |
| `24` | AES128 and AES256 |
| `28` | RC4, AES128, and AES256 |

Older environments commonly allowed RC4 when this attribute was unset. However, Microsoft's 2026 Kerberos security updates changed the default behavior to prefer AES for accounts without an explicitly configured encryption type. The actual encryption used depends on the domain controller configuration, available account keys, and supported encryption types.

In Active Directory Users and Computers, the options labeled `This account supports Kerberos AES 128 bit encryption` and `This account supports Kerberos AES 256 bit encryption` correspond to the AES128 and AES256 flags.

We can use PowerShell to identify domain user accounts with SPNs and review their password age, expiration settings, encryption types, and group memberships:

```powershell
PS C:\htb> Get-ADUser -Filter {ServicePrincipalName -like "*"} -Properties ServicePrincipalName, PasswordLastSet, PasswordNeverExpires, MemberOf, msDS-SupportedEncryptionTypes | Select-Object SamAccountName, PasswordLastSet, PasswordNeverExpires, msDS-SupportedEncryptionTypes, ServicePrincipalName, MemberOf | Format-List

SamAccountName                : svc-backup
PasswordLastSet               : 6/19/2025 10:12:53 PM
PasswordNeverExpires          : False
msDS-SupportedEncryptionTypes : 
ServicePrincipalName          : {HTTP/svc-backup.wyrmwood.local}
MemberOf                      : {}

SamAccountName                : svc-web
PasswordLastSet               : 6/19/2025 10:15:09 PM
PasswordNeverExpires          : False
msDS-SupportedEncryptionTypes : 
ServicePrincipalName          : {HTTP/svc-web.wyrmwood.local}
MemberOf                      : {}

SamAccountName                : krbtgt
PasswordLastSet               : 6/19/2025 7:06:37 PM
PasswordNeverExpires          : True
msDS-SupportedEncryptionTypes : 0
ServicePrincipalName          : {kadmin/changepw}
MemberOf                      : {CN=Denied RODC Password Replication Group,CN=Users,DC=wyrmwood,DC=local}

SamAccountName                : svc-sql
PasswordLastSet               : 10/24/2026 9:11:33 AM
PasswordNeverExpires          : True
msDS-SupportedEncryptionTypes : 
ServicePrincipalName          : {MSSQLSvc/MS01.wyrmwood.local:1433}
MemberOf                      : {}
```

Review the returned accounts for older passwords, `PasswordNeverExpires` set to `True`, and unnecessary membership in privileged groups. The `MemberOf` property shows only direct group memberships, so additional checks may be needed to identify privileges inherited through nested groups.

The presence of an SPN does not automatically indicate a vulnerability, but accounts with weak or unmanaged passwords and excessive privileges present a greater risk.

 

### Remediating Kerberoastable Accounts

Start by replacing weak or outdated service account passwords with long, randomly generated values. Before resetting the password, identify every service, scheduled task, application pool, or other component that uses the account. Changing the password in Active Directory without updating those dependencies can prevent services from starting or applications from authenticating, and we want to avoid those types of issues wherever possible. 

Coordinate the password reset and service configuration changes during a maintenance window, then update the affected services with the new password, restart them where necessary, and confirm that the applications are functioning normally before completing the change.

We can use PowerShell to identify Windows services running under a specific domain account:

```powershell
PS C:\htb> Get-CimInstance -ClassName Win32_Service -ComputerName MS01 |
    Where-Object { $_.StartName -like '*\svc-sql' -or $_.StartName -like 'svc-sql@*' } |
    Select-Object Name, StartName, State
```

This example searches for services on `MS01` running under the `svc-sql` account. If no results are returned, it means no matching Windows services were found on that server. However, the account may still be used elsewhere, including scheduled tasks, IIS application pools, or services on other systems, so additional checks may be needed in the real world. 

Once the password has been updated and the application is functioning normally, review the account's supported Kerberos encryption types. Configure accounts to use AES128 and AES256 rather than RC4 wherever services and their clients support AES.

AES encryption keys are generated when the account password is set or changed on a compatible domain controller. Older accounts may not have these keys if their passwords have not been changed since AES support was introduced. Resetting the password before restricting the account to AES helps ensure the necessary keys are available.

We can use PowerShell to configure the account for AES and verify the updated settings:

```powershell
PS C:\htb> Set-ADUser -Identity <svc-account> -KerberosEncryptionType AES128,AES256

PS C:\htb> Get-ADUser -Identity <svc-account> -Properties msDS-SupportedEncryptionTypes, PasswordLastSet, ServicePrincipalName |
    Select-Object SamAccountName, PasswordLastSet, msDS-SupportedEncryptionTypes, ServicePrincipalName
```

The `msDS-SupportedEncryptionTypes` value should return `24`, indicating that AES128 and AES256 are enabled without RC4. `PasswordLastSet` should reflect the recent password change. Confirm that the application can still authenticate using Kerberos and that newly issued service tickets use AES.

SPNs that are no longer required should also be removed from the account. It is important to note that even if the associated service is no longer running, a registered SPN can still be used to request a service ticket. Review all existing SPNs before removing them to avoid disrupting applications that still depend on those registrations, and clean up any SPNs whose services have not existed for quite some time. 

Service accounts should also be removed from Domain Admins and other privileged groups unless there is a documented and justified requirement. As with almost everything in Active Directory, services should run with only the permissions they need, rather than relying on broad administrative access.

If `Password never expires` is enabled, establish a reliable password rotation process before disabling it. Where supported, migrating the service to a Group Managed Service Account (gMSA) is the preferred long-term solution because Windows automatically manages and rotates the account password, which removes the human element from the process. 

The main risks during remediation are services that still use the old password and applications that depend on RC4 authentication. If an application fails after changing the encryption settings, investigate the client, service configuration, and any Kerberos keytabs to determine what is preventing AES authentication.

RC4 may need to be temporarily re-enabled for the affected service account while the dependency is addressed when an immediate fix is not possible. This should be treated as an exception with a defined remediation plan, rather than a permanent configuration, and should be accompanied by a password change to enforce a long password that would be difficult to crack offline even with RC4 encryption in place. 

A long, randomly generated password is important regardless of the encryption type. AES makes offline password cracking more difficult, but it does not make weak service account passwords any more secure.

---

## Passwords in SYSVOL and Group Policy Preferences

Group Policy Preferences (GPP) allow administrators to configure local users, mapped drives, services, scheduled tasks, and other settings through Group Policy. Older versions also allowed administrators to specify account passwords, which were stored in XML files within SYSVOL.

These passwords are stored in an attribute named `cpassword`. Although the values are encrypted using AES, Microsoft publicly documented the encryption key, making the passwords recoverable by anyone with access to the files. Since the SYSVOL share is generally readable by all authenticated domain users, an exposed GPP password can potentially be recovered by any domain user.

Microsoft addressed this weakness in security update MS14-025, which removed the ability to configure new passwords through the affected Group Policy Preferences settings. However, the update did not automatically remove existing passwords or preference files. Environments that used these settings before the update may still have recoverable credentials stored in the SYSVOL share.

Common locations to check under `\\wyrmwood.local\SYSVOL\wyrmwood.local\Policies\{GPO-GUID}\` include:

- `Machine\Preferences\Groups\Groups.xml`
- `Machine\Preferences\Services\Services.xml`
- `Machine\Preferences\ScheduledTasks\ScheduledTasks.xml`
- `Machine\Preferences\DataSources\DataSources.xml`
- `User\Preferences\Drives\Drives.xml`
- `User\Preferences\ScheduledTasks\ScheduledTasks.xml`

The account name is typically stored in the same XML preference item, making it possible to identify the affected account quickly without decrypting the password.

We can use PowerShell to search SYSVOL for XML files containing populated `cpassword` attributes:

```powershell
PS C:\htb> Get-ChildItem -Path "\\wyrmwood.local\SYSVOL\wyrmwood.local\Policies" -Recurse -File -Filter *.xml -ErrorAction SilentlyContinue | Select-String -Pattern 'cpassword\s*=\s*"[^"]+"' -ErrorAction SilentlyContinue | Select-Object Path, LineNumber

Path                                                                                                                         LineNumber
----                                                                                                                         ----------
\\wyrmwood.local\SYSVOL\wyrmwood.local\Policies\{750C79F9-C0F4-4D97-8B4D-F23D1AAADEE8}\Machine\Preferences\Groups\Groups.xml          4
```

The results identify XML files containing potentially exposed GPP passwords. Examining the file, we do see a `cpassword` value that could potentially be decrypted to obtain the plaintext password for the affected account, `localadmin`. 

```powershell
PS C:\htb> cat "\\wyrmwood.local\SYSVOL\wyrmwood.local\Policies\{750C79F9-C0F4-4D97-8B4D-F23D1AAADEE8}\Machine\Preferences\Groups\Groups.xml"

<?xml version="1.0" encoding="utf-8"?>
<Groups clsid="{3125E937-EB16-4b4c-9934-544FC6D24D26}">
  <User clsid="{DF5F1855-51E5-4d24-8B1A-D9BDE98BA1D1}" name="localadmin" image="2" changed="2024-06-01 12:00:00" uid="{4A3F2C10-1111-2222-3333-444455556666}">
    <Properties action="U" newName="" fullName="" description="" cpassword="A1b2C3d4E5f6G7h8I9j0Kk" changeLogon="0" noChange="0" neverExpires="0" acctDisabled="0" userName="localadmin"/>
  </User>
</Groups>
```

### Remediating Group Policy Preference Passwords

Start by identifying the account associated with the exposed password and determining which systems or services still depend on the preference. Before removing it, establish a replacement configuration that does not require storing credentials in Group Policy Preferences to avoid any outages or disruptions. 

We can use Group Policy Management Console (GPMC) to disable or remove the affected preference item rather than manually deleting its XML file from SYSVOL. Where necessary, configure the appropriate cleanup action and allow Group Policy to apply the change to affected computers. Once the replacement is working, remove the insecure preference, confirm that the XML no longer contains the password, and rotate the exposed credential.

If the preference was used to assign the same local administrator password across multiple workstations, that password should be considered compromised on every affected computer. The proper remediation would be replacing the shared password with unique, automatically managed passwords using Windows LAPS.

Avoid replacing an exposed GPP password with another password stored in the same manner. Modern Group Policy Management tools no longer support configuring these password fields, and manually introducing another `cpassword` value into the XML recreates the same vulnerability.

Finally, review any related startup scripts or configuration files stored in NETLOGON or SYSVOL. Hardcoded credentials in those files present the same underlying risk and should be addressed as part of this cleanup operation.

We can use PowerShell to identify the affected GPO by its GUID and create a backup before making changes. Once the insecure preference has been removed through Group Policy Management Console, we can check the GPO again to confirm that no populated `cpassword` attributes remain.

```powershell
PS C:\htb> $gpoGuid = "750C79F9-C0F4-4D97-8B4D-F23D1AAADEE8"

# Identify the affected GPO
PS C:\htb> Get-GPO -Guid $gpoGuid | Select-Object DisplayName, Id

# Back up the GPO to an existing, secured directory
PS C:\htb> Backup-GPO -Guid $gpoGuid -Path "C:\SecureGPOBackups"

# After removing the insecure preference through GPMC, verify cleanup
PS C:\htb> $gpoPath = "\\wyrmwood.local\SYSVOL\wyrmwood.local\Policies\{$gpoGuid}"

PS C:\htb> $results = Get-ChildItem -Path $gpoPath -Recurse -File -Filter *.xml -ErrorAction Stop |
    Select-String -Pattern 'cpassword\s*=\s*"[^"]+"'

PS C:\htb> if ($results) {
    $results | Select-Object Path, LineNumber
} else {
    Write-Host "No populated GPP passwords found in this GPO."
}
```

If the cleanup was successful, the final check should return no populated `cpassword` attributes. Any remaining results should be reviewed to determine whether additional preferences need to be removed.

Keep in mind that the GPO backup may still contain exposed credentials, so it must be stored securely and removed in accordance with the organization's retention requirements. Also confirm that the changes have replicated to other domain controllers and that the exposed account passwords have been rotated. Removing the XML entries alone does not invalidate previously exposed credentials.

---

## Passwords in Account Descriptions

Active Directory attributes such as `description` and `info` are readable by authenticated domain users. The `info` attribute corresponds to the Notes field on the Telephones tab in Active Directory Users and Computers (ADUC). These fields are intended to store descriptive information, but administrators sometimes use them to record passwords for service accounts, shared accounts, or other systems.

GreyPeak identified this issue during testing because these attributes are common places to find exposed credentials. An attacker with standard domain user access can query them without needing administrative privileges. If a valid password is stored in either attribute, it may provide access to additional systems or privileged accounts.

Computer objects can have similar exposures. For example, an administrator might place a workstation's local administrator password in its description field so other IT staff can find it. Since the field is generally readable across the domain, anyone with read access to the base directory could potentially obtain that password.

We can use PowerShell to search user and computer objects for descriptions or notes containing common password-related terms. Based on the results below, the `fileshare.svc` account appears to store a password. It will not always look like `Welcome123` or `Password123`; sometimes a password will not be obvious, and other times something  that looks like a password at first glance is just a benign identifier. It is important to thoroughly review the description fields for users and computers to make sure nothing is missed. 

```powershell
PS C:\htb> Get-ADUser -Filter * -Properties Description, info | Select-Object SamAccountName, Description, info | Where-Object { $_.Description -ne $null }

SamAccountName Description                                              info
-------------- -----------                                              ----
Administrator  Built-in account for administering the computer/domain       
Guest          Built-in account for guest access to the computer/domain     
krbtgt         Key Distribution Center Service Account                      
svc-sql        SQL service account                                          
svc-legacy     Legacy app pool                                              
jhopper        Former logistics coordinator                                 
fileshare.svc  Wyrmwood-FileShare-19                                        
vendor.demo    Vendor install account 
```

The results may identify accounts containing passwords or other sensitive information. However, not every match represents an exposed credential. Descriptions referencing password policies, password resets, or helpdesk procedures can also appear in the results and should be reviewed before being treated as findings.


### Remediating Description Leaks

Any password exposed in an account description or notes field should be considered potentially compromised. Since these attributes are accessible to all authenticated domain users, removing the text alone is not sufficient. Identify where the exposed credential is being used, rotate the password, and remove the sensitive information from the affected field.

For domain user accounts, we can use PowerShell to reset the affected password and replace the description with appropriate information:

```powershell
PS C:\htb> Set-ADAccountPassword -Identity <account> -Reset -NewPassword (Read-Host -AsSecureString "New password")

PS C:\htb> Set-ADUser -Identity <account> -Description "<real description>" -Clear info
```

The first command resets the account password, while the second replaces its description and clears the Notes field. If the account is used by a service, scheduled task, or application, those dependencies should also be updated to use the new password.

If the exposed password belongs to a local administrator account on a workstation or server, rotate that password on the affected system rather than resetting the AD computer account. Again, Windows LAPS is the preferred solution for managing these passwords automatically.

A computer object's description and notes can be cleaned up using `Set-ADComputer`:

```powershell
PS C:\htb> Set-ADComputer -Identity MS01 -Description "Member Server" -Clear info
```

After remediation, re-run the original LDAP searches and confirm that the exposed credentials have been removed. Avoid automatically clearing every attribute that contains words such as `password` or `pwd`. These searches can return legitimate administrative notes and descriptions, while also missing credentials stored without those keywords. Review all results individually and only remove information that presents an actual security concern.

---

## Pass-the-Hash and Pass-the-Ticket

Pass-the-Hash (PtH) allows an attacker to authenticate using a stolen NTLM hash without knowing the account's plaintext password. The hash itself can be used for authentication against systems that still accept NTLM for the target account.

This is particularly dangerous when local administrator passwords are reused across multiple computers. For example, if 50 workstations share the same local administrator password, an attacker who extracts the NTLM hash from one workstation may be able to authenticate to the others. Domain account NTLM hashes can also be reused wherever the account has access and NTLM authentication is permitted.

Cached domain logon verifiers, covered earlier, are different. They cannot be used directly for a Pass-the-Hash attack, although an attacker who successfully cracks them may recover a password that can be used elsewhere.

Pass-the-Ticket (PtT) targets Kerberos authentication. An attacker who obtains a valid Kerberos ticket may be able to reuse it without ever knowing the account password or having the NTLM password hash. A stolen Ticket Granting Ticket (TGT) can be used to request additional service tickets, while a stolen service ticket generally provides access to the specific service for which it was issued. These tickets remain usable until they expire or are invalidated/rejected.

Several controls covered earlier help reduce these risks. Restricting privileged logons limits where credentials are exposed, while the Protected Users group is a powerful control that blocks NTLM authentication, restricts Kerberos delegation, and limits TGT lifetimes. The remaining controls focus on protecting Remote Desktop sessions, preventing local administrator password reuse, and restricting delegation for privileged accounts.

### Protecting Remote Desktop Sessions

Standard Remote Desktop sessions can expose reusable credentials on the destination computer. If that system is compromised, an attacker may be able to extract those credentials and use them to access other systems.

Windows provides two features to help reduce this exposure: Remote Credential Guard and Restricted Admin. Both prevent reusable user credentials from being stored on the destination, but they work differently.

**Remote Credential Guard** keeps the user's credentials on the originating computer and redirects Kerberos authentication requests back to that system. This allows the remote session to access other Kerberos resources without exposing the user's NTLM hash or password to the destination computer.

Remote Credential Guard requires compatible Windows systems, Kerberos authentication, and the appropriate configuration on both the client and remote host. It does not support NTLM fallback, so connections that cannot authenticate using Kerberos may fail. A compromised destination can still act on behalf of the user while the protected session is active, but it does not retain reusable credentials after the session ends.

The client-side Group Policy setting for configuring this is:

`Computer Configuration` → `Policies` → `Administrative Templates` → `System` → `Credentials Delegation` → `Restrict delegation of credentials to remote servers`

The `Restrict credential delegation` option prefers Remote Credential Guard but may fall back to Restricted Admin when Remote Credential Guard is unavailable. Once compatibility has been confirmed, `Require Remote Credential Guard` is the preferred setting because it prevents that fallback.

The destination must also support the `Remote host allows delegation of non-exportable credentials` policy under the same Credentials Delegation location.

**Restricted Admin** also prevents user credentials from being sent to the remote computer. However, unlike Remote Credential Guard, the session cannot use the user's credentials for single sign-on to other network resources. Instead, network access from the session uses the remote computer's identity.

Restricted Admin has an important security tradeoff. Because it supports NTLM authentication, an attacker who has already obtained a privileged account's NTLM hash may be able to use that hash to establish an RDP session without knowing the password.

For this reason, Remote Credential Guard is usually preferable for administrative RDP access. Restricted Admin should be used only where its limitations and associated risks have been reviewed and accepted.

### Restricting Local Administrator Access

Shared local administrator passwords are another major contributor to Pass-the-Hash attacks. If multiple workstations were deployed with the same local administrator password, compromising one computer may expose credentials that work across the others.

Windows provides built-in security principals that can be used to restrict local account authentication. Microsoft introduced these with Windows 8.1 and Windows Server 2012 R2, and made them available on certain older systems through security update KB2871997.

For workstations and member servers, the `Local account and member of Administrators group` principal can be added to the following Group Policy setting:

`Computer Configuration` → `Policies` → `Windows Settings` → `Security Settings` → `Local Policies` → `User Rights Assignment` → `Deny access to this computer from the network`

This prevents accounts that belong to the computer's local Administrators group from authenticating over the network using their local credentials. It helps block lateral movement via services such as SMB and remote administration tools that rely on network logons (e.g., PsExec), even when the same local administrator password is used on multiple computers.

This does not change or rotate the underlying passwords. Windows LAPS should still be used to assign unique, automatically managed local administrator passwords to each computer.

Apply these restrictions to workstations and member servers only after confirming that management tools and recovery procedures do not rely on remote access via local administrator accounts. Domain controllers should be excluded from this policy.

### Reviewing Privileged Account Delegation

Privileged user accounts should also be reviewed to determine whether they can be used for Kerberos delegation. An account with delegation restrictions disabled may be exposed if it authenticates to a compromised service or server that is trusted for delegation.

We can use PowerShell to enumerate Domain Admins, including members inherited through nested groups, and review their delegation settings:

```powershell
PS C:\htb> Get-ADGroupMember -Identity "Domain Admins" -Recursive |
    Where-Object { $_.objectClass -eq 'user' } |
    ForEach-Object {
        Get-ADUser -Identity $_.DistinguishedName -Properties AccountNotDelegated |
            Select-Object SamAccountName, AccountNotDelegated
    }

SamAccountName AccountNotDelegated
-------------- -------------------
Administrator                False
mrb3n                        False
htb-student                  False
htb-checker                  False
mreyes-admin                 False
```

The `AccountNotDelegated` property corresponds to the `Account is sensitive and cannot be delegated` setting in Active Directory Users and Computers.

A value of `True` indicates that Kerberos delegation is restricted for the account. A value of `False` means the restriction is not enabled, although the account may still receive delegation protection through membership in the Protected Users group.

Privileged accounts returning `False` should be reviewed to determine whether delegation is legitimately required.

---

## Next Steps

This section covered various techniques for mitigating and avoiding insecure credential storage and reuse, which can enable credential theft, lateral movement, and domain privilege escalation. The next section builds on this material, focusing on hardening authentication mechanisms and phasing out legacy protocols wherever possible in the environment.


# Secure Authentication Protocols & Practices

GreyPeak found that Wyrmwood still accepts NTLM across `wyrmwood.local`, some systems have WDigest credential caching enabled, and the `krbtgt` password has not been rotated as part of a managed process. Furthermore, the legacy SMBv1 protocol is still present in the environment. These settings determine how easily an attacker can reuse credentials after gaining access and whether older equipment still relies on authentication methods that should have been retired.

The previous AD hardening module covered the conditions that enable NTLM relay attacks, including name resolution poisoning, SMB and LDAP signing, and related attacks. This section focuses on the protocols and supporting controls themselves: identifying where they are used, reducing exposure, and validating changes without unexpectedly breaking applications or remote sites.

---

## SMBv1

Server Message Block (SMB) is used for Windows file and printer sharing. SMBv1 is the oldest version and has well-known security weaknesses that are not present in SMBv2 and SMBv3, and modern Windows systems should not need it to operate correctly in most situations.

Some examples of devices that still rely on SMBv1 include older printers, scanners, NAS appliances, and vendor systems that have been in place for years. If an administrator disables SMBv1 on every file server without checking its dependencies, a remote office may abruptly lose access to a share or its scan-to-folder functionality, and Help Desk tickets will begin flooding in.

There are two sides to this: 1) whether a Windows system **accepts SMBv1 connections as a server**, and 2) whether it **can initiate SMBv1 connections as a client**. The SMB server setting we are concerned with here is `EnableSMB1Protocol`. On Windows Server, the `FS-SMB1` Windows feature is another useful check we can make, but the feature's installed state alone does not indicate whether the server is currently accepting SMBv1 connections.

We can use PowerShell to check both settings on:

```powershell
PS C:\htb> Get-SmbServerConfiguration |
    Select-Object EnableSMB1Protocol, EnableSMB2Protocol, AuditSmb1Access

EnableSMB1Protocol EnableSMB2Protocol AuditSmb1Access
------------------ ------------------ ---------------
              True               True           False

PS C:\htb> Get-WindowsFeature -Name FS-SMB1 |
    Select-Object Name, InstallState

Name    InstallState
----    ------------
FS-SMB1    Installed
```

`EnableSMB1Protocol = True` indicates that the server can offer SMBv1. `EnableSMB2Protocol` should remain enabled for modern SMB connections. The installed `FS-SMB1` feature is also worth reviewing, even if the SMBv1 server setting has already been disabled.

### Remediating SMBv1

Before disabling anything, it's best to start by auditing to get the lay of the land and see how prevalent SMBv1 usage is in the environment. Windows can record SMBv1 connection attempts in `Microsoft-Windows-SMBServer/Audit` as Event ID `3000`, which helps identify the systems that still require it. Enable auditing on file servers before removing the protocol, and collect events over a period that includes normal business activity, scheduled jobs, and remote-site usage to gather sufficient data.

```powershell
PS C:\htb> # Enable SMBv1 access auditing on this server.
Set-SmbServerConfiguration -AuditSmb1Access $true -Force

PS C:\htb> # Confirm the setting and review any SMBv1 connection events.
Get-SmbServerConfiguration | Select-Object AuditSmb1Access

PS C:\htb> Get-WinEvent -FilterHashtable @{
    LogName = 'Microsoft-Windows-SMBServer/Audit'
    Id      = 3000
} -MaxEvents 20 -ErrorAction SilentlyContinue |
    Select-Object TimeCreated, Id, Message
```

If the query returns no events, this tells us no matching events were found in the available log history, but it's important to note that this does not prove that nothing still depends on SMBv1, especially if auditing was just enabled or some systems connect infrequently.

After checking the dependencies, we can disable the SMBv1 server component and remove the feature from the affected Windows Server systems, schedule a system restart to complete the feature removal, and validate that SMBv2/3 access still works afterward.

```powershell
PS C:\htb> # Run only after confirming SMBv1 is not required on this server.
Set-SmbServerConfiguration -EnableSMB1Protocol $false -Force
Uninstall-WindowsFeature -Name FS-SMB1 -Remove

PS C:\htb> # Verify configuration; restart if feature removal requires it.
Get-SmbServerConfiguration |
    Select-Object EnableSMB1Protocol, EnableSMB2Protocol

PS C:\htb> Get-WindowsFeature -Name FS-SMB1 |
    Select-Object Name, InstallState
```

For broader deployments, use a well-tested GPO or supported security baseline rather than logging on to each individual server. On older Windows systems, disabling the SMBv1 client through Group Policy involves configuring **three** registry settings, not just disabling the driver:

| Registry path | Value | Required setting |
|---|---|---|
| `HKLM\SYSTEM\CurrentControlSet\Services\LanmanServer\Parameters` | `SMB1` (`REG_DWORD`) | `0` — disable SMBv1 server |
| `HKLM\SYSTEM\CurrentControlSet\Services\mrxsmb10` | `Start` (`REG_DWORD`) | `4` — disable SMBv1 client driver |
| `HKLM\SYSTEM\CurrentControlSet\Services\LanmanWorkstation` | `DependOnService` (`REG_MULTI_SZ`) | Remove `MRxSmb10` while retaining the other required dependencies |

The last setting is important because some older systems still list `MRxSmb10` as a dependency of the Workstation service. Disabling the driver while leaving that dependency in place can interfere with the Workstation service itself. The exact dependencies should be checked against the operating system baseline before being replaced.

We can inspect them using PowerShell:

```powershell
PS C:\htb> Get-ItemProperty 'HKLM:\SYSTEM\CurrentControlSet\Services\LanmanWorkstation' |
    Select-Object -ExpandProperty DependOnService

PS C:\htb> Get-ItemProperty 'HKLM:\SYSTEM\CurrentControlSet\Services\mrxsmb10' -Name Start -ErrorAction SilentlyContinue |
    Select-Object Start
```

If an older appliance still requires SMBv1, prioritize replacing or reconfiguring it when possible. Any temporary exception should be limited to specific file servers and network paths, with access restricted and a documented removal plan for when the change is feasible.

---

## WDigest

WDigest is a Windows authentication package that historically allowed plaintext passwords to remain in LSASS memory after users logged on. On current, patched Windows versions, this credential caching behavior is disabled by default. However, it can be re-enabled through the `UseLogonCredential` registry value under `HKLM\SYSTEM\CurrentControlSet\Control\SecurityProviders\WDigest`.

A value of `1` enables WDigest plaintext credential caching, while `0` disables it. On modern Windows systems, a missing value typically means the insecure caching behavior is disabled.  

If GreyPeak found systems with `UseLogonCredential = 1`, those hosts may expose plaintext passwords from logon sessions to an attacker who obtains sufficient access to LSASS (i.e., local administrator access to a target host). LSA Protection and Credential Guard reduce opportunities for credential theft, but they should not be used as justification for leaving this setting enabled. Accounts placed in the Protected Users group also receive separate protections against this kind of credential caching.

We can review the current setting with PowerShell:

```powershell
PS C:\htb> $wdigest = 'HKLM:\SYSTEM\CurrentControlSet\Control\SecurityProviders\WDigest'
PS C:\htb> Get-ItemProperty -Path $wdigest -Name UseLogonCredential -ErrorAction SilentlyContinue |
    Select-Object UseLogonCredential

UseLogonCredential
------------------
                 1
```

An empty result means the value is not present, which is normal on a supported, patched Windows build. However, a result of `1` requires remediation.

### Remediating WDigest

Set `UseLogonCredential` to `0`, then restart the system. It's important to note that changing this value does not remove credentials that may already be present in active logon sessions, so a successful registry change alone is not enough to ensure no passwords are left behind in memory.

```powershell
PS C:\htb> $wdigest = 'HKLM:\SYSTEM\CurrentControlSet\Control\SecurityProviders\WDigest'
PS C:\htb> New-Item -Path $wdigest -Force | Out-Null
PS C:\htb> New-ItemProperty -Path $wdigest -Name UseLogonCredential ` -PropertyType DWord -Value 0 -Force | Out-Null
PS C:\htb> Get-ItemProperty -Path $wdigest -Name UseLogonCredential | Select-Object UseLogonCredential
```

The result should be `0` if the commands applied successfully. This setting can be deployed through a GPO to domain controllers, member servers, and workstations. Once applied, it is worth doing spot checks to make sure the setting stays applied after a Group Policy refresh.


---

## NTLM Auditing and Restriction

NTLM is still widely used when Windows or an application cannot complete Kerberos authentication. It is also what makes a stolen NTLM hash extremely powerful for Pass-the-Hash attacks. NTLM fallback may be caused by a file share being accessed via IP address, an application using an incorrect SPN, or certain systems, such as older NAS or backup appliances, using NTLM instead of Kerberos. 

Removing NTLM should be handled in stages rather than as a sweeping change. First, refuse LM and NTLMv1, then audit the remaining NTLM traffic in the environment. Only move to NTLM deny policies after identifying and fixing application dependencies. 

The first setting we're interested in is `Network security: LAN Manager authentication level`, which is found under:

`Computer Configuration` → `Policies` → `Windows Settings` → `Security Settings` → `Local Policies` → `Security Options`

The recommended setting for environments that still require NTLMv2 is `Send NTLMv2 response only. Refuse LM & NTLM`, which corresponds to `LmCompatibilityLevel = 5` under `HKLM\SYSTEM\CurrentControlSet\Control\Lsa`.

| Value | Authentication behavior |
|---|---|
| `0` | Send LM and NTLM responses |
| `1` | Send LM and NTLM; negotiate NTLMv2 session security if available |
| `2` | Send NTLM responses only |
| `3` | Send NTLMv2 responses only; weaker incoming authentication may still be accepted |
| `4` | Send NTLMv2 responses and refuse LM |
| `5` | Send NTLMv2 responses and refuse LM and NTLMv1 |

We can check the local configuration with PowerShell:

```powershell
PS C:\htb> Get-ItemProperty -Path 'HKLM:\SYSTEM\CurrentControlSet\Control\Lsa' ` -Name LmCompatibilityLevel -ErrorAction SilentlyContinue | Select-Object LmCompatibilityLevel
```

If the value is missing, the effective behavior depends on operating system defaults and policy. We should not assume a missing registry value means the system is hardened.

The policy `Network security: Do not store LAN Manager hash value on next password change` should also be enabled. This policy prevents LM hashes from being stored when passwords are changed in environments where LM hash storage would otherwise still be possible, but it does not remove an existing stored LM hash until the affected password is changed.

### Remediating NTLM

#### Step 1: Refuse LM and NTLMv1

Create a dedicated security GPO and configure both settings under Security Options:

- `Network security: LAN Manager authentication level` → `Send NTLMv2 response only. Refuse LM & NTLM`
- `Network security: Do not store LAN Manager hash value on next password change` → `Enabled`

Test the policy on a limited set of systems first. Legacy devices that only support LM or NTLMv1 may stop authenticating, but services that properly support NTLMv2 should continue working. The following local command demonstrates the desired registry configuration on the lab system:

```powershell
PS C:\htb> # Local lab example; a domain GPO may override this value.
New-ItemProperty -Path 'HKLM:\SYSTEM\CurrentControlSet\Control\Lsa' ` -Name LmCompatibilityLevel -PropertyType DWord -Value 5 -Force | Out-Null
PS C:\htb> Get-ItemProperty -Path 'HKLM:\SYSTEM\CurrentControlSet\Control\Lsa' ` -Name LmCompatibilityLevel | Select-Object LmCompatibilityLevel
```

_Note: This does **not** disable NTLMv2, but rather removes acceptance of the weaker LM/NTLMv1 authentication levels._

#### Step 2: Audit NTLMv2 usage

Before restricting NTLM across the entire environment, configure audit policies so you can identify applications that still use it. Under Security Options, configure the applicable audit policies:

| Policy | Audit setting | Where it applies |
|---|---|---|
| `Network security: Restrict NTLM: Outgoing NTLM traffic to remote servers` | `Audit all` | Clients initiating NTLM connections |
| `Network security: Restrict NTLM: Audit Incoming NTLM Traffic` | `Enable auditing for all accounts` | Servers receiving NTLM connections |
| `Network security: Restrict NTLM: Audit NTLM authentication in this domain` | `Enable all` | Domain controllers |

Enable and inspect the NTLM Operational event log:

```powershell
PS C:\htb> wevtutil sl 'Microsoft-Windows-NTLM/Operational' /e:true
PS C:\htb> Get-WinEvent -ListLog 'Microsoft-Windows-NTLM/Operational' | Select-Object LogName, IsEnabled, RecordCount
PS C:\htb> Get-WinEvent -LogName 'Microsoft-Windows-NTLM/Operational' ` -MaxEvents 40 -ErrorAction SilentlyContinue | Select-Object TimeCreated, Id, Message
```

The `Microsoft-Windows-NTLM/Operational` log includes the legacy `8001–8006` audit and block event family on supported Windows versions. Event `8004` on domain controllers is particularly useful for identifying NTLM authentication involving domain accounts and the resources being accessed. Newer Windows builds also provide additional NTLM telemetry, so check which event IDs and fields your systems actually generate.

We can narrow the results to the common legacy events as follows:

```powershell
PS C:\htb> Get-WinEvent -FilterHashtable @{
    LogName = 'Microsoft-Windows-NTLM/Operational'
    Id      = 8001,8002,8003,8004,8005,8006
} -MaxEvents 50 -ErrorAction SilentlyContinue |
    Select-Object TimeCreated, Id, Message
```

Collect events long enough to include weekly backup jobs, monthly applications, remote-site communications, and maintenance activity. 

#### Step 3: Plan NTLM restrictions

After reviewing the audit data, identify the applications and systems that still rely on NTLM. Common fixes include replacing IP-based server connections with properly configured hostnames, correcting SPNs, updating service accounts, or replacing devices that cannot support modern authentication.

The policies used later to enforce restrictions include:

- `Network security: Restrict NTLM: NTLM authentication in this domain`
- `Network security: Restrict NTLM: Incoming NTLM traffic`
- `Network security: Restrict NTLM: Outgoing NTLM traffic to remote servers`

Each of these policies controls a different part of the authentication path. Domain controller restrictions affect domain authentication, an incoming restriction applies to a receiving server, and an outgoing restriction applies to a computer initiating NTLM. Some settings also allow narrowly scoped server exceptions, but the names and exception behavior must be validated before enforcement.

The rollout should start with a pilot OU and a rollback plan in place beforehand, in case anything goes wrong. A broad deny policy applied to domain controllers or to all workstations can disrupt backup systems, NAS appliances, applications, and even administrative access paths that still use NTLM.  

Accounts in the Protected Users group already cannot use NTLM where those protections are enforced, which makes that group a useful near-term control for appropriate privileged users while working through a larger NTLM project across the environment.

---

## KRBTGT Password Rotation

The `krbtgt` account is used by the Kerberos Key Distribution Center (KDC). Its password provides key material used to protect Kerberos Ticket Granting Tickets (TGTs). If that key is stolen, an attacker can create forged Kerberos tickets, or Golden Tickets, and potentially retain privileged access for years without needing to know an administrator's current password.

Resetting an individual user's password or removing them from a privileged group does not always invalidate a forged ticket signed with a compromised `krbtgt` key. Active Directory retains the current and previous `krbtgt` keys to ensure existing Kerberos tickets remain valid during key changes.

Rotating the `krbtgt` account password requires two properly sequenced resets. The first reset moves the old key into the previous-key slot. The second reset, after the first reset has replicated and previously issued tickets have aged out, removes that old key from the accepted key history. Performing both resets too quickly can interrupt authentication, especially when domain controllers have not finished replicating.

The default maximum lifetime for a Kerberos user ticket is ten hours, but production environments may have different Kerberos policies. Verify the effective ticket lifetimes and replication health before planning the interval between resets. A minimum ten hour wait is not always sufficient if those values were changed.

We can review the account's last password change and domain controller health with PowerShell:

```powershell
PS C:\htb> Get-ADUser -Identity krbtgt -Properties PasswordLastSet, Enabled, WhenChanged | Select-Object SamAccountName, Enabled, PasswordLastSet, WhenChanged

SamAccountName Enabled PasswordLastSet      WhenChanged          
-------------- ------- ---------------      -----------          
krbtgt           False 6/19/2025 7:06:37 PM 10/24/2026 9:07:55 AM

PS C:\htb> Get-ADDomainController -Filter * | Select-Object HostName, Site, IsReadOnly

HostName            Site                    IsReadOnly
--------            ----                    ----------
DC01.wyrmwood.local Default-First-Site-Name      False
```


### Remediating the KRBTGT Password

Rotating the `krbtgt` password is not a standard service account password change. It's best to use Microsoft's maintained `krbtgt` reset procedure or a properly reviewed reset script, with change approval, documented replication checks, and a tested recovery plan. This should be a manual, controlled process, so do not create an unattended job that performs two consecutive resets without validating ticket lifetime and replication between them.

For the isolated Wyrmwood lab, the following demonstrates **one** controlled reset after reviewing the existing `PasswordLastSet` value.  Windows generates the actual `krbtgt` key material; the password supplied to the reset operation is not an actual password that anyone will use to log on interactively within the domain.

```powershell
PS C:\htb> # Record the existing timestamp first.
Get-ADUser krbtgt -Properties PasswordLastSet | Select-Object SamAccountName, PasswordLastSet

PS C:\htb> # Lab only: perform ONE reset, with the required directory privileges.
Set-ADAccountPassword -Identity krbtgt -Reset -NewPassword (Read-Host 'Enter a temporary reset value' -AsSecureString)

PS C:\htb> # Verify that the password-change timestamp advanced.
Get-ADUser krbtgt -Properties PasswordLastSet | Select-Object SamAccountName, PasswordLastSet
```

Do not enable the `krbtgt` account, add it to Protected Users, or configure it for interactive logon, as its disabled account status is normal. Also, you do not need to retain or document the value entered during the reset.

After the first reset, confirm successful replication before doing anything further:

```powershell
PS C:\htb> repadmin /replsum
```

In this single domain controller lab, there are no replication partners to synchronize with. In production, confirm that all writable domain controllers have received the first change and that the appropriate ticket lifetime has elapsed after replication has completed and before scheduling the second reset.

We will not perform the second reset in this lab; in production, when the approved interval has passed, the same procedure is repeated once more, followed by replication and authentication validation. Two resets performed a few minutes apart can invalidate tickets that clients and services still need, causing widespread Kerberos failures, so this must be a planned and controlled event.


---

## Security Event Auditing and Forwarding

The earlier findings discussed in this module are much more difficult to detect if domain controllers are not auditing the relevant activity or if their logs overwrite events before anyone reviews them. Windows Security events can show us privileged logons, Kerberos authentication activity, group membership changes, and modifications to sensitive Active Directory objects.

For this module, the important events are:

| Event ID | What it records | Advanced Audit Policy subcategory |
|---|---|---|
| `4624` | Successful logon, including logon type and authentication package | Logon |
| `4625` | Failed logon | Logon |
| `4672` | Special privileges assigned to a new logon | Special Logon |
| `4768` | Kerberos Ticket Granting Ticket requested | Kerberos Authentication Service |
| `4769` | Kerberos service ticket requested | Kerberos Service Ticket Operations |
| `4771` | Kerberos pre-authentication failure | Kerberos Authentication Service |
| `4728` / `4729` | Member added to/removed from a global security group | Security Group Management |
| `4732` / `4733` | Member added to/removed from a local security group | Security Group Management |
| `4756` / `4757` | Member added to/removed from a universal security group | Security Group Management |
| `4662` | Operation performed on an AD object, when a matching SACL exists | Directory Service Access |
| `5136` | Directory object modified, when a matching SACL exists | Directory Service Changes |

Event `4624` is useful for reviewing whether an account used NTLM and what type of logon occurred. For example, logon type `3` is a network logon, type `2` is interactive, and type `10` is Remote Desktop. Event `4672` is used to identify logons that received certain sensitive privileges, but it is not conclusive proof that every matching session belongs to a Domain Admin.

Event `4769` can be used to investigate Kerberos service ticket activity, including unusual volumes of ticket requests or tickets using older encryption types. One service ticket event by itself is not proof of Kerberoasting and is likely to represent normal traffic, but a high volume over a short period is worth investigating. Group membership events are useful for identifying privilege changes discussed in the previous section.

---

## Onwards

The next section covers methods for implementing secure management of service account credentials, quick wins against local administrator password reuse to prevent lateral movement, and a discussion on the risks of default credentials for applications and services.


# Managed Account Solutions & Default Credentials

---

GreyPeak identified several credential management issues that persist after the earlier remediation work: multiple workstations share a local administrator password, services run under ordinary domain user accounts with manually managed passwords, and vendor or demo accounts remain enabled with default credentials. These are different findings, but they share the same underlying problem: a password is being reused, stored, or maintained in a way that makes it easy to compromise.

Changing the password once is not a long-term fix if someone then just copies the new value into a script or stores it on a widely accessible file share. Local administrator accounts need unique, automatically rotated passwords, and services should use managed identities wherever their applications support them. Accounts that are no longer needed should be disabled or removed through a controlled process to reduce the attack surface.

---

## Windows LAPS

[Windows Local Administrator Password Solution (Windows LAPS)](https://learn.microsoft.com/en-us/windows-server/identity/laps/laps-overview) can be used to manage local administrator passwords on each host in the domain. Instead of using the same local administrator password across dozens of workstations, each machine receives its own randomly generated password, which Windows rotates according to policy. Administrators can retrieve the password when it is needed for maintenance or recovery.

This addresses the shared golden image passwords and Group Policy Preferences passwords covered in the previous sections. With LAPS in place, compromising the local administrator password on one workstation should no longer provide access to every other workstation built from the same image.

Windows LAPS is included in patched Windows 10, Windows 11, and Windows Server 2019 or later systems. It became available through the April 11, 2023 Windows updates, and replaces the older Microsoft LAPS implementation, which stored passwords in `ms-Mcs-AdmPwd`. Windows LAPS uses its own Active Directory attributes and supports encrypting passwords before storing them in AD. Encrypted storage requires a Windows Server 2016 or later domain functional level.

Windows LAPS must be configured for the computers it manages. This is done via a schema extension to add the required attributes to Active Directory, implementing a GPO that specifies what machines to manage, and setting permissions to determine which computers can update passwords and which administrators can retrieve them. The schema update is performed once per forest, but the policies and delegated permissions should be scoped to the appropriate computer OUs to ensure the implementation is carried out securely. 

### Identifying Existing LAPS Configuration

We can start by checking whether the Windows LAPS PowerShell module is available and whether the Active Directory schema contains the Windows LAPS password expiration attribute:

```powershell
PS C:\htb> Get-Command -Module LAPS | Select-Object Name

PS C:\htb> Get-ADObject -SearchBase (Get-ADRootDSE).SchemaNamingContext -LDAPFilter '(lDAPDisplayName=msLAPS-PasswordExpirationTime)' -Properties lDAPDisplayName | Select-Object Name, lDAPDisplayName
```
The first command lists the available LAPS cmdlets, while the second checks whether the Windows LAPS schema extension exists. An empty result from the schema query indicates that the Windows LAPS attributes have not yet been added to that forest.

We can check the domain functional level and confirm the OU where `MS01` is located before assigning permissions:

```powershell
PS C:\htb> Get-ADDomain | Select-Object DNSRoot, DomainMode

DNSRoot               DomainMode
-------               ----------
wyrmwood.local Windows2016Domain

PS C:\htb> Get-ADComputer -Identity MS01 | Select-Object Name, DistinguishedName

Name DistinguishedName                             
---- -----------------                             
MS01 CN=MS01,OU=Member Servers,DC=wyrmwood,DC=local
```

### Remediating with Windows LAPS

Start by selecting the computer OU and the group that should be allowed to retrieve passwords. For the Wyrmwood example, the policy will target `OU=Member Servers,DC=wyrmwood,DC=local`. Avoid granting broad read access at the domain root or using a group that includes ordinary domain users.

Extending the AD schema requires an account authorized to make schema changes and should only be run as part of an approved schema update. To extend the schema, we can use `Add-ADGroupMember` to add a user such as `htb-student` to the `Schema Admins` group, and then use `Remove-ADGroupMember` to remove the account from the group afterward.

```powershell
PS C:\htb> Update-LapsADSchema -WhatIf

What if: Adding the 'ms-LAPS-Password' schema attribute to the AD schema.
What if: Adding the 'ms-LAPS-PasswordExpirationTime' schema attribute to the AD schema.
What if: Adding the 'ms-LAPS-EncryptedPassword' schema attribute to the AD schema.
What if: Adding the 'ms-LAPS-EncryptedPasswordHistory' schema attribute to the AD schema.
What if: Adding the 'ms-LAPS-EncryptedDSRMPassword' schema attribute to the AD schema.
What if: Adding the 'ms-LAPS-EncryptedDSRMPasswordHistory' schema attribute to the AD schema.
What if: Adding the 'ms-LAPS-Encrypted-Password-Attributes' extended right to AD.
What if: Updating the mayContain attribute on the 'computer' class schema attribute in the AD schema.

PS C:\htb> Update-LapsADSchema
```

After the schema is available, we can create a dedicated password retrieval group and delegate the required permissions to the member server OU:

```powershell
PS C:\htb> $ou = 'OU=Member Servers,DC=wyrmwood,DC=local'

# Create only if the group does not already exist.
PS C:\htb> New-ADGroup -Name 'LAPS-Server-Readers' -SamAccountName 'LAPS-Server-Readers' -GroupScope Global -GroupCategory Security -Path 'CN=Users,DC=wyrmwood,DC=local'

PS C:\htb> Set-LapsADComputerSelfPermission -Identity $ou
PS C:\htb> Set-LapsADReadPasswordPermission -Identity $ou -AllowedPrincipals 'WYRMWOOD\LAPS-Server-Readers'
PS C:\htb> Set-LapsADResetPasswordPermission -Identity $ou -AllowedPrincipals 'WYRMWOOD\LAPS-Server-Readers'
```

The first permission allows computers in that OU to maintain their own LAPS attributes, while the other two allow the designated group to read password information and set password expiration times.

There is one more permission that matters when encryption is enabled. Granting read permissions on the LAPS attribute does not automatically mean the group can decrypt it. The Windows LAPS policy must also specify `WYRMWOOD\LAPS-Server-Readers` as the **AD password encryption principal**. If that setting is omitted, the default decryptor is Domain Admins.  

We can review who has LAPS-related extended rights on the OU:

```powershell
PS C:\htb> Find-LapsADExtendedRights -Identity 'OU=Member Servers,DC=wyrmwood,DC=local' |
    Select-Object ObjectDN, ExtendedRightHolders
```

Create a dedicated GPO, such as `Windows LAPS - Member Servers`, and link it to the member server OU. Under `Computer Configuration` → `Policies` → `Administrative Templates` → `System` → `LAPS`, configure the following settings:

- **Configure password backup directory:** Active Directory.
- **Password Settings:** Use a long, random password (for example, 20 characters), with a 30-day maximum age and the supported complexity setting.
- **Enable password encryption:** Enabled, when the domain functional level supports it.
- **Configure authorized password decryptors:** `WYRMWOOD\LAPS-Server-Readers`.
- **Do not allow password expiration time longer than required by policy:** Enabled.
- **Post-authentication actions:** Reset the password after use, with a tested grace period. Sign-out or reboot actions should be chosen carefully because they can interrupt maintenance.
- **Name of administrator account to manage:** Leave blank to manage the built-in local Administrator account, identified by RID `500`, even if it has been renamed. Specify a custom account only if the account already exists or a supported automatic account management policy creates it.


Windows LAPS normally manages an existing local account. On Windows 11 24H2, Windows Server 2025, and later systems, its optional **automatic account management** mode can create and manage a custom account, but older systems do not support that mode. The built-in Administrator account can be managed even if it is disabled, but it must be enabled if administrators intend to sign in with it.

We can force policy processing on `MS01`, then verify the password backup from `DC01`:

```powershell
PS C:\htb> Invoke-Command -ComputerName MS01 -ScriptBlock {
    gpupdate /force
    Invoke-LapsPolicyProcessing
}

# On DC01: validate metadata without printing the password.
PS C:\htb> Get-LapsADPassword -Identity MS01 | Select-Object ComputerName, Account, Source, DecryptionStatus, AuthorizedDecryptor, ExpirationTimestamp
```

The `Source` and `DecryptionStatus` fields help confirm how the password is stored and whether the querying administrator is authorized to decrypt it. Use `-AsPlainText` only when someone actually needs the password for a legitimate recovery task.

On an available managed computer, password rotation can also be triggered directly as follows:

```powershell
# Run locally on MS01
PS C:\htb> Reset-LapsPassword
PS C:\htb> Get-WinEvent -LogName 'Microsoft-Windows-LAPS/Operational' -MaxEvents 10 | Select-Object TimeCreated, Id, LevelDisplayName, Message
```

The reader should be well protected because access to every password in a computer OU can effectively grant local administrator access throughout that OU.

 

---

## Group Managed Service Accounts

A Group Managed Service Account (gMSA) is a domain account with a long, automatically managed password. Rather than placing a service account password in a script, scheduled task, or application configuration file, an authorized Windows computer retrieves the password through Active Directory when the service needs it. By default, the password changes every 30 days, and this interval can be changed.

A gMSA is extremely useful for Windows services, IIS application pools, and scheduled tasks that support managed accounts. It also reduces the risk of Kerberoasting attacks because the service password is long and randomly generated, rather than chosen and maintained by an administrator, and it cannot be read by all domain users. 

A gMSA can be used by multiple approved computers, such as servers running the same application, but access to retrieve its password should be restricted to the computers that actually need it.

### Reviewing Existing Service Accounts

We can enumerate traditional domain user accounts with SPNs to identify possible gMSA migration candidates:

```powershell
PS C:\htb> Get-ADUser -Filter {ServicePrincipalName -like '*'} -Properties ServicePrincipalName, PasswordLastSet, PasswordNeverExpires |
    Select-Object SamAccountName, PasswordLastSet, PasswordNeverExpires, ServicePrincipalName

SamAccountName PasswordLastSet       PasswordNeverExpires ServicePrincipalName               
-------------- ---------------       -------------------- --------------------               
svc-backup     6/19/2025 10:12:53 PM                False {HTTP/svc-backup.wyrmwood.local}   
svc-web        6/19/2025 10:15:09 PM                False {HTTP/svc-web.wyrmwood.local}      
krbtgt         6/19/2025 7:06:37 PM                  True {kadmin/changepw}                  
svc-sql        10/24/2026 9:11:33 AM                 True {MSSQLSvc/MS01.wyrmwood.local:1433}
```


We can also list existing managed service accounts and confirm whether the domain already has a Key Distribution Services (KDS) root key:

```powershell
PS C:\htb> Get-ADServiceAccount -Filter * -Properties ObjectClass, PrincipalsAllowedToRetrieveManagedPassword |
    Select-Object Name, ObjectClass, PrincipalsAllowedToRetrieveManagedPassword

PS C:\htb> Get-KdsRootKey | Select-Object KeyId, EffectiveTime, CreationTime
```

The KDS root key is required for Active Directory to generate managed service account passwords. A new production key needs sufficient time to become available throughout the domain; Microsoft recommends allowing 10 hours before using a newly created key in a multi-domain-controller environment. 

### Remediating with a gMSA

It's important to start with the target application and confirm that it supports gMSAs, identify every host running it, document the current service account and associated SPNs, and plan for the change during a maintenance window. The new account should be limited to the rights required by the service. 

If the forest does not already have a KDS root key, we need to create one:

```powershell
# Production: create only if a suitable KDS root key does not already exist.
PS C:\htb> Get-KdsRootKey
PS C:\htb> Add-KdsRootKey -EffectiveImmediately
```

In a real-world domain, we must allow the required propagation time before creating and using gMSAs. However, for this lab environment, Microsoft documents a shortcut that makes a newly created key usable without the normal 10-hour wait:

```powershell
# Lab only; do not use this backdated key in production.
PS C:\htb> Add-KdsRootKey -EffectiveTime ((Get-Date).AddHours(-10))
```

Next, create a security group containing only the computers authorized to use the gMSA. The example below uses the existing `MS01` computer object:

```powershell
PS C:\htb> New-ADGroup -Name 'gMSA-MS01-Hosts' -SamAccountName 'gMSA-MS01-Hosts' -GroupScope Global -GroupCategory Security -Path 'CN=Users,DC=wyrmwood,DC=local'
PS C:\htb> Add-ADGroupMember -Identity 'gMSA-MS01-Hosts' -Members (Get-ADComputer -Identity MS01)
PS C:\htb> Get-ADGroupMember -Identity 'gMSA-MS01-Hosts' | Select-Object Name, ObjectClass
```

Next, create the gMSA and restrict password retrieval to that group:

```powershell
PS C:\htb> New-ADServiceAccount -Name 'gmsa-sql' -DNSHostName 'gmsa-sql.wyrmwood.local' -PrincipalsAllowedToRetrieveManagedPassword 'gMSA-MS01-Hosts' -KerberosEncryptionType AES128,AES256

PS C:\htb> Get-ADServiceAccount -Identity 'gmsa-sql' -Properties PrincipalsAllowedToRetrieveManagedPassword, KerberosEncryptionType | Select-Object Name, PrincipalsAllowedToRetrieveManagedPassword, KerberosEncryptionType
```

Do not use `Domain Computers` as the target authorized retrieval group, as doing so would give every domain-joined computer permission to retrieve the managed account password, which defeats the purpose of using a scoped-down gMSA. Instead, use a dedicated group for each service or set of authorized hosts.

When a computer is added to the retrieval group, it may need to refresh its machine authentication context before it can use the new membership, and a reboot during the change window is often the simplest way to do that.

The following commands must run on `MS01`, not on DC01:

```powershell
# Run locally on MS01.
PS C:\htb> Import-Module ActiveDirectory
PS C:\htb> Install-ADServiceAccount -Identity 'gmsa-sql'
PS C:\htb> Test-ADServiceAccount -Identity 'gmsa-sql'
```

`Test-ADServiceAccount` should return `True`. A failure may indicate that the host is not authorized to retrieve the password, its group membership has not refreshed, the KDS root key is not yet effective, or it cannot contact a suitable domain controller.

Before reconfiguring a service, enumerate services using the old account. The example below runs on the actual service host:

```powershell
PS C:\htb> Get-CimInstance Win32_Service | Where-Object { $_.StartName -match '(?i)(^|\\)svc-sql$|^svc-sql@' } | Select-Object Name, StartName, State
```

For an existing Windows service that supports gMSA identities, we would change its logon account to `WYRMWOOD\gmsa-sql$`. The following is an example template because this lab does not have a SQL Server service on `MS01`:

```powershell
# Run on the service host after confirming the real service name and compatibility.
PS C:\htb> sc.exe config '<existing-service-name>' obj= 'WYRMWOOD\gmsa-sql$' password= ''
PS C:\htb> Restart-Service -Name '<existing-service-name>'
PS C:\htb> Get-CimInstance Win32_Service -Filter "Name='<existing-service-name>'" | Select-Object Name, StartName, State
```

A service may also require the `Log on as a service` user right and access to application data, certificates, registry keys, or remote resources, but grant those permissions only where needed. Services and application pools should be tested carefully with real application functionality, not just by checking that the process starts.

If the old account has an SPN set, migrate the SPN during this change period. Check the existing owner first:

```powershell
PS C:\htb> setspn.exe -Q '<service-class>/<host-name>'
```

After confirming the application is ready, remove the SPN from the old account and add it to the gMSA:

```powershell
PS C:\htb> Set-ADUser -Identity '<old-service-account>' -ServicePrincipalNames @{Remove='<service-class>/<host-name>'}
PS C:\htb> Set-ADServiceAccount -Identity 'gmsa-sql' -ServicePrincipalNames @{Add='<service-class>/<host-name>'}
PS C:\htb> setspn.exe -Q '<service-class>/<host-name>'
```

Important note: an SPN must not remain assigned to two different accounts, and Kerberos authentication may fail if it does. If the application does not use an SPN, this step could be skipped.

Once the service has been restarted and clients can successfully authenticate with the gMSA in place, review whether the old user account is still needed elsewhere. Only after confirming that no services, scheduled tasks, applications, or other hosts depend on it should that account be disabled:

```powershell
PS C:\htb> Disable-ADAccount -Identity '<old-service-account>'
PS C:\htb> Get-ADUser -Identity '<old-service-account>' -Properties Enabled, ServicePrincipalName | Select-Object SamAccountName, Enabled, ServicePrincipalName
```

We should not add the gMSA to the Domain Admins or Protected Users groups. If an application cannot use a managed service account and still requires a plaintext password in its configuration, that application should be treated as a separate credential management risk, as moving to a gMSA requires application support and is not always feasible.

---

## Delegated Managed Service Accounts

[Delegated Managed Service Accounts (dMSAs)](https://learn.microsoft.com/en-us/windows-server/identity/ad-ds/manage/delegated-managed-service-accounts/delegated-managed-service-accounts-overview) were introduced with Windows Server 2025. Like gMSAs, they use credentials managed by Active Directory, but they differ in that dMSA authentication is tied to approved computer identities and the feature provides a migration path from a traditional domain user service account.

When an existing service account is migrated to a dMSA, Windows can redirect supported authentication to the new managed identity. Once the migration is completed, password authentication for the original service account is disabled. This is a more controlled retirement of the old password than simply creating a gMSA and trying to account for every application using the account.

The feature also has stricter compatibility requirements: A dMSA deployment requires at least one discoverable Windows Server 2025 domain controller, a usable KDS root key, and Windows Server 2025 systems for the services using the dMSA. Updating the schema alone does not make older domain controllers or member servers support it.

Authentication is linked to device identities, meaning only certain computer identities in the domain can access them, which is yet another strong control against attacks such as Kerberoasting.

### Checking dMSA Readiness

We can identify the domain controller operating systems and check the KDS root key before considering a deployment:

```powershell
PS C:\htb> Get-ADDomainController -Filter * | Select-Object HostName, OperatingSystem
PS C:\htb> Get-KdsRootKey | Select-Object KeyId, EffectiveTime
```

If no domain controller is running Windows Server 2025, the environment cannot yet use dMSAs. This portion of the module is informational, as the lab is not configured with Server 2025 domain controllers or machines. 

In environments that support it, we can list dMSAs and check their migration state:

```powershell
PS C:\htb> Get-ADServiceAccount -Filter * -Properties 'msDS-DelegatedMSAState','msDS-ManagedAccountPrecededByLink' |
    Where-Object { $_.'msDS-DelegatedMSAState' -ne $null } |
    Select-Object Name, 'msDS-DelegatedMSAState', 'msDS-ManagedAccountPrecededByLink'
```

Migration state values each have a specific meaning: `1` means migration has started, `2` means it has completed, and `3` identifies a standalone dMSA.  

### Remediating with a dMSA

For a new service that does not need an existing account migrated, a standalone dMSA can be created on a supported Windows Server 2025 environment:

```powershell
# Windows Server 2025 environment only.
PS C:\htb> New-ADServiceAccount -Name 'dmsa-app' -DNSHostName 'dmsa-app.wyrmwood.local' -CreateDelegatedServiceAccount $true -KerberosEncryptionType AES256
PS C:\htb> Set-ADServiceAccount -Identity 'dmsa-app' -PrincipalsAllowedToRetrieveManagedPassword 'MS01$'
PS C:\htb> Set-ADServiceAccount -Identity 'dmsa-app' -Replace @{'msDS-DelegatedMSAState'=3}

PS C:\htb> Get-ADServiceAccount -Identity 'dmsa-app' -Properties 'msDS-DelegatedMSAState',PrincipalsAllowedToRetrieveManagedPassword |
    Select-Object Name, 'msDS-DelegatedMSAState', PrincipalsAllowedToRetrieveManagedPassword
```

These commands demonstrate the account-side configuration, and the service host must also be configured to use dMSAs. On a supported host, this can be set up as follows:

```powershell
# Windows Server 2025 environment only.
PS C:\htb> $path = 'HKLM:\SOFTWARE\Microsoft\Windows\CurrentVersion\Policies\System\Kerberos\Parameters'
PS C:\htb> New-Item -Path $path -Force | Out-Null
PS C:\htb> New-ItemProperty -Path $path -Name 'DelegatedMSAEnabled' -PropertyType DWord -Value 1 -Force | Out-Null
PS C:\htb> Get-ItemProperty -Path $path -Name 'DelegatedMSAEnabled' | Select-Object DelegatedMSAEnabled
```

Migrating an existing service account is a separate process that requires first identifying the original service, inventorying the authorized hosts, and ensuring that all those systems support using a dMSA before the migration is completed.  

The following commands show how an administrator would begin a migration and inspect the new account's state:

```powershell
PS C:\htb> $oldAccount = (Get-ADUser -Identity '<existing-service-account>').DistinguishedName
PS C:\htb> Start-ADServiceAccountMigration -Identity 'dmsa-app' -SupersededAccount $oldAccount
PS C:\htb> Get-ADServiceAccount -Identity 'dmsa-app' -Properties 'msDS-DelegatedMSAState','msDS-ManagedAccountPrecededByLink' |
    Select-Object Name, 'msDS-DelegatedMSAState', 'msDS-ManagedAccountPrecededByLink'
```

Microsoft recommends leaving a migration in its initial state for at least two ticket lifetimes (approximately 14 days) and preferably four ticket lifetimes (approximately 28 days) while dependencies and replication are validated.

Completing the migration is a separate, disruptive change because the original account can no longer authenticate using its password. It should only be completed in a production environment after every server and service has been verified, the required interval has passed, and a rollback plan has been tested. The original account object should be retained for a period of time rather than deleted, as it would be needed for a potential rollback if something went wrong. 

Permissions to create dMSAs and change their migration-link attributes should be tightly controlled. Excessive rights over `msDS-GroupMSAMembership` and `msDS-ManagedAccountPrecededByLink` were central to the Windows Kerberos privilege escalation issue identified as [CVE-2025-53779](https://msrc.microsoft.com/update-guide/vulnerability/CVE-2025-53779?bpmtrackid=3&bpmreplica=0), which Microsoft addressed in August 2025. These permissions should be restricted to specifically authorized administrators, and it's important to review unexpected dMSA account creation or migration-link changes.

---

## Default and Demo Credentials

GreyPeak also identified an application that still accepted the username and password published in the vendor's installation documentation. This is not an advanced attack. The default account was simply left enabled after the product was deployed.

Default credentials are often found in application administration consoles, printers, scanners, storage appliances, and other systems installed years ago. Some products maintain these accounts locally. Others create domain accounts for services, vendor support, or initial setup. The domain account may then be left enabled with a weak password and permissions that were only supposed to be temporary.

A default username alone does not necessarily mean the default password is still in use. The account must be investigated, and any authentication testing against a published default should be limited to the specifically authorized system and credential. 

### Identifying Default and Forgotten Accounts

We can use PowerShell to identify enabled domain accounts with names that commonly appear in setup, demo, and vendor configurations:

```powershell
PS C:\htb> Get-ADUser -Filter {Enabled -eq $true} -Properties Description, PasswordLastSet, PasswordNeverExpires, LastLogonDate |
    Where-Object { $_.SamAccountName -match '(demo|test|vendor|setup|guest|trial)' } |
    Select-Object SamAccountName, Enabled, PasswordLastSet, PasswordNeverExpires, LastLogonDate, Description
```

These are candidates for a thorough review, not confirmed vulnerable accounts. A name containing `test` may belong to a legitimate application, while an account with an ordinary name may still use a vendor default password. It's always best to cross-reference the results with any available penetration test reports that highlight this issue, vendor documentation, and the application inventory.

We can inspect an account's group memberships, including nested memberships, before deciding what to change:

```powershell
PS C:\htb> Get-ADPrincipalGroupMembership -Identity 'vendor.demo' |
    Select-Object Name, GroupScope

PS C:\htb> Get-ADUser -Identity 'vendor.demo' -Properties Enabled, PasswordLastSet, PasswordNeverExpires, LastLogonDate |
    Select-Object SamAccountName, Enabled, PasswordLastSet, PasswordNeverExpires, LastLogonDate
```

`Get-ADPrincipalGroupMembership` reports direct group memberships. For effective privileged access, it's also important to review any nested groups and delegated permissions. An account should not be left in Domain Admins just because an installer once required elevated permissions, as this can create unnecessary risk that an attacker could exploit. 

`LastLogonDate` is an approximate, replicated sign-in indicator and is not a complete and definitive record of every authentication. A "quiet" account can still be used by a monthly job or a system that has not checked in recently. In addition, domain controllers do not necessarily hold a complete record of every application sign-in, so it's important to review logs on the system where the account is actually used.

When Security Event ID `4624` auditing is enabled, we can check for recent logons recorded **on the computer being investigated**:

```powershell
# Run on the server that receives the account's logons to review local logons.
PS C:\htb> $name = 'vendor.demo'
PS C:\htb> Get-WinEvent -FilterHashtable @{LogName='Security'; Id=4624; StartTime=(Get-Date).AddDays(-7)} -ErrorAction SilentlyContinue |
    ForEach-Object {
        $event = $_
        $fields = @{}
        ([xml]$event.ToXml()).Event.EventData.Data | ForEach-Object { $fields[$_.Name] = $_.'#text' }
        if ($fields['TargetUserName'] -eq $name) {
            [PSCustomObject]@{ TimeCreated=$event.TimeCreated; Account=$name; LogonType=$fields['LogonType']; SourceAddress=$fields['IpAddress'] }
        }
    }
```

The absence of an event in a seven-day window does not necessarily mean that an account is unused, as some systems keep logs for much less than seven days, and successful logon auditing may not be enabled. Use this as one part of the dependency review, not as an automatic reason to disable the account without further review to prevent any disruptions.

### Remediating Default and Demo Credentials

For an account that is still needed, replace the default or weak password with a long, randomly generated value and update every application or service that uses it. Remove unnecessary privileged group memberships and confirm that the application works with only the access it needs. Where supported, move long-running Windows services to a gMSA instead of continuing to manage a static password. One less password to manage is always a win!

For an account that is no longer required, document the finding, identify its dependencies, and disable it after the owner confirms it can be retired. Removing the account from privileged groups may also be necessary, but changes to group membership should be reviewed rather than blindly deleting all memberships.

We can reset the password for an exposed domain account using a secure prompt, ideally with a strong, unique password generated using a password manager.  

```powershell
# Coordinate the change with application owners before resetting any active credential.
PS C:\htb> Set-ADAccountPassword -Identity 'vendor.demo' -Reset -NewPassword (Read-Host -AsSecureString 'New randomly generated password')
PS C:\htb> Get-ADUser -Identity 'vendor.demo' -Properties PasswordLastSet |
    Select-Object SamAccountName, PasswordLastSet
```

If the account was only used for temporary setup and has been confirmed as unnecessary, disable it and verify the result:

```powershell
# Only after confirming the account is no longer needed.
PS C:\htb> Disable-ADAccount -Identity 'vendor.demo'
PS C:\htb> Get-ADUser -Identity 'vendor.demo' -Properties Enabled |
    Select-Object SamAccountName, Enabled
```

If the account has excessive privileged group membership, remove only the specific membership that has been reviewed and approved for removal:

```powershell
# Example: remove an unnecessary direct Domain Admins membership.
PS C:\htb> Remove-ADGroupMember -Identity 'Domain Admins' -Members 'vendor.demo' -Confirm:$false
PS C:\htb> Get-ADGroupMember -Identity 'Domain Admins' |
    Where-Object { $_.SamAccountName -eq 'vendor.demo' }
```

A domain account with a published default password should be treated as potentially compromised even if no suspicious logons are visible. Credential rotation, access review, and log review should be coordinated with the application owner to avoid issues.

The `Set-ADAccountPassword` and `Disable-ADAccount` cmdlets do not apply to application-local accounts. These accounts should be changed or disabled using the application's supported management interface or API. The same applies to SQL Server's built-in `sa` login and local accounts on appliances. We cannot assume that every default credential is an Active Directory user, but certain accounts (e.g., a SQL Server administrator account) can be used to mount attacks, including code execution and local privilege escalation on web and database servers, even if they are not domain accounts. 

Vendor access should also be limited to when it is needed. Rather than leaving a permanent `vendor` or `demo` account enabled, provide appropriately scoped, monitored access with an expiration date or a documented disable process after the work is complete. It's not uncommon to see long-standing vendor accounts during an Active Directory account review that are set with a password that never expires.

The main risk during remediation is a service or integration that still depends on the old credential. Therefore, confirm where the account is used, update the dependent system, and test the functionality before closing out the change. Do not store the replacement password in the account description, on NETLOGON, or in another script on a file share, as this just opens up additional unnecessary exposure. 

---

## Final Validation

The goal is to confirm that credentials are no longer being shared unnecessarily and that legitimate applications still work after the changes, not just to change a password for the sake of it. 

Windows LAPS should provide unique passwords with appropriately restricted permissions for retrieval and decryption. gMSAs should be usable only by their approved hosts, with services tested under the new identity, and dMSA migrations should proceed only on supported, updated infrastructure with a documented migration and rollback plan. Default and demo accounts should be retired or secured, with their dependencies reviewed before credentials are changed.


---

## Finishing Out

The next section offers a hands-on opportunity to remediate real-world, penetration-testing-style findings in a controlled lab environment. You will receive a list of 12 findings that must be remediated on either the `DC01` or `MS01` lab machine, depending on the issue. After remediating each finding, you will receive a corresponding flag to submit. Collect and submit all 12 flags to test your knowledge and complete the hands-on practical assessment.


# AD Hardening - Accounts & Credentials - Skills Assessment

---

You are a Senior Systems Administrator for Wyrmwood Mining Co. and have been tasked with addressing the remaining Active Directory security findings identified by GreyPeak Security, LLC. Following a review of the assessment report with Wyrmwood's security team, your responsibility is to implement the necessary remediations using the techniques covered throughout this module around accounts and credentials-related issues.

Start by spawning the assessment lab (`DC01`, `MS01`, and `REMVAL01`), then connect to `DC01` using RDP. Some remediation tasks, including Windows LAPS, gMSA configuration, and vendor account cleanup, will also require RDP access to `MS01`. Use the `htb-student` Domain Admin account provided for all Skills Assessment activities.

Open a browser and navigate to `http://<IP of REMVAL01>:3000` to access the skills assessment lab console. The `Report Findings` section lists 12 issues that must be remediated. As you complete each remediation, click the `Check My Work` button to validate your changes, and successfully remediated findings will return a flag in the format `HTB{<FLAG>}`. Findings that are only partially remediated or unresolved will return a failure or partial result, indicating that additional work is required.

**Important Note:** Some changes in this assessment lab can disrupt Active Directory authentication or interfere with the lab checker if applied incorrectly. Do not reset the `krbtgt` password more than once during this lab. A single reset is sufficient for the assessment (even though two would be required in a production environment), and performing a second reset in the same session may break Kerberos authentication in the lab. Do not disable `htb-student` or `htb-checker`, remove either account from Domain Admins, or add either account to the Protected Users group.

<escape><div class="card bg-light">
    <div class="card-body">
        <p class="mb-0"><strong>Note:</strong> Group Policy changes may take up to 15 minutes to apply across the lab environment, even after running <code>gpupdate</code> on the domain controller. You can expedite this process by connecting directly to an affected system and running <code>gpupdate /force</code>, or by using the <code>Invoke-Command</code> PowerShell cmdlet remotely from <code>DC01</code>. For Windows LAPS, the password will not appear in Active Directory until Group Policy has been applied and <code>Invoke-LapsPolicyProcessing</code> has been executed on <code>MS01</code>. Keep this in mind when validating findings, as a correctly configured policy may still fail the checker if it has not yet been processed by the target system.</p>
    </div>
</div></escape>


