# MySQL ALTER PROCEDURE Statement

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-stored-procedure/alter-stored-procedure/ |
| **Category** | MySQL Stored Procedures › Basic MySQL Stored procedures |
| **Sample database** | classicmodels (`employees`, `orderdetails`) |
| **MySQL version notes** | None stated in source |

## Overview
`ALTER PROCEDURE` changes the *characteristics* of an existing stored procedure (comment, SQL data access, security
context, ...). It cannot change parameters or the body; for that you drop and recreate the procedure, which is also
what MySQL Workbench does behind the scenes.

## Introduction to MySQL ALTER PROCEDURE statement
```sql
ALTER PROCEDURE sp_name [characteristic ...]
```
- Write the procedure name after `ALTER PROCEDURE`, **without** parentheses.
- Then list the characteristics to change.

Characteristics that can be changed:

```text
characteristic: {
    COMMENT 'string'
  | LANGUAGE SQL
  | { CONTAINS SQL | NO SQL | READS SQL DATA | MODIFIES SQL DATA }
  | SQL SECURITY { DEFINER | INVOKER }
}
```

**Limitation:** `ALTER PROCEDURE` cannot add or remove parameters or change the body. To make such changes:
1. Drop the procedure with `DROP PROCEDURE`.
2. Recreate it with `CREATE PROCEDURE`.

Back up the procedure's definition before changing it so that you can restore it if something goes wrong.

## MySQL ALTER PROCEDURE statement example

### Example 1: Add a comment to a procedure
Connect to the sample database:

```bash
mysql -u root -p classicmodels
```

Create a procedure that returns all employees (the source's prose calls it `GetAllEmployees()`, but the code names
it `GetEmployees`):

```sql
DELIMITER //

CREATE PROCEDURE GetEmployees()
BEGIN
	SELECT * FROM employees;
END // 

DELIMITER ;
```

Show its definition:

```sql
SHOW CREATE PROCEDURE GetEmployees\G
```
**Output:**
```text
*************************** 1. row ***************************
           Procedure: GetEmployees
            sql_mode: ONLY_FULL_GROUP_BY,STRICT_TRANS_TABLES,NO_ZERO_IN_DATE,NO_ZERO_DATE,ERROR_FOR_DIVISION_BY_ZERO,NO_ENGINE_SUBSTITUTION
    Create Procedure: CREATE DEFINER=`root`@`localhost` PROCEDURE `GetEmployees`()
BEGIN
        SELECT * FROM employees;
END
character_set_client: utf8mb4
collation_connection: utf8mb4_0900_ai_ci
  Database Collation: utf8mb4_bin
1 row in set (0.00 sec)
```

Add a comment with `ALTER PROCEDURE`:

```sql
ALTER PROCEDURE GetEmployees COMMENT "Get employees";
```

Show the definition again:

```sql
 SHOW CREATE PROCEDURE GetEmployees\G
```
**Output:**
```text
*************************** 1. row ***************************
           Procedure: GetEmployees
            sql_mode: ONLY_FULL_GROUP_BY,STRICT_TRANS_TABLES,NO_ZERO_IN_DATE,NO_ZERO_DATE,ERROR_FOR_DIVISION_BY_ZERO,NO_ENGINE_SUBSTITUTION
    Create Procedure: CREATE DEFINER=`root`@`localhost` PROCEDURE `GetEmployees`()
    COMMENT 'Get employees'
BEGIN
        SELECT * FROM employees;
END
character_set_client: utf8mb4
collation_connection: utf8mb4_0900_ai_ci
  Database Collation: utf8mb4_bin
1 row in set (0.00 sec)
```
The new line confirms the comment was added:

```sql
COMMENT 'Get employees'
```

## Modifying a stored procedure using MySQL Workbench
Workbench can change parameters and body by dropping and recreating the procedure for you.

### Example 2: Change `GetOrderAmount()` in Workbench
Create a procedure that returns the total amount of all sales orders:

```sql
DELIMITER $$

CREATE PROCEDURE GetOrderAmount()
BEGIN
    SELECT 
        SUM(quantityOrdered * priceEach) 
    FROM orderDetails;
END$$

DELIMITER ;
```
Suppose you now want the total for one particular order; that requires a new parameter and changed code.

Steps (each shown as a screenshot in the source):
1. Right-click the procedure and choose **Alter Stored Procedure…**. Workbench opens a tab with the procedure's
   definition.
2. Make the changes and click **Apply**. A SQL script review window appears; it shows (marked (1) and (2) in the
   source's screenshot) that Workbench implements the change as a `DROP PROCEDURE` followed by a
   `CREATE PROCEDURE`.
3. Click **Apply** to run the script. Workbench shows a window with the execution status.
4. Click **Finish** to complete the change.

The source does not print the modified procedure's code; it is only visible in the screenshots.

## Key takeaways
- `ALTER PROCEDURE` modifies a stored procedure's characteristics (e.g. `COMMENT`, `SQL SECURITY`).
- To change parameters or the body, drop and recreate the procedure (Workbench automates this).
