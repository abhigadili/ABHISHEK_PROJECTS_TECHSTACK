# MySQL DROP FUNCTION

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-stored-procedure/mysql-drop-function/ |
| **Category** | MySQL Stored Procedures › Stored Functions |
| **Sample database** | classicmodels (`orders`) |
| **MySQL version notes** | None stated in source |

## Overview
`DROP FUNCTION` removes a stored function from the database.

## Introduction to the MySQL DROP FUNCTION statement
```sql
DROP FUNCTION [IF EXISTS] function_name;
```
- Write the function's name after `DROP FUNCTION`.
- `IF EXISTS` makes the drop conditional: if the function is not there, no error is raised (a warning is issued instead).

## MySQL DROP FUNCTION example
The demo relates to the `orders` table of the sample database (structure shown as an image in the source).

### Step 1: Create `OrderLeadTime`
The function returns the number of days between an order date and its required date:
```sql
DELIMITER $$

CREATE FUNCTION OrderLeadTime (
    orderDate DATE,
    requiredDate DATE
) 
RETURNS INT
DETERMINISTIC
BEGIN
    RETURN requiredDate - orderDate;
END$$

DELIMITER ;
```

### Step 2: Drop it
```sql
DROP FUNCTION OrderLeadTime;
```

### Step 3: Drop a function that does not exist
```sql
DROP FUNCTION IF EXISTS NonExistingFunction;
```
MySQL responds with a warning rather than an error:
```text
0 row(s) affected, 1 warning(s): 1305 FUNCTION classicmodels.NonExistingFunction does not exist
```
To see the warning details:
```sql
SHOW WARNINGS;
```
The source shows the result as a screenshot: one warning row with code 1305 stating that `FUNCTION classicmodels.NonExistingFunction does not exist`.

## Key takeaways
- Use `DROP FUNCTION` (optionally with `IF EXISTS`) to remove a stored function.

## Additional explanation (not from source)
- Subtracting two `DATE` values with `-` converts them to numbers like `20240315` rather than computing days; `DATEDIFF(requiredDate, orderDate)` is the reliable way to get the day difference.
