# MySQLadmin Mastery: Command-Line Database Management

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-administration/mysqladmin/ |
| **Category** | MySQL Administration › Using mysqladmin tool |
| **Sample database** | none (demo database `sample`) |
| **MySQL version notes** | None stated in source |

## Overview
`mysqladmin` is a command-line utility, included with a standard MySQL installation, for common administrative
jobs: checking server status, creating and dropping databases, changing passwords, flushing privileges, viewing
processes and shutting down the server.

## Introduction to the mysqladmin utility

Open Command Prompt (Windows) or a terminal (macOS/Linux) and run `mysqladmin` with the desired options:

```bash
mysqladmin [options] command [command-options] [command-arguments]
```

- `options` – connection settings for the MySQL server.
- `command` – the action to perform (create a database, show status, and so on).
- `command-options` – extra options for that particular command.
- `command-arguments` – arguments the command needs.

If a default login path is configured, you can omit the user and password. Otherwise add connection parameters
(user, password, host, port, ...) in the `[options]` part; after you press Enter, `mysqladmin` asks for the
password and then runs the task.

## Common mysqladmin commands

The examples assume a default login path for a user with enough privileges. Without one, add this to every command,
replacing `your_username` with the account to connect as:

```bash
-u your_username -p
```

### Example 1: Check server status

```bash
mysqladmin status
```

**Output:**
```text
Uptime: 83279  Threads: 2  Questions: 3162  Slow queries: 0  Opens: 396  Flush tables: 3  Open tables: 265  Queries per second avg: 0.037
```

Key server information: uptime, thread activity, number of queries, and so on.

### Example 2: Create a database

```bash
mysqladmin create sample
```

Does the same job as `CREATE DATABASE`.

### Example 3: Drop a database

```bash
mysqladmin drop sample
```

You are asked to confirm:

```text
Dropping the database is potentially a very bad thing to do.
Any data stored in the database will be destroyed.

Do you really want to drop the 'sample' database [y/N]
```

Type `Y` and press Enter to drop it, or `N` to cancel. Under the hood it runs `DROP DATABASE`.

### Example 4: Show the server version

```bash
mysqladmin version
```

### Example 5: Change the connecting user's password

```bash
mysqladmin -u root -p password
```

You enter root's current password, then the new password twice.

### Example 6: Flush privileges

```bash
mysqladmin flush-privileges
```

Reloads the grant tables so privilege changes take effect.

### Example 7: Reload the configuration

```bash
mysqladmin reload
```

Reloads the server configuration without a restart.

> **Added note (not from source):** in the MySQL manual, `reload` is documented as a synonym of
> `flush-privileges` (it reloads the grant tables); it does not re-read `my.cnf` settings.

### Example 8: Show the process list

```bash
mysqladmin processlist
```

**Output (sample):**
```text
+----+-----------------+-----------------+----+---------+-------+------------------------+------------------+
| Id | User            | Host            | db | Command | Time  | State                  | Info             |
+----+-----------------+-----------------+----+---------+-------+------------------------+------------------+
| 5  | event_scheduler | localhost       |    | Daemon  | 84165 | Waiting on empty queue |                  |
| 41 | root            | localhost:61467 |    | Query   | 0     | init                   | show processlist |
+----+-----------------+-----------------+----+---------+-------+------------------------+------------------+
```

### Example 9: Shut down the server

```bash
mysqladmin shutdown
```

Performs a graceful shutdown of the MySQL server.

## Key takeaways
- `mysqladmin` lets you carry out routine administrative tasks quickly from the command line.
