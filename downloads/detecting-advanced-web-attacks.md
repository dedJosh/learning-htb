<!-- htb-academy-module: 431 -->

# Introduction to Detecting Advanced Web Attacks
---

Welcome to the training session on web application security for SOC analysts. In today's digital age, web applications have become an integral part of our lives. We use them for everything from online banking to social networking to online shopping. However, with the increasing use of web applications, the risk of cyber-attacks and data breaches has also increased.


As a SOC analyst, it is essential to understand the security risks associated with web applications and the measures that can be taken to protect against them. In this training session, we will explore the various security vulnerabilities that exist in web applications, such as Server-side Request Forgery (SSRF), NoSQL Injection, and Server-side Template Injection (SSTI), and discuss best practices for securing web applications against these threats.


By the end of this session, you will have a solid understanding of related web application security subjects and be equipped with the knowledge and skills necessary to identify and mitigate potential web application security threats in your organization.


# Detecting SSTI Attacks
---

## What is Server-Side Template Injection?


For a better understanding of Server-Side Template Injection let’s quickly have a look at what is Template Engine.

A template engine is a software component that enables web developers to generate dynamic content by combining static templates with data from a database or other source. Templates are pre-designed layouts or HTML code that can be reused across multiple pages of a website or web application, allowing developers to save time and maintain consistency in the appearance and structure of their site.

Template engines provide a way to populate templates with data by using placeholders, called variables, that are replaced with actual values at runtime. For example, a template for a blog post might contain variables for the post title, author, and content. When a user requests the blog post, the template engine retrieves the data from the database and inserts it into the template to generate a fully-formed HTML page.

Some popular template engines used in web development include Mustache, Handlebars, Twig, and Jinja2. These engines provide features such as conditional logic, looping constructs, and filters to enable developers to create complex templates that can be customized based on user input or other factors.

Here's an example of how Jinja, a popular Python-based template engine, can be used to generate dynamic HTML pages:


![](images/module-431-007.png)


In this example, we have a basic HTML template that includes variables and control structures defined using Jinja syntax. Here's what each section of the template does:

- `{{ page_title }}`: This is a variable that will be replaced with the title of the page.

- `{{ user_name }}`: This is a variable that will be replaced with the name of the user viewing the page.

- `{% for post in recent_posts %}` and `{% endfor %}`: This is a control structure that will loop through a list of recent blog posts and generate an HTML list with links to each post.

- `{{ post.url }} and {{ post.title }}`: These are variables that will be replaced with the URL and title of each recent blog post.

- `{{ current_date.strftime('%B %d, %Y') }}`: This is a variable that will be replaced with today's date in a specific format.

To use this template in a Python web application, we would pass in values for the variables and control structures using a context object:


![](images/module-431-006.png)


In this example, we create a Template object from the HTML file containing our Jinja template. We then create a context dictionary with values for each of the variables and control structures in the template. Finally, we render the template with the context using the render method and get back the fully-formed HTML page as a string.

While template engines can be powerful tools for generating dynamic content, they can also introduce security vulnerabilities if not used properly. For example, Server-Side Template Injection (SSTI) is a type of vulnerability that occurs when an attacker is able to inject malicious code into a template engine, leading to potential compromise of the web application or server. Therefore, it is important for developers to carefully validate and sanitize all user input before passing it to the template engine to prevent such attacks.

Server-Side Template Injection (SSTI) is a type of vulnerability that occurs when an attacker is able to inject malicious code into a web application's template, which is then executed on the server-side. Templates are commonly used in web applications to generate dynamic content and present data to users.

In an SSTI attack, the attacker exploits a vulnerability in the web application's template engine, such as a lack of input validation or sanitization, to inject arbitrary code into the template. The injected code is then executed on the server-side, which can lead to a range of serious consequences, such as data theft, remote code execution, and complete compromise of the server.

SSTI attacks are particularly dangerous because they can be difficult to detect and prevent. Unlike other types of attacks, such as SQL injection or cross-site scripting (XSS), which typically target user input, SSTI attacks target the template engine itself. This means that the attacker does not need to have direct access to the application's database or server-side code to carry out the attack.


---
## Server-Side Template Injection Possible Vectors

Server-Side Template Injection (SSTI) vulnerabilities can occur in web applications that use template engines to generate dynamic content. These vulnerabilities allow attackers to inject and execute their own code on the server-side, potentially leading to complete compromise of the web application or server.

There are several possible vectors of SSTI attacks that can be exploited by attackers. Some of the most common vectors include:

`User input:` SSTI vulnerabilities can occur when user-supplied data is not properly sanitized or validated before being passed to a template engine. This can allow an attacker to inject malicious code into the template and execute it on the server-side.

`Query string parameters:` Attackers can also inject malicious code into query string parameters used to construct a URL. This can cause the web application to execute the injected code on the server-side.

`Form data:` Attackers can also inject malicious code into form data submitted by users, which is then passed to the template engine to generate dynamic content.

`Cookies:` SSTI vulnerabilities can also occur when cookies are used to store user data that is then passed to the template engine. If an attacker is able to manipulate the data stored in the cookie, they can inject and execute their own code on the server-side.

`Other sources of data:` In addition to user input, SSTI vulnerabilities can also occur when data is sourced from other places such as APIs or databases, and not properly sanitized before being passed to the template engine.


---
## How Server-Side Template Injection Works?

Server-Side Template Injection (SSTI) works by exploiting vulnerabilities in web applications that use server-side templating engines to generate dynamic content. In a typical web application, the server generates HTML pages dynamically by using a templating engine to fill in predefined placeholders in a template with values provided by the server.

SSTI vulnerabilities occur when the server fails to properly sanitize user-supplied data or other sources of data before passing it to the templating engine. Attackers can exploit these vulnerabilities by injecting malicious code into the template that is executed on the server-side.

Here's an example of how SSTI can work:

The attacker sends a request to the web application that includes a specially crafted payload in a user input field.

The web application receives the request and passes the user input to the templating engine without proper sanitization.

The templating engine interprets the payload as valid code and executes it on the server-side.

The attacker's code is executed on the server-side and can perform actions such as accessing sensitive data, modifying files, or executing arbitrary commands.

For example, an attacker might inject the following payload into a user input field:

- `{{ 7*'7' }}`

If this payload is passed to a templating engine that supports arithmetic operations, it will be interpreted as valid code and executed on the server-side. The result of this expression would be the string '7777777', which would then be included in the generated HTML page.

However, an attacker could also inject more malicious code, such as executing operating system commands, reading files, or accessing sensitive data. This can allow an attacker to take control of the server or gain access to sensitive information.

To prevent SSTI attacks, it is important to properly sanitize all user input and other sources of data before passing them to the templating engine. This can involve validating input against a strict whitelist of allowed characters or using specialized libraries or frameworks designed to prevent SSTI attacks.

Here is an example of code that contains an SSTI vulnerability:


![](images/module-431-005.png)


In this code, the Flask web application takes a user-supplied parameter 'name' from the URL query string, and passes it directly to the render_template_string function without proper sanitization or validation. This means that an attacker could potentially inject malicious code into the 'name' parameter and execute it on the server-side.

For example, an attacker could inject the following payload into the 'name' parameter:

- `{{ 7*'7' }}`

If the web application is vulnerable to SSTI, this payload would be interpreted as valid code by the render_template_string function, and the resulting HTML page would contain the string '7777777'.

An attacker could also inject more malicious code, such as executing system commands, reading sensitive files, or accessing database information. This could allow the attacker to take control of the server or gain access to sensitive information.


---
## Impact of Server-Side Template Injection

Server-Side Template Injection (SSTI) vulnerabilities can have a significant impact on the security of a web application and the data it handles. Here are some of the potential impacts of an SSTI attack:


`Data Disclosure:` An attacker could use SSTI to access sensitive information such as user credentials, database contents, configuration files, and other data stored on the server.


`Code Execution:`An attacker could execute arbitrary code on the server-side, potentially leading to the takeover of the entire server. The attacker could use this access to launch further attacks or steal additional data.


`Malware Injection:`An attacker could inject malicious code or scripts into the web application, infecting users who visit the site with malware or other malicious software.


`Denial of Service (DoS):`An attacker could use SSTI to overwhelm the server with requests, causing it to crash or become unresponsive, leading to a denial of service for legitimate users.


`Reputation Damage:`An SSTI attack could damage the reputation of the web application and the organization that hosts it. Users may lose trust in the web application, leading to a loss of business and revenue.

Overall, SSTI vulnerabilities are serious security risks that need to be addressed promptly to prevent data breaches, server takeovers, and other malicious activities. Regular security testing and patching of web applications can help to identify and mitigate SSTI vulnerabilities before they can be exploited by attackers.


---
## Prevention Methods for Server-Side Template Injection

Preventing SSTI vulnerabilities requires a multi-layered approach that involves several best practices and techniques. Here are some of the ways you can prevent SSTI vulnerabilities in your web applications:


`Use a secure template engine:` Choose a template engine that is known to be secure and has built-in protections against SSTI vulnerabilities. For example, Jinja2 and Twig are widely used template engines that have built-in protections against SSTI vulnerabilities.


`Use a Content Security Policy (CSP):` Implement a CSP that limits the sources of JavaScript and other executable code on the web page. This can help to prevent XSS attacks that could be used to inject SSTI payloads.


`Input validation:` Validate all user input and other sources of data before passing them to the template engine. This can involve using specialized libraries or frameworks designed to prevent SSTI attacks or writing custom code to validate input against a strict whitelist of allowed characters.


`Use Context-Specific Escaping:`Use context-specific escaping to protect against XSS and SSTI attacks. This involves encoding user input in a way that prevents it from being interpreted as executable code.


`Sanitize User Input:`Sanitize user input to remove potentially harmful characters or sequences. This can involve stripping out any code or characters that could be used to execute malicious code.


`Keep software up to date:` Keep the web application and its components up-to-date with the latest security patches and updates. This helps to reduce the risk of known vulnerabilities being exploited.

By following these best practices, web developers can prevent SSTI vulnerabilities and protect their applications from potential security breaches. It's important to remember that no single solution can prevent all vulnerabilities, so a multi-layered approach to security is always recommended.

