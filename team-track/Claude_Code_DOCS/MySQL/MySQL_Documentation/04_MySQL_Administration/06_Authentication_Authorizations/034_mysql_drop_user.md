# MySQL DROP USER

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-administration/mysql-drop-user/ |
| **Category** | MySQL Administration › Authentication & Authorizations |
| **Sample database** | none (own demo database `people` with table `persons`; demo users) |
| **MySQL version notes** | `IF EXISTS` clause available from MySQL 5.7.8 |

## Overview
`DROP USER` deletes one or more user accounts from the MySQL server, together with all of their privileges.

## Introduction to the DROP USER statement

Basic form:

```sql
DROP USER account_name;
```

(The source also shows a syntax diagram image for this statement.)

Put the account to remove after `DROP USER`. To remove several accounts in one statement, separate them with commas:

```sql
DROP USER account_name [,account_name2]...
```

Dropping an account that does not exist raises an error.

**Version note:** from MySQL 5.7.8 you can add `IF EXISTS` so the statement only removes accounts that exist:

```sql
DROP USER [IF EXISTS] account_name [,account_name2]...;
```

Apart from deleting the account, `DROP USER` also deletes every privilege the account has from all grant tables.

## DROP USER examples

### Example 1: Drop a single user

Connect as `root`:

```sql
mysql -u root -p
```

Enter the root password when prompted:

```sql
Enter password: ********
```

Create four accounts: `api@localhost`, `remote`, `dbadmin@localhost` and `alice@localhost`:

```sql
create user api@localhost, 
remote, 
dbadmin@localhost, 
alice@localhost identified by 'Secure1Pass!';
```

List the users on the server:

```sql
select 
  user, 
  host 
from 
  mysql.user;
```

**Output:**
```text
+------------------+-----------+
| user             | host      |
+------------------+-----------+
| remote           | %         |
| alice            | localhost |
| api              | localhost |
| bob              | localhost |
| dbadmin          | localhost |
| mysql.infoschema | localhost |
| mysql.session    | localhost |
| mysql.sys        | localhost |
| root             | localhost |
+------------------+-----------+
9 rows in set (0.00 sec)
```

Drop `dbadmin@localhost`:

```sql
drop user dbadmin@localhost;
```

List the users again:

```sql
select 
  user, 
  host 
from 
  mysql.user;
```

**Output:**
```text
+------------------+-----------+
| user             | host      |
+------------------+-----------+
| remote           | %         |
| alice            | localhost |
| api              | localhost |
| bob              | localhost |
| mysql.infoschema | localhost |
| mysql.session    | localhost |
| mysql.sys        | localhost |
| root             | localhost |
+------------------+-----------+
8 rows in set (0.00 sec)
```

`dbadmin@localhost` no longer appears, so it was removed.

### Example 2: Drop several users at once

```sql
drop user api@localhost, remote;
```

Check the user list:

```sql
select user, host from mysql.user;
```

**Output:**
```text
+------------------+-----------+
| user             | host      |
+------------------+-----------+
| alice            | localhost |
| bob              | localhost |
| mysql.infoschema | localhost |
| mysql.session    | localhost |
| mysql.sys        | localhost |
| root             | localhost |
+------------------+-----------+
6 rows in set (0.00 sec)
```

### Example 3: Drop a user that is currently connected

Set-up: create a `people` database, switch to it and create a `persons` table:

```sql
create database people;
```

```sql
use people;
```

```sql
create table persons(
  id int auto_increment, 
  firstName varchar(100) not null, 
  lastName varchar(100) not null, 
  primary key(id)
);
```

Give `alice` full privileges on `people`:

```sql
grant all privileges on people.* to alice@localhost;
```

In a second session, log in as `alice`:

```sql
mysql -u alice -p
```

```sql
Enter password: ************
```

Still as `alice`, select the database and insert a row:

```sql
use people;
```

```sql
insert into persons(firstname, lastname) 
values 
  ('John', 'Doe');
```

Now you want to drop `alice@localhost` while she is still connected. A dropped account that is still connected
keeps working normally until it next tries to log in. Ideally you tell the user beforehand; if that is not
possible, terminate the user's sessions first and then drop the account.

From the root session, find the connection id with `SHOW PROCESSLIST`:

```sql
show processlist;
```

**Output:**
```text
+----+-----------------+-----------------+--------+---------+-------+------------------------+------------------+
| Id | User            | Host            | db     | Command | Time  | State                  | Info             |
+----+-----------------+-----------------+--------+---------+-------+------------------------+------------------+
|  4 | event_scheduler | localhost       | NULL   | Daemon  | 31803 | Waiting on empty queue | NULL             |
| 20 | root            | localhost:63851 | NULL   | Query   |     0 | starting               | show processlist |
| 21 | alice           | localhost:64060 | people | Sleep   |    14 |                        | NULL             |
+----+-----------------+-----------------+--------+---------+-------+------------------------+------------------+
```

Alice's connection has id `21`. Terminate it:

```sql
KILL 21;
```

Any further query from alice's session then fails with:

```sql
ERROR 2013 (HY000): Lost connection to MySQL server during query
```

Finally, drop the account:

```sql
drop user alice@localhost;
```

## Key takeaways
- `DROP USER` removes one or more accounts (comma-separated) and all their privileges.
- Use `IF EXISTS` (MySQL 5.7.8+) to avoid an error when the account may not exist.
- Dropping a connected user does not end its current session; use `SHOW PROCESSLIST` and `KILL` first if needed.
