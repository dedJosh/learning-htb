<!-- htb-academy-module: 436 -->

# Introduction to Data Management
---


## What is Data?

Data refers to a collection of raw facts, figures, statistics, or information that are typically in a structured or unstructured form. It can be any form of input, observations, measurements, or representations of facts, often in digital format. Data can be in the form of text, numbers, images, audio, video, and more.


---
## What is Data Management?

Data management refers to the process of acquiring, organizing, storing, securing, maintaining, and utilizing data efficiently and effectively throughout its lifecycle. It involves a set of practices, policies, and technologies aimed at ensuring that data is accurate, reliable, accessible, and usable by the individuals or systems that require it.


---
## Importance of Data Management

In the digital world, every application/service generates data continuously. Professional management of this data is crucial for every organization and network. The larger the application/service, the larger the size of the data produced. For example, the image below shows the approximate number of active users for each social network as of January 2022.


![](images/module-436-002.png)

(Image Source: https://www.youtube.com/watch?v=tmPebP_ca7A)


Organizations will face serious problems from different aspects if existing data is not managed with appropriate methods and tools. It may cause security issues as well as disruption in the service offered by the networks, organizations or applications.


---
## What is a Database?

A database is a structured collection of data that is organized, stored, and managed in a way that enables efficient retrieval, manipulation, and analysis of the information it contains. It serves as a centralized repository for storing data, making it easier for users or applications to access and interact with the data.


![](images/module-436-001.png)

(Image Source: https://statisticsanddata.org/data/the-most-popular-databases-2006-2023/)


---
## What is a Database Management System (DBMS)?

A Database Management System (DBMS) is software that enables users and applications to interact with a database. It provides a set of tools and functionalities to create, modify, query, and manage databases, ensuring efficient storage, retrieval, and manipulation of data. Essentially, a DBMS acts as an intermediary between users and the database, handling all interactions and operations related to data management.


In this part of the training, we have covered the descriptions of data, data management, database, database management system and importance of all these. We will explain `Data Models` in the next part of the training.


# Data Models
---


## What is Data Model?

A data model is a conceptual representation of the structure, relationships, and rules that govern the storage, organization, and manipulation of data in a database or information system. It serves as a blueprint or a visual representation of how data elements are related to each other and how they are stored and retrieved. Data models play a crucial role in the development and maintenance of databases, ensuring data accuracy, consistency, and integrity while providing a clear and unified view of the data for all stakeholders involved in the project.


---
## Data Models

There are many different data models. Some of these are as follows:


![](images/module-436-008.png)


---
## Relational Data Model

Relational data model is the most popular data model used in Database Management Systems (DBMS). In this model, data is kept in tables consisting of rows and columns.


![](images/module-436-007.png)


#### Characteristics of the Relational Model

- Data is contained in rows and columns,

- Each column has a separate name and represents "Attributes",

- Each row represents a single entity.


#### Advantages of the Relational Model

- It is pretty user friendly,

- It has a more flexible structure compared to other data models,

- It ensures the protection of data integrity,

- Operations on data can be easily implemented in this model,

- Only the authorized users can access to data so it is a secure data model.


#### Disadvantages of the Relational Model

- It may not be an appropriate data model for large databases,

- Finding relations between tables can sometimes be difficult,

- The response time of queries may sometimes be longer due to its complex structure,

- In databases where this model is applied, problem solving times may increase as the amount of data increases. Also, their maintenance times may take longer comparing to the other data models.


---
## Semi-structured Data Model

The semi-structured data model is a type of data model in which the data values and the schema of the data are nested altogether. The number of attributes may vary in this data model. In this data model, information of data components can be formed with "tags". For example, information about data components in an "XML" document is expressed with the help of "tags". The following image shows an example XML file content:


![](images/module-436-006.png)


E-mail, HTML, binary executable files, TCP/IP packets, XML files and web pages are examples of uses of the semi-structured data model.


#### Characteristics of the Semi-structured Data Model

- Data cannot be kept in the form of rows and columns, as in tables in the database,

- It uses tags and elements to group and hold data,

- Similar entities can be grouped together hierarchically,

- Entities in the same group may or may not have the same properties,

- Attributes in a group can have different sizes and types.


#### Advantages of the Semi-structured Data Model

- It is easy to use for the implementation of changes and customizations since as it has a flexible structure,

- It is a convenient data model to keep structured data as semi-structured,

- It allows different data types to be together,

- Its structure helps data processing fast.


#### Disadvantages of the Semi-structured Data Model

- Data storage is more difficult because it does not have a fixed schema,

- The queries applied in this data model are less effective than the structured data models,

- Data management becomes difficult because it can contain many different data types in a complex way,

- Compared to structured data models, it is not very effective from the performance aspect as it consumes more resources,

- Data security, which can be applied easily in the structured data models, is hard to implemented in this model, and sometimes it may cause serious security problems. Access to data may not be secure enough.


---
## Key-Value Data Model

The Key-Value data model is generally used the non-relational databases. This data model has keys and values. A single “key” is associated with only one “value”. Any "entity" can be in the value field, and value has an identifier which is the key.


![](images/module-436-005.png)


Couchbase, Amazon DynamoDB, Riak, Aerospike and Berkeley DB are examples of Key-Value databases.


#### Characteristics of the Key-Value Data Model

- Operations such as data insertion, deletion and data storage can be implemented easily with the help of simple functions,

- It is considered to be more reliable due to its redundant structure,

- It is convenient for storing large amounts of unstructured data.


#### Advantages of the Key-Value Data Model

- It is easy to use,

- It supports different data types,

- Response time is faster thanks to its simple structure.


#### Disadvantages of the Key-Value Data Model

- Since it does not use the query language, it is not possible to transmit a query from one database to another,

- It is not possible to query the database without a key.


---
## Graph-Based Data Model

The Graph-Based data model is a data model that works by establishing relationships between data. Each component in this model represents a node. The relationship between each component is called "Links". This data model presents data to us conceptually. It has a topological structure. Most important terms in this model are:

- `Nodes`: Data examples of objects,

- `Edges`: They represent the relationship between nodes,

- `Properties`: It is the information of the nodes.


![](images/module-436-004.png)


JanusGraph, Neo4j and DGraph Graph are examples of Graph-based data model.


#### Advantages of the Graph-Based Data Model

- It has a very user-friendly structure to work on,

- Relationships between entities are clearly visible,

- Queries provide real-time results.


#### Disadvantages of the Graph-Based Data Model

- There is no standard query language as the language is dependent on the platform used.

- It is more difficult to be included in the system than other data models.


---
## Object-oriented Data Model

Object-oriented data model is a data model that emerged as a result of the combination of object-oriented programming and relational data model.


![](images/module-436-003.png)

(Image Source: https://www.tutorialspoint.com/Object-oriented-Data-Model)


#### Advantages of the Object-oriented Data Model

- Codes can be reused by inheritance,

- It has an easy to understand structure,

- Because it uses an object-oriented structure, it is easier and less costly to maintain.


#### Disadvantages of the Object-oriented Data Model

- It may not be preferred by users because it is not developed properly.


In this part of the training, we have covered the data models. We will explain `Building a Database Lab` in the next part of the training.


# Building a Database Lab
---

In this part of the training, we will cover the preparation stages of the database lab system included in our training. A database lab can be set up by following the steps in this section. PostgreSQL will be installed on Windows for database lab. “Northwind” database will be imported on PostgreSQL. The examples in the training will be explained over PostgreSQL. Even though some commands may differ most of the commands are quite similar and it can be applied to other database types easily. You can easily find the different commands by searching it on Google. Let's start the database lab setup.

First of all, the PostgreSQL installation file should be downloaded.


`PostgreSQL`: https://www.enterprisedb.com/downloads/postgres-postgresql-downloads


![](images/module-436-025.png)


Let’s run the downloaded installation file.


![](images/module-436-024.png)


Continue with “Next”...


![](images/module-436-023.png)


The window showing where to install pops. Let's continue with "Next".


![](images/module-436-022.png)


By default, all of the components that are going to be installed are selected automatically. Let's continue with "Next" with all selected.


![](images/module-436-021.png)


The window showing where the data will be stored pops. We can leave it as it is and continue the installation with "Next".


![](images/module-436-020.png)


We need to set a password for the "postgres" user, which is the superuser. Since basic practices will be made for educational purposes, we can set the simple password "postgres" and continue. It is recommended to set a strong password in a real database installation.


![](images/module-436-019.png)


You can leave the port where the service will run as default and continue with the installation.


![](images/module-436-018.png)


Continue with “Next”.


![](images/module-436-017.png)


After checking the window about the installation information, we can continue with "Next".


![](images/module-436-016.png)


Continue with "Next" again and the installation starts. The installation continues for a while and then the installation is completed.


![](images/module-436-015.png)


We can now close the installation window with “Finish” after it is completed.


![](images/module-436-014.png)


As you can see in the image above, the installation has been successfully completed. You can see the command line "SQL Shell (psql)" in the Start menu which is the module to be used in the training.

When the "SQL Shell (psql)" is opened, we see the following window:


![](images/module-436-013.png)


When the "SQL Shell (psql)" is opened, it asks the following information from the user:

- Server

- Database

- Port

- Username

- Password

We can leave all this information as default by pressing “Enter” and continue. The password entered during installation should be entered in the “Password” field. After all these processes are completed, and the command line will be ready.


![](images/module-436-012.png)


The installation process up to this part is the standard installation process of PostgreSQL. After the PostgreSQL installation, database operations can be applied as needed. For example, the “Northwind” database file used in the practical examples in the training can be imported into PostgreSQL at the following link.


`Northwind Database`: https://github.com/pthom/northwind_psql/blob/master/northwind.sql

After downloading the Northwind database file, we can install it on PostgreSQL. First, let's create a database named "northwind" using sql shell:


`Command`: CREATE DATABASE northwind;


![](images/module-436-011.png)


As seen in the image above, a database named "northwind" has been successfully created.


`Note:` The "\l" command applied on the SQL shell is the command that lists the available databases.

After the database is created, we can import the "northwind" database onto postgresql by opening a Windows command line (cmd.exe) and executing the following commands respectively:


`Command1`: cd “C:\Program Files\PostgreSQL\15\bin”


`Command2`: psql -U postgres northwind < C:\Users\LetsDefend\Desktop\northwind.sql


![](images/module-436-010.png)


In the image above, firstly, the path where the "psql.exe" file is located is switched. If the installation is done elsewhere, the appropriate path must be entered accordingly in the command. The “-U” parameter in the 2nd command above means username. The path in the second command is the path of the downloaded northwind database file.

To check whether the Northwind database is imported or not, we can execute the following commands on the "SQL Shell":


`Command1`: \c northwind

This command is the command to connect to the northwind database.


`Command2`: \dt

This command is the command to list the tables on the connected database.


![](images/module-436-009.png)


As seen in the image above, the northwind database has been successfully imported into PostgreSQL.


`Note:`If "northwind" is entered in the "database" part when "SQL Shell" is opened, there is no need to make a database connection with the "\c northwind" command later, because the connection will be made to the northwind database at first.


In this part of the training, we have covered the installation of a sample database lab environment where you can practice. In the next part of the training, `SQL (Structured Query Language)` will be explained.


# SQL(Structured Query Language)
---


## What is Structured Query Language (SQL)?

Structured Query Language (SQL) is the language that allows querying on the database. SQL became the American National Standards Institute (ANSI) standard in 1986. In 1987, it became the International Organization for Standardization (ISO) standard.


![](images/module-436-037.png)

(Image Source: https://github.com/topics/sql-databases)


Some of the operations that can be implemented on the database with SQL are:

- Pulling data,

- Saving data,

- Making changes to the data,

- Deleting data,

- Creating a new database,

- Editing the authorization.


`Note:`Although SQL has become a standard, in practice SQL applications may differ for different database types.


---
## SQL Statements

SQL statements are used to conduct operations on the database. The basic SQL commands are shown in practice below.


`Note:` We will be using the "SQL Shell (psql)" that comes with the installation of PostgreSQL in the examples within our training to apply the SQL commands.


`Reminder:` There may be differences in the syntax of commands for different database types. For example, each command of type PostgreSQL database is terminated with a “;” (semicolon), otherwise the command will not work.


#### “SELECT” Statement

The "SELECT" command is used to select and view the data in the database. For example, with the command below, all the data in the "region" table is retrieved.


`Command`: SELECT * FROM region;


![](images/module-436-036.png)


As seen in the image above, the columns in the "region" table in the "northwind" database on PostgreSQL and the data in it have been successfully displayed on the screen. There are 2 columns named "region_id" and "region_description" in the table. There are 4 different rows with data in these 2 columns.


`Note:` The “FROM” command is used to specify which table to operate on the data. The "*" (asterisk) character is used to select all data in SQL commands.

To retrieve the data of a particular column in a table, the column name should be typed instead of the "*" sign in the command applied above. For example, let's see all the data in the "region_description" column in the "region" table:


`Command`: SELECT region_description FROM region;


![](images/module-436-035.png)


As it can be seen in the image above, the command has been successfully executed and only the data in the "region_description" column is displayed on the screen.


#### “SELECT DISTINCT” Statement

The “SELECT DISTINCT” command allows you to see how many different values are in the data returned as a result of the query and what these values are. For example, let's first query without using the "DISTINCT" command:


`Command`: SELECT discount FROM order_details;


![](images/module-436-034.png)


As seen in the image above, there are repeating values in the data.


`Note:` Since the command output is long in the image above, only the first part is displayed.

Let's see all the data in the same column with the "SELECT DISTINCT" command:


`Command`: SELECT DISTINCT discount FROM order_details;


![](images/module-436-033.png)


As seen in the image above, there is no repetitive data in the command output.


#### “WHERE” Clause

The "WHERE" command is used to perform conditional queries. For example, let's first see the contents of the "categories" table without using the WHERE command:


`Command`: SELECT * FROM categories;


![](images/module-436-032.png)


As seen in the image above, the entire "categories" table has been successfully displayed on the screen. Let's use the "WHERE" command to filter the output according to a certain parameter:


`Command`: SELECT * FROM categories WHERE category_id=8;


![](images/module-436-031.png)


And, now, the conditional query has been applied successfully using the WHERE command. With the query, the row/rows with the value of "8" in the "category_id" column were displayed on the screen successfully.

Many different operators can be used with the WHERE command. In the example above, the "=" operator is used. Below are some other operators that can be used with the WHERE command:


![](images/module-436-030.png)


`Note`: In some versions of SQL "<>" operator may be written as !=

For example, the image below shows the use of the "BETWEEN" operator:


`Command`: SELECT * FROM categories WHERE category_id BETWEEN 3 AND 6;


![](images/module-436-029.png)


As seen in the image above, the rows with values between 3 and 6 (including 3 and 6) in the "category_id" column were successfully displayed on the screen using the "BETWEEN" operator.


`Note:`The AND operator and more are covered later in this topic.

Another example is for the use of the "IN" operator:


`Command`: SELECT * FROM categories WHERE category_id IN (6,4);


![](images/module-436-028.png)


As you can see in the image above, the lines with "6" and "4" among the values in the "category_id" column were successfully displayed on the screen with the "IN" operator.


`Note:` With the “IN” operator, values can be included in queries without using more than one “OR” operator. The query becomes shorter and more understandable by using the “IN” operator.


#### “AND” Operator

The "AND" operator is used when more than one conditions must be met. It can be thought of as a bitwise AND operation. For example, the AND operator was used in conjunction with the BETWEEN operator to specify ranges of values in our previous SQL queries. Here is its another use case with the WHERE command:


![](images/module-436-027.png)


As it can be seen in the image above, the rows with the "order_id" value of 10294 in the SQL query are displayed on the screen. With the AND operator, the following command should be used to see the rows with both the "order_id" value of 10294 and the "quantity" value of 15:


`Command`: SELECT * FROM order_details WHERE order_id=10294 AND quantity=15;


![](images/module-436-026.png)


Now, we can see that the lines matching both conditions were successfully displayed on the screen.


`Note:` If character-based expressions will be included in the SQL commands, they should be written between single quotation marks (') (for PostgreSQL).


In this part of the training, we have covered the what SQL is and basic SQL commands applications with examples. In the next part of the training, we will keep learning more about the basic SQL commands. The next topic is `Structured Query Language (SQL) -2`.


# SQL(Structured Query Language) - 2
---


#### “OR” Operator

The "OR" operator is used when at least one of the specified conditions must be valid. For example, the following command prints lines with "order_id" value of 10294 or "quantity" value of 90:


`Command`: SELECT * FROM order_details WHERE order_id=10294 OR quantity=90;


![](images/module-436-051.png)


As you can see in the image above, the lines that meet at least one condition are displayed on the screen successfully.


#### “NOT” Operator

The "NOT" operator is used in the SQL queries to express the exact opposite of the condition, such as excluded records. For example, let's print all rows in the "region" table except the row with the value "region_id" of 1:


![](images/module-436-050.png)


`Command`: SELECT * FROM region WHERE NOT region_id=1;


![](images/module-436-049.png)


As you can see in the image above, all lines except the line with "region_id" value of 1 were displayed on the screen successfully.


#### “ORDER BY” Statement

The “ORDER BY” command is used for sort operations. It allows sorting numerical values from smallest to largest or from largest to smallest. For words or groups of words consisting of letters, it allows to sort alphabetically or in reverse of the alphabetical order. For example, let's use the "ORDER BY" command to sort the rows in the "region" table in ascending order according to their "region_id" values:


`Command`: SELECT * FROM region ORDER BY region_id;


![](images/module-436-048.png)


As you can see in the image above, rows from smallest to largest are printed on the screen according to the numerical values in the "region_id" column. To sort from largest to smallest according to the same values, the "DESC" command should be added:


`Command`: SELECT * FROM region ORDER BY region_id DESC;


![](images/module-436-047.png)


And, now, we sorted the data in the descendant order from largest to smallest.


`Note:`You can also use "ASC" command to sort the data in the ascending order from smallest to largest based on the specified column or expression. The reason why the ASC command is not used in the examples above is that the database used applies the ASC command as the default sorting, so, both commands below would give you the same result:


`Command1`: SELECT * FROM region ORDER BY region_id;


`Command2`: SELECT * FROM region ORDER BY region_id ASC;


#### “INSERT INTO” Statement

The "INSERT INTO" command is the command used to add records to the table in the database. For example, let’s suppose we have a table named “alert” and it has 2 columns named “alertid” and “alerttype” as follows:


![](images/module-436-046.png)


Let's add a record to the table shown above:


`Command`: INSERT INTO alert(alertid, alerttype) VALUES (1, 'Malware');


![](images/module-436-045.png)


As you can see in the image above, the new record has been added to the table successfully. Note that the types of values to be added must be suitable for the data type that can be included in the column and must be entered correctly in the command. The following template belongs to the command:

INSERT INTO table_name(column1, column2 …) VALUES (value1, value2 …);


`Note:` If character-based expressions will be included in SQL commands, they should be written between single quotation marks (') (for PostgreSQL). For example, the word Malware in the above INSERT command has been added to the command between single quotation marks (').


#### “NULL” Values

It is possible to detect "NULL" type values with SQL queries. For example, let's see the NULL rows in the "alerttype" column of the "alert" table:


`Command`: SELECT * FROM alert WHERE alerttype IS NULL;


![](images/module-436-044.png)


As seen in the image above, the "alerttype" value of the record with an "alertid" value of 2 has a NULL value. To find non-NULL values, it is necessary to use the NOT operator with NULL:


`Command`: SELECT * FROM alert WHERE alerttype IS NOT NULL;


![](images/module-436-043.png)


#### “UPDATE” Statement

The "UPDATE" command is used to make changes to the existing information. For example, let's change the "alerttype" value of the record in the "alert" table with the "alertid" value of 3:


![](images/module-436-042.png)


`Command`: UPDATE alert SET alerttype='Web Attack' WHERE alertid=3;


![](images/module-436-041.png)


As you can see in the image above, the change was applied with the UPDATE command successfully and the value of the alerttype was changed to "Web Attack".


#### “DELETE” Statement

The "DELETE" command is used for deleting data or record. For example, let's delete the record with an "alertid" value of 2 in the "alert" table:


`Command`: DELETE FROM alert WHERE alertid=2;


![](images/module-436-040.png)


The image above shows that the record with an "alertid" value of 2 in the table named "alert" in the database has been deleted successfully.


#### “LIMIT” Statement

The "LIMIT" command is used to limit long outputs to the desired number of lines. For example, let's say we have a table with many rows. We can use the “LIMIT” command to limit the use of these lines. For example, let's see the first 5 records in the "order_details" table with the following command:


`Command`: SELECT * FROM order_details LIMIT 5;


![](images/module-436-039.png)


As you can see in the image above, the first 5 lines of the "order_details" table, consisting of 2155 lines in total, were displayed successfully on the screen with the help of the "LIMIT" command.


`Note:` A valid SQL command on PostgreSQL may not be valid for another database. The same task may be provided by a different command. Note that the commands may be different for other databases. For example, the LIMIT command may not be valid on a different database.


#### “MIN()” and MAX() Functions

The “MIN()” function is the command that returns the smallest value. The MAX() function is the command that returns the largest value. For example, let's see the minimum and maximum values between the "unit_price" values in the "order_details" table:


`Command1`: SELECT MIN(unit_price) FROM order_details;


`Command2`: SELECT MAX(unit_price) FROM order_details;


![](images/module-436-038.png)


As you can see in the image above, the minimum value "2" and the maximum value "263.5" have been displayed on the screen successfully.


We have continued the applications of basic SQL commands in this part of the training. We will keep learning about the last part of the basic SQL commands in the next part of our training. The next topic will be `Structured Query Language (SQL) - 3`.


# SQL(Structured Query Language) - 3
---


#### “COUNT()” Function

The “COUNT()” function is the command that displays the number of lines. For example, let's see the number of rows in the "region" table by the value of "region_id":


`Command`: SELECT count(region_id) FROM region;


![](images/module-436-063.png)


The above image shows that the command has been executed successfully and the line number has been successfully printed to the screen as 4.


#### “AVG()” Function

The “AVG()” function helps calculating the average of numeric values. For example, let's see the average of the "alertid" values in the "alert" table:


`Command`: SELECT AVG(alertid) FROM alert;


![](images/module-436-062.png)


The above image shows that the average value has been calculated successfully and displayed on the screen.


#### “SUM()” Function

The “SUM()” function is used to calculate the sum of numeric values. For example, let's see the sum of the "alertid" values in the “alert” table:


`Command`: SELECT SUM(alertid) FROM alert;


![](images/module-436-061.png)


As can be seen in the image above, the total calculation has been made successfully and printed on the screen.


#### “LIKE” Operator

The "LIKE" operator is used to search for a specific pattern and is used along with the “WHERE” command. For example, let's see the values starting with the letter "A" in the "alerttype" column in the "alert" table:


`Command`: SELECT * FROM alert WHERE alerttype LIKE 'A%';


![](images/module-436-060.png)


As seen in the image above, the values starting with the letter "A" were displayed on the screen successfully.


#### UNION Operator

The “UNION” operator is used to combine the results of multiple queries into a single output. In order to use this operator, some conditions must be met:

- The number of columns in the tables to be included in the query must be equal,

- The data types of the columns in the table to be included in the query must be the same,

- The order of the columns in the table to be included in the query must be the same.

For example, let's see the following command applied on 2 different tables with the same number of columns and same data types of sequential columns:


![](images/module-436-059.png)


`Command`: SELECT ` FROM alert UNION SELECT ` FROM alert2;


![](images/module-436-058.png)


As seen in the images above, the information in both tables was combined into a single output and displayed on the screen as a single output with the help of the “UNION” operator.


#### SUBSTR() Function

The SUBSTR() function is the command that cuts a certain character group from the desired location to the desired length. For example, let's print the first 3 letters of the values in the "alerttype" column in the "alert" table:


![](images/module-436-057.png)


`Command`: SELECT substr(alerttype, 1, 3) FROM alert;


![](images/module-436-056.png)


As you can see in the image above, only the first 3 letters are printed on the screen by applying the “substr” function


`Note`: The SUBSTR() function takes the following 3 parameters:

- Data to be processed,

- Where to start applying the function exactly or between what parts/indexes the function to be applied,

- Length.


#### DROP DATABASE Statement

The DROP DATABASE command is used to delete the database. For example, let's delete a database:


![](images/module-436-055.png)


`Command`: DROP DATABASE temp_database;


![](images/module-436-054.png)


As seen in the image above, the database named "temp_database" has been deleted successfully.


#### SELECT version() Statement

The SELECT version() command provides the postgresql version. For example, let's see the output by executing the command:


![](images/module-436-053.png)


The above image shows that PostgreSQL version information has been successfully displayed on the screen.


#### Comments

Comment lines are important for SQL and we should know about them. For example, one of the uses of comment for PostgreSQL is as follows:


`Command`: SELECT ` FROM /` This is a comment. */ alert;


![](images/module-436-052.png)


The above image shows that the command has been run successfully without considering the comment lines.


`Note:` Different SQL commands are used in a single command in the examples in this training. It is possible to perform customized queries by using different commands together. Since the examples used in this training are at the beginner’s level, we haven’t used advanced commands in our training.

With this, have completed our "Data Management" training.


# Data Management
---

<div style="width:100%;display:flex;flex-direction:column;gap:8px;min-height:635px;"><iframe src="https://app.letsdefend.io/gtbiodrbmpsl/quiz/data-management"style="flex:1;" frameBorder="0" allowfullscreen></iframe></div>