Here is a fixed version of the vulnerable code provided earlier, with added input validation to prevent SSTI attacks:


![](images/module-431-004.png)


In this fixed version of the code, we have added input validation to the 'name' parameter before passing it to the render_template_string function. The regular expression allows only alphanumeric characters and underscores in the 'name' parameter. If the 'name' parameter contains any other characters, the function returns an error message instead of rendering the template.

By validating user input in this way, we can prevent SSTI attacks by ensuring that the 'name' parameter does not contain any malicious code or special characters that could be interpreted as code by the template engine.


---
# Detecting Server-Side Template Injection Attacks

In the first part, we gave a brief overview of Server-Side Template Injection and provided methods for preventing this vulnerability. In this section, we will explore various techniques for detecting SSTI vulnerabilities and provide tips to make the detection process easier. Before we proceed, let's take a quick look at some example payloads that can be used to exploit the Server-Side Template Injection vulnerability.

- `{{2*2}}[[3*3]]`

- `{{3*3}}`

- `{{3*'3'}}`

- `<%= 3 * 3 %>`

- `${6*6}`

- `${{3*3}}`

- `@(6+5)`

- `#{3*3}`

- `#{ 3 * 3 }`

- `{{dump(app)}}`

- `{{app.request.server.all|join(',')}}`


Here is an example of an Nginx log entry that may indicate an SSTI attack:


![](images/module-431-003.png)


In this example, an HTTP GET request was made to the '/greet' endpoint, with a query string parameter 'name' that contains an SSTI payload: {{%20config.items()%20}}.

The %20 characters are URL-encoded spaces, which are used to separate the different parts of the payload. The config.items() method is a Python function that retrieves a dictionary of all the configuration variables in the application.

If the application is vulnerable to SSTI, this payload could cause the template engine to execute the config.items() function and return a dictionary of configuration variables to the attacker.

This log entry can help to detect SSTI attacks by indicating that an SSTI payload was sent to the application and potentially executed by the template engine. By monitoring the web server logs and looking for unusual or suspicious payloads, security analysts can identify potential SSTI attacks and take action to mitigate them.


![](images/module-431-002.png)


In this example, an HTTP GET request was made to the '/greet' endpoint, with a query string parameter 'name' that contains an SSTI payload: {{7*7}}.

This payload contains a simple mathematical expression, which in this case would evaluate to 49. If the application is vulnerable to SSTI, this payload could cause the template engine to execute the mathematical expression and return the result to the attacker.

This log entry can help to detect SSTI attacks by indicating that an SSTI payload was sent to the application and potentially executed by the template engine. By monitoring the web server logs and looking for unusual or suspicious payloads, security analysts can identify potential SSTI attacks and take action to mitigate them.here's a regular expression that can be used to detect potential SSTI attacks in Nginx logs:

`\{\{.*?\}\}`

This regular expression matches any string that contains a pair of double curly braces with any character in between them (including newlines), which is the syntax used by many template engines to indicate variable substitution or expressions to be evaluated.

To use this regular expression in practice, you can search the Nginx access log for any log entries that match this pattern, and investigate them further to determine if they represent a genuine SSTI attack. Note that some legitimate web applications may also use this syntax for their own purposes, so it's important to carefully review any matched log entries before assuming they represent an SSTI attack.


![](images/module-431-001.png)


In the first log entry, an HTTP GET request was made to the '/greet' endpoint with a payload of '{{7*7}}', which represents an SSTI payload that will be evaluated by the server-side template engine. The response code was 200, indicating a successful request.

In the second log entry, an HTTP POST request was made to the '/search' endpoint with no payload, but this does not necessarily mean that the request was not vulnerable to SSTI. It's possible that the payload was sent in a request parameter or in the request body, which may not be visible in the Nginx access log.

In the third log entry, an HTTP GET request was made to the '/admin' endpoint with a payload of '{{1+2}}', which is another SSTI payload that will be evaluated by the template engine. However, in this case, the server returned a response code of 500, indicating that an error occurred during template evaluation. This could be a sign that the server has some protection mechanisms in place to detect and prevent SSTI attacks.

So it can clearly be seen user sends to SSTI payload from source IP 203.0.113.3 on dates 15/Apr/2023:15:10:05 and 15/Apr/2023:15:12:35.

In conclusion, Server-Side Template Injection is a dangerous vulnerability that can have serious consequences if left unchecked. It can be used by attackers to gain unauthorized access to sensitive data, execute arbitrary code, and take control of the server. However, by understanding the techniques used by attackers, detecting and preventing SSTI attacks can be easier.


In this section, we covered the Server-Side Template Injection attack. We talked about how the vulnerability appears, and prevention&detection methods. Next section we’ll cover ELI injection.


# Detecting ELI Attacks
---

## What is Expression Language Injection?

An expression language is a computer language used to specify and manipulate values or expressions. It is commonly used in the context of web development, particularly for web application frameworks, to provide a means of specifying dynamic content and behavior in web pages.

Expression languages are used to embed expressions within markup or configuration files. They can also be used in other contexts, such as in scripting languages or in programming languages that allow for embedded expressions.

One of the most widely used expression languages is the JavaServer Pages (JSP) expression language, which is used to embed expressions within JSP pages. Other popular expression languages include the Unified Expression Language (UEL), used in JavaServer Faces (JSF) web applications, and the Expression Language (EL) used in the Spring Framework for Java web development.

In summary, an expression language provides a way to dynamically specify values or expressions within a larger document or application.

Expression Language (EL) injection is a type of security vulnerability that can occur in web applications that use expression languages, such as the JavaServer Pages (JSP) expression language. It occurs when an attacker is able to inject malicious code into an expression that is evaluated by the expression language interpreter, allowing them to execute arbitrary code or steal sensitive information.

EL injection vulnerabilities typically occur when an application fails to properly validate user input before using it in an expression. Attackers can exploit this vulnerability by submitting specially crafted input that includes malicious code, such as scripts or commands, which are then evaluated by the expression language interpreter.

The consequences of an EL injection attack can be severe, ranging from unauthorized data access to complete system compromise. To prevent this type of vulnerability, developers should validate all user input and sanitize it before using it in any expression language statements. In addition, it is important to restrict the use of expression languages to trusted sources and to disable them altogether in any user-controlled input or data. Web application security scanners can also be used to automatically detect and report EL injection vulnerabilities.

In summary, EL injection is a serious security vulnerability that can occur in web applications that use expression languages, and developers must take precautions to prevent it.


---
## Expression Language Injection Possible Vectors

Expression Language Injection (ELI) vulnerabilities can occur in web applications that use expression languages, such as JavaServer Pages (JSP), JavaServer Faces (JSF), and Spring Framework. ELI vulnerabilities typically occur when an attacker is able to inject malicious code into an expression that is evaluated by the expression language interpreter.

ELI vulnerabilities can occur in various parts of the application, including:

User input fields: If the application accepts user input and uses it in an expression language statement without proper validation and sanitization, an attacker may be able to inject malicious code.

URLs: If the application uses user-controlled input to construct URLs that are then used in an expression language statement, an attacker may be able to inject malicious code into the URL.

Hidden fields: If the application uses hidden fields to store user input, an attacker may be able to modify the value of the hidden field and inject malicious code.

Cookies: If the application uses cookies to store user data, an attacker may be able to modify the value of the cookie and inject malicious code.

HTTP headers: If the application uses user-controlled input to construct HTTP headers, an attacker may be able to inject malicious code into the header.

In general, any part of the application that uses user input or user-controlled data in an expression language statement may be vulnerable to ELI. Therefore, it is important for developers to properly validate and sanitize all user input before using it in an expression language statement, and to limit the use of expression languages to trusted sources.


---
## How Expression Language Injection Works?

Expression Language Injection (ELI) works by exploiting vulnerabilities in web applications that use expression languages, such as JavaServer Pages (JSP), JavaServer Faces (JSF), and Spring Framework. Expression languages are used to dynamically generate content in web pages by evaluating expressions that include variables, functions, and operators. ELI occurs when an attacker is able to inject malicious code into an expression that is evaluated by the expression language interpreter, which can lead to various types of attacks.


Here is an example of how ELI works:

Suppose a web application includes a JSP page that displays the balance of a user's account. The JSP page uses an expression language statement to retrieve the user's account balance from a database:

- `${account.balance}`


The expression language interpreter will evaluate the expression and display the account balance on the page. However, if the application does not properly validate and sanitize user input, an attacker may be able to inject a malicious expression into the page:

- `${1+1}`


In this case, the expression language interpreter will evaluate the expression and display the result (2) on the page instead of the user's account balance.

An attacker may use ELI to perform various types of attacks, such as:

Cross-site scripting (XSS) attacks: An attacker may be able to inject a script or HTML code into the page that can steal user data or hijack user sessions.


Remote code execution (RCE) attacks: An attacker may be able to inject code that allows them to execute arbitrary commands on the server, allowing them to take control of the application or the underlying system.


SQL injection attacks: An attacker may be able to inject SQL commands into the application's database, allowing them to access or modify sensitive data.


In summary, ELI works by exploiting vulnerabilities in web applications that use expression languages, allowing attackers to inject malicious code into expressions that are evaluated by the interpreter and perform various types of attacks.Here's an example of vulnerable code that is susceptible to Expression Language Injection (ELI):

// This example uses the Spring Framework to generate a dynamic web page

// that displays a list of users and their account balances


![](images/module-431-011.png)


In this code, the `listUsers` method retrieves a list of all users from a database using the `userService`, adds the list to the Model object, and returns the name of the view `userList`. The view `userList` uses an expression language statement to iterate over the list and display the name and account balance of each user:


![](images/module-431-010.png)


However, this code is vulnerable to ELI because it uses user input (userId) to retrieve a user from the database in the userDetails method. An attacker can modify the value of the userId parameter to inject a malicious expression into the userDetails view.


![](images/module-431-009.png)


In this example, an attacker can modify the userId parameter to inject a malicious expression, such as ${1+1} or ${user.password}, which will be evaluated by the expression language interpreter and displayed on the page. The userDetails view does not properly validate or sanitize user input, which makes it vulnerable to ELI attacks.


