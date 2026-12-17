# How to Show the MySQL Version

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-administration/show-mysql-version/ |
| **Category** | MySQL Administration › System Variables |
| **Sample database** | none |
| **MySQL version notes** | Example outputs come from MySQL 8.0.34 |

## Overview
Three ways to find out which MySQL version you are running: the `@@version` system variable, the `mysql -V`
command, and the `version()` function.

## Showing the version with the `@@version` system variable
Knowing your server version matters; `@@version` is a quick way to get it.

### Step 1: Connect to MySQL Server
Use a command-line client or a GUI such as MySQL Workbench. With the `mysql` client:
```bash
mysql -u your_username -p
```
Replace `your_username` with your account and type the password when asked.

### Step 2: Query @@version
```sql
SELECT @@version AS 'MySQL Version';
```
**Output:**
```text
+---------------+
| MySQL Version |
+---------------+
| 8.0.34        |
+---------------+
1 row in set (0.00 sec)
```
The value contains the version number and possibly extra details.

## Showing the version with the `mysql` program
The `mysql` client can report the version via its version option (`--version`, short form `-V`).
1. Open Command Prompt (Windows) or Terminal (macOS/Linux).
2. Run:
```bash
mysql -V
```
**Output:**
```text
C:\Program Files\MySQL\MySQL Server 8.0\bin\mysql.exe  Ver 8.0.34 for Win64 on x86_64 (MySQL Community Server - GPL)
```

> **Added note (not from source):** `mysql -V` strictly reports the version of the *client* program; it matches
> the server only when both come from the same installation.

## Getting the version with the `version()` function
To use the version inside a query, call `version()`:
```sql
SELECT version();
```
**Output:**
```text
+-----------+
| version() |
+-----------+
| 8.0.34    |
+-----------+
1 row in set (0.00 sec)
```

Combining it with a string function (the source mentions `CONCAT_WS()`, but its example actually uses `CONCAT()`):
```sql
SELECT 
  CONCAT(
    'MySQL', 
    ' ', 
    VERSION()
  ) version;
```
**Output:**
```text
+--------------+
| version      |
+--------------+
| MySQL 8.0.34 |
+--------------+
1 row in set (0.00 sec)
```

## Key takeaways
- Use the `@@version` variable or `mysql --version` to see the MySQL version; `version()` returns it inside queries.
