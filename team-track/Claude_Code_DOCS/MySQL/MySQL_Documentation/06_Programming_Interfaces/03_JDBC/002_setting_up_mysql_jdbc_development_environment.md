# Setting Up MySQL JDBC Development Environment

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-jdbc-tutorial/setting-up-mysql-jdbc-development-environment/ |
| **Category** | MySQL JDBC |
| **Sample database** | `mysqljdbc` (tables `candidates`, `skills`, `candidate_skills`) |
| **MySQL version notes** | None stated in source (uses JDK 21 and Connector/J 8.2.0) |

## Overview
This tutorial prepares a development environment for using MySQL with JDBC. The tasks are:
- download and install the JDK
- download and install the IntelliJ IDE
- download MySQL Connector/J
- load a sample database

## Download & install JDK
1. Get the latest JDK from the Java download page (the tutorial uses **JDK 21**).
2. Run the installer.

## Download & Install IntelliJ IDE
1. Download IntelliJ IDEA from the JetBrains website.
2. Install it.

## Download and install MySQL Connector/J
1. Open the Connector/J download page.
2. Choose your platform (the tutorial picks "Platform Independent") and click **Download**.
3. A login/sign-up page appears; to skip it, scroll down and click **No thanks, just start my download**.
4. Extract the archive to a folder. It contains a JAR such as `mysql-connector-j-8.2.0.jar`, which the next
   tutorial uses to connect Java programs to MySQL.

## Load MySQL JDBC sample database
The examples use a sample database called `mysqljdbc` (the source shows its diagram as an image). It has three
tables:
- `candidates` - candidate details: first name, last name, date of birth (`dob`), phone and email.
- `skills` - the skills candidates can have.
- `candidate_skills` - a pivot (link) table connecting candidates and skills.

The original page provides a download link for the database script.

Loading steps:
1. Extract the download, e.g. to `D:\sampledb\mysql\mysqljdbc.sql`.
2. Open a Command Prompt (Windows) or Terminal (Unix-like).
3. Connect to MySQL:
   ```bash
   mysql -u root -p
   ```
4. Load the script with `SOURCE`:
   ```sql
   SOURCE D:/sampledb/mysql/mysqljdbc.sql
   ```
5. Check that the database exists:
   ```sql
   SHOW DATABASES;
   ```
**Output:**
```text
+--------------------+
| Database           |
+--------------------+
| classicmodels      |
| information_schema |
| mysql              |
| mysqljdbc          |
| performance_schema |
| sys                |
+--------------------+
6 rows in set (0.00 sec)
```
`mysqljdbc` appears in the list, so the sample database was loaded.

## Key takeaways
- A MySQL JDBC setup needs a JDK, an IDE (IntelliJ here), the Connector/J JAR and a sample database.
- Load a SQL script into MySQL with the client's `SOURCE` command.