---
## Impact of Expression Language Injection

Expression Language Injection (ELI) can have significant impacts on the security and functionality of a web application. Some of the potential impacts of ELI attacks are:

Data theft: Attackers can use ELI to steal sensitive data, such as user credentials, credit card numbers, or personal information, by injecting malicious expressions into the application and retrieving data from the server.


Account takeover: Attackers can use ELI to hijack user sessions, bypass authentication controls, or modify user data by injecting malicious expressions into the application.


Server compromise: Attackers can use ELI to execute arbitrary commands on the server, which can lead to complete system compromise, data destruction, or other types of attacks.


Application disruption: ELI attacks can disrupt the normal operation of a web application by causing errors, crashes, or other unexpected behavior, which can lead to loss of data or system availability.


Exploitation of other vulnerabilities: ELI attacks can be used in conjunction with other vulnerabilities, such as SQL injection (SQLi), remote code execution (RCE), or cross-site scripting (XSS), to escalate the impact of the attack and potentially gain full control over the application or server.


In summary, ELI attacks can have significant impacts on the security and functionality of a web application, including data theft, account takeover, server compromise, application disruption, and exploitation of other vulnerabilities. It is important for web developers and security professionals to understand the risks and vulnerabilities associated with ELI and take appropriate measures to prevent, detect, and mitigate these attacks.


---
## Prevention Methods for Expression Language Injection

It is recommended that applications should minimize the use of user-controllable data in dynamically evaluated code, as it can lead to arbitrary code injection into the server's processing. Safer alternative methods are usually available to implement application functions. However, if it is necessary to incorporate user-supplied data in dynamically evaluated code, it should be strictly validated. It is best to use a whitelist of accepted values or restrict input to short alphanumeric strings to prevent the use of any other data, including code metacharacters, which could be exploited for injection attacks.


---
## Detecting Expression Language Injection Attacks

To detect Expression Language Injection (ELI) in a web application, it is important to first understand how the application uses expression language evaluation. One common approach is to look for input validation failures or unexpected behavior in response to user input. This could include unexpected output, errors or exceptions, or unexpected behavior in the application.

Another approach is to analyze server logs, such as access logs and error logs, for suspicious requests that contain expression language syntax or payloads. Such payloads could include ELI payloads that attempt to execute arbitrary code on the server or access sensitive information.

One could also perform automated testing with tools specifically designed to detect ELI vulnerabilities in web applications. These tools may perform a combination of static analysis of the application code, as well as dynamic analysis of the application behavior under different inputs.

Ultimately, detecting ELI injection requires a combination of manual and automated testing, as well as a thorough understanding of the application's use of expression language evaluation. Regular security testing and code review can also help identify and prevent ELI vulnerabilities in web applications.

Assuming that the web application is using the Spring framework with a vulnerable implementation of expression language evaluation, an example of a malicious payload that could trigger ELI could be:


- `${T(java.lang.Runtime).getRuntime().exec('ls')}`


This payload attempts to execute the 'ls' command on the server by invoking the Runtime.getRuntime() method in Java, which allows running arbitrary commands in the underlying operating system. If this payload is not properly validated or encoded by the web application, it could be interpreted as a valid expression and executed by the server, resulting in arbitrary code execution.

If such a payload is used in a request to a vulnerable web application, it could potentially be logged by the web server in its access logs or error logs. The exact format and content of these logs would depend on the configuration of the web server and the logging settings in use.


![](images/module-431-008.png)


In this example, the user has made a GET request to the vulnerable endpoint of the web application, passing the ELI payload ${T(java.lang.Runtime).getRuntime().exec('ls')} as a parameter named param. The server has responded with a 200 status code and a response size of 496 bytes. The user agent string indicates that the request was made using the Chrome browser on a Windows 10 system.

Note that the exact format and content of Nginx access logs can vary depending on the server configuration and logging settings. This is just one example of how an ELI payload could potentially be logged in an Nginx access log.

There are a number of popular Expression Language Injection (ELI) payloads that attackers may use to exploit vulnerable web applications. Some examples of these payloads include:

- `${T(java.lang.Runtime).getRuntime().exec('command')}`: This payload attempts to execute an arbitrary command on the server using the Java Runtime class.

- `${T(java.lang.Class).forName('java.lang.Runtime').getMethod('getRuntime',null).invoke(null,null).exec('command')}`: This is a longer version of the first payload that achieves the same result.

- `${request.getSession().setAttribute('attr',value)}`: This payload attempts to store arbitrary data in the user's session.

- `${request.setAttribute('attr',value)}`: This payload attempts to store arbitrary data in the current HTTP request.

- `${sessionScope.attr}`: This payload attempts to retrieve data from the user's session.

- `${pageContext.request.contextPath}`: This payload attempts to retrieve the web application's context path.

- `${session.setAttribute('attr',value)}`: This payload attempts to store arbitrary data in the user's session.


These are just a few examples of common ELI payloads that attackers may use. It is important for developers and security professionals to be aware of these payloads and take steps to prevent and detect ELI vulnerabilities in web applications. To detect ELI attacks in Nginx logs, you can look for log entries that contain ELI payloads or suspicious patterns that are commonly used in such attacks. For example, you can search for log entries that contain the following strings:


- `${:` This is the opening syntax for an ELI payload, and may indicate that the request is attempting to inject code into the application.


- `session., pageContext., application.:` These prefixes are commonly used in ELI attacks to access variables or objects in the application context.


- `Runtime, ProcessBuilder, System:` These are classes or objects that may be used in ELI attacks to execute commands or access system resources.


- `GET.*\$\%7b.*\%7d.*HTTP\/.*`

This regular expression looks for HTTP GET requests that contain any expression language syntax enclosed in ${} brackets. This syntax is commonly used in ELI attacks to inject arbitrary code into a web application. You can modify the regular expression to look for other HTTP methods or different ELI payloads as needed. Also specific keywords can also used like;

- `GET.*ProcessBuilder\'.* HTTP\/.*`


Keep in mind that regular expressions may not catch all ELI attacks, as attackers may use different syntax or payloads to evade detection. It is important to use regular expressions in combination with other security measures, such as input validation and application monitoring, to detect and prevent ELI vulnerabilities in web applications.


# Detecting HTTP Header Injection Attacks
---

## What is HTTP Header Injection?

The rapid growth of web applications and the increasing reliance on the HTTP protocol have brought about new security challenges. One such challenge is the threat of HTTP header injection. Cyber attackers with malicious intent can exploit this vulnerability to manipulate or inject unauthorized content into HTTP headers, potentially leading to severe security breaches. As a website owner or developer, it is crucial to understand the risks associated with HTTP header injection and employ effective detection mechanisms to safeguard your application and its users.

In this training, we will delve into the world of HTTP header injection, exploring its impact and consequences. We will discuss the basics of HTTP headers and their significance in web communication. Furthermore, we will shed light on the various attack vectors that adversaries can employ to inject rogue headers, compromising the integrity and security of your web application.

But fear not! We will not leave you defenseless against these threats. Our focus will also be on proactive measures and practical techniques for detecting HTTP header injection attempts. By implementing proper detection mechanisms, you can fortify your web application's security posture and mitigate the risks posed by this vulnerability.

So, whether you are a web developer concerned about securing your application or a security enthusiast interested in understanding the nuances of HTTP header injection, this training is your comprehensive guide. Let's dive in and equip ourselves with the knowledge and tools needed to detect and prevent HTTP header injection attacks effectively. But first, What is HTTP?

HTTP stands for Hypertext Transfer Protocol. It is a protocol used for communication between a client and a server over the Internet. HTTP is the foundation of data communication for the World Wide Web.

When a client, such as a web browser, makes a request to a server, it sends an HTTP request. The server responds with an HTTP response containing the requested data. The HTTP request and response are composed of different components, including HTTP headers.

HTTP headers are additional pieces of information sent along with an HTTP request or response. They provide metadata about the request or response, allowing the client and server to communicate various details and instructions. Headers are represented as key-value pairs, where the key is the header name, and the value is the header's content.

There are different types of HTTP headers:


`1. Request Headers:`These headers are included in an HTTP request and provide information about the client and the requested resource. Some common request headers include:

- User-Agent: Identifies the client software, such as the web browser or user agent.

- Host: Specifies the domain name of the server.

- Accept: Indicates the MIME types the client can handle in the response.

- Cookie: Contains previously stored cookies from the server.


`2. Response Headers:` These headers are included in an HTTP response and provide information about the server's response. Some common response headers include:

- Content-Type: Specifies the MIME type of the response content.

- Content-Length: Indicates the length of the response content in bytes.

- Server: Identifies the software or server technology used.

- Set-Cookie: Instructs the client to store a cookie.


`3. General Headers:`These headers are used in both requests and responses and provide general information about the message. Some common general headers include:

- Cache-Control: Specifies caching directives for the client or server.

- Connection: Specifies whether the connection should be kept alive or closed.

- Date: Indicates the date and time when the message was generated.


`4. Entity Headers:` These headers are included in both requests and responses when sending entity-related information. Some common entity headers include:

- Content-Encoding: Specifies the encoding applied to the content.

- Content-Language: Indicates the language of the content.

- Content-Disposition: Provides instructions on how the content should be displayed or processed.


HTTP headers play a crucial role in controlling and managing the communication between clients and servers. They allow for customization, content negotiation, and various optimizations in the HTTP protocol.

HTTP header injection refers to a security vulnerability that occurs when an attacker manipulates or injects unauthorized content into HTTP headers. HTTP headers are essential components of the HTTP protocol used for communication between a client (such as a web browser) and a server.

The vulnerability arises when input from an untrusted source is not properly validated or sanitized before being included in an HTTP header. Attackers exploit this weakness by inserting malicious content into headers, which can have detrimental consequences for the affected web application and its users.

The injected content can include arbitrary data such as additional headers, newlines, or even specially crafted commands. The primary goal of HTTP header injection attacks is typically to manipulate the behavior of the web application, deceive users, or gain unauthorized access to sensitive information.

There are several techniques attackers employ to carry out HTTP header injection attacks, including:


`1. CRLF Injection:` Attackers insert Carriage Return (CR) and Line Feed (LF) characters into the header value, allowing them to inject additional headers or modify existing ones. This can lead to various security exploits, such as cross-site scripting (XSS) or session hijacking.


`2. Response Splitting:` By injecting CR and LF characters, attackers can cause the server to generate multiple responses, potentially leading to security breaches, cache poisoning, or information leakage.


`3. Content Spoofing:` Attackers manipulate headers to modify the content-type or content-disposition, tricking the user's browser into processing the response differently than intended. This can result in the execution of malicious scripts or the download of malicious files.

The consequences of successful HTTP header injection attacks can be severe. They may include unauthorized data disclosure, session hijacking, cross-site scripting (XSS), server-side request forgery (SSRF), or remote code execution.

To protect web applications against HTTP header injection, developers should adopt secure coding practices. This involves ensuring proper input validation and sanitization, adhering to strict whitelisting and blacklisting techniques, and employing suitable security measures such as output encoding and secure header configuration.

Detecting HTTP header injection attacks often involves analyzing the application's behavior and scrutinizing the headers for any unexpected or suspicious content. By implementing robust detection mechanisms, web developers can identify and respond to potential attacks promptly, safeguarding the application and its users from malicious exploitation.


---
## How HTTP Header Injection Works?

HTTP header injection occurs when an attacker is able to manipulate the content of HTTP headers sent by a client or received by a server. This vulnerability can lead to various security risks and attacks.

Here's an overview of how HTTP header injection works:


`1. HTTP Headers:` HTTP headers are part of the HTTP protocol and contain additional information about a request or response. Headers consist of a name-value pair, such as `Content-Type: application/json`.


`2. User Input:` The vulnerability arises when user-controllable input is not properly validated or sanitized before being included in an HTTP header. This input can come from various sources, including user-supplied data, cookies, or even data fetched from other parts of the application.


`3. Malicious Injection:` An attacker can manipulate the user input by injecting special characters or control characters that can modify or add new headers. For example, an attacker may insert line breaks (`%0D%0A` or `\r\n`) to break out of the existing header and create new headers.


`4. Impact:` HTTP header injection can have several consequences depending on the specific context and how the application handles the manipulated headers. Some common impacts include:

- Cross-Site Scripting (XSS): Attackers can inject malicious scripts through headers, leading to XSS attacks.

- Cache Poisoning: Manipulating headers can result in incorrect caching behavior, leading to cache poisoning attacks.

- HTTP Response Splitting: By injecting headers, attackers can manipulate the server's response and potentially inject arbitrary content.

- Session Hijacking: Injected headers can be used to steal or manipulate session-related information, leading to session hijacking.


`5. Exploitation:`Exploiting HTTP header injection vulnerabilities requires careful crafting of the injected data to achieve the desired effect. Attackers may leverage tools or scripts to automate the injection process and perform tests to identify potential vulnerabilities.


Here's an example of vulnerable code that demonstrates an HTTP header injection vulnerability in a Java servlet:


![](images/module-431-016.png)


In this example, the code retrieves user input from the request parameter "name" and directly includes it in the value of the "X-User" HTTP response header. However, this code does not perform any validation or sanitization on the user input before incorporating it into the header value.

An attacker can exploit this vulnerability by submitting a manipulated value for the "name" parameter that includes line breaks (%0D%0A or \r\n). For instance, consider the following malicious input:

John Doe%0D%0AInjected-Header: Malicious-Value


When this input is passed to the vulnerable code, the resulting HTTP response will contain two headers instead of one:

X-User: Welcome, John Doe

Injected-Header: Malicious-Value


This allows the attacker to inject an additional header, "Injected-Header," with a value of their choice. Depending on the context and the server's behavior, this injection could lead to various security implications, such as cache poisoning, cross-site scripting (XSS), or other attacks.

Here are a few examples of payloads that attackers may use to exploit HTTP header injection vulnerabilities:


#### 1. Injecting additional headers:

User-Agent: Mozilla/5.0\r\nInjected-Header: Malicious-Value\r\n\r\n


#### 2. Modifying an existing header:

Referer: http://www.example.com/%0D%0AInjected-Header: Malicious-Value


#### 3. Performing a cache poisoning attack:

If-None-Match: "12345"\r\n\r\nHTTP/1.1 200 OK\r\nInjected-Header: Malicious-Value\r\n


#### 4. Exploiting XSS:

User-Agent: <script>alert('XSS')</script>


#### 5. Manipulating cookies:

Cookie: sessionID=12345%0D%0AInjected-Header=Malicious-Value


These payloads demonstrate different ways in which an attacker can manipulate HTTP headers to perform various types of attacks, such as injecting additional headers, modifying existing headers, exploiting XSS vulnerabilities, or manipulating cookies.

It's important to note that these are just examples, and actual payloads may vary depending on the specific context and application being targeted. The payloads can be customized and combined creatively by attackers to achieve their desired goals.


---
## Impact of HTTP Header Injection

HTTP header injection vulnerabilities can have significant impacts on the security and functionality of web applications. Here are some of the potential impacts:


`1. Cross-Site Scripting (XSS):` By injecting malicious content into HTTP headers, attackers can exploit XSS vulnerabilities. This allows them to execute arbitrary scripts in the context of the user's browser, potentially leading to unauthorized actions, data theft, or session hijacking.


`2. Cache Poisoning:` Manipulating headers can lead to incorrect caching behavior. Attackers can inject headers to serve malicious content to unsuspecting users or cause cache poisoning attacks where the server serves manipulated or malicious responses to multiple users.


`3. HTTP Response Splitting:` Injection of headers can allow attackers to manipulate the server's response and potentially inject arbitrary content. This can lead to various security risks, such as response tampering, information disclosure, or HTTP response splitting attacks.


`4. Session Hijacking:` HTTP header injection can be used to tamper with session-related headers, leading to session hijacking. By manipulating headers such as cookies or authentication tokens, attackers can impersonate other users, gain unauthorized access, or perform actions on behalf of legitimate users.


`5. Security Bypass:` In some cases, attackers can exploit header injection vulnerabilities to bypass security controls or filters. By injecting specially crafted headers, they may manipulate the application's behavior, evade security mechanisms, or gain unauthorized access to restricted areas.


`6. Information Disclosure:` Header injection attacks can also result in information disclosure. Attackers may inject headers to reveal sensitive information such as internal IP addresses, server names, or directory structures, which can be leveraged for further attacks or reconnaissance.


It is crucial for developers and security professionals to understand the potential impacts of HTTP header injection vulnerabilities and implement appropriate security measures, such as input validation, output encoding, and secure coding practices, to prevent and mitigate such risks.


---
## Prevention Methods for HTTP Header Injection

To prevent HTTP header injection vulnerabilities, consider the following best practices:


`1. Input Validation and Sanitization:` Implement strict input validation and sanitization techniques to ensure that user-supplied input is free from any special characters or control characters that can be used for injection. Validate and sanitize all user input before incorporating it into HTTP headers.


`2. Output Encoding:` Encode or escape any user-controllable data that is included in HTTP headers to prevent unintended interpretation of special characters. Use proper encoding techniques such as URL encoding or HTML entity encoding based on the specific context.


`3. Whitelist Validation:` Implement a whitelist-based validation approach to allow only specific characters or patterns in user input. Validate that the user input matches the expected format and reject any input that contains unexpected or disallowed characters.


`4. Contextual Output Encoding:` Ensure that user-controlled data is properly encoded based on the context in which it is used. For example, if user input is placed within an HTTP header value, ensure that it is correctly encoded to prevent header injection.


`5. Separation of Concerns:` Separate user input from HTTP header values whenever possible. Avoid directly incorporating user input into headers and instead use a separate mechanism, such as variables or server-side templates, to construct headers.


`6. Security Libraries and Frameworks:` Utilize security libraries and frameworks that provide built-in protections against header injection vulnerabilities. These tools often include features for automatic encoding, output validation, and secure header handling.


`7. Keep Software Up to Date:` Regularly update and patch your web application framework, server software, and libraries to ensure they are not vulnerable to known header injection exploits. Stay informed about security advisories and apply patches promptly.


By implementing these preventive measures, you can significantly reduce the risk of HTTP header injection vulnerabilities and enhance the security of your web applications.

Here's an updated version of the vulnerable code example, incorporating input validation and proper encoding to prevent HTTP header injection:


![](images/module-431-015.png)


In the updated code:

- The user input is passed through a `sanitizeInput()` function, which performs input validation and sanitization to remove or encode any special characters that could be used for injection.

- The sanitized input is then used to construct the header value, ensuring that it does not contain any potentially malicious content.

- By separating user input from the header value construction and applying input validation, we mitigate the risk of HTTP header injection.

The `sanitizeInput()` function should implement appropriate validation and encoding techniques based on your specific requirements and input context. It may include steps such as removing line breaks, encoding special characters, or implementing a whitelist-based validation approach.

Remember to adapt the validation and sanitization process to your application's needs and consider any additional security measures necessary based on the specific use case.


---
## Detecting HTTP Header Injection Attacks

As a Security Operations Center (SOC) analyst, you can detect potential HTTP header injection attacks by monitoring network traffic and analyzing relevant logs. Here are some approaches to consider:

- `Network Traffic Analysis:` Use network monitoring tools or intrusion detection systems (IDS) to capture and analyze network traffic. Look for abnormal or suspicious patterns in the HTTP headers, such as unexpected line breaks or unusual characters.

- `Log Analysis:` Monitor and analyze relevant logs, such as web server access logs and application logs. Pay attention to the HTTP request and response headers. Look for anomalies, such as headers that contain unexpected or malicious content, or headers that are unusually long or contain special characters.

- `Security Information and Event Management (SIEM) System:` Utilize a SIEM system to aggregate and correlate log data from various sources, including web servers and application servers. Develop specific rules or alerts to detect HTTP header injection patterns or known attack payloads.

- `Regular Expression (Regex) Matching:` Use regular expressions to search for specific patterns or payloads that are indicative of HTTP header injection attacks. Craft regex patterns that match common injection payloads or known attack signatures, and apply them to the relevant log data.

