<!-- htb-academy-module: 384 -->

# Introduction to Network Protocols - 2
---

This part of the network training series is a continuation of the previous chapters and the previous network training must be completed in order to understand the topics in this chapter. If you have not completed the previous network training modules, you can access the relevant modules with the help of the following addresses:

In this part of the training, there is a continuation of the basic network protocols that a SOC analyst should know. We recommend that you complete the topics in this training without skipping them.


# File Transfer Protocol (FTP) - 1
---

## What is FTP Protocol?

File Transfer Protocol (FTP) is a network protocol that provides file transfer between devices.


---
## Features of FTP Protocol

- According to the OSI model, the FTP protocol is located in the 7th Layer (Application Layer).

- It uses the TCP protocol at the transport layer.

- It has a Client-Server architecture.

- Different operating systems can use it.

- For file transfer with FTP protocol, a connection must be established first.

- While establishing the FTP connection, the authentication process that provides basic security is performed using a username and password.

- FTP does not encrypt its traffic; all transmissions are in clear text, and usernames, passwords, commands, and data can be read by anyone able to perform packet capture (sniffing) on ​​the network. (Source: Wikipedia)

- Provides data representation diversity (like ASCII and EBCDIC).


---
## FTP Commands

The FTP protocol uses some commands while performing its tasks. Some of these commands are explained below:


1. `USER Command`

The USER command is the command that determines which user to connect to the FTP Server.


1. `PASS Command`

The PASS command is the command that gives the password of the user provided with the USER command for the connection to the FTP Server.


1. `HELP Command`

It is the command that provides information about the usage of commands. If used without parameters, a list of commands is displayed.


1. `PWD Command`

The PWD command is the command that shows which directory it is working on.


1. `RETR Command`

The RETR command is the command used to initiate the file transfer process.


1. `STOR Command`

It is the command used to transfer the specified file to the server.


1. `LIST Command`

It is the command that lists the names and properties of the directory and files under the current directory.


1. `QUIT Command`

It is the command that terminates the FTP connection.


You can find the detailed list of commands for the FTP protocol at the following address:

`FTP Commands`: https://en.wikipedia.org/wiki/List_of_FTP_commands


---
## FTP Server Return Codes

FTP servers transmit 3-digit return codes in response to commands from FTP clients.

An example of these return codes is in the image below:


![](images/module-384-008.png)


Each of the FTP return codes seen in the image above has a different meaning:


![](images/module-384-007.png)


You can find the detailed list of FTP Server return codes at the following address:

`List of FTP server return codes`: https://en.wikipedia.org/wiki/List_of_FTP_server_return_codes


---
## File Transfer with FTP

Transferring files using the FTP protocol is very convenient and simple. Some configurations are required to be able to transfer files. For example, the port to be used on the system where the FTP server is installed (the default FTP port TCP 21 is used in the example below) may need to have a firewall rule in the configuration on the firewall to allow incoming requests.

`Note:`The topic of firewall configuration on Windows is included in the "Windows Fundamentals" training. You can access it from the link below:

`Windows Fundamentals`: https://app.letsdefend.io/training/sections/windows-fundamentals


Since FTP protocol has client-server architecture, FTP server must be installed on the device that will send the file. Similarly, the FTP client application must be installed on the device that will receive the file. FTP server and client applications can have a wide variety of features. For example, it could be an application running on the command line, or it could be an application with a graphical user interface (GUI). Being a command line or GUI application has no direct effect on file transfer, but being a GUI can provide ease of use.

Another issue is the operating systems on which FTP server and client applications are installed. The operating system has little effect on FTP file transfer. File transfer between different operating systems can be done with FTP. You can install the appropriate FTP server or client application on whichever operating system you have.

In the example given below, "Vsftpd FTP Server(Linux - Debian11 - Command Line)" is used as FTP server and "Filezilla FTP Client(Windows - GUI)" is used as FTP Client.

First, FTP server and FTP client applications must be installed.

For the installation of "Vsftpd FTP Server", the following command can be applied via the Linux command line:


`Install Vsftpd FTP Server on Linux`: sudo apt-get install vsftpd


