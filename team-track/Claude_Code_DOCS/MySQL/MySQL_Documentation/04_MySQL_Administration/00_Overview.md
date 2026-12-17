# MySQL Administration

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-administration/ |
| **Category** | MySQL Administration |
| **Sample database** | none |
| **MySQL version notes** | None stated in source |

## Overview
This hub page introduces a tutorial series on running and maintaining a MySQL server. It is a table of contents
with no SQL of its own.

## What you will learn
- How MySQL is built (its architecture).
- Routine administration tasks.
- Picking a suitable storage engine.
- Tuning the InnoDB storage engine.
- Backing up and recovering data.
- Creating accounts and granting permissions.
- Maintaining and optimising databases.

## Tutorials in this series

### Section 1. Exploring MySQL Server
1. **MySQL Architecture** – the main components of MySQL.
2. **mysqld** – the MySQL server program.
3. **Start MySQL Server** – starting the server on Windows and Linux.
4. **Stop MySQL Server** – stopping the server on Windows and Linux.
5. **Restart MySQL Server** – restarting the server on Windows and Linux.
6. **MySQL configuration file** – where the configuration file lives and how it is organised.
7. **MySQL Data Directory** – the directory holding databases, tables, logs and other server data.
8. **Customizing MySQL prompt** – making the `mysql` prompt more informative.

### Section 2. System Variables
1. **Global variables** – changing server-wide behaviour.
2. **Session variables** – changing settings for one session only.
3. **Display MySQL version** – finding out which server version is running.

### Section 3. MySQL Storage Engines
1. **Storage Engines** – a short survey of engines and features.
2. **InnoDB** – the default engine.
3. **MyISAM** – a fast, simple engine.
4. **MERGE** – combining several MyISAM tables into one logical table.
5. **ARCHIVE** – compact storage for archived data.
6. **BLACKHOLE** – an engine that keeps no table data locally.
7. **MEMORY** – tables held entirely in RAM.
8. **CSV** – tables stored as CSV files.

### Section 4. InnoDB Storage Engine Configuration
Introduces InnoDB's architecture and the main variables used to tune it.
1. **InnoDB Architecture** – in-memory and on-disk structures.
2. **innodb_buffer_pool_size** – sizing the buffer pool for performance.
3. **innodb_buffer_pool_instances** – multiple buffer pool instances for concurrency.
4. **innodb_buffer_pool_chunk_size** – the buffer pool chunk size.
5. **innodb_flush_method** – how data is flushed from memory to disk.
6. **innodb_dedicated_server** – automatic tuning on a dedicated host.

### Section 5. MySQL Server Logs
1. **Binary Logs** – concepts and management.
2. **Disable Binary Logs** – turning binary logging off step by step.
3. **Slow Query Logs** – enabling, configuring and reading the slow query log.

### Section 6. Authentication & Authorizations
1. **Create Users** – adding a user account.
2. **Grant Privileges** – giving privileges to an account.
3. **Revoke Privileges** – taking privileges away.
4. **Manage Roles** – working with roles.
5. **Show Granted Privileges** – listing an account's or role's privileges.
6. **Drop users** – deleting accounts.
7. **Change password** – ways to change a user's password.
8. **Show Users** – listing accounts.
9. **Rename users** – renaming an account.
10. **Lock user accounts** – locking accounts.
11. **Unlock user accounts** – unlocking accounts.
12. **mysql_config_editor** – storing passwords securely with this utility.

### Section 7. Show commands
1. **Show Databases** – list every database.
2. **Show Tables** – list tables in a database.
3. **Show Columns** – list a table's columns.
4. **Show Processlist** – view the server's current processes.

### Section 8. MySQL Backup & Restore
1. **MySQL Backup** – physical vs. logical backups.
2. **Back up and restore a database** – a single database.
3. **Back up and restore all databases** – every database on the server.
4. **Back up one or more tables** – selected tables.
5. **Restore from a dump file** – loading a dump.
6. **Perform a Point-in-time Recovery** – restoring to a chosen moment.

### Section 9. Table maintenance
1. **Check tables** – look for errors in tables or views.
2. **Analyze tables** – refresh statistics for the optimizer.
3. **Repair tables** – fix possibly corrupted MyISAM, ARCHIVE and CSV tables.
4. **Optimize tables** – reclaim space and speed up access.
5. **mysqlcheck** – command-line check/repair/analyze/optimize.

### Section 10. Using mysqladmin tool
Using the `mysqladmin` client for administration.
1. **mysqladmin** – overview of the utility.
2. **Create a new database** – with `mysqladmin`.
3. **Drop a database** – with `mysqladmin`.
4. **Change user's password** – with `mysqladmin`.

### Section 11. Other MySQL Administration Tasks
1. **Execute SQL files** – running a script file with `SOURCE`.
2. **Load Timezone Data** – filling the time zone tables on Windows, macOS and Linux.
3. **Kill a process in MySQL** – using `KILL`.
4. **MySQL port** – finding the port MySQL listens on.
