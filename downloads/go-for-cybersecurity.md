<!-- htb-academy-module: 414 -->

# Brute Force Detection
---

In this scenario, we receive an authentication log. We suspect that there was a brute force attempt. Instead of looking through the whole logs (which would take quite some time), we have decided to write a small go script that will help in our task. First we need to monitor our logs to observe some patterns in our log sample which will help us detect failed login attempts.


![](images/module-414-006.png)


We observe that for ssh authentication failure the log includes `sshd`and`Failed password for <username> from <ip>`”. We will now declare a struct that would handle our information. We need to store the attackers IP and port, the target username and the number of failures. Our struct will look something like this.


![](images/module-414-005.png)


We will also save the strings in `sshd`and `Failed password` in a constant. We will also set our threshold to be 10.


![](images/module-414-004.png)


Now, we will create a function that will retrieve the necessary value from the logfile. We will work on each log line. Our algorithm will be like this:

1. Check if the string `sshd`and `Failed password`exists. If it exists, go to step 2, otherwise, return.
2. Split the string with `for`. The reason we do this is because we only want the information after the `for` string, That being said, we can however not do this, and go with different logic if we want, but this is the logic that we chose for now.
3. Check if the result of split has less than 2 values, otherwise go to step 4.
4. On the second element, split with space string i.e. “ ”.
5. If resulting slice is less than 6 return, otherwise go to step 6.
6. Retrieve element 3 (IP), 1 (username) and 5 (source port).
7. Return the information.

Our function that parses the log will look like this.


![](images/module-414-003.png)


Now we need to write up an algorithm that would read from the logfile. The algorithm here is pretty simple:

1. Create a map that will map IP address to the login failure info.
2. Open file and start reading it.
3. If end of file is reached stop reading.
4. Parse the log, if IP was already present increase the login failure count, else add a new entry.
5. Finally check the failure attempt with the threshold set.


![](images/module-414-002.png)


Now lets write a simple main function. The program will take log sample file as an argument.


![](images/module-414-001.png)


To run the program

```shell
go build
./ssh_brute_detect sample.log
```


# Detect Suspicious IPs in PCAP
---

There will be times like such as “digital forensics analysis”, when an analysts will have to look into a PCAP file and observe the network traffic. This can be quite time consuming, depending on the amount of traffic in the file. Luckily, many programming languages offer libraries that we can use to parse a PCAP file, combining this with other functionalities of the programming language, one could automate a lot of analysis procedures. In this scenario, we will look at all the packets, and check if the IP address has had records in virustotal API.

We will be using the github.com/google/gopacket packet to parse the PCAP.


![](images/module-414-012.png)


1. Here we open the pcap file,
2. Calling the NewPacketSource() will return a new channel,
3. Looping over the channel, will give a packet structure representing each individual packets,
4. Here we retrieve the source and destination IP, and use net.ParseIP to get a net.IP structure, which will make checking for private IP addresses easier,
5. If ip address is not a private one then append it to the part that we are going to check in the final,


![](images/module-414-011.png)


FeedResponse struct will hold the response from VirusTotal API.


![](images/module-414-010.png)


![](images/module-414-009.png)


The steps carried out in lookup() function are as following:

1. Loop through the slice of IPs passed in the function,
2. Set the maximum number of retried to 4,
3. Start an infinite loop, decrease the maxRetries by 1, since we are starting our first query,
4. Build a VirusTotal API query url for lookup,
5. Craft a request, set “x-apikey” header with the token value,
6. Perform the request, with timeout of 10 seconds,
7. If the response code is 204, this means that the program has reached its query limit, if so it will sleep for 1 minute, and try again,
8. Unmarshal the response from VirusTotal,
9. If the malicious count field is greater than 0, print the IP address.


![](images/module-414-008.png)


The main function is relatively simple. It just checks if the number of argument is less than 2, if so it exists. If the condition is matched, main calls the ReadPacket() function.

Output:


![](images/module-414-007.png)


As you can see in the output, the IP addresses that was listed as malicious in VirusTotal, with their respective malicious count is printed.


# Automated Dynamic Malware Analysis
---

