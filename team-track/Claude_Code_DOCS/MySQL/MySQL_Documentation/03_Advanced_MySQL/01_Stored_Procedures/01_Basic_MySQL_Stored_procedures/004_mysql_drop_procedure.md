# MySQL DROP PROCEDURE

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-stored-procedure/mysql-drop-procedure/ |
| **Category** | MySQL Stored Procedures › Basic MySQL Stored procedures |
| **Sample database** | classicmodels (`employees`, `offices`, `payments`, `customers`) |
| **MySQL version notes** | None stated in source |

## Overview
`DROP PROCEDURE` removes a stored procedure that was created with `CREATE PROCEDURE`. This tutorial covers the
syntax, the `IF EXISTS` option, and dropping a procedure through MySQL Workbench.

## Introduction to the MySQL DROP PROCEDURE statement
```sql
DROP PROCEDURE [IF EXISTS] sp_name;
```
- `sp_name` – the procedure to delete, written after `DROP PROCEDURE`.
- `IF EXISTS` – drop the procedure only if it exists.

Dropping a procedure that does not exist causes an error; with `IF EXISTS`, MySQL issues a warning instead.

You need the `ALTER ROUTINE` privilege on the procedure to drop it.

## MySQL DROP PROCEDURE examples

### Example 1: Basic DROP PROCEDURE
Create a procedure that returns employees with their office location:

```sql
DELIMITER $$

CREATE PROCEDURE GetEmployees()
BEGIN
    SELECT 
        firstName, 
        lastName, 
        city, 
        state, 
        country
    FROM employees
    INNER JOIN offices using (officeCode);
    
END$$

DELIMITER ;
```

Drop it:

```sql
DROP PROCEDURE GetEmployees;
```

### Example 2: Dropping a non-existent procedure, with and without IF EXISTS
Without `IF EXISTS`:

```sql
DROP PROCEDURE abc;
```
**Output:**
```text
Error Code: 1305. PROCEDURE classicmodels.abc does not exist
```

With `IF EXISTS`:

```sql
DROP PROCEDURE IF EXISTS abc;
```
**Output:**
```text
0 row(s) affected, 1 warning(s): 1305 PROCEDURE classicmodels.abc does not exist
```
This time only a warning is raised. You can display it with:

```sql
SHOW WARNINGS;
```
The source shows the result as a screenshot: a warning row with code 1305 and the message that
`PROCEDURE classicmodels.abc does not exist`.

## Dropping a stored procedure using MySQL Workbench

### Example 3: Create `GetPayments()` and drop it in Workbench
```sql
DELIMITER $$

CREATE PROCEDURE GetPayments()
BEGIN
    SELECT 
        customerName, 
        checkNumber, 
        paymentDate, 
        amount
    FROM payments
    INNER JOIN customers 
        using (customerNumber);
END$$

DELIMITER ;
```
This procedure returns customer names with their payment details.

Steps in Workbench (each shown as a screenshot in the source):
1. Right-click the procedure name and choose **Drop Stored Procedure…**. A confirmation window appears.
2. Click **Review SQL** to see the statement Workbench will run, or **Drop Now** to drop the procedure
   immediately.
3. After reviewing the SQL, click **Execute** to drop the procedure.

## Key takeaways
- `DROP PROCEDURE` removes a stored procedure (requires the `ALTER ROUTINE` privilege).
- `IF EXISTS` turns the "does not exist" error into a warning.
