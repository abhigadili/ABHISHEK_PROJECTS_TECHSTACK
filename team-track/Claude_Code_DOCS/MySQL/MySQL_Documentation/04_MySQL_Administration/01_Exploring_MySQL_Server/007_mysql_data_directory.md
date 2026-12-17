# MySQL Data Directory

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-administration/mysql-data-directory/ |
| **Category** | MySQL Administration › Exploring MySQL Server |
| **Sample database** | none |
| **MySQL version notes** | None stated in source (Windows example path shows MySQL Server 8.0) |

## Overview
The data directory is where MySQL keeps its databases, tables, log files and other files the server needs to run.
This tutorial covers its default location, how it is configured, what it contains and how it is secured.

## Introduction to MySQL Data Directory

### Default location
You can choose the data directory during installation. If you accept the default, it depends on the OS:

| OS | Path |
|---|---|
| Linux | /var/lib/mysql/ |
| Windows | C:\ProgramData\MySQL\MySQL Server{version}\Data |
| macOS | /usr/local/mysql/data/ |

### Configuration file
The location is recorded in the configuration file (`my.cnf` or `my.ini`):

```ini
[mysqld]
datadir=/var/lib/mysql/
```

To see the current location from the `mysql` client, first connect:
```bash
mysql -u root -p
```
Then query the `@@datadir` system variable:
```sql
SELECT @@datadir;
```
**Output on Linux and macOS:**
```text
+-----------------+
| @@datadir       |
+-----------------+
| /var/lib/mysql/ |
+-----------------+
1 row in set (0.00 sec)
```
**Output on Windows:**
```text
+---------------------------------------------+
| @@datadir                                   |
+---------------------------------------------+
| C:\ProgramData\MySQL\MySQL Server 8.0\Data\ |
+---------------------------------------------+
1 row in set (0.00 sec)
```

### Contents
- **Databases** – each database has its own subdirectory.
- **Tables** – table data files live in their database's subdirectory.
- **Log files** – logs such as the error log and binary log record events and transactions.
- **Temporary files** – a `tmp` directory handles temporary tables and other temporary storage.

### Security
The installer usually creates an operating-system user named `mysql` whose home directory is the data directory
(commonly `/var/lib/mysql/`). That user receives the permissions needed to read and write the files and
directories there.

## Key takeaways
- The data directory holds the databases, tables, logs and other critical files of the MySQL server.
