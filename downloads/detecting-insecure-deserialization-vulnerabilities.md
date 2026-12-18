<!-- htb-academy-module: 459 -->

# Introduction to Insecure Deserialization
---

In the modern-day digital age, internet applications are the backbone of our online reviews. From online shopping to social media and financial transactions, we depend on those packages for nearly the whole thing. However, with high-quality functionality comes super obligation, and the protection of these net applications is of paramount significance. Among the much less-talked-approximately however rather critical vulnerabilities is one called "insecure deserialization."

At first look, "deserialization" won't ring any alarm bells or grasp headlines like famous safety threats along with SQL Injection or phishing. Yet, it's a covert approach that malicious actors are increasingly more exploiting to infiltrate net packages, regularly without being detected till it is too late.

In this schooling session, we'll shine a mild on the arena of insecure deserialization, unraveling its complexities, and explaining why it merits your on the spot interest.

But it is not all about gloom and doom. We'll additionally offer sensible recommendations on spotting and addressing insecure deserialization troubles, giving your Security Operations Center (SOC) crew the insights and equipment they need to shield your net packages correctly.


# What is Deserialization?
---

Serialization and deserialization are processes used in computer science and software development to convert complex data structures or objects into a format that can be easily stored, transmitted, or reconstructed later. These processes are particularly important when data needs to be passed between different parts of a program or across a network. Here's an explanation of serialization and deserialization:


---
## Serialization

Serialization is the process of converting a data structure or object in memory into a linear format that can be easily stored in a file or transmitted over a network. This linear format is typically a sequence of bytes or a text-based representation like JSON or XML. Serialization allows you to save the state of an object so that it can be reconstructed later. The primary purposes of serialization include:

1. Data Persistence: Saving an object's state to a file or a database so that it can be retrieved and used at a later time.
2. Data Transmission: Sending an object across a network to another application or system.
3. Cross-Language Communication: Facilitating communication between programs written in different programming languages.

Common use cases for serialization include saving user preferences in an application, storing game progress, and transmitting data between a client and server in web applications.


---
## Deserialization

Deserialization is the reverse process of serialization. It involves taking the serialized data (e.g., a byte stream or JSON string) and reconstructing the original data structure or object in memory. In essence, deserialization is about turning data back into a usable form. The main purposes of deserialization are:


`1. Data Retrieval:` Loading data that was previously serialized, allowing it to be used within an application.


`2. Data Processing:` Processing data received over a network or from external storage and converting it into an internal data structure that an application can work with.


`3. Cross-Language Communication:` Converting data received from other systems or languages into a format that can be used by the local application.


#### Example 1:

Consider a simple example in Python where you have a Python dictionary representing a person's information:

```python
person_data = {'name': 'John', 'age': 30, 'city': 'New York'}
```

If you want to save this data to a file or send it over a network, you can serialize it into a JSON string:

```python
import json
serialized_data = json.dumps(person_data)
```

Now, “serialized_data” contains the JSON representation of the dictionary, which can be easily stored or transmitted.

To use the data again, you can deserialize it:

```python
deserialized_data = json.loads(serialized_data)
```

Now, “deserialized_data” is a Python dictionary that can be manipulated and used within your program.

Here's another real-world example of using serialization and deserialization in a Python web application to manage user sessions using Flask and the pickle library.

`Note that while this example demonstrates serialization and deserialization, it's important to understand that using pickle for session management can be risky in a production environment due to its security implications. Insecure deserialization vulnerabilities can arise if not used carefully.`

```python
# Import necessary libraries
from flask import Flask, request, jsonify
import pickle

# Create a Flask web application
app = Flask(__name__)

# Define a dictionary to simulate user sessions (for demonstration purposes)
user_sessions = {}

# Endpoint for user login
@app.route('/login', methods=['POST'])
def login():
    user_id = request.form.get('user_id')
    username = request.form.get('username')

    # Create a user session object
    user_session = {
        'user_id': user_id,
        'username': username
    }

    # Serialize the user session object using pickle
    serialized_session = pickle.dumps(user_session)

    # Store the serialized session in a dictionary (simulating session storage)
    user_sessions[user_id] = serialized_session

    return jsonify({'message': 'Login successful'})

# Endpoint to get user details (requires authentication)
@app.route('/user_details/', methods=['GET'])
def user_details(user_id):
    # Check if the user is authenticated
    if user_id not in user_sessions:
        return jsonify({'error': 'Authentication failed'}), 401

    # Deserialize the user session object using pickle
    serialized_session = user_sessions[user_id]
    user_session = pickle.loads(serialized_session)

    return jsonify({'user_id': user_session['user_id'], 'username': user_session['username']})

if __name__ == '__main__':
    app.run(debug=True)
```