- `Signature-based Detection:` Leverage threat intelligence feeds or security vendors' databases to obtain signatures or indicators of known HTTP header injection attacks. Use these signatures to detect matching patterns in the log data or network traffic.

- `Real-time Monitoring:` Implement real-time monitoring and alerting mechanisms to detect and respond to suspicious HTTP header behavior. Set up alerts for specific conditions, such as headers that exceed defined length limits or headers containing forbidden characters.

Here's an example of an Nginx access log file entry that includes a potential HTTP header injection attack:


![](images/module-431-014.png)


In this example, the log entry shows a GET request to `/example-page` with a suspicious payload in the `User-Agent` header. The payload `<?php system('ls -la'); ?>` indicates a potential attempt to execute arbitrary code on the server using the `system` function.


![](images/module-431-013.png)


In this example, the log entry shows a GET request to /example-page with a suspicious payload in the Referer header. The payload includes a line break (%0d%0a) and a custom header X-Payload containing the value malicious-script. This combination suggests a potential HTTP header injection attempt, where the attacker tries to manipulate the Referer header and introduce their own custom header.


![](images/module-431-012.png)


In these examples:

1. The first log entry demonstrates a potential header injection attack by manipulating the `Referer` header and introducing a custom header `X-Payload` containing an XSS payload.
2. The second log entry shows a potential injection attempt by modifying the `User-Agent` header with a line break (`%0d%0a`) and an additional header `X-Inject` containing an HTML script tag.
3. The third log entry showcases a potential injection attack in a POST request, where the `User-Agent` header is manipulated with a line break (`%0d%0a`). The `Content-Type` header is also tampered with, followed by an additional header `X-Payload` containing JSON data with an XSS payload.

This regex pattern that can help detect potential HTTP header injection in Nginx log files:

/(?i)\b(GET|POST|HEAD)\b.`HTTP\/\d\.\d".`((?:%[0-9a-fA-F]{2}){2,}|[\x00-\x1F\x7F<>]|(?:[a-zA-Z0-9]+-)*[a-zA-Z0-9]+\[a-zA-Z0-9]+)/gm


This regex pattern targets the request line in Nginx log entries and checks for two potential indicators of header injection:

1. Special Characters: `[\x00-\x1F\x7F<>]`

- Matches any control characters or characters with special significance in HTTP headers. These characters should not normally appear in header values.

2. Encoded Characters: `(?:%[0-9a-fA-F]{2}){2,}`

- Matches consecutive occurrences of percent-encoded characters (e.g., `%20`, `%3C`). These can be used to obfuscate malicious content or inject special characters into headers.

To use this regex pattern, you can apply it to the relevant fields in your Nginx log entries, typically the request line or specific header fields. Apply the pattern using a suitable regex matching tool or programming language.


In this training, we learned the following key points about detecting HTTP header injection:

- Understanding HTTP Protocol: We familiarized ourselves with the structure and format of HTTP requests and responses, gaining a comprehensive understanding of the various headers used.

- Attack Patterns: We studied common attack patterns used in header injection attacks, including injecting line breaks, special characters, and encoded payloads into headers.

- Log Analysis: We learned to monitor and analyze network traffic or log files generated by web servers, proxies, or WAFs. By looking for abnormal or unexpected patterns in headers, such as unusual line breaks or unexpected headers, we can identify potential header injection attacks.

- Regular Expressions (Regex): We explored the use of regex patterns specifically designed to detect HTTP header injection patterns. These patterns can help identify malicious or suspicious payloads within headers.

By applying these sections, we are equipped with the knowledge and skills to effectively detect and respond to HTTP header injection attacks, strengthening the security of web applications. Next section we’ll cover the SSRF.


# Detecting Server-Side Request Forgery Attacks
---


## What is Server-Side Request Forgery?

Welcome to the training session on Server-Side Request Forgery (SSRF) vulnerability and detection techniques. In today's digital landscape, web application security is of utmost importance to protect sensitive data and ensure the integrity of online systems. SSRF is a critical web security vulnerability that can have severe consequences if left unaddressed. During this training, we will explore what SSRF is, how it can be exploited, its potential impacts, and effective mitigation techniques. By understanding SSRF and its implications, you'll be better equipped to identify, prevent, and address this vulnerability in your web applications.


---
## Understanding SSRF

Server-Side Request Forgery (SSRF) is a web security vulnerability that allows an attacker to manipulate server-side requests initiated by a web application. It occurs when an attacker can control the URL or parameters of a request made by the server to other internal or external systems. Typically, web applications need to make requests to various resources such as databases, APIs, or other web services. SSRF occurs when an attacker is able to manipulate these requests to access unauthorized resources or gain sensitive information.


---
## Example: SSRF Exploitation Scenario

Consider a web application that allows users to provide a URL to fetch the content of a web page and display it on the site. The application retrieves the content by making a server-side request to the specified URL. Here's how an attacker could exploit SSRF in this scenario:


1. The attacker discovers the URL input field in the web application and realizes that it is susceptible to SSRF.
2. The attacker submits a malicious URL, such as "http://internal-server/api/get-sensitive-data," pointing to an internal API that is not intended to be publicly accessible.
3. The web application blindly makes a server-side request to the provided URL without proper validation or restrictions.
4. The server initiates the request, targeting the attacker's supplied URL and attempting to fetch the content.
5. Since the attacker controlled the URL, the server unwittingly sends the request to the internal API, breaching the intended security boundaries.
6. The internal API responds to the request and sends back the sensitive data, thinking it is a legitimate request from within the trusted network.
7. The server-side application receives the response from the internal API and may process or display the sensitive data within the web application.


As a result of this SSRF exploit, the attacker successfully accessed the internal API and retrieved sensitive data that was not meant to be exposed publicly. The attacker could further exploit this data or use it for malicious purposes.

This example demonstrates how an attacker can leverage SSRF to bypass security measures and gain unauthorized access to internal resources. It highlights the importance of proper input validation, secure coding practices, and defense mechanisms to mitigate the risk of SSRF vulnerabilities in web applications.

It's important to note that this example is just one scenario, and SSRF can be exploited in various ways depending on the specific vulnerabilities and configurations of the targeted application and infrastructure.

Here's an example of code that showcases a vulnerable implementation susceptible to SSRF:


![](images/module-431-026.png)


In this example, we have a simple Flask application that exposes an endpoint /fetch to retrieve the contents of a webpage specified by the url query parameter. However, this implementation is vulnerable to SSRF due to inadequate input validation.

An attacker can exploit this vulnerability by providing a malicious URL that points to an internal or sensitive resource. For instance, the attacker can craft a request like http://internal-server/api/get-sensitive-data, where internal-server is an internal network resource.

When the vulnerable server receives this request, it will blindly make a server-side request to the supplied URL using the requests.get() function, without properly validating or restricting the input.

As a result, the server-side application will initiate a request to the attacker's specified URL, potentially accessing internal resources or sensitive data. The response obtained from the malicious request can then be further processed or displayed within the application, exposing confidential information.


---
## Exploitation Techniques

Common exploitation techniques used in SSRF attacks:


#### 1. URL Manipulation:

- Attackers manipulate the target URL provided to the vulnerable application.

- They may modify the scheme, domain, path, or query parameters of the URL to redirect the request to a different resource.

- For example, an attacker can change `https://example.com` to `https://attacker.com` to make the server-side request to their controlled domain.


![](images/module-431-025.png)


#### 2. IP Address Abuse:

- Attackers can use IP addresses instead of domain names in the URL to bypass DNS resolution.

- By providing the IP address of an internal server, the attacker can attempt to access internal resources that are not meant to be exposed publicly.


![](images/module-431-024.png)


#### 3. Protocol Abuse:

- SSRF is not limited to HTTP requests. Attackers can exploit other protocols such as FTP, SMB, SMTP, or file:// to interact with different services or systems.

- For example, an attacker can use `ftp://attacker.com/malicious-file` to retrieve a file from their FTP server.


![](images/module-431-023.png)


#### 4. Port Scanning and Service Enumeration:

- Attackers can abuse SSRF to scan ports and enumerate services running on internal networks.

- By making requests to various ports on internal IP addresses, attackers can determine which ports are open and potentially discover vulnerable services.


![](images/module-431-022.png)


#### 5. SSRF to SSRF:

- In some cases, attackers can chain multiple SSRF vulnerabilities together to escalate their attack.

- They can exploit SSRF vulnerabilities in one system to target another system within the same infrastructure, thus bypassing network boundaries.


![](images/module-431-021.png)


#### 6. Request Smuggling:

- Attackers can utilize SSRF in combination with request smuggling techniques to manipulate and control the flow of requests.

- By injecting specific headers or modifying the request structure, attackers can bypass security mechanisms and gain unauthorized access to internal systems.


![](images/module-431-020.png)


These examples illustrate different exploitation techniques that attackers can employ to manipulate server-side requests and leverage SSRF vulnerabilities. It's important to understand these techniques to effectively identify and prevent SSRF vulnerabilities in web applications.

