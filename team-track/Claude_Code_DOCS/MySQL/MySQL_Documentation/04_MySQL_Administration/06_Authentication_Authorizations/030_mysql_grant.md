# MySQL GRANT

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-administration/mysql-grant/ |
| **Category** | MySQL Administration › Authentication & Authorizations |
| **Sample database** | classicmodels (employees; stored procedure `CheckCredit`) |
| **MySQL version notes** | None stated in source |

## Overview
An account created with `CREATE USER` can log in but can't do anything useful, such as selecting a database or
reading tables. The `GRANT` statement gives an account one or more privileges so it can work with database objects.

## Introduction to the MySQL GRANT statement
```sql
GRANT privilege [,privilege],.. 
ON privilege_level 
TO account_name;
```
- After `GRANT`, list one or more privileges, separated by commas.
- After `ON`, give the privilege level, i.e. how widely the privileges apply (see below).
- After `TO`, name the account receiving them.

Requirements: you need the `GRANT OPTION` privilege plus every privilege you are handing out. If the `read_only`
system variable is on, you also need `SUPER`.

## MySQL privilege levels
The source illustrates the levels with a diagram (image only). The levels are:

### Global privileges
Apply to every database on the server; use `*.*`:
```sql
GRANT SELECT 
ON *.* 
TO bob@localhost;
```
`bob@localhost` receives the privilege across all databases on the server.

### Database privileges
Apply to all objects in one database; use `database_name.*`:
```sql
GRANT INSERT 
ON classicmodels.* 
TO bob@localhost;
```
`bob@localhost` receives the privilege on all objects in `classicmodels`.

### Table privileges
Apply to all columns of one table; use `database_name.table_name`:
```sql
GRANT DELETE 
ON classicmodels.employees 
TO bob@localhsot;
```
`bob@localhost` can delete rows from `classicmodels.employees`. (The source's SQL misspells the host as
`localhsot`; it should be `bob@localhost`.)

If you leave out the database name, MySQL uses the current default database, or raises an error if none is selected.

### Column privileges
Apply to specific columns; list the columns for each privilege:
```sql
GRANT 
   SELECT (employeeNumner,lastName, firstName,email), 
   UPDATE(lastName) 
ON employees 
TO bob@localhost;
```
(`employeeNumner` is a typo in the source for `employeeNumber`.)

`bob@localhost` may read four columns – `employeeNumber`, `lastName`, `firstName`, `email` – and may update only
`lastName` in `employees`.

### Stored routine privileges
Apply to stored procedures and functions:
```sql
GRANT EXECUTE 
ON PROCEDURE CheckCredit 
TO bob@localhost;
```
`bob@localhost` can run the `CheckCredit` procedure in the current database.

### Proxy user privileges
Let one user act as a proxy for another, inheriting all of the proxied user's privileges:
```sql
GRANT PROXY 
ON root 
TO alice@localhost;
```
`alice@localhost` takes on all of `root`'s privileges.

## MySQL GRANT statement examples
The usual flow is `CREATE USER` first, then `GRANT`.

### Step 1: Create the user
```sql
CREATE USER super@localhost 
IDENTIFIED BY 'Secure1Pass!';
```

### Step 2: Show its privileges
```sql
SHOW GRANTS FOR super@localhost;
```
**Output:**
```text
+-------------------------------------------+
| Grants for super@localhost                |
+-------------------------------------------+
| GRANT USAGE ON *.* TO `super`@`localhost` |
+-------------------------------------------+
1 row in set (0.00 sec)
```
`USAGE` means the account can log in but holds no privileges.

### Step 3: Grant all privileges
```sql
GRANT ALL 
ON classicmodels.* 
TO super@localhost;
```
(The source's prose says "in all databases", but the statement grants all privileges on the `classicmodels`
database only.)