In this example:

We create a Flask web application.

A dictionary (user_sessions) simulates user sessions for demonstration purposes.

The /login endpoint simulates user authentication and creates a user session object.

The user session object is serialized using the pickle library and stored in the user_sessions dictionary.

The /user_details/<user_id> endpoint requires authentication, and if the user is authenticated, it deserializes the user session object using pickle to retrieve user details.

Serialization and deserialization are fundamental processes in software development, enabling data to be efficiently shared and stored across different systems and languages. However, it's essential to implement these processes securely to prevent vulnerabilities like insecure deserialization.


# How Insecure Deserialization Works?
---

Insecure deserialization is a security vulnerability that occurs when an application blindly trusts and processes serialized data from an untrusted source without proper validation or sanitization. This can lead to a range of security issues, including remote code execution, data tampering, and denial of service attacks. To understand how insecure deserialization works, let's break it down with an example using Python code.

Suppose that you have a Python application that uses the `pickle` module for serializing and deserializing objects. The `pickle` module in Python allows you to serialize Python objects into a binary format and deserialize them back into objects.


#### Example

Let's create a simple example where an attacker can exploit insecure deserialization to execute arbitrary code:

```python
import pickle

# Define a malicious class with a __reduce__ method to execute code
class Malicious:
    def __reduce__(self):
        import os
        return (os.system, ("echo Insecure Deserialization Exploited!",))

# Create an instance of the malicious class
malicious_instance = Malicious()

# Serialize the malicious instance
malicious_payload = pickle.dumps(malicious_instance)

# Deserialize the malicious payload
data = pickle.loads(malicious_payload)

# This will execute arbitrary code
data
```

In this example:

We define a Malicious class with a __reduce__ method that specifies the code to execute when deserialized. In this case, it runs the shell command echo Insecure Deserialization Exploited!.

We create an instance of the Malicious class.

We serialize the instance using pickle.dumps().

We deserialize the payload using pickle.loads(), which executes the code specified in the __reduce__ method.

Insecure deserialization can also be a risk in web applications when they handle serialized data from user inputs or external sources. Here's an example of an insecure deserialization vulnerability in a Python web application using the Flask framework:

```python
from flask import Flask, request
import pickle

app = Flask(__name__)

# Define a simple class that will be serialized and deserialized
class UserData:
    def __reduce__(self):
        import os
        return (os.system, ("echo Insecure Deserialization Exploited!",))

@app.route('/load_data', methods=['POST'])
def load_data():
    serialized_data = request.form['data']

    try:
        data = pickle.loads(serialized_data.encode('latin1'))
    except Exception as e:
        return f"Error: {str(e)}"

    return f"Deserialized data: {data}"

if __name__ == '__main__':
    app.run()
```

In this example:

1. We create a Flask web application with a single route, `/load_data`, which accepts a POST request containing serialized data.
2. We define a simple `UserData` class with a `__reduce__` method. The `__reduce__` method is used by Python's `pickle` module to determine how to recreate an object during deserialization. In this case, we're using it to execute the `os.system` function to run a shell command (`echo Insecure Deserialization Exploited!`) when the object is deserialized.
3. In the `/load_data` route, we deserialize the data received in the POST request using `pickle.loads()`. If the deserialization is successful, it will execute the arbitrary shell command, which is a security vulnerability.

To exploit this vulnerability, an attacker would send a POST request to the `/load_data` route with a malicious serialized payload. For example:

```shell
curl -X POST http://localhost:5000/load_data -d "data="
```


#### How to Prevent?

Preventing insecure deserialization vulnerabilities is crucial for maintaining the security of your application. Here are some best practices to help you prevent insecure deserialization:


#### Avoid Deserializing Untrusted Data

The most effective way to prevent insecure deserialization is to avoid deserializing data from untrusted sources altogether. If you don't have control over the data source, don't deserialize it. Instead, use safer serialization formats like JSON or XML for interchanging data.


#### Validate and Sanitize Inputs

