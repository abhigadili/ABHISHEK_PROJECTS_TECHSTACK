# MySQL Prepared Statement

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-stored-procedure/mysql-prepared-statement/ |
| **Category** | MySQL Stored Procedures › Cursors |
| **Sample database** | none (own demo database `mydb` with table `users`) |
| **MySQL version notes** | None stated in source |

## Overview
Prepared statements let you write an SQL statement once with `?` placeholders, then supply concrete values each time you run it. This improves security (it helps prevent SQL injection) and performance (the server parses and optimizes the statement only once).

Prepared statements in SQL use three statements:
- `PREPARE`
- `EXECUTE`
- `DEALLOCATE PREPARE`

## PREPARE statement
```sql
PREPARE stmt_name FROM preparable_stmt;
```
- `stmt_name` – the name you give the prepared statement, written after `PREPARE`.
- `preparable_stmt` – after `FROM`, the SQL text containing `?` placeholders. It must be one single SQL statement.
- The server receives the text with placeholders, then parses, optimizes and precompiles it, producing the prepared statement.

Next, set user variables holding the values for the placeholders:
```sql
SET @var_name1 = value1;
SET @var_name2 = value2;
```

## EXECUTE statement
Runs the prepared statement with actual values:
```sql
EXECUTE stmt_name [USING @var_name [, @var_name] ...];
```
- If the statement contains `?` markers, pass user variables with the values in `USING`.
- Only user variables may be used as parameter values.
- A prepared statement can be executed any number of times, changing the variables between runs.

## DEALLOCATE PREPARE statement
Frees the resources held by a prepared statement:
```sql
{DEALLOCATE | DROP} PREPARE stmt_name;
```
- Name the statement after `PREPARE`.
- If you keep creating prepared statements without releasing them, you can hit the limit set by the `max_prepared_stmt_count` system variable.

The source includes a picture showing the flow: PREPARE → set variables → EXECUTE (repeatable) → DEALLOCATE PREPARE.

## Basic MySQL Prepared Statement Example

### 1) Setting up a sample table
Connect to MySQL from a command prompt / terminal:
```bash
mysql -u root -p
```
Create a database:
```sql
create database mydb;
```
Switch to it:
```sql
use mydb;
```
Create the `users` table:
```sql
CREATE TABLE users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) NOT NULL UNIQUE,
    email VARCHAR(100) NOT NULL UNIQUE
);
```

### 2) Inserting rows with a prepared statement
Prepare an insert statement with two placeholders:
```sql
PREPARE insert_user FROM 'INSERT INTO users (username, email) VALUES (?, ?)';
```
Set values for the username and email:
```sql
SET @username = 'john_doe';
SET @email = '[email protected]';
```
Execute it with those variables:
```sql
EXECUTE insert_user USING @username, @email;
```
Assign new values and execute again; this time MySQL reuses the already-compiled statement:
```sql
SET @username = 'jane_doe';
SET @email = '[email protected]';
EXECUTE insert_user USING @username, @email;
```
Check the table:
```sql
SELECT * FROM users;
```
**Output:**
```text
+----+----------+------------------+
| id | username | email            |
+----+----------+------------------+
|  1 | john_doe | [email protected] |
|  2 | jane_doe | [email protected] |
+----+----------+------------------+
2 rows in set (0.00 sec)
```
> **Added note (not from source):** `[email protected]` is an e-mail-obfuscation artefact of the downloaded page. The original values were distinct e-mail addresses for John and Jane (they must differ because `email` is `UNIQUE`).

Finally, release the prepared statement:
```sql
DEALLOCATE PREPARE insert_user;
```

## Key takeaways
- Prepared statements (`PREPARE`, `EXECUTE ... USING`, `DEALLOCATE PREPARE`) make queries more secure and can make repeated execution faster.