![](images/module-384-006.png)


The following address can be used for FTP server installation and configuration on Linux:

`Installation and Configuration FTP Server on Linux`: https://phoenixnap.com/kb/install-ftp-server-on-ubuntu-vsftpd


To install the "Filezilla FTP Client" application on Windows, the installation file can be downloaded from the address below:

`Download Filezilla FTP Client`: https://filezilla-project.org/download.php?type=client


![](images/module-384-005.png)


`Note:`Since Filezilla FTP client installation consists of simple steps with a graphical user interface, detailed information is not included in the subject.

The following address can be used for Filezilla FTP client installation on Windows:

`Install Filezilla FTP Client on Windows` : https://windows.tutorials24x7.com/blog/how-to-install-filezilla-ftp-client-on-windows-10


After the FTP Client and FTP Server installation is completed, let's set activate the "vsftpd" service of the FTP Server with the command "sudo service vsftpd start" on the Linux command line:


`Note:` The subject of managing services from the command line on Linux is included in the "Linux for Blue Team" training. You can access it from the link below:

`Linux for Blue Team`: https://app.letsdefend.io/training/sections/linux-for-blue-team


![](images/module-384-004.png)


As seen in the image above, the FTP server service has been started successfully.

Let's open the Filezilla FTP client program on the Windows machine:


![](images/module-384-003.png)


Let's enter the FTP server information in the section with the connection settings on the window seen above and provide the connection to the "Quickconnect" button.


![](images/module-384-002.png)


As seen in the image above, the connection to the FTP server has been successfully made.

Let's transfer the "message.txt" file on the connected Linux machine to the "D:\Sharing" location on the Windows machine:


![](images/module-384-001.png)


As seen in the image above, with the drag-and-drop "message.txt" file has been successfully transferred to Windows.


In this part of the training, what the FTP protocol is, its features, FTP commands, FTP server return codes, and FTP file transfer are mentioned. The next part of the training covers the continuation of the FTP protocol.


# File Transfer Protocol (FTP) - 2
---

## FTP Protocol Review with Wireshark

There are some tools with a graphical user interface (GUI) that allow network packets to be examined in detail. One of these tools is the "Wireshark" tool.

You can download the Wireshark tool from the following address:

`Wireshark:` https://www.wireshark.org/download.html


In the images below, when the network packets of the FTP protocol are examined over Wireshark, it is seen that some operations are performed. Let's examine each one of these steps.

`Note:`You can access the PCAP file for this example from the lab machine. (C:\Users\LetsDefend\Desktop\CourseFiles\ftp.pcap)

First of all, it is seen that the login to the FTP server is done:


![](images/module-384-014.png)


As can be seen in the image above, when you right-click on the first FTP packets in the pcap file and click on “Follow TCP Stream”, the commands for FTP traffic can be seen as follows:


![](images/module-384-013.png)


As seen in the image above, the login process has been successfully completed with the "letsdefend" username and "password1" password.

After the login process, the directory listing process is done with the "LIST" command:


![](images/module-384-012.png)


As can be seen in the image above, it is seen that the directory listing process is successfully completed after the "LIST" command. By moving to the next stream, the listed directories can be seen:


![](images/module-384-011.png)


As seen in the image above, the files and directories are listed successfully.


![](images/module-384-010.png)


In the next stream, it is seen that the "message.txt" file has been transferred. File transfer was completed successfully.


![](images/module-384-009.png)


The next stream shows the "message.txt" content.


In this part of the training, the FTP protocol review on Wireshark is discussed. In the next part of the training, the topic of “Secure Shell Protocol (SSH)” is discussed.


# Secure Shell Protocol (SSH)
---

## What is SSH Protocol?

SSH protocol is a remote access protocol that provides secure access to devices.


---
## Features of SSH Protocol

- According to the OSI model, the SSH protocol is in the 7th Layer (Application Layer).

- It uses the TCP protocol at the transport layer.

- It has a Client-Server architecture.

- Different operating systems can use it.

- The SSH protocol uses TCP port 22 by default.

- It is one of the protocols that is frequently preferred and provides secure remote access to devices.