If you must deserialize data from potentially untrusted sources, validate and sanitize the input data thoroughly before deserialization. Ensure that the data conforms to expected formats and doesn't contain unexpected or malicious content.


#### Use Safe Serialization Formats

Choose serialization formats that are less prone to security risks. JSON, XML, and similar formats are generally safer than more complex and powerful serialization formats like Python's `pickle` or Java's `Serializable`.


#### Implement Object Whitelisting

If your deserialization process allows you to specify a whitelist of allowed classes or types, use it. This restricts the deserialization process to only accept specified classes, reducing the risk of arbitrary code execution.


#### Implement Object Blacklisting (if necessary)

In addition to whitelisting, consider implementing object blacklisting to explicitly disallow certain classes or types from being deserialized. This provides an additional layer of security.


#### Use Secure Serialization Libraries

If possible, use serialization libraries that include security features. Some libraries provide options to enable or disable certain deserialization behaviors, which can help you control the process more effectively.


#### Enforce Proper Access Controls

Ensure that only authorized users or processes can perform deserialization operations. Implement proper access controls and authentication mechanisms to restrict access to sensitive parts of your application.


#### Regularly Update Libraries and Dependencies

Keep your serialization libraries and dependencies up to date to benefit from security patches and improvements. Vulnerabilities in these libraries can be exploited to bypass security measures.


#### Logging and Monitoring

Implement comprehensive logging and monitoring to detect any suspicious or unexpected deserialization activity. Monitor logs for unusual deserialization requests or exceptions.


#### Use Web Application Firewalls (WAFs)

Consider using Web Application Firewalls that can help detect and block malicious deserialization attempts at the network level.

By following these best practices, you can significantly reduce the risk of insecure deserialization vulnerabilities in your applications and help ensure the security of your data and systems.


---
## Am I Vulnerable?

To ascertain if your application is vulnerable, you should consider whether it deserializes manipulated or hostile objects provided by attackers. This can lead to two primary types of attacks:

Attacks related to object and data structures: In these cases, attackers can alter the application's logic or achieve arbitrary remote code execution if the application uses classes that can change behavior during or after deserialization.

Typical data tampering attacks: This includes access-control-related attacks where existing data structures are manipulated, even though the content is changed.

Identifying insecure deserialization may require a combination of White-Box and Black-Box testing.

For example, let's examine an access-control-related attack to better understand it:

Suppose a PHP forum employs PHP object serialization to store a "super" cookie containing the user's user ID, role, password hash, and other states:


#### Regular User Cookie:

```txt
a:4:{i:0;i:132;i:1;s:7:"Mallory";i:2;s:4:"user"; i:3;s:32:"b6a8b3bea87fe0e05022f8f3c88bc960";}
```

An attacker modifies the serialized object to grant themselves admin privileges:


#### Admin's Super Cookie:

```txt
a:4:{i:0;i:1;i:1;s:5:"Alice";i:2;s:5:"admin"; i:3;s:32:"b6a8b3bea87fe0e05022f8f3c88bc960";}
```

If the application deserializes the modified object, the attacker could elevate to an "admin" role, bypassing access control due to the vulnerable PHP object serialization.


---
## Identifying Insecure Deserialization in Common Programming Languages

PHP, Python, Java, .NET: WhiteBox & BlackBox Testing:


#### For PHP:

- Examine the use of the unserialize() function and how external parameters are accepted.


#### For Python:

- Look for uses of pickle/c_pickle/_pickle with load/loads.

- Be cautious of PyYAML with load.

- Be wary of jsonpickle with encode or store methods.


#### For Java:

- Watch out for XMLDecoder with external user-defined parameters.

- Be cautious of XStream with fromXML method (especially XStream versions <= v1.46).

- Check for ObjectInputStream with readObject.

- Examine uses of readObject, readObjectNoData, readResolve, or readExternal.

- Be cautious of ObjectInputStream.readUnshared.

- Be mindful of classes marked as Serializable.


#### For .NET C#:

- Search for terms like TypeNameHandling and JavaScriptTypeResolver in your source code.

- Look for any serializers where the type is set by a user-controlled variable.


#### For All Languages:

- If the transmitted data ends with a dot (.), it may indicate serialization.

- In Java, look for Hex patterns like AC ED 00 05 or Base64 content starting with "rO0" or an HTTP response's Content-type header set to "application/x-java-serialized-object."


