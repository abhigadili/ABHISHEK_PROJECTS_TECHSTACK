# How to Load the Sample Database into MySQL Server

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/getting-started-with-mysql/how-to-load-sample-database-into-mysql-database-server/ |
| **Category** | Getting Started with MySQL |
| **Sample database** | classicmodels |
| **MySQL version notes** | None stated in source |

## Overview
This tutorial shows how to load the `classicmodels` sample database into your MySQL Server with the `mysql`
client program.

## Step 1: Download the database
Get the `classicmodels` database from the MySQL sample database page (see `004_mysql_sample_database.md`).

## Step 2: Unzip it
Extract the downloaded file into a temporary folder of your choice, for example `C:\temp`. On macOS, Linux or other
Unix systems, any folder will do.

## Step 3: Connect with the mysql client
```bash
mysql -u root -p
```
- `mysql` - starts the MySQL client, which lets you connect to and work with databases.
- `-u root` - the user to connect as; here `root`, which has full administrative privileges.
- `-p` - tells the client to ask for the password after you run the command.

You are prompted for the `root` password - the one you set during installation:

```text
Enter password: ********
```

When login succeeds, the prompt looks like this:

```sql
mysql>
```

## Step 4: Load the script with `source`
```sql
source c:/temp/mysqlsampledatabase.sql
```

## Step 5: Verify with SHOW DATABASES
```sql
show databases;
```
**Output** (now includes `classicmodels`):
```text
+--------------------+
| Database           |
+--------------------+
| classicmodels      |
| information_schema |
| mysql              |
| performance_schema |
| sys                |
+--------------------+
```

The source page also embeds a video demonstrating these steps (not reproduced here).

## Key takeaways
- Download and unzip the sample database, connect with `mysql -u root -p`, run the SQL script with `source`, and
  confirm that `classicmodels` appears in `SHOW DATABASES`.

## Additional explanation (not from source)
- `source` is a command of the `mysql` client, not an SQL statement. Use forward slashes in the path (as shown) or
  escape backslashes on Windows.