- While establishing the SSH connection, the authentication process that provides basic security is performed using a username and password.

- In SSH connections, network traffic is transmitted as encrypted.


---
## Establishing an SSH Connection

Connecting to the target system remotely using the SSH protocol is quite simple. Moreover, it provides cryptographically secure communication. Some configurations are required for the SSH connection to occur. For example, the port to be used on the system where the SSH server is installed (in the example below, the default SSH port is TCP 22.) may need to have a firewall rule in the configuration on the firewall to allow incoming requests.


`Note:` The topic of firewall configuration on Windows is included in the "Windows Fundamentals" training. You can access it from the link below:

`Windows Fundamentals:`https://app.letsdefend.io/training/sections/windows-fundamentals


The following address can be used for SSH server installation and configuration on Linux:

`Installation and Configuration SSH Server on Linux:`https://linuxhint.com/enable-ssh-linux-mint/


Since SSH protocol has a client-server architecture, an SSH server must be installed on the device to be connected. Similarly, the SSH client application must be installed on the device to be connected. SSH server and client applications can have a wide variety of features. For example, it could be an application running on the command line, or it could be an application with a graphical user interface (GUI). Being a command line or GUI application has no direct effect on the connection, but being a GUI can provide ease of use.

Another issue is the operating systems on which SSH servers and client applications are installed. The operating system has little effect on the SSH connection. SSH connection can be established between different operating systems. You can install the appropriate SSH server or client application on which operating system you have.


In the example given below, "OpenSSH Server(Linux - Debian11 - Command Line)" is used as an SSH server, and "Powershell (Windows - Command Line)" is used as SSH Client.

First of all, SSH server and SSH client applications must be installed.

For the "OpenSSH Server" installation, the following command can be applied via the Linux command line:


`Install OpenSSH Server on Linux:` sudo apt install openssh-server


![](images/module-384-018.png)


The following address can be used to install an OpenSSH client on Windows:

`Install OpenSSH for Windows:`https://docs.microsoft.com/en-us/windows-server/administration/openssh/openssh_install_firstuse?tabs=gui


After the SSH Client and SSH Server are ready, let's set activate the "ssh" service of the SSH Server with the "sudo service ssh start" command on the Linux command line:


![](images/module-384-017.png)


`Note:`The subject of managing services from the command line on Linux is included in the "Linux for Blue Team" training. You can access it from the link below:

`Linux for Blue Team:` https://app.letsdefend.io/training/sections/linux-for-blue-team


![](images/module-384-016.png)


As seen in the image above, the SSH server service has been started successfully.

Let's make ssh connection via PowerShell on a Windows machine:

The command to be executed should be as follows:


`Command Format:`ssh username@SSH_Server_IP_Address


The “ssh” applied in the command indicates the application name to be run. The part before the “@” sign in the second parameter of the command shows which user account will be connected to the target system. The part after the “@” sign indicates the SSH Server IP address.


![](images/module-384-015.png)


As seen in the image above, after executing the command for the ssh connection, the password of the "letsdefend" user is requested and after the correct password is entered, the connection to the Linux command line is successfully established.

After accessing the Linux command line, it is possible to manage the system by applying many commands.


`Note:`The subject of basic commands that can be applied on the command line on Linux is included in the "Linux for Blue Team" training. You can access it from the link below:

`Linux for Blue Team:` https://app.letsdefend.io/training/sections/linux-for-blue-team


In this part of the training, what the SSH protocol is, its features, and how to establish an SSH connection are discussed. In the next part of the training, the subject of “Hypertext Transfer Protocol (HTTP)” is discussed.


# Hypertext Transfer Protocol (HTTP) - 1
---

## What is HTTP Protocol?

Hypertext Transfer Protocol (HTTP) is a network protocol that provides communication between client and server on the web.


---
## Features of HTTP Protocol

- According to the OSI model, the HTTP protocol is in the 7th Layer (Application Layer).

- It uses the TCP protocol at the transport layer.

- It has a Client-Server architecture.

- The HTTP protocol is a connectionless protocol, according to the OSI model, there is no need for connection setup at the application layer level.


---
## Uniform Resource Locator (URL)