In summary, identifying insecure deserialization vulnerabilities involves understanding your application's behavior, inspecting code for potentially risky functions and libraries, and analyzing data patterns during BlackBox testing to detect potential serialization.

In summary, insecure deserialization occurs when an application blindly trusts and processes serialized data from untrusted sources, allowing attackers to execute arbitrary code or perform other malicious actions. It is essential to validate, sanitize, and limit deserialization operations to trusted data sources to mitigate this security risk.


---
## What should I do as a SOC Engineer?

As a SOC (Security Operations Center) Analyst, you can follow the following steps to detect Insecure Deserialization:


`Log Monitoring:` Monitor logs from systems and applications to identify potential Insecure Deserialization events. Logs are often used to detect cybersecurity incidents.


`SIEM Tools:` Security Information and Event Management (SIEM) tools can be valuable for monitoring and analyzing Insecure Deserialization events. SIEM tools can automatically detect and report unusual or suspicious activities.


`Anomaly Detection:` Tracking anomalies is essential for detecting potential Insecure Deserialization events. Observing anomalies such as unexpected large data transfers or abnormal behavior in applications is crucial.


`Input Validation:` Carefully control and validate inputs in applications to handle them securely. Proper input validation can help prevent Insecure Deserialization attacks by reducing potential attack vectors.


`Authentication and Authorization Controls:` Allow only authorized users and processes to perform serialization and deserialization operations. This is a critical part of preventing Insecure Deserialization attacks.


`Security Testing:` Conduct regular security scans and penetration tests on your applications and systems to identify and mitigate Insecure Deserialization vulnerabilities. Use both manual and automated security testing techniques.


`Security Education:` Educate users and developers within the organization about the risks associated with Insecure Deserialization. Informed users are more likely to recognize and report such attacks.


`Malicious Deserialization Detection Rules:` Add custom rules or signatures to your SIEM or security monitoring systems to detect potential Insecure Deserialization events.


`Monitoring Data Flows:` Pay particular attention to external network traffic, especially when monitoring for potential Insecure Deserialization attacks. Monitoring external data flows can help you detect attacks more quickly.

Detecting Insecure Deserialization can strengthen your organization's security measures and help mitigate potential security vulnerabilities. Therefore, it is important to follow these steps to detect and prevent this type of threat.

Here's the example of how to add custom rules or signatures to SIEM or security monitoring systems to detect potential Insecure Deserialization using a Java application scenario:


#### Scenario:

Let's say an organization has a Java application that serializes and stores objects containing user's personal information. Attackers are attempting to access personal information by exploiting serialization processes in this application, which is a typical example of Insecure Deserialization.


#### Step 1: Identifying Insecure Deserialization

First, we need to identify Insecure Deserialization processes or suspicious patterns associated with it. In this scenario, let's identify a couple of patterns that attackers use:

- Example 1: Attackers use the `evilData` expression at the beginning of serialized objects when sending them.

- Example 2: Attackers send serialized objects with a much larger length than usual.


#### Step 2: Creating Insecure Deserialization Signatures

In this step, we create custom Insecure Deserialization signatures based on the patterns identified above. For example, here's a signature for Example 1:

- Signature 1: Detect serialized objects containing the `evilData` expression.


#### Step 3: Adding Rules or Signatures

In your SIEM or security monitoring system, add a rule based on this custom Insecure Deserialization signature. For instance, create a rule that monitors serialized objects coming from a Java application:

- Rule 1: Generate an alert when a serialized object containing the `evilData` expression is detected.


#### Step 4: Setting Threshold Values

To limit false positives, you can set threshold values for these rules. For example, configure the rule to trigger an alert only if the same alert is generated a certain number of times from the same source within a specific time frame.


#### Step 5: Testing and Monitoring the Rule

Test the rule you've created and start monitoring it in a live environment. Regularly check if the rule is functioning correctly and if there are any false-positive alerts.

This example demonstrates how to add a custom rule or signature to detect potential Insecure Deserialization in a SIEM or security monitoring system using a Java application scenario. However, real-world rules and signatures are often more complex and tailored to the specific needs of your organization.


#### Example 2


`Exception handling` can be a valuable tool to detect and respond to possible Insecure Deserialization attacks in a Java application. By carefully handling exceptions during deserialization processes, you can identify abnormal or suspicious behavior that may indicate an attack. Here are some exception-related techniques and examples of exceptions that could indicate Insecure Deserialization attacks:


