# MySQL RESIGNAL Statement

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-stored-procedure/mysql-resignal/ |
| **Category** | MySQL Stored Procedures › Error Handling |
| **Sample database** | classicmodels (current database; the procedures drop a non-existent table `XYZ`) |
| **MySQL version notes** | None stated in source |

## Overview
`RESIGNAL` is used inside a handler to pass an error condition on again (re-raise it), optionally changing its details. It works in stored procedures, stored functions, triggers and events.

## Introduction to the MySQL RESIGNAL statement
Three forms:

Re-raise the current condition unchanged:
```sql
RESIGNAL;
```
Re-raise it with new signal information:
```sql
RESIGNAL 
SET signal_information_item 
[, signal_information_item] ...;
```
Re-raise with a new condition value and, optionally, new signal information:
```sql
RESIGNAL condition_value
[SET signal_information_item 
[, signal_information_item] ...];
```

## MySQL RESIGNAL statement examples

### 1) Re-raising the same exception
A procedure that tries to drop a table `XYZ` that does not exist:
```sql
DELIMITER //

CREATE PROCEDURE DropTableXYZ()
BEGIN
  -- reraise the error
  DECLARE EXIT HANDLER FOR SQLEXCEPTION
  BEGIN
    RESIGNAL;
  END;
  
  -- drop a table that doesn't exist
  DROP TABLE XYZ;
END//

DELIMITER ;
```
The handler catches any `SQLEXCEPTION` and simply passes the very same error back out with `RESIGNAL`.
```sql
CALL DropTableXYZ();
```
**Output:**
```text
ERROR 1051 (42S02): Unknown table 'classicmodels.xyz'
```

### 2) Re-raising with new signal information
Here the handler changes the error number to 5 by setting `MYSQL_ERRNO`:
```sql
DROP PROCEDURE DropTableXYZ;

DELIMITER //

CREATE PROCEDURE DropTableXYZ()
BEGIN
  -- reraise the error
  DECLARE EXIT HANDLER FOR SQLEXCEPTION
  BEGIN
    RESIGNAL SET MYSQL_ERRNO = 5;
  END;
  
  -- drop a table that doesn't exist
  DROP TABLE XYZ;
END//

DELIMITER ;

CALL DropTableXYZ();
```
Calling it now reports a different error number:
```sql
CALL DropTableXYZ();
```
**Output:**
```text
ERROR 5 (42S02): Unknown table 'classicmodels.xyz'
```
The SQLSTATE and message stay the same; only the number differs from the original 1051.

### 3) Re-raising with a new condition value and signal information
The handler now changes both the SQLSTATE (to `45000`) and the error number:
```sql
DELIMITER //

CREATE PROCEDURE DropTableXYZ()
BEGIN
  -- reraise the error
  DECLARE EXIT HANDLER FOR SQLEXCEPTION
  BEGIN
    RESIGNAL SQLSTATE '45000' SET MYSQL_ERRNO = 5;
  END;
  
  -- drop a table that doesn't exist
  DROP TABLE XYZ;
END//

DELIMITER ;
```
```sql
CALL DropTableXYZ();
```
**Error:**
```text
ERROR 5 (45000): Unknown table 'classicmodels.xyz'
```

> **Added note (not from source):** Before running example 3 you must drop the procedure from example 2 (`DROP PROCEDURE DropTableXYZ;`), otherwise `CREATE PROCEDURE` fails because the name already exists.

## Key takeaways
- `RESIGNAL` re-raises an exception from within a handler, either unchanged or with modified condition value and/or signal information.
