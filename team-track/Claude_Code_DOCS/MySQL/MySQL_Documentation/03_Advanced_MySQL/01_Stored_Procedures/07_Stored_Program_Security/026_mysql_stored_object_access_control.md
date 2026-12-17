# MySQL Stored Object Access Control

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-stored-procedure/mysql-stored-object-access-control/ |
| **Category** | MySQL Stored Procedures › Stored Program Security |
| **Sample database** | none (own demo database `testdb` with table `messages`) |
| **MySQL version notes** | From MySQL 8.0.16, `SYSTEM_USER` privilege needed to set a `DEFINER` that has `SYSTEM_USER` |

## Overview
Stored programs (stored procedures, stored functions, triggers and events) always run inside a *security context* that decides which privileges they have. MySQL controls this context with two characteristics: `DEFINER` and `SQL SECURITY`.

## The DEFINER attribute
When creating a stored routine you may name a MySQL account as its `DEFINER`:
```sql
CREATE [DEFINER=user] PROCEDURE spName(parameter_list)
...

CREATE [DEFINER=user] FUNCTION sfName()
...
```
- Without `DEFINER`, the current user account becomes the definer.
- With the `SUPER` or `SET_USER_ID` privilege you can name any account as definer. Naming an account that does not exist produces a warning.
- **Version note:** As of MySQL 8.0.16, assigning a definer that holds the `SYSTEM_USER` privilege requires you to have `SYSTEM_USER` yourself.

## The SQL SECURITY characteristic
Stored procedures, stored functions and views can carry an `SQL SECURITY` clause set to `DEFINER` or `INVOKER`:
```sql
CREATE [DEFINER=user] PROCEDURE spName(parameter_list)
SQL SECURITY [DEFINER | INVOKER]
...

CREATE [DEFINER=user] FUNCTION sfName(parameter_list)
SQL SECURITY [DEFINER | INVOKER]
...
```

### SQL SECURITY DEFINER
- The object runs in the definer's security context, i.e. with the privileges of the account named in `DEFINER`.
- The caller (invoker) may have fewer privileges than the definer. If a low-privilege invoker calls an object defined by a high-privilege definer, the invoker can, through that object, do things it could not do directly.

### SQL SECURITY INVOKER
- The routine or view runs with the privileges of whoever calls it.
- In this mode the `DEFINER` attribute plays no role when the object executes.

## Stored object access control example

### Steps 1–3: Create the database and table
```sql
CREATE DATABASE testdb;
```
```sql
USE testdb;
```
```sql
CREATE TABLE messages (
    id INT AUTO_INCREMENT,
    message VARCHAR(100) NOT NULL,
    PRIMARY KEY (id)
);
```

### Step 4: A DEFINER-security procedure that inserts a message
```sql
DELIMITER $$

CREATE DEFINER = root@localhost PROCEDURE InsertMessage( 
    msg VARCHAR(100)
)
SQL SECURITY DEFINER
BEGIN
    INSERT INTO messages(message)
    VALUES(msg);
END$$

DELIMITER ;
```
- The definer is `root@localhost`, a superuser with all privileges.
- With `SQL SECURITY DEFINER`, anyone who calls this procedure runs it with root's privileges.

### Steps 5–6: Create a limited user and grant EXECUTE
```sql
CREATE USER dev@localhost 
IDENTIFIED BY 'Abcd1234';
```
Allow `dev@localhost` to run any stored procedure in `testdb`:
```sql
GRANT EXECUTE ON testdb.* 
TO dev@localhost;
```

### Steps 7–9: Log in as dev and look around
```bash
mysql -u dev@localhost -p
```
```sql
mysql> show databases;
```
**Output:**
```text
+--------------------+
| Database           |
+--------------------+
| information_schema |
| testdb             |
+--------------------+
2 rows in set (0.00 sec)
```
```sql
mysql> use testdb;
```

### Step 10: Call InsertMessage as dev
```sql
mysql> call InsertMessage('Hello World');
```
**Output:**
```text
Query OK, 1 row affected (0.01 sec)
```
`dev@localhost` has no privileges on `messages`, yet the insert works, because the procedure runs in the security context of `root@localhost`.

### Step 11: An INVOKER-security procedure (created in root's session)
```sql
DELIMITER $$

CREATE DEFINER=root@localhost 
PROCEDURE UpdateMessage( 
    msgId INT,
    msg VARCHAR(100)
)
SQL SECURITY INVOKER
BEGIN
    UPDATE messages
    SET message = msg
    WHERE id = msgId;
END$$

DELIMITER ;
```
`UpdateMessage` runs with the privileges of whoever invokes it.

### Step 12: Call UpdateMessage as dev
```sql
mysql> call UpdateMessage(1,'Good Bye');
```
This time the procedure executes with `dev@localhost`'s own privileges. Since dev has none on `messages`, the update is rejected:
```text
ERROR 1142 (42000): UPDATE command denied to user 'dev'@'localhost' for table 'messages'
```

## Key takeaways
- Stored objects run in a security context controlled by `DEFINER` and `SQL SECURITY`.
- `SQL SECURITY DEFINER` uses the definer's privileges (the caller only needs `EXECUTE`); `SQL SECURITY INVOKER` uses the caller's privileges.

## Additional explanation (not from source)
- The usual login form is `mysql -u dev -p` (user name only); `dev@localhost` is the account name as written in SQL statements.