`ClassNotFoundException`:

- Exception Description: This exception occurs when a class specified in the serialized data cannot be found or loaded by the Java runtime.

- Possible Attack Scenario: Attackers might tamper with serialized data to include references to non-existent or malicious classes.

- Detection Strategy: Log instances of ClassNotFoundException during deserialization and investigate the source of the serialized data.

```java
try {
    // Deserialize the object
    ObjectInputStream in = new ObjectInputStream(inputStream);
    Object obj = in.readObject();
} catch (ClassNotFoundException e) {
    // Handle the exception and log it
    // This may indicate a potential Insecure Deserialization attack
    e.printStackTrace();
}
```


`InvalidClassException`:

- Exception Description: This exception occurs when the class of the serialized object does not match the expected class on the deserialization side.

- Possible Attack Scenario: Attackers may attempt to provide manipulated or malicious serialized data to exploit this inconsistency.

- Detection Strategy: Log instances of InvalidClassException during deserialization and investigate the source and content of the serialized data.

```java
try {
    // Deserialize the object
    ObjectInputStream in = new ObjectInputStream(inputStream);
    Object obj = in.readObject();
} catch (InvalidClassException e) {
    // Handle the exception and log it
    // This may indicate a potential Insecure Deserialization attack
    e.printStackTrace();
}
```


#### ClassCastException:

- Exception Description: This exception occurs when an attempt is made to cast an object to a class of which it is not an instance.

- Possible Attack Scenario: Attackers may send serialized data with manipulated object types to trigger this exception.

- Detection Strategy: Log instances of ClassCastException during deserialization and investigate the source and content of the serialized data.

```java
try {
    // Deserialize the object
    ObjectInputStream in = new ObjectInputStream(inputStream);
    Object obj = in.readObject();
    // Cast the object to the expected type
    MyCustomObject myObj = (MyCustomObject) obj;
} catch (ClassCastException e) {
    // Handle the exception and log it
    // This may indicate a potential Insecure Deserialization attack
    e.printStackTrace();
}
```


#### Exception During Custom Deserialization Methods:

- Exception Description: Custom deserialization methods (`readObject` and `readResolve`) may throw exceptions if not properly implemented.

- Possible Attack Scenario: Attackers may craft malicious serialized data to trigger exceptions in custom deserialization methods.

- Detection Strategy: Implement robust error handling in custom deserialization methods, log exceptions, and investigate unexpected behavior.

```java
private void readObject(ObjectInputStream in) throws IOException, ClassNotFoundException {
    try {
        // Custom deserialization logic
        // ...
    } catch (Exception e) {
        // Handle the exception and log it
        // This may indicate a potential Insecure Deserialization attack
        e.printStackTrace();
    }
}
```

Exception handling alone is not sufficient to prevent Insecure Deserialization attacks, but it can serve as an additional layer of defense to detect and respond to suspicious activity. Combining proper input validation, safe deserialization libraries, and security monitoring with exception handling can enhance the security of your application against such attacks.

To detect and monitor exceptions related to Insecure Deserialization attacks in a Java application, you need to implement appropriate logging and monitoring practices. Here's how you can do it:


#### 1. Logging Exception Information:

Configure your application to log exception information, especially during deserialization processes. Use a logging framework like Log4j or SLF4J to capture exception details.

Example using Log4j:

```python
import org.apache.log4j.Logger;

   // ...

   try {
       // Deserialize the object
       ObjectInputStream in = new ObjectInputStream(inputStream);
       Object obj = in.readObject();
   } catch (ClassNotFoundException | InvalidClassException | ClassCastException e) {
       // Log the exception details
       Logger logger = Logger.getLogger(MyClass.class);
       logger.error("Insecure Deserialization detected:", e);
       // Handle the exception as needed
   }
```

In the example above, exceptions related to Insecure Deserialization are logged with error-level messages, making them easier to monitor.


#### 2. Centralized Logging and Monitoring:

Use a centralized logging and monitoring system like the ELK Stack (Elasticsearch, Logstash, Kibana) or a SIEM (Security Information and Event Management) solution to aggregate and analyze logs. Configure your application to send logs to these systems.

Example using Logstash and Elasticsearch:


![](images/module-459-001.png)