Uniform Resource Locator (URL) is an address used to reach a web address and contains some information about the target web server in its structure. For example, the following image shows parts of URL addresses:


![](images/module-384-023.png)


---
## HTTP Protocol Working Logic

Since the HTTP protocol has a client-server architecture and is a connectionless protocol, the working logic is quite simple. The HTTP client sends a request to the HTTP server, and the HTTP server that receives the request returns a response to the HTTP client. As an example, the “Working Principle of the HTTP Protocol” is shown in the image below:


![](images/module-384-022.png)

(Image Source:

https://ducmanhphan.github.io/2019-02-05-HTTP-protocol/

)


---
## HTTP Messages

There are 2 basic message types of the HTTP protocol:


![](images/module-384-021.png)


#### HTTP Request

The HTTP request is the message sent by the client to the HTTP server. There can be 4 sections in the HTTP request:

- Request Line

- HTTP Request Headers

- A Blank Line

- Request Message Body

For example, the sections in an HTTP request are as in the image below:


![](images/module-384-020.png)

(Image Source:

https://ducmanhphan.github.io/2019-02-05-HTTP-protocol/

)


#### HTTP Response

The HTTP response is the message sent by the HTTP server in response to the HTTP request sent by the client. There can be 4 sections in the HTTP response:

- Status Line

- HTTP Response Headers

- A Blank Line

- Response Message Body

For example, the sections in an HTTP response are as in the image below:


![](images/module-384-019.png)

(Image Source:

https://ducmanhphan.github.io/2019-02-05-HTTP-protocol/

)


---
## HTTP Methods

HTTP methods are protocol-specific methods defined in order to perform various operations on the server. Among the many HTTP methods, a few are described below:


1. `GET Method`

HTTP Client requests a specific web page from the server to be sent to it with the GET method.


1. `POST Method`

The POST method ensures that the data assigned to the address given by the URL is accepted by the server. It transmits all the data to the server.


1. `OPTIONS Method`

The OPTIONS method allows getting the HTTP methods supported by the server.


Some of the HTTP methods are given above. You can access the list and details of the methods of the HTTP protocol at the following address:

`HTTP Methods`: https://en.wikipedia.org/wiki/Hypertext_Transfer_Protocol#Request_methods


---
## HTTP Request Headers

One of the most basic parts of an HTTP request is request headers. Some request headers and descriptions are as follows:


1. `Host`

It is the header that contains the domain name of the server. In some cases, the domain name and port number may be included together.


1. `Accept`

It is the header that notifies the server of the data types accepted by the client.


1. `Accept-Language`

It is the header that notifies the server of the languages ​​that the client accepts.


1. `Accept-Encoding`

It is the header that notifies the server of the encoding algorithms supported by the client. Generally, this section contains the supported compression algorithms.


1. `Connection`

It is the header that informs the server whether the network connection will be open at the end of the process.


1. `Referer`

This header contains the information from which the address the request is directed. When clicking on the links of other addresses on the current website, this header can be added and a request can be sent.


1. `User-Agent`

With this header, the operating system information and browser information of the client is transmitted to the server.


1. `Cache-Control`

This header contains information about the control of the caching mechanism.


1. `Authorization`

It is the header that contains the credentials required for HTTP authentication.


1. `Cookie`

It is the header that contains the cookie information set by the server.


Some of the HTTP request headers are given above. You can access the list and details of the request headers of the HTTP protocol at the following address:

`HTTP Request Headers:` https://en.wikipedia.org/wiki/List_of_HTTP_header_fields


In this part of the training, what the HTTP protocol is, its features, working logic, HTTP methods, and HTTP request headers are discussed. The next part of the training covers the continuation of the HTTP protocol topic.


# Hypertext Transfer Protocol (HTTP) - 2
---

## HTTP Response Headers

The sections in the HTTP response sent in response to the HTTP request are called response headers. Some of these headers, which are included in the HTTP response, are as follows:


1. `Date`

It is the header that indicates the date and time of the HTTP response sent in response to the HTTP request.


1. `Server`

It is the header that contains the server name and sometimes the version information.


1. `Last-Modified`

