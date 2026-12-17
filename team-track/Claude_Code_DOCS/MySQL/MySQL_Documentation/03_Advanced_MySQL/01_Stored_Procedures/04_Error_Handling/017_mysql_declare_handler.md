# MySQL DECLARE … HANDLER Statement

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-stored-procedure/mysql-declare-handler/ |
| **Category** | MySQL Stored Procedures › Error Handling |
| **Sample database** | none (own demo table `users`) |
| **MySQL version notes** | None stated in source |

## Overview
In MySQL, a *condition* is an error, warning or other exceptional situation. When one occurs inside a stored procedure you should react to it, for example by leaving the current block or carrying on. You do this by declaring a handler with `DECLARE ... HANDLER`.

## Introduction to the MySQL DECLARE … HANDLER statement
Syntax:
```sql
DECLARE { EXIT | CONTINUE } HANDLER
    FOR condition_value [, condition_value] ...
    statement
```
- `DECLARE { EXIT | CONTINUE } HANDLER` – defines what happens to the enclosing procedure when a listed condition occurs:
  - `EXIT` – execution of the stored procedure stops.
  - `CONTINUE` – execution carries on.
- `FOR condition_value [, condition_value] ...` – the condition(s) that trigger the handler; several can be listed, separated by commas.
- `statement` – a single statement or a block that runs when one of the conditions is raised.

### Possible `condition_value` forms
- `mysql_error_code` – an integer MySQL error code, e.g. `1051`.
- `SQLWARNING` – shorthand for all SQLSTATE values starting with `'01'`.
- `NOT FOUND` – shorthand for all SQLSTATE values starting with `'02'`.
- `SQLEXCEPTION` – shorthand for all SQLSTATE values that do **not** start with `'00'`, `'01'` or `'02'`.
- `SQLSTATE [VALUE] sqlstate_value` – a specific SQLSTATE string, such as `'42S01'`, which the source describes as "Unknown table".

### About SQLSTATE
An SQLSTATE is a five-character code describing the result of an SQL operation. It has two parts:
- **Class code** (first two characters) – the broad category of the error.
- **Subclass code** (last three characters) – a more precise reason within that category.

For instance, `'42S02'` means a table is missing: `42` is the class for syntax errors or access rule violations, and `S02` is the subclass for "table not found".

> **Added note (not from source):** In the MySQL error reference, `42S01` is actually "table already exists" (e.g. error 1050), while `42S02` is "unknown table / table doesn't exist" (errors 1051, 1146).

## MySQL DECLARE … HANDLER example

### Step 1: Create the `users` table
```sql
CREATE TABLE users (
    user_id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) UNIQUE NOT NULL,
    email VARCHAR(50) NOT NULL
);
```

### Step 2: Create the `insert_user` procedure with an EXIT handler
```sql
DELIMITER //

CREATE PROCEDURE insert_user(
	IN p_username VARCHAR(50), 
    IN p_email VARCHAR(50)
)
BEGIN
  -- SQLSTATE for unique constraint violation
  DECLARE EXIT HANDLER FOR SQLSTATE '23000'
  BEGIN
    -- Handler actions when a duplicate username is detected
    SELECT 'Error: Duplicate username. Please choose a different username.' AS Message;
  END;

  -- Attempt to insert the user into the table
  INSERT INTO users (username, email) VALUES (p_username, p_email);

  -- If the insertion was successful, display a success message
  SELECT 'User inserted successfully' AS Message;

END //

DELIMITER ;
```
How it works:
- The procedure takes a username and an email.
- It declares an exit handler that fires on a unique-constraint violation, identified by SQLSTATE `'23000'`:
  ```sql
  DECLARE EXIT HANDLER FOR SQLSTATE '23000'
  ```
- If that error happens, the handler returns this message and the procedure stops right away:
  ```sql
  SELECT 'Error: Duplicate username. Please choose a different username.' AS Message;
  ```
- The procedure tries the insert; a duplicate username sends control into the handler's `BEGIN ... END` block:
  ```sql
  INSERT INTO users (username, email) VALUES (p_username, p_email);
  ```
- When the insert works, the success message is returned:
  ```sql
  SELECT 'User inserted successfully' AS Message;
  ```

### Step 3: Call the procedure
```sql
CALL insert_user('jane','[email protected]');
```
> **Added note (not from source):** `[email protected]` is an e-mail-obfuscation artefact from the downloaded page; the original call passed an ordinary e-mail address string for the user `jane`.

**Output (first call):**
```text
+----------------------------+
| Message                    |
+----------------------------+
| User inserted successfully |
+----------------------------+
1 row in set (0.01 sec)

Query OK, 0 rows affected (0.01 sec)
```
Running the same call a second time violates the `UNIQUE` constraint on `username`, so the handler responds:

**Output (second call):**
```text
+----------------------------------------------------------------+
| Message                                                        |
+----------------------------------------------------------------+
| Error: Duplicate username. Please choose a different username. |
+----------------------------------------------------------------+
1 row in set (0.00 sec)

Query OK, 0 rows affected (0.01 sec)
```

## Key takeaways
- Handlers let stored procedures deal with conditions such as warnings and errors.
- Declare a handler with `DECLARE ... HANDLER`, choosing `EXIT` or `CONTINUE`.