This configuration sends error-level logs to Logstash, which can then forward them to Elasticsearch for indexing and analysis.


#### 3. Alerting and Thresholds:

Set up alerting mechanisms within your logging and monitoring system to notify you when a certain threshold of Insecure Deserialization-related exceptions is reached. You can configure alerts to trigger when a specific number of exceptions occur within a defined time frame.


#### 4. Correlation with Other Events:

Correlate Insecure Deserialization-related exceptions with other security events or patterns. For example, you can look for patterns where a series of deserialization exceptions occurs alongside unusual or suspicious HTTP requests.


By implementing these practices, you can monitor and detect potential Insecure Deserialization attacks in your Java application through exception handling and centralized logging and monitoring. These measures help you respond promptly to security incidents and enhance the overall security of your application.


# Understanding Common Insecure Deserialization Attacks
---


## PHP Object Injection

PHP object injection is a type of insecure deserialization attack specific to PHP applications. In this attack, attackers exploit vulnerabilities in the PHP application to inject malicious PHP objects into the application's serialized data. The impact of a successful PHP object injection can be severe, including remote code execution and data theft.


#### Example Scenario:

Suppose a web application uses user input to unserialize objects without proper validation. An attacker submits serialized data containing a malicious PHP object. When the application deserializes this data, it executes code that gives the attacker unauthorized access to sensitive data or system resources.


#### Recommendations for Securing PHP Applications:

- Validate and filter user input rigorously.

- Implement a whitelist approach to limit the classes that can be deserialized.

- Use PHP's built-in `unserialize` callback feature to define custom deserialization logic.

- Keep PHP and its libraries up to date to patch known vulnerabilities.


---
## Java Deserialization Attacks

Java deserialization vulnerabilities are a significant concern for Java-based applications. Attackers can exploit these vulnerabilities to execute arbitrary code on the server, leading to data breaches and system compromise.


#### How Java Deserialization Attacks Work

Attackers manipulate serialized Java objects to execute code when they are deserialized. They can achieve remote code execution, privilege escalation, and unauthorized data access.


#### Real-world Example

A widely known example is the Apache Struts2 vulnerability (CVE-2017-5638) where attackers exploited a deserialization flaw to execute commands remotely and compromise servers.


#### Best Practices for Securing Java Applications

- Employ strong input validation and avoid deserializing untrusted data.

- Use safer serialization formats like JSON or XML instead of Java serialization.

- Implement whitelisting to control the types of classes that can be deserialized.

- Apply security patches and updates regularly.


---
## Python Pickle Deserialization Attacks

Python applications using the `pickle` module for serialization are susceptible to pickle deserialization attacks. Attackers can inject malicious payloads into serialized data to execute arbitrary code.


#### How Python Pickle Deserialization Attacks Work

Attackers craft pickle payloads with malicious code. When the application deserializes this data using `pickle.loads()`, the code is executed, potentially leading to RCE.


#### Simulated Example

An attacker submits a serialized Python object that contains code to delete files on the server. When the object is deserialized, it carries out the file deletion.


#### Strategies for Securing Python Applications

- Avoid using `pickle` for untrusted data. Use safer serialization formats like JSON.

- Implement input validation and avoid deserializing data from untrusted sources.

- Use libraries like `marshal` for more secure deserialization.

- Regularly update Python and its libraries to patch vulnerabilities.


---
## .NET BinaryFormatter Deserialization Attacks

.NET applications using BinaryFormatter for serialization can be vulnerable to insecure deserialization attacks. Attackers can manipulate serialized data to execute malicious code on the server.


#### Challenges in .NET

In .NET, attackers can exploit vulnerabilities in BinaryFormatter to execute arbitrary code, potentially leading to RCE and data breaches.


`Real-world Example` The "MS15-004" vulnerability in Microsoft .NET Framework was an example of an insecure deserialization issue that could allow remote attackers to execute code.


#### Guidance for Securing .NET Applications

- Avoid deserializing data from untrusted sources.

- Implement input validation and use safer serialization formats like JSON or XML.

-Consider using alternative serialization libraries or custom serialization mechanisms.

- Keep .NET Framework and libraries updated to address known vulnerabilities.


---
## Ruby YAML Deserialization Attacks