### Step 4: Show the privileges again
```sql
SHOW GRANTS FOR super@localhost;
```
**Output:**
```text
+------------------------------------------------------------------+
| Grants for super@localhost                                       |
+------------------------------------------------------------------+
| GRANT USAGE ON *.* TO `super`@`localhost`                        |
| GRANT ALL PRIVILEGES ON `classicmodels`.* TO `super`@`localhost` |
+------------------------------------------------------------------+
2 rows in set (0.00 sec)
```

## Permissible privileges for GRANT (and REVOKE)
> **Coverage note:** in the extracted source, this table's "Meaning" column is misaligned: most descriptions are
> shifted one row from the privilege they describe, and the description for `ALL` is missing. The level markers
> (X) are aligned correctly. Below, each source description has been moved back to its matching privilege; the
> meanings of `ALL` and `LOCK TABLES` are written in this document's own words because the source text for them was
> lost or misplaced.

| Privilege | Meaning | Global | Database | Table | Column | Stored Routine | Proxy |
|---|---|---|---|---|---|---|---|
| ALL [PRIVILEGES] | All privileges at the given level except `GRANT OPTION` (reconstructed) | | | | | | |
| ALTER | Use the `ALTER TABLE` statement | X | X | X | | | |
| ALTER ROUTINE | Alter and drop stored procedures or stored functions | X | X | | | X | |
| CREATE | Create databases and tables | X | X | X | | | |
| CREATE ROUTINE | Create stored procedures and stored functions | X | X | | | | |
| CREATE TABLESPACE | Create, alter or drop tablespaces and log file groups | X | | | | | |
| CREATE TEMPORARY TABLES | Create temporary tables with `CREATE TEMPORARY TABLE` | X | X | | | | |
| CREATE USER | Use `CREATE USER`, `DROP USER`, `RENAME USER` and `REVOKE ALL PRIVILEGES` | X | | | | | |
| CREATE VIEW | Create or modify views | X | X | X | | | |
| DELETE | Use the `DELETE` statement | X | X | X | | | |
| DROP | Drop databases, tables and views | X | X | X | | | |
| EVENT | Use events for the Event Scheduler | X | X | | | | |
| EXECUTE | Execute stored routines | X | X | X | | | |
| FILE | (source description lost in the misalignment; in MySQL it allows reading and writing files on the server host) | X | | | | | |
| GRANT OPTION | Grant or revoke privileges for other accounts | X | X | X | | X | X |
| INDEX | Create or drop indexes | X | X | X | | | |
| INSERT | Use the `INSERT` statement | X | X | X | X | | |
| LOCK TABLES | Use `LOCK TABLES` (reconstructed) | X | X | | | | |
| PROCESS | See all processes with `SHOW PROCESSLIST` | X | | | | | |
| PROXY | Enable user proxying | | | | | | |
| REFERENCES | Create foreign keys | X | X | X | X | | |
| RELOAD | Use the `FLUSH` statement | X | | | | | |
| REPLICATION CLIENT | Query where the master or slave servers are | X | | | | | |
| REPLICATION SLAVE | Let replica (slave) servers read binary log events from the master | X | | | | | |
| SELECT | Use the `SELECT` statement | X | X | X | X | | |
| SHOW DATABASES | Show all databases | X | | | | | |
| SHOW VIEW | Use `SHOW CREATE VIEW` | X | X | X | | | |
| SHUTDOWN | Use the `mysqladmin shutdown` command | X | | | | | |
| SUPER | Other administrative operations such as `CHANGE MASTER TO`, `KILL`, `PURGE BINARY LOGS`, `SET GLOBAL`, and `mysqladmin` commands | X | | | | | |
| TRIGGER | Use `TRIGGER` operations | X | X | X | | | |
| UPDATE | Use the `UPDATE` statement | X | X | X | X | | |
| USAGE | Equivalent to "no privileges" | | | | | | |

## Key takeaways
- `GRANT` assigns privileges to a user account, at global, database, table, column, stored routine or proxy level.