For the example payloads please check [Server Side Request Forgery Payloads](https://github.com/swisskyrepo/PayloadsAllTheThings/blob/master/Server%20Side%20Request%20Forgery/README.md).


---
## Impacts of SSRF


#### 1. Information Disclosure:

- SSRF can lead to the unauthorized disclosure of sensitive information.

- Attackers can target internal resources and retrieve data that should not be publicly accessible.

- This can include confidential user data, proprietary information, or internal documentation.


#### 2. Access to Internal Systems:

- SSRF allows attackers to bypass network boundaries and access internal systems or services.

- Attackers can target APIs, databases, or internal administration interfaces that are not intended to be accessed externally.

- This unauthorized access can result in data manipulation, unauthorized actions, or compromise of internal resources.


#### 3. Remote Code Execution (RCE):

- In certain scenarios, SSRF can be leveraged to execute arbitrary code on the targeted server.

- Attackers may exploit SSRF to send crafted requests that execute commands or upload malicious payloads.

- This can lead to a complete compromise of the server and enable further exploitation of the underlying system.


#### 4. Server-Side Request Smuggling (SSRS):

- SSRF can be combined with request smuggling techniques to manipulate the flow of requests and bypass security controls.

- Attackers can abuse SSRF to inject or manipulate headers, leading to request smuggling attacks.

- This can result in data leakage, privilege escalation, or bypassing of authentication and authorization mechanisms.


#### 5. Escalation of Other Vulnerabilities:

- SSRF can be used as a stepping stone to exploit other vulnerabilities within the target infrastructure.

- Attackers can leverage SSRF to pivot and gain deeper access to the network, compromising additional systems or launching further attacks.

- For example, SSRF can be used to initiate attacks such as SQL injection, XML external entity (XXE) attacks, or server-side template injection (SSTI).


The impacts of SSRF can vary depending on the specific vulnerability, the nature of the targeted application, and the underlying infrastructure. However, the potential consequences are significant, ranging from information exposure and unauthorized access to system compromise and further exploitation of vulnerabilities. Implementing proper mitigation measures and maintaining a robust security posture is essential to protect against these impacts.


---
## Best Practices for Prevention


#### 1. Input Validation and Whitelisting:

- Implement strong input validation on all user-supplied URLs or parameters.

- Validate and sanitize user input to ensure it conforms to expected formats and patterns.

- Employ whitelisting techniques to only allow specific URLs or domains that are deemed safe and necessary.


#### 2. Secure Configuration:

- Configure firewalls, routers, and server environments to restrict unnecessary outbound requests.

- Disable unnecessary protocols or services that could be exploited through SSRF.

- Limit or block access to internal IP addresses and sensitive resources from external networks.


#### 3. User Access Controls:

- Apply appropriate access controls to ensure that users have access only to the resources they require.

- Implement strong authentication and authorization mechanisms to prevent unauthorized access to sensitive APIs or services.


#### 4. URL Whitelisting/Blacklisting:

- Maintain a comprehensive list of trusted external domains that can be accessed by the application.

- Use URL whitelisting to explicitly allow only trusted URLs and domains to be accessed.

- Consider implementing URL blacklisting to block known malicious or risky URLs.


#### 5. Network-Level Protection:

- Implement network-level protections, such as web application firewalls (WAFs), to detect and block malicious SSRF attempts.

- Regularly monitor network traffic for suspicious patterns or requests indicative of SSRF attacks.


#### 6. Regular Updates and Patches:

- Keep all software, frameworks, libraries, and dependencies up to date with the latest security patches.

- Stay informed about security vulnerabilities and updates related to the technologies used in your application.

Here's an updated version of the code that includes fixes to address the SSRF vulnerability:


![](images/module-431-019.png)


In this updated version, the following fixes have been applied:


#### 1. Whitelisting:

- A whitelist of trusted domains (`allowed_domains`) has been defined.

- The `urlparse` function is used to extract the domain from the provided URL.

- The extracted domain is checked against the whitelist to ensure it's an allowed domain.

- If the domain is not in the whitelist, the request is rejected with a 403 Forbidden response.

By implementing this whitelist-based approach, only URLs from trusted domains will be allowed, mitigating the risk of SSRF attacks. It's important to maintain and update the `allowed_domains` list with the domains that your application needs to access.


Note that this code snippet focuses on the SSRF vulnerability fix, and it assumes that other security practices (e.g., input validation, secure coding practices) are already in place. Additionally, it's crucial to consider other security measures, such as rate limiting, network-level protections, and secure configuration, to further enhance the security of your application.


---
## Cloud SSRF

Cloud Server-Side Request Forgery (SSRF) refers to SSRF attacks that target resources and services within cloud environments, such as virtual machines, containers, or cloud-based APIs. Cloud SSRF attacks pose unique challenges due to the complex and dynamic nature of cloud infrastructures. One technique commonly used in AWS exploitation is the exploitation of Server-Side Request Forgery (SSRF) vulnerabilities to gain unauthorized access to the EC2 metadata service.

EC2 instances typically have access to the metadata service at the IP address 169.254.169.254. This service provides valuable information about the instance, such as its IP address and security group name. If an IAM role is attached to the EC2 instance, the metadata service may also contain IAM credentials associated with that role. By exploiting an SSRF vulnerability, an attacker can potentially extract these credentials.

Here are a few other examples related to SSRF vulnerabilities and AWS metadata service:


#### 1. AWS Instance Metadata Version Detection:

- By making a request to `http://169.254.169.254/latest/meta-data/iam/security-credentials/`, an attacker can determine the version of the Instance Metadata Service (IMDS) in use.

- This information can be valuable for exploiting specific SSRF vulnerabilities or bypassing certain security controls that may exist in different IMDS versions.


#### 2. Accessing User Data:

- User Data is a feature in AWS that allows users to provide custom scripts or configurations to EC2 instances during launch.

- An attacker with SSRF capabilities can make a request to `http://169.254.169.254/latest/user-data/` to access any sensitive information that may have been included in the user data, such as credentials, keys, or configuration details.


#### 3. Exploiting Metadata Path Traversal:

- In some cases, SSRF vulnerabilities can allow an attacker to traverse the metadata path and access sensitive information beyond the typical metadata endpoints.

- For example, an attacker might try accessing `http://169.254.169.254/latest/meta-data/iam/security-credentials/../` to traverse up the directory and access information from a higher-level metadata path.


#### 4. Stealing Temporary Security Credentials:

- When an EC2 instance has an associated IAM role, the metadata service provides temporary security credentials.

- An attacker can retrieve these credentials by making a request to `http://169.254.169.254/latest/meta-data/iam/security-credentials/<role-name>/`.

- The stolen credentials can then be used to access AWS services and resources, potentially leading to further compromise or unauthorized actions.


#### 5. SSRF and AWS Metadata Service Endpoint Overrides:

- In certain configurations, AWS allows the override of the metadata service endpoint to a custom URL.

- An attacker with SSRF capabilities can abuse this feature to redirect requests to an attacker-controlled server and capture sensitive metadata information or perform further attacks.


---
## Detecting Server-Side Request Forgery Attacks

As a Security Operations Center (SOC) analyst, here are some methods you can use to detect Server-Side Request Forgery (SSRF) attacks:


#### Log Analysis:

- Analyze web server logs, application logs, and proxy logs for suspicious activity.

- Look for abnormal or unauthorized outgoing requests that may indicate SSRF attempts.

- Pay attention to requests containing internal IP addresses, unusual ports, or uncommon protocols.


#### Network Traffic Monitoring:

- Monitor network traffic using Intrusion Detection/Prevention Systems (IDS/IPS) or network traffic analysis tools.

- Look for unexpected connections to internal IP ranges or uncommon ports that should not be accessed from the application.

- Identify unusual traffic patterns, such as a high volume of requests to external resources or repetitive requests to the same URL.


#### Endpoint Protection:

- Leverage endpoint protection solutions to monitor processes and applications on critical systems.

- Detect and analyze suspicious behavior, such as unusual network connections, processes accessing sensitive resources, or making unauthorized requests.


#### SIEM and Security Event Correlation:

- Utilize Security Information and Event Management (SIEM) systems to aggregate and correlate security events.

- Develop custom correlation rules or use pre-built rules to identify patterns that indicate potential SSRF attacks.

- Correlate events such as access to internal IP addresses, requests to uncommon ports, or multiple failed requests to the same URL.


#### Web Application Firewall (WAF) Logs:

- Review WAF logs to identify and analyze any alerts or anomalies related to SSRF attacks.

- Look for requests containing suspicious parameters or URLs that are indicative of SSRF attempts.


#### Behavioral Analytics:

- Employ behavioral analytics techniques to establish a baseline of normal behavior for your application.

- Use anomaly detection algorithms or machine learning models to identify deviations from the baseline, such as sudden spikes in requests or access to unauthorized resources.

To analyze Nginx access logs for SSRF, you can employ various techniques including regular expressions (regex) and custom scripts. Here are some approaches to help you get started:


---
## Identify SSRF Patterns with Regex

- Use regex patterns to match URLs or request parameters that may indicate SSRF attempts.

- For example, you can use the following regex patterns to detect potential SSRF indicators:

- `file:\/\/` - Matches URLs using the file protocol.

- `\b(?:https?|ftp):\/\/\S+` - Matches URLs starting with `http://`, `https://`, or `ftp://`.

- `\b(?:https?|ftp):\/\/(?:\d{1,3}\.){3}\d{1,3}\b` - Matches IP addresses in URLs.

- `^(?![A-Za-z]+:\/\/)(?:[A-Za-z]+:\/\/)?[A-Za-z0-9.-]+` - Matches URLs without a protocol prefix.

- Customize these patterns based on your specific requirements and known SSRF indicators.

Here's an example of an Nginx access log entry that contains a potential SSRF attack:


![](images/module-431-018.png)


Let's break down the components of this log entry:

- `192.168.1.100` - The IP address of the client making the request.

- `- -` - The hyphen placeholder for the remote user and authenticated user (not available in this example).

- `[25/May/2023:10:30:15 +0000]` - The timestamp of the request.

- `GET /vulnerable?target=http://169.254.169.254/latest/meta-data/iam/security-credentials/ HTTP/1.1` - The HTTP request line, indicating a GET request to the `/vulnerable` endpoint with a query parameter `target` pointing to an AWS metadata URL.

- `200` - The HTTP status code of the response (in this case, a successful response).

- `532` - The size of the response in bytes.

- `-` - The referrer field (not available in this example).

- `Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36` - The user agent string indicating the client's browser.


In this example, the log entry shows a GET request made to the `/vulnerable` endpoint with a query parameter `target` pointing to an AWS metadata URL (`http://169.254.169.254/latest/meta-data/iam/security-credentials/`). This is a potential indicator of an SSRF attack, as the client is attempting to access the AWS metadata service endpoint.

The following regular expression (regex) pattern can be used for detecting AWS metadata URLs:

\b(https?:\/\/169\.254\.169\.254\/.+)\b

This regex pattern matches URLs starting with http:// or https:// followed by the AWS metadata IP address 169.254.169.254 and any path or query parameters after it.

Please note that this is a simplified example, and in real-world scenarios, SSRF attacks can take various forms and may be more complex. Analyzing the complete context, additional log entries, and patterns across multiple log entries can provide a more comprehensive understanding of potential SSRF attacks in Nginx access logs.

Another example:


![](images/module-431-017.png)


In this example, each log entry represents a different request made to the Nginx server. The lines contain various HTTP methods (GET, POST), query parameters, and URLs that potentially indicate SSRF activity.

Detecting all possible SSRF payloads in Nginx access logs with a single regex pattern can be challenging due to the wide range of potential payloads. However, you can use a combination of regex patterns and filtering techniques to identify common SSRF indicators. Here's an example of an approach to detect SSRF payloads in Nginx access logs:

^(?=.`?(GET|POST))(?=.`?(http:\/\/|https:\/\/))(?=.`?(169\.254\.169\.254|127\.0\.0\.1|attacker-site\.com|example\.com|admin-site\.com)).`$

By using this regex pattern and applying it to your Nginx access logs, you can identify log entries that contain potential SSRF indicators. However, please note that this regex pattern is not an exhaustive solution and may require customization based on your specific use case and known SSRF indicators.

In this section we covered SSRF vulnerability, in the next session, we’ll cover the NoSQL injections.


# Detecting NoSQL Injection Attacks
---


## What is NoSQL Injection?

NoSQL (Not only SQL) is a term that refers to a category of databases that are designed to store and retrieve large volumes of unstructured, semi-structured, or structured data. Unlike traditional relational databases (SQL databases), NoSQL databases provide a flexible data model that allows for efficient and scalable storage and retrieval of diverse data types.

NoSQL databases emerged as a response to the limitations of traditional SQL databases, which were primarily designed for structured data and rigid schemas. NoSQL databases offer advantages such as horizontal scalability, high availability, and flexible data models, making them suitable for modern applications that handle large amounts of data with varying structures and requirements.

Key characteristics of NoSQL databases include:


`1. Schema-less or flexible schema:`NoSQL databases do not enforce a predefined schema, allowing data to be stored without a fixed structure. This flexibility enables developers to store and retrieve data with varying attributes and formats.


`2. Scalability:` NoSQL databases are designed to scale horizontally, which means they can handle increasing amounts of data and traffic by distributing the load across multiple servers. This allows for high-performance and efficient handling of large-scale data workloads.


`3. High availability:` NoSQL databases often prioritize high availability, ensuring that data remains accessible even in the event of hardware failures or network disruptions. Replication and distributed architectures are commonly used to achieve this.


`4. Data model diversity:` NoSQL databases offer different data models, such as key-value stores, document stores, column-family stores, and graph databases. Each data model is optimized for specific use cases and data access patterns.


Types of NoSQL databases include:


`1. Key-Value Stores:` These databases store data in a simple key-value format, where data is accessed through unique keys. Examples include Redis and Riak.


`2. Document Stores:` These databases store data in flexible, self-describing documents, typically in formats like JSON or XML. Examples include MongoDB and CouchDB.


`3. Column-Family Stores:` These databases organize data into columns and column families, allowing efficient storage and retrieval of large amounts of data. Examples include Apache Cassandra and Apache HBase.


`4. Graph Databases:` These databases focus on relationships between entities, using graph structures to represent and query complex connections. Examples include Neo4j and Amazon Neptune.

NoSQL databases have gained popularity in recent years, especially with the rise of big data, real-time analytics, and web-scale applications that require flexible data models and high scalability. However, it's important to note that the choice between NoSQL and SQL databases depends on the specific requirements of an application and the nature of the data being stored and accessed.

Here are a few examples of how data could be represented in different NoSQL data models

Key - Value


![](images/module-431-047.png)


Document Store


![](images/module-431-046.png)


NoSQL injection is a type of security vulnerability that occurs in applications that use NoSQL (Not only SQL) databases. It is similar in concept to SQL injection, which targets SQL databases, but exploits weaknesses in the way NoSQL databases handle user input.

NoSQL injection typically arises when an application fails to properly validate, sanitize, or escape user-supplied input before using it in a NoSQL query. Attackers can exploit this vulnerability by manipulating the input to include special characters, NoSQL-specific syntax, or additional query operators.

When an application blindly incorporates user input into a NoSQL query without proper validation or sanitization, it can lead to unintended behavior and security issues. An attacker can craft malicious input to alter the intended structure or logic of the query, potentially allowing them to perform unauthorized actions or gain access to sensitive data.

The consequences of a successful NoSQL injection attack can vary based on the specific vulnerability and the actions an attacker can perform. They may include unauthorized data disclosure, data manipulation, privilege escalation, denial of service, or even complete compromise of the system.


---
## NoSQL Injection vs SQL Injection


#### 1. Target

- SQL Injection: SQL injection targets applications that use SQL (Structured Query Language) databases, which have a structured data model and use SQL for querying and manipulating data.

- NoSQL Injection: NoSQL injection targets applications that use NoSQL (Not only SQL) databases, which have a flexible data model and use various query languages specific to the chosen NoSQL database.


#### 2. Data Model

- SQL Injection: SQL databases have a structured data model with fixed schemas, enforcing a predefined structure for data storage.

- NoSQL Injection: NoSQL databases have a flexible data model, allowing data to be stored without a fixed structure. The data model can vary based on the chosen NoSQL database, such as key-value, document, column-family, or graph.


#### 3. Query Language

- SQL Injection: SQL injection exploits vulnerabilities in the SQL syntax and query execution of the database. Attackers manipulate SQL statements to inject malicious code, altering the behavior of the query.

- NoSQL Injection: NoSQL injection exploits weaknesses in the handling of user input in the query language specific to the NoSQL database. Attackers manipulate the input to include special characters, NoSQL-specific syntax, or additional query operators.


#### 4. Exploitation Technique

- SQL Injection: In SQL injection, attackers typically use techniques such as appending malicious SQL statements, manipulating query parameters, or leveraging SQL comment characters to inject arbitrary SQL code.

- NoSQL Injection: In NoSQL injection, attackers may exploit the lack of input validation or improper sanitization to inject malicious input, which alters the intended structure or logic of the NoSQL query.


#### 5. Impact

- SQL Injection: Successful SQL injection attacks can allow attackers to execute arbitrary SQL code, potentially gaining unauthorized access to data, modifying or deleting data, or even performing administrative actions on the database.

- NoSQL Injection: Successful NoSQL injection attacks can lead to unauthorized data access, data manipulation, privilege escalation, denial of service, or even complete compromise of the system.

It's important to note that while SQL injection and NoSQL injection share similarities in terms of injection vulnerabilities, the specific exploitation techniques and mitigation strategies can vary due to the differences in data models and query languages used by SQL and NoSQL databases.


---
## Examples of SQL injection and NoSQL injection payloads


#### SQL Injection Example

Assume we have a login form that uses a SQL database. The query used to validate user credentials might look like this:


![](images/module-431-045.png)


#### - SQL Injection Payload:

If the application does not properly sanitize user input and directly inserts it into the SQL query, an attacker can exploit it by entering a malicious username like:


![](images/module-431-044.png)


The resulting query would become:


![](images/module-431-043.png)


This payload manipulates the query to always evaluate the condition `'1'='1'`, effectively bypassing the password check and returning all user records.


#### NoSQL Injection Example

Assume we have an application using a NoSQL database that stores user data in a document structure. The query to authenticate users might look like this in a Node.js and MongoDB example:


![](images/module-431-042.png)


#### - NoSQL Injection Payload:

If the application does not properly validate and sanitize user input, an attacker can inject a NoSQL injection payload into the username field, such as:


![](images/module-431-041.png)


The resulting query would become:


![](images/module-431-040.png)


This payload takes advantage of MongoDB's query operators to evaluate the condition $gt: "" (greater than an empty string) and `$ne: null` (not equal to null), potentially bypassing the authentication check and allowing unauthorized access.

These examples demonstrate how an attacker can manipulate user input to exploit vulnerabilities in SQL and NoSQL queries, highlighting the importance of proper input validation, sanitization, and query parameterization to prevent injection attacks.


---
## NoSQL Injection Possible Vectors


#### Query Parameters

Assume the application uses query parameters to filter data from a NoSQL database. Here's an example vulnerable code snippet in Node.js and MongoDB:


![](images/module-431-039.png)


#### - NoSQL Injection Example:

If the application does not properly validate or sanitize the `username` parameter, an attacker can inject a payload like:

username[$gt]=admin&password[$ne]=null

The resulting query would become:


![](images/module-431-038.png)


This payload manipulates the query to retrieve user records where the `username` is greater than "admin" and the `password` is not null, potentially bypassing authentication.


#### URL Paths:

Assume the application constructs NoSQL queries based on URL paths. Here's an example vulnerable code snippet in Node.js and MongoDB:


![](images/module-431-037.png)


#### - NoSQL Injection Example:

If the application does not properly validate or sanitize the `userId` parameter, an attacker can inject a payload like:

userId[$ne]=null

The resulting query would become:


![](images/module-431-036.png)


This payload manipulates the query to retrieve user records where the `_id` is not null, potentially exposing sensitive information.


#### Form Input Fields:

Assume the application has a search form that retrieves data from a NoSQL database. Here's an example vulnerable code snippet in Node.js and MongoDB:


![](images/module-431-035.png)


#### - NoSQL Injection Example:

If the application does not properly validate or sanitize the `searchTerm` field, an attacker can inject a payload like:

searchTerm[$regex]=.*)&password[$ne]=null

The resulting query would become:


![](images/module-431-034.png)


This payload manipulates the query to retrieve all products where the `name` matches any value, potentially exposing sensitive information.


#### HTTP Headers:

Assume the application stores user data in a NoSQL database and uses cookies for session management. Here's an example vulnerable code snippet in Node.js and MongoDB:


![](images/module-431-033.png)


- NoSQL Injection Example:

If the application does not properly validate or sanitize the `sessionId` cookie value, an attacker can inject a payload like:

sessionId[$ne]=null

The resulting query would become:


![](images/module-431-032.png)


This payload manipulates the query to retrieve user records where the `sessionId` is not null, potentially allowing unauthorized access.


---
## How does NoSQL Injection Work?

Let's walk through an example of how NoSQL injection works using a code snippet. Assume we have a Node.js application using MongoDB as the NoSQL database.

Here's a vulnerable code snippet that demonstrates a simple login functionality:


![](images/module-431-031.png)


In this example, the code retrieves the `username` and `password` values from the request body and performs a `findOne` query to check if there's a matching user in the `users` collection.

Now, let's consider a scenario where an attacker tries to exploit a NoSQL injection vulnerability to bypass the authentication check.


#### - Normal Authentication Request:

If a legitimate user submits the following login request:

username: alice

password: 123456

The code will execute the query as follows:


![](images/module-431-030.png)


If a matching user with the provided username and password is found, the user will be authenticated.


#### - NoSQL Injection Payload:

However, an attacker can attempt a NoSQL injection by manipulating the input values. Let's say the attacker submits the following login request:


![](images/module-431-029.png)


In this case, the code will execute the query as follows:


![](images/module-431-028.png)


Here, the attacker has injected NoSQL query operators (`$ne: null`) as the values for both the `username` and `password` fields. This payload instructs the database to find a user where the `username` and `password` are not null.

As a result, the query will match any user record in the database that has a non-null `username` and `password` field, bypassing the authentication check and potentially granting unauthorized access.


---
## Impact of NoSQL Injection

NoSQL injection can lead to a range of consequences for a web application and its underlying database, with the severity varying based on factors such as the vulnerability's nature, the attacker's intentions, and the privileges assigned to the database user. Here are some possible impacts of NoSQL injection:


#### 1. Unauthorized Data Access:

- NoSQL injection can allow an attacker to retrieve sensitive or confidential information from the database. By injecting malicious queries, an attacker may bypass authentication mechanisms, access unauthorized data, or retrieve data from other users' accounts.


#### 2. Data Manipulation or Corruption:

- NoSQL injection can enable an attacker to modify or corrupt data in the database. By injecting malicious queries or operators, an attacker can update, delete, or alter data in unintended ways, potentially leading to data loss, data corruption, or system instability.


#### 3. Denial of Service (DoS):

- In some cases, NoSQL injection attacks can cause a denial of service by overwhelming the database with malicious or resource-intensive queries. This can result in a degradation of performance or complete unavailability of the application or database.


#### 4. Privacy Breach:

- NoSQL injection attacks can compromise user privacy by exposing sensitive information. Attackers may target personally identifiable information (PII), financial data, or any other confidential data stored in the database, potentially leading to identity theft, fraud, or other privacy-related issues.


#### 5. System Compromise:

- In more severe cases, NoSQL injection can serve as an entry point for further exploitation. Attackers may leverage the injection vulnerability to execute arbitrary code, escalate their privileges, or gain control over the underlying operating system or network infrastructure.


#### 6. Financial Loss:

- NoSQL injection attacks can result in financial losses for individuals or organizations. For example, attackers may manipulate queries related to financial transactions, leading to fraudulent transactions, unauthorized fund transfers, or other financial manipulations.


It's worth emphasizing that the impact of NoSQL injection vulnerabilities can vary depending on the specific context and the sensitivity of the data at risk. To minimize the impact of NoSQL injection, it is critical to implement effective measures such as thorough input validation, query parameterization, and secure coding practices. Additionally, regularly updating and patching the underlying database software helps to address any known vulnerabilities and enhance security. These precautions collectively contribute to mitigating the potential consequences of NoSQL injection attacks.


---
## Prevention Methods for Expression Language Injection

To prevent NoSQL injection vulnerabilities, consider implementing the following security measures:


#### Input Validation and Sanitization:

- Implement strict input validation and sanitization routines to ensure that user-supplied data is properly validated, and any malicious input is detected and sanitized before being used in NoSQL queries.


#### Parameterized Queries:

- Utilize parameterized queries or prepared statements provided by the NoSQL database framework or library you are using. Parameterization ensures that user input is treated as data and separate from the query structure, mitigating the risk of injection attacks.


#### Least Privilege Principle:

- Follow the principle of least privilege for database user accounts. Assign the minimum necessary privileges to application database accounts to limit the potential impact of an injection attack.


#### Role-Based Access Control (RBAC):

- Implement RBAC mechanisms to control access and permissions for different database users. Ensure that each user has appropriate access rights based on their roles and responsibilities, limiting the attack surface for potential injection attacks.


#### Input Validation on the Server and Client Side:

- Perform input validation both on the server side (where the application processes the request) and on the client side (using JavaScript or other client-side validation mechanisms) to provide an additional layer of defense against injection attacks.

By implementing these preventive measures, you can significantly reduce the risk of NoSQL injection vulnerabilities and enhance the overall security of your web application.


---
## Detecting Expression Language Injection Attacks

To detect NoSQL injection attacks in an access.log file, you should look for specific patterns or indicators that may suggest malicious injection attempts. Here are some crucial things to consider when analyzing the access.log file for NoSQL injection attacks:


#### Unusual Query Structures:

- Look for query structures in the access.log file that deviate from the normal patterns seen in legitimate requests. NoSQL injection attempts may involve unusual operators, logical conditions, or unexpected query structures.


#### Suspicious Characters:

- Identify suspicious characters or character sequences that can be indicative of injection attempts. Commonly used characters in NoSQL injection attacks include single quotes (`'`), double quotes (``), dollar signs (`$`), ampersands (`&`), and logical operators (`$gt`, `$ne`, etc.).


#### Unexpected Data Flow:

- Examine the data flow within the log entries. Unusual data flow, such as unexpected concatenation of user input into query strings, can indicate attempts to manipulate or inject malicious queries.


#### Abnormal Input Length:

- Pay attention to excessively long or unusually short input values within the log entries. An abnormally long input value could be an attempt to exploit the system, while a short value might indicate an attempt to bypass input validation checks.


#### Error Responses:

- Check for error responses in the access.log file. NoSQL injection attempts may generate error messages or status codes indicating a failed or malformed query execution.


#### Repeated or Unusual Requests:

- Look for repeated or unusual requests involving query parameters or values that are not commonly seen in legitimate usage. Multiple requests with different query parameters or attempts to access restricted endpoints can be red flags for injection attempts.


#### Unexpected Query Results:

- Analyze the results or responses generated by the queries in the log entries. Inconsistent or unexpected query results, such as missing data or unusual data retrieval, could indicate successful NoSQL injection attacks.


#### Outliers and Anomalies:

- Identify outliers and anomalies in the access.log file. These may include a high volume of requests, excessive use of wildcard characters, unusual HTTP methods, or unusual user-agents. Such anomalies can be indications of injection attempts.


![](images/module-431-027.png)


In this example, the third log entry contains a potential NoSQL injection payload (category=electronics&sort[$ne]=null). The [$ne] operator in MongoDB is used for the "not equal" comparison, and this payload attempts to bypass a query condition by checking if the sort parameter is not equal to null. Such a payload can potentially exploit a vulnerability in the application code if input validation and query sanitization are not implemented properly.

To detect NoSQL injection attacks based on access logs, it's important to look for suspicious query parameters or values that involve NoSQL-specific operators or syntax. However, accurately identifying NoSQL injection attacks solely based on access logs can be challenging. Implementing robust security measures like input validation, parameterization, and secure coding practices is essential for preventing and mitigating NoSQL injection vulnerabilities in MongoDB and other NoSQL databases.

Regex pattern that can help detect potential NoSQL injection attempts in an access.log file:

(?:\b|["'`])(?i)(?:[^\s]`?(?:\$where|\$regex|\$eq|\$gt|\$gte|\$lt|\$lte|\$ne|\$in|\$nin)[^\s]`?\s`(?:[=:])|(?:(?:\s+or|\|\||&&)\s`\{.`\}\s`))+.*


#### Explanation of the regex pattern:

- `(?:\b|["'`])`: Matches either a word boundary or a single quote (`'`), double quote (``), or backtick (```) to capture the start of a potential injection attempt.

- `(?i)`: Enables case-insensitive matching.

- `(?:[^\s]`?(?:\$where|\$regex|\$eq|\$gt|\$gte|\$lt|\$lte|\$ne|\$in|\$nin)[^\s]`?\s*(?:[=:])`: Matches NoSQL-specific keywords such as `$where`, `$regex`, `$eq`, `$gt`, `$gte`, `$lt`, `$lte`, `$ne`, `$in`, `$nin`, followed by optional characters and an assignment operator (`=` or `:`).

- `(?:(?:\s+or|\|\||&&)\s`\{.`\}\s*)`: Matches logical operators (`or`, `||`, `&&`) followed by a JSON-like object within curly braces (`{}`), indicating potential injection attempts.

- `.+`: Matches the rest of the line (i.e., the entire log entry).

This regex pattern aims to detect common NoSQL injection techniques by looking for specific keywords and operators commonly used in NoSQL databases.

Please note that while this regex pattern provides a more generic approach, it may also produce false positives in certain scenarios. It's essential to validate and verify any flagged entries manually or by using additional security measures to ensure accurate detection of NoSQL injection attempts.


In conclusion, detecting NoSQL injection attacks is crucial for maintaining the security and integrity of web applications that utilize NoSQL databases. By understanding the techniques and indicators of NoSQL injection, you can enhance your ability to identify and mitigate such vulnerabilities.

In this training, we explored the concept of NoSQL injection, which involves malicious exploitation of input validation flaws in NoSQL queries. We compared it to SQL injection and highlighted the differences in attack vectors and prevention techniques.

To effectively detect NoSQL injection attacks, it's important to focus on several key aspects. These include analyzing query structures, identifying suspicious characters or sequences, monitoring data flow, detecting abnormal input lengths, observing error responses, and looking for repeated or unusual requests.

While analyzing the access.log file can provide valuable insights, it may not directly reveal the specific NoSQL injection payload. However, by paying attention to abnormal patterns, unusual query structures, and unexpected results, you can identify potential NoSQL injection attempts.

Implementing preventive measures, such as input validation, parameterization of queries, and secure coding practices, is essential to minimize the risk of NoSQL injection attacks. Additionally, regular security audits, vulnerability scanning, and penetration testing can help identify and address any vulnerabilities in your application's defense against NoSQL injection.

By remaining vigilant, staying up to date with the latest security practices, and leveraging appropriate detection techniques, you can effectively safeguard your web applications against NoSQL injection attacks, protecting sensitive data and ensuring a secure user experience.