Ruby applications using YAML (YAML Ain't Markup Language) for serialization and deserialization are susceptible to YAML deserialization attacks. Insecure deserialization in Ruby YAML can allow attackers to execute arbitrary code, leading to security breaches and system compromise.


#### How Ruby YAML Deserialization Attacks Work

1. YAML, a human-readable data serialization format, is often used to store and exchange data.
2. Attackers manipulate serialized YAML data to include malicious code or objects.
3. When the application deserializes this data using a YAML library like Psych or Syck, the malicious code is executed, leading to potential remote code execution (RCE).


#### Example Scenario

Suppose a Ruby application uses YAML for storing and loading configuration files. An attacker modifies the YAML configuration to include a Ruby object that, when deserialized, executes malicious code on the server. This could result in unauthorized access, data tampering, or system compromise.


#### Strategies for Securing Ruby Applications against YAML Deserialization Attacks

1. Input Validation:

- Validate and sanitize all user or external input before deserialization.

- Use a whitelist approach to specify the allowed classes for deserialization.

2. Safe YAML Parsing:

- Use the built-in Ruby YAML libraries like Psych (for Ruby 1.9 and later) or Syck (for earlier versions) with caution.

- Consider using a safer serialization format like JSON for untrusted data.

3. Alternative Serialization Libraries:

- Explore alternative serialization and deserialization libraries that provide better security features.

- Some gems like "safe_yaml" can add additional security checks when deserializing YAML.

4. Restrict Permissions:

- Ensure that the Ruby process running your application has minimal permissions on the system to mitigate the impact of potential attacks.

5. Keep Dependencies Updated:

- Regularly update Ruby and its libraries, including the YAML parser, to patch known vulnerabilities.

Here is the specific examples with payloads for each insecure deserialization attack type.


---
## PHP Object Injection

Example Payload:

```txt
O:4:"User":2:{s:8:"username";s:4:"evil";s:8:"isAdmin";b:1;}
```

Description: An attacker submits this payload, which, when deserialized, creates a "User" object with a username of "evil" and admin privileges.


---
## Java Deserialization Attacks

Example Payload:

```txt
rO0ABXNyACVqYXZhLnV0aWwuRGF0YUx1Y2Vub2dyYXBLAQATeXt4cHNyADZqYXZhLnV0aWwuSGFtc3Q7cHJpY2Vzc2Vzc2lvbi5iYXNlV2l0aE1lbnV9FhJqYXZhLmxhbmcuSW50ZWdlchLioKT3gAgYKwCAAB4cAAAAABdAAJmYWlsZWRMAAZpZGVudGlmaWVyAANvdXQABmFkbWluAANvcmcARWJzamM=
```

Description: This payload, when deserialized in a Java application, can trigger remote code execution due to the inclusion of malicious code.


---
## Python Pickle Deserialization Attacks

Example Payload

```txt
ccollections\nOrderedDict\n(p0\n((lp1\n(S'evil_key'\np2\nS'evil_value'\np3\ntp4\n(dp5\nS'__reduce__'\np6\n(cpickle\nload\n(S'cos\nsystem\np7\n(S'echo Malicious Code'\np8\ntp9\nRp10\n.'
```

Description: In Python, this payload, when unpickled, executes the `os.system("echo Malicious Code")` command.


---
## .NET BinaryFormatter Deserialization Attacks

Example Payload:

```txt
AQEAAAD/////AQAAAAAAAAAMAgAAAHN0YXJ0AQcAAAAVc2NoZW1lLkVSRgAAAAMCAAAABgMAAAAZAgAAAAMDAAD/////AAAAAAAAAAD/////AAAAAAAAAAMCAAAACQMAAAAmAwAAAAMIAAAAGAwAAAAsCAAAAEwMAAAAEAgAAAEYDAAAAHwMAAA==
```

Description: In a .NET application, this payload can trigger arbitrary code execution when deserialized due to the presence of malicious binary data.


---
## Ruby YAML Deserialization Attacks

Example Payload:

```yaml
--- !ruby/object:OpenStruct
     table:
       :instance_variable => !ruby/object:ERB {}
       :context => !ruby/object:OpenStruct
         :ivar  => malicious_code_here
```

In conclusion, our journey through the intricacies of insecure deserialization has illuminated the critical importance of understanding and mitigating this often overlooked security threat. Throughout this training, we've delved into the underlying concepts, potential vulnerabilities, and best practices for safeguarding applications against this type of attack.


# Hands-On Lab
---

Connect to the system and answer the questions.