During your day to day task as a SOC analyst/Incident responder, you are supposed to find suspicious files. There are many ways to check whether a file is suspicious or not. You could simply upload a sample to VirusTotal. While it is effective, there might be times where you might need to do some further digging and you could start analyzing the malware yourself. Another option is that you could run the malware in a sandbox like cuckoo or Hybrid-Analysis, and use that report to generate a IOC, or further your analysis. This project will focus on writing a golang project, that will automatically upload a sample to Hybrid-Analysis, wait for the analysis to finish and then finally dump the report on the terminal.

This project started being bigger than expected, so writing all of the code in a single package did not seem efficient. Code related to sample submission to Hybrid-Analysis is in the package/folder hybrid. The file “analysis.go” has the code for sample submission to Hybrid-Analysis.

Some steps that might help you before looking at the code

1. Hybrid analysis API documentation is in [https://www.Hybrid-Analysis.com/docs/api/v2](https://www.hybrid-analysis.com/docs/api/v2)
2. If you want to write your own code, create an API key.


![](images/module-414-020.png)


1. Is the API URL that we will use to submit file for analysis?
2. Field`AnalyzeFileType` will hold the response from hybrid analysis.


![](images/module-414-019.png)


1. Here we craft the request, and add the necessary headers. The apiKey should be added in the `“api-key”`header. We do need to add the “`user-agent: Falcon Sandbox`”header for Hybrid-Analysis to respond to us.
2. Here, we open the sample file provided as argument.
3. We read the contents of file.
4. The code then adds the data in multi-part form structure we can use to send it to the HTTP POST request.
5. We add any of the necessary fields sent as argument in the form data.
6. Actually performing the request.
7. Unmarshalling the response and returning it back to user.


![](images/module-414-018.png)


1. Crafting the request.
2. The URI has to be dynamically generated depending on the jobID.
3. The rest of the code does basic stuff, performs a request and marshalls a response.

The code to get report state is pretty similar as well, so no need to explain in detail.


![](images/module-414-017.png)


Our main.go will look like this


![](images/module-414-016.png)


1. Setting up command line flags so that we can retrieve API keys and file for submission via command line flags.
2. If either of the cli flags were not provided, exit.
3. Call the AnalyzeFile functions.
4. Until we receive “SUCCESS” we will not exit the loop. We do this, because Hybrid-Analysis will take some time to fully analyze the file.
5. We call the ReportSummaryID, to retrieve the report summary of the analysis.
6. cleanJSON function, just displays the json in more human readable format.


![](images/module-414-015.png)


![](images/module-414-014.png)


1. `type_short`explains the file type.
2. `state` explains the analysis state.
3. There are a number of fields listing various hashses like md5, sha1 and more.
4. “`Av_detect`” shows AV detection percentage.
5. “`Vx_family`” displays the malware family name. In this case, this was a Emotet malware.
6. `“threat_score”`showsthegiven threat score for the sample submitted
7. “`classification_tags`” shows the classification of the malware.
8. “`Hosts`”lists the IP address of all the hosts that the sample has communicated with.
9. “`Total_network_connections`” lists total network connections from the sample.
10. “`Total_processes`” lists the number of processes associated during the analysis.
11. “`Processes`” then starts listing information about the processes spawned.


![](images/module-414-013.jpg)


It also lists all the Mitre tactic used by the sample as shown in screenshot above.

In summary, we could conclude that the sample was identified as malicious. We can now use the `hosts`, `processes, hashes` as IOCs.

The report link can also be found online [https://www.Hybrid-Analysis.com/sample/cd13a9a774197bf84bd25a30f4cd51dbc4908138e2e008c81fc1feef881c6da7/642ef76032a252791d028e77](https://www.hybrid-analysis.com/sample/cd13a9a774197bf84bd25a30f4cd51dbc4908138e2e008c81fc1feef881c6da7/642ef76032a252791d028e77).


# Phishing Detection
---

Phishing is a common attack vector used by criminals. There may be times where you might be asked to look at the

eml

file contents and check for its validity. There are many tools which can parse the

eml

files and help us in this process. That being said, having a script that can automatically do some of our tasks will aid us a lot in this task. We will be doing exactly that in this project. The program won’t include whole analysis process, but will go through a couple of analysis process listed below:

1. Check for common suspicious words in the email subject and the body.
2. Validate sender’s email address.

Let's look at the code.


![](images/module-414-025.jpg)


We have 2 important variables in `bodySubjectContents.go,`suspiciousSubjectLine and suspicousBody, both contain suspicious words that you might find in the email subject and email body respectively.


![](images/module-414-024.jpg)


The function `checkForSuspiciousWords` takes a point to `*eml.Message` and returns suspicious words that were found in the email subject or body, and also return whether value was matched or not.

1. It first creates a slice that will hold all the suspicious words that was discovered in our email.
2. Converting `email.Body` to lower case.
3. Loop through all suspicious words for email body. Converting each word to lower case. Check if the word is present in the email body, if so set it to true and append the word to slice.
4. Repeat the same steps for`email.Subject`.


![](images/module-414-023.jpg)


The summary flow of `CheckSenderValidity` is:

1. Get sender's email address and retrieve the domain name from it,
2. Loop through all of the email headers, retrieve the “Received” header, and check if domain name matches,
3. If it does not match, we alert that the email address might be spoofed,
4. Retrieve “reply-to” header,
5. If replyEmail and sender email are different, we will alert. Note that this might lead to false positive, because this might be true for benign cases as well, but we will flag for our case anyways.


![](images/module-414-022.jpg)


The summary flow of main function is as follows:

1. Check if the number of argument is less than 2, if it is exit,
2. Read the eml file passed as second argument in the command line,
3. Parsing the raw eml file contents,
4. Processing the raw eml into a defined structure i.e. `eml.Message` (defined by the eml package),
5. Call `checkForSuspiciousWords` to check for suspicious words,
6. Call `CheckSenderValidity` to check for validate validity of sender's information,


![](images/module-414-021.jpg)


Above is a sample output of running program. As you can see, any suspicious words are printed, domain senders info validity is also flagged.


# Suspicious Windows Process Detection
---

In this module, we will automate our hunting for abnormalities in Windows processes. Scripting is especially helpful in these types of cases because we can customize our own vision of what normal and abnormal situations are, since normal baseline activities might be different between different organizations. In the context of this project, suspicious process are any native Windows process that diverts from normal behavior of that process. We have to consider two baselines here; the image base path and the number of running processes. We will be looking into two native Windows processes,

csrss.exe

and

wininit.exe.

The key points here we will be focusing on:

1. Check if base image path for `csrss.exe` is normal,
2. Check if the number of wininit.exe process is greater than normal,
3. Check if the base image path for wininit.exe is normal.

NOTE: We are using a sample Windows log file dump in JSON format.

Lets look at the code:


![](images/module-414-031.jpg)


The beginning of abnormal.go holds so information as variable, and type definition for unmarshalling the logs.


![](images/module-414-030.jpg)


1. Unmarshall the logs into our defined structure,
2. Check if the log line is associated with `csrss.exe`,
3. Check if the `csrss.exe` was launched from a legitimate path, if not throw an alert.

Here, we are trying to detect any malicious processes that have evaded normal detection schemes and trying to mask itself as `csrss.exe.`An attacker might install a malware and run it with the name `csrss.exe`, however it is highly unlikely that the attacker has run the program from `system32`directory, because the attacker would have to replace the original `csrss.exe`(which is very important for Windows to function) file and would also have required admin privileges. Thus, the malware would have to run from another directory, allowing us to detect such process.


![](images/module-414-029.jpg)


1. wininitPID, will hold the PID when wininit.exe was first encountered.
2. Unmarshall the logs,
3. Check if the log line is associated with `wininit.exe`,
4. Check if pid was already stored, if not initialize the PID value,
5. If the PID was already added, compare it with the new PID, if it's not the same, alert since there is supposed to be only one instance of the wininit.exe that should be running.
6. Obtain the image path,
7. If it is not the default path, send an alert as well.


![](images/module-414-028.jpg)


1. Open the log source file,
2. Create a new bufio.NewScanner to scan the file. Using bufio. The reader helps detecting some issues since it would read incomplete lines at times. This was most likely due to the fact that there were ‘\n’ characters inside the logs itself,
3. Reading through all the log lines and calling the functions to detect abnormalities.


![](images/module-414-027.jpg)


The main function is pretty similar to every other main function. It just checks to see if number of arguments is enough, if so call the function to parse the log files.


![](images/module-414-026.jpg)


In the same output:

1. Unusual path for `csrss.exe` was detected,
2. Multiple running instance of wininit.exe was detected.

Automating can improve detection of abnormal behaviors very easily. We have implemented basic techniques for detection of suspicious processes and there are many other techniques that can be implemented. Further improvements could be querying a SIEM directly, and writing an engine of some sort and defining baseline behavior in configuration files.


