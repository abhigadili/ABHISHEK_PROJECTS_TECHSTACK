# mysqld

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-administration/mysqld/ |
| **Category** | MySQL Administration › Exploring MySQL Server |
| **Sample database** | none |
| **MySQL version notes** | None stated in source |

## Overview
`mysqld` is the MySQL server program itself. The tutorial explains what it does and how to inspect two kinds of
variables it exposes: system variables and status variables.

## Introduction to the mysqld
- `mysqld` is the core of a MySQL database server; people usually just call it "the MySQL Server".
- It is a single multithreaded program. It handles work such as controlling access to the data directory
  without starting extra processes.
- Once started, it waits for network connections from client programs and performs database access for them.

It accepts many startup options. To print them all:

```bash
mysqld --verbose --help
```

The resulting list shows every option you can use to tailor the server to your needs.

### System variables
System variables govern how `mysqld` behaves. They can be set when the server starts, and many of them can also
be changed while it is running.

Example: `@@max_connections` caps the number of simultaneous connections.

First, connect to the server:
```bash
mysql -u root -p
```

Then read the variable:
```sql
select @@max_connections;
```
**Output:**
```text
+-------------------+
| @@max_connections |
+-------------------+
|               151 |
+-------------------+
1 row in set (0.00 sec)
```
Here the server accepts up to 151 concurrent client connections; your server may report another value.

### Status variables
`mysqld` also exposes status variables that describe what it is doing at runtime. Watching them gives useful
operational insight. For instance, `Uptime` gives how many seconds the server has been up:

```sql
SHOW GLOBAL STATUS LIKE 'Uptime';
```
**Output:**
```text
+---------------+-------+
| Variable_name | Value |
+---------------+-------+
| Uptime        | 6965  |
+---------------+-------+
1 row in set (0.01 sec)
```

## Key takeaways
- `mysqld`, the MySQL Server, carries out the essential work of the database server.
- System variables configure it; status variables report on its runtime state.
