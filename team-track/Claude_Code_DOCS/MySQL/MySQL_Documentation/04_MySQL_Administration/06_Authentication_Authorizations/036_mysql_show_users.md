# How to Show Users in MySQL

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-administration/mysql-show-users/ |
| **Category** | MySQL Administration › Authentication & Authorizations |
| **Sample database** | none (system database `mysql`, `information_schema`) |
| **MySQL version notes** | None stated in source |

## Overview
MySQL has no `SHOW USERS` command. This tutorial shows several ways to list accounts: querying the `mysql.user`
table, checking the current user, and listing users who are logged in right now.

## Listing all users by querying the user table

Log in from Command Prompt (Windows) or a terminal (Unix-like systems):

```sql
mysql -u root -p
```

Switch to the `mysql` system database:

```sql
use mysql;
```

Read the `user` column of the `user` table:

```sql
select user from user;
```

**Output:**
```text
+------------------+
| user             |
+------------------+
| mysql.infoschema |
| mysql.session    |
| mysql.sys        |
| root             |
+------------------+
4 rows in set (0.00 sec)
```

To see what other columns the `user` table offers, describe it:

```sql
DESC user;
```

Selecting more columns gives extra detail such as the host, whether the account is locked, and whether its
password has expired:

```sql
SELECT 
  user, 
  host, 
  account_locked, 
  password_expired 
FROM 
  user;
```

**Output:**
```text
+------------------+-----------+----------------+------------------+
| user             | host      | account_locked | password_expired |
+------------------+-----------+----------------+------------------+
| mysql.infoschema | localhost | Y              | N                |
| mysql.session    | localhost | Y              | N                |
| mysql.sys        | localhost | Y              | N                |
| root             | localhost | N              | N                |
+------------------+-----------+----------------+------------------+
4 rows in set (0.00 sec)
```

## Show the current user

The `user()` function returns the account of the current connection:

```sql
SELECT user();
```

**Output:**
```text
+----------------+
| user()         |
+----------------+
| root@localhost |
+----------------+
1 row in set (0.00 sec)
```

`current_user()` can be used instead:

```sql
SELECT current_user();
```

**Output:**
```text
+----------------+
| current_user() |
+----------------+
| root@localhost |
+----------------+
1 row in set (0.00 sec)
```

## Show all currently logged-in users

Query `information_schema.processlist` to see who is connected right now:

```sql
SELECT 
  user, 
  host, 
  db, 
  command 
FROM 
  information_schema.processlist;
```

**Output:**
```text
+-----------------+-----------------+-------+---------+
| user            | host            | db    | command |
+-----------------+-----------------+-------+---------+
| root            | localhost:62277 | mysql | Query   |
| event_scheduler | localhost       | NULL  | Daemon  |
+-----------------+-----------------+-------+---------+
2 rows in set (0.00 sec)
```

## Key takeaways
- List all accounts by querying the `user` table in the `mysql` database.
- `SELECT current_user();` (or `user()`) shows the current user.
- `information_schema.processlist` shows users currently connected.

## Additional explanation (not from source)
- `user()` returns the user/host the client connected as; `current_user()` returns the account MySQL actually
  used to authenticate. They usually match but can differ (e.g. with anonymous or wildcard-host accounts).
