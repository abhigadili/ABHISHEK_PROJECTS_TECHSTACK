# MySQL CREATE USER

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-administration/mysql-create-user/ |
| **Category** | MySQL Administration › Authentication & Authorizations |
| **Sample database** | none (creates demo database `bobdb` with table `todos`) |
| **MySQL version notes** | None stated in source |

## Overview
MySQL normally creates a `root` account at installation, with full control over all databases, tables, users and
so on. Best practice is to reserve `root` for administration and create separate accounts, with only the
privileges they need, for everything else. This tutorial shows how to do that with `CREATE USER`.

## Introduction to MySQL CREATE USER statement
```sql
CREATE USER [IF NOT EXISTS] account_name 
IDENTIFIED BY 'password';
```

**Account name.** Comes after `CREATE USER` and has two parts joined by `@`:
```sql
username@hostname
```
- `username` – the user's name.
- `hostname` – the host the user connects from. It is optional; leaving it out lets the user connect from any
  host, which is the same as:
```sql
username@%
```
- If either part contains special characters such as spaces or hyphens, quote each part separately:
```sql
'bob-cat'@'hostname'
```
  Besides single quotes, backticks (`` ` ``) or double quotes (`"`) also work.

**Password.** Goes after `IDENTIFIED BY`.

**IF NOT EXISTS.** Creates the user only when it doesn't exist yet; otherwise MySQL just issues a warning.

A newly created user has no privileges. Use `GRANT` to give it some.

## MySQL CREATE USER example

### Step 1: Connect as root
```bash
mysql -u root -p
```
```text
Enter password: ********
```

### Step 2: List existing users
```sql
SELECT
  user 
FROM 
  mysql.user;
```
**Output:**
```text
+------------------+
| user             |
+------------------+
| mysql.infoschema |
| mysql.saession   |
| mysql.sys        |
| root             |
+------------------+    
```
(`mysql.saession` is a typo in the source's output for `mysql.session`.)

### Step 3: Create user bob
```sql
create user bob@localhost 
identified by 'Secure1pass!';
```

### Step 4: List users again
```sql
select user from mysql.user;
```
**Output:**
```text
+------------------+
| user             |
+------------------+
| bob              |
| mysql.infoschema |
| mysql.session    |
| mysql.sys        |
| root             |
+------------------+
5 rows in set (0.00 sec)
```
`bob` now exists.

### Step 5: Log in as bob in a second session
```bash
mysql -u bob -p
```
```text
Enter password: ********
```

### Step 6: See which databases bob can access
```sql
show databases;
```
**Output:**
```text
+--------------------+
| Database           |
+--------------------+
| information_schema |
| performance_schema |
+--------------------+
2 rows in set (0.01 sec)
```

### Step 7–9: As root, create a database and a table
```sql
create database bobdb;
```
```sql
use bobdb;
```
```sql
create table todos(
   id int auto_increment primary key,
   title varchar(255) not null,
   completed bool default false
);
```

### Step 10: As root, grant bob all privileges on bobdb
```sql
grant all privileges on bobdb.* to bob@localhost;
```
(`GRANT` is covered in its own tutorial.)

### Step 11: In bob's session, list databases again
```sql
show databases;
```
**Output:**
```text
+--------------------+
| Database           |
+--------------------+
| bobdb              |
| information_schema |
| performance_schema |
+--------------------+
3 rows in set (0.00 sec)
```
`bobdb` is now visible to bob.

### Steps 12–13: Select bobdb and list its tables
```sql
use bobdb;
```
```sql
show tables;
```
**Output:**
```text
+-----------------+
| Tables_in_bobdb |
+-----------------+
| todos           |
+-----------------+
1 row in set (0.00 sec)
```
(The source's prose calls this the `lists` table; the actual table is `todos`.)

### Steps 14–15: Insert and query as bob
```sql
insert into todos(title) 
values('Learn MySQL');
```
```sql
select * from todos;
```
**Output:**
```text
+----+-------------+-----------+
| id | title       | completed |
+----+-------------+-----------+
|  1 | Learn MySQL |         0 |
+----+-------------+-----------+
1 row in set (0.00 sec)
```
bob has full control over `bobdb`.

### Finally: disconnect both sessions
```sql
exit
```

## Key takeaways
- `CREATE USER` adds a new user account to the MySQL server; the account starts with no privileges.
