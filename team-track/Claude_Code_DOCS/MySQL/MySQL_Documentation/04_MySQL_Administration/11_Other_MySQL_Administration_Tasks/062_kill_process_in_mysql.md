# How to Kill a Process in MySQL

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-administration/kill-process-in-mysql/ |
| **Category** | MySQL Administration › Other MySQL Administration Tasks |
| **Sample database** | none (demo user `bob`) |
| **MySQL version notes** | None stated in source (output paths show MySQL Server 8.0 on Windows) |

## Overview
The MySQL server (`mysqld`) creates a thread for every client connection, and any such thread can be terminated
with the `KILL` statement. The tutorial uses "process" and "thread" as if they were the same, though strictly
they are different things. It covers killing from the `mysql` client, from `mysqladmin`, and killing all threads
of one user.

## The basic procedure

1. Find the thread id:

```sql
SHOW PROCESSLIST;
```

It lists running threads, each with an id.

2. Kill the thread by id:

```sql
KILL id;
```

**Required privilege:** `CONNECTION_ADMIN`.

## Killing a process with the mysql client

Open Command Prompt (Windows) or a terminal (Unix-like systems) and connect:

```bash
mysql -u root -p
```

List the threads:

```sql
SHOW PROCESSLIST;
```

**Output:**
```text
+----+-----------------+-----------------+------+---------+--------+------------------------+------------------+
| Id | User            | Host            | db   | Command | Time   | State                  | Info             |
+----+-----------------+-----------------+------+---------+--------+------------------------+------------------+
|  5 | event_scheduler | localhost       | NULL | Daemon  | 134298 | Waiting on empty queue | NULL             |
| 50 | root            | localhost:63998 | NULL | Query   |      0 | init                   | show processlist |
| 52 | bob             | localhost:64014 | NULL | Sleep   |      6 |                        | NULL             |
+----+-----------------+-----------------+------+---------+--------+------------------------+------------------+
3 rows in set (0.00 sec)
```

Three threads are running. Kill a thread by its id:

```sql
KILL id;
```

e.g. `bob`'s thread 52:

```sql
KILL 52;
```

When `bob` next runs a query, the client shows:

```text
ERROR 2013 (HY000): Lost connection to MySQL server during query
No connection. Trying to reconnect...
Connection id:    54
Current database: *** NONE ***
```

`bob`'s session was dropped, and the client immediately reconnected with a new connection id.

## Killing a process with mysqladmin

`mysqladmin` is a client for administrative tasks.

List the processes:

```bash
mysqladmin -u root -p processlist;
```

**Output:**
```text
+----+-----------------+-----------------+----+---------+--------+------------------------+------------------+
| Id | User            | Host            | db | Command | Time   | State                  | Info             |
+----+-----------------+-----------------+----+---------+--------+------------------------+------------------+
| 5  | event_scheduler | localhost       |    | Daemon  | 140572 | Waiting on empty queue |                  |
| 53 | root            | localhost:64026 |    | Sleep   | 5589   |                        |                  |
| 54 | bob             | localhost:64051 |    | Sleep   | 6065   |                        |                  |
| 56 | root            | localhost:50039 |    | Query   | 0      | init                   | show processlist |
+----+-----------------+-----------------+----+---------+--------+------------------------+------------------+
```

Kill one by id:

```bash
mysqladmin -u root -p kill 54
```

`mysqladmin kill` simply issues a `KILL` statement for you.

## Killing all processes (of a user) in MySQL

There is no single statement that kills every thread, or every thread of a given user. You can build the `KILL`
statements yourself from `information_schema.processlist`, which holds the process list with ids.

Structure of the table:

```sql
DESC information_schema.processlist;
```

**Output:**
```text
+---------+-----------------+------+-----+---------+-------+
| Field   | Type            | Null | Key | Default | Extra |
+---------+-----------------+------+-----+---------+-------+
| ID      | bigint unsigned | NO   |     |         |       |
| USER    | varchar(32)     | NO   |     |         |       |
| HOST    | varchar(261)    | NO   |     |         |       |
| DB      | varchar(64)     | YES  |     |         |       |
| COMMAND | varchar(16)     | NO   |     |         |       |
| TIME    | int             | NO   |     |         |       |
| STATE   | varchar(64)     | YES  |     |         |       |
| INFO    | varchar(65535)  | YES  |     |         |       |
+---------+-----------------+------+-----+---------+-------+
8 rows in set (0.04 sec)
```

Step 1 – generate a `KILL` statement for each of `bob`'s threads:

```sql
SELECT CONCAT('KILL ',id, ';') 
FROM information_schema.processlist 
WHERE user='bob';
```

**Output:**
```text
+-------------------------+
| CONCAT('KILL ',id, ';') |
+-------------------------+
| KILL 59;                |
| KILL 61;                |
+-------------------------+
2 rows in set (0.00 sec)
```

Step 2 – find the directory where the server is allowed to write files:

```sql
SELECT @@secure_file_priv;
```

On Windows this shows something like:

```text
+------------------------------------------------+
| @@secure_file_priv                             |
+------------------------------------------------+
| C:\ProgramData\MySQL\MySQL Server 8.0\Uploads\ |
+------------------------------------------------+
1 row in set (0.00 sec)
```

Build a file name inside that directory, for example:

```text
C:/ProgramData/MySQL/MySQL Server 8.0/Uploads/kill.txt
```

On Windows, write the path with forward slashes (`/`) instead of backslashes (`\`).

Step 3 – write the `KILL` statements to that file:

```sql
SELECT CONCAT('KILL ',id, ';') 
FROM information_schema.processlist 
WHERE user='bob'
INTO OUTFILE 'C:/ProgramData/MySQL/MySQL Server 8.0/Uploads/kill.txt';
```

**Output:**
```text
Query OK, 2 rows affected (0.01 sec)
```

`kill.txt` now contains:

```sql
KILL 59;
KILL 61;
```

Step 4 – run every statement in the file:

```sql
SOURCE C:/ProgramData/MySQL/MySQL Server 8.0/Uploads/kill.txt;
```

`SOURCE` executes all SQL statements in `kill.txt`, ending all of `bob`'s threads.

## Key takeaways
- `SHOW PROCESSLIST` lists threads; `KILL id` terminates one.
- `mysqladmin processlist` / `mysqladmin kill id` do the same from the shell.
- To kill many threads, generate `KILL` statements from `information_schema.processlist`, save them with
  `INTO OUTFILE` (inside `secure_file_priv`), and run them with `SOURCE`.

## Additional explanation (not from source)
- You can always kill your own threads; `CONNECTION_ADMIN` (or the older `SUPER`) is needed to kill other users' threads.
- `KILL QUERY id` stops only the running statement and keeps the connection open.