It is the header that shows the date of the last change made on the resource on the server.


1. `Content-Encoding`

It is the header that tells which encoding algorithms the content sent by the server applies.


1. `Content-Length`

It is the header where the size of the body part in the response sent by the server to the client is informed.


1. `Connection`

It is the header that informs the client whether the network connection will be open at the end of the process.


1. `Content-Type`

It is the header in which the type of content sent to the client is declared.


Some of the HTTP response headers are given above. You can find the list and details of the response headers of the HTTP protocol at the following address:

`HTTP Response Headers`: https://en.wikipedia.org/wiki/List_of_HTTP_header_fields


---
## HTTP Response Status Codes

HTTP protocol informs the client by using some status codes in response messages. Some of these response status codes are as follows:


![](images/module-384-026.png)


In the image above, some of the HTTP response status codes are included. You can find the list and details of the response status codes of the HTTP protocol at the following address:

`HTTP Response Status Codes`: https://en.wikipedia.org/wiki/List_of_HTTP_status_codes


---
## HTTP Security Headers

HTTP protocol uses security headers to provide security. Some of these headers are as follows:

- Strict-Transport-Security

- Content-Security-Policy

- X-Frame-Options


`Note`: Although the HTTP protocol tries to provide security by using security headers, it is of particular importance that the traffic is transmitted as encrypted. They are SSL/TLS protocols that provide encrypted transmission of traffic. The specific name of the HTTP protocol, which uses SSL/TLS protocols, is HTTPS.

You can find a detailed explanation of SSL/TLS protocols in the cryptology training:[Introduction to Cryptology](https://app.letsdefend.io/training/sections/introduction-to-cryptography)


---
## HTTP Protocol Review with Wireshark

There are some tools with a graphical user interface (GUI) that allow network packets to be examined in detail. One of these tools is the "Wireshark" tool.

You can download the Wireshark tool from the following address:

`Wireshark:`https://www.wireshark.org/download.html

In the images below, HTTP request headers and HTTP response headers are seen when the network packets of the HTTP protocol are examined over Wireshark:

`Note:`You can access the PCAP file for this example from the lab machine. (C:\Users\LetsDefend\Desktop\CourseFiles\http.pcap)


![](images/module-384-025.png)


As seen in the image above, a window with HTTP request and response headers can be opened by following the "Follow" and "HTTP Stream" steps, respectively:


![](images/module-384-024.png)


As seen in the image above, HTTP request headers, HTTP response headers, and body fields in the traffic of HTTP protocol were successfully displayed.


In this part of the training, HTTP response headers, HTTP response status codes, and HTTP protocol review on Wireshark are discussed. In the next part of the training, the subject of “Dynamic Host Configuration Protocol (DHCP)” is discussed.


# Dynamic Host Configuration Protocol (DHCP)
---

## What is DHCP Protocol?

Dynamic Host Configuration Protocol (DHCP) enables the devices on the network to obtain IP addresses dynamically and to configure the other network of the device. It is located in the 7th layer of the OSI model.


---
## DHCP Process

It takes 4 steps for a DHCP client to obtain an IP address from the DHCP server. These steps are shown in the image below:


![](images/module-384-027.png)


The events that occur in each step above are as follows:

1. The DHCP client sends a broadcast message to detect the IP address of the DHCP Server in the network.
2. Receiving the network packet, the DHCP Server offers the DHCP client an unused IP address as a response.
3. The DHCP client accepts and confirms the IP address information offered by the DHCP server and reports it to the DHCP server.
4. After the DHCP server learns that the DHCP client has approved the IP address information, it records it on its database.


`Note:`DHCP Server saves the IP address information it has sent for a certain period of time for the DHCP client. At the end of this period, the DHCP client must request an IP address again.


In this part of the training, what the DHCP protocol is and the process of requesting an IP address from the DHCP server is discussed.


# Network Protocols 2
---

<div style="width:100%;display:flex;flex-direction:column;gap:8px;min-height:635px;"><iframe src="https://app.letsdefend.io/gtbiodrbmpsl/quiz/network-protocols-2"style="flex:1;" frameBorder="0" allowfullscreen></iframe></div>


