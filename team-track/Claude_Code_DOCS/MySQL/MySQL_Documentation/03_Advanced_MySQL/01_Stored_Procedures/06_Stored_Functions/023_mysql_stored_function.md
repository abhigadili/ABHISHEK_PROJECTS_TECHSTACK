# MySQL Stored Function

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-stored-procedure/mysql-stored-function/ |
| **Category** | MySQL Stored Procedures › Stored Functions |
| **Sample database** | classicmodels (`customers`) |
| **MySQL version notes** | None stated in source |

## Overview
A stored function is a stored program whose purpose is to return exactly one value. It is a good place to package a frequently used formula or business rule so it can be reused in SQL statements and other stored programs. Unlike a stored procedure, a function can be used anywhere an expression is allowed in an SQL statement, which keeps procedural code readable and maintainable. Functions are created with `CREATE FUNCTION`.

## Introduction to MySQL Stored Function
Basic syntax:
```sql
DELIMITER $$

CREATE FUNCTION function_name(
    param1,
    param2,…
)
RETURNS datatype
[NOT] DETERMINISTIC
BEGIN
 -- statements
END $$

DELIMITER ;
```
Explanation:
1. **Name** – put the function name after `CREATE FUNCTION`.
2. **Parameters** – list them in parentheses after the name. Every parameter of a stored function is an `IN` parameter; you are not allowed to write `IN`, `OUT` or `INOUT` modifiers.
3. **Return type** – give the data type of the returned value in `RETURNS`; any valid MySQL data type is allowed.
4. **Determinism** – mark the function `DETERMINISTIC` or `NOT DETERMINISTIC`:
   - a deterministic function always gives the same result for the same inputs;
   - a non-deterministic one can give different results for the same inputs;
   - if neither keyword is written, MySQL assumes `NOT DETERMINISTIC`.
5. **Body** – write the logic inside `BEGIN ... END`. It must contain at least one `RETURN` statement, which hands a value back to the caller. As soon as `RETURN` executes, the function stops.

## MySQL CREATE FUNCTION example
Uses the `customers` table of the sample database (structure shown as an image in the source). The function below returns a customer level derived from a credit amount:
```sql
DELIMITER $$

CREATE FUNCTION CustomerLevel(
	credit DECIMAL(10,2)
) 
RETURNS VARCHAR(20)
DETERMINISTIC
BEGIN
    DECLARE customerLevel VARCHAR(20);

    IF credit > 50000 THEN
		SET customerLevel = 'PLATINUM';
    ELSEIF (credit >= 50000 AND 
			credit <= 10000) THEN
        SET customerLevel = 'GOLD';
    ELSEIF credit < 10000 THEN
        SET customerLevel = 'SILVER';
    END IF;
	-- return the customer level
	RETURN (customerLevel);
END$$

DELIMITER ;
```
> **Added note (not from source):** The `GOLD` branch condition `credit >= 50000 AND credit <= 10000` can never be true, so credits from 10000 to 50000 return `NULL`. The intended condition is `credit >= 10000 AND credit <= 50000`.

After creation, the function appears under the **Functions** node of the database in MySQL Workbench (screenshot in the source).

You can also list the stored functions of the current `classicmodels` database:
```sql
SHOW FUNCTION STATUS WHERE db = 'classicmodels';
```
The source shows the result as a screenshot: a row describing `CustomerLevel` in `classicmodels` with its status characteristics.

### Calling a stored function in an SQL statement
```sql
SELECT 
    customerName, 
    CustomerLevel(creditLimit)
FROM
    customers
ORDER BY 
    customerName;
```
The result is shown in the source only as a screenshot: each customer name listed alphabetically with the level computed from its `creditLimit`.

### Calling a stored function in a stored procedure
A procedure that looks up a customer's credit limit and passes it to `CustomerLevel()`:
```sql
DELIMITER $$

CREATE PROCEDURE GetCustomerLevel(
    IN  customerNo INT,  
    OUT customerLevel VARCHAR(20)
)
BEGIN

	DECLARE credit DEC(10,2) DEFAULT 0;
    
    -- get credit limit of a customer
    SELECT 
		creditLimit 
	INTO credit
    FROM customers
    WHERE 
		customerNumber = customerNo;
    
    -- call the function 
    SET customerLevel = CustomerLevel(credit);
END$$

DELIMITER ;
```
Call it:
```sql
CALL GetCustomerLevel(131,@customerLevel);
SELECT @customerLevel;
```
**Output:**
```text
+----------------+
| @customerLevel |
+----------------+
| PLATINUM       |
+----------------+
1 row in set (0.00 sec)
```

**Performance caution:** if a stored function itself queries tables, avoid calling it from inside other SQL statements, because it can noticeably slow those queries down.

## Key takeaways
- A stored function is reusable, encapsulated code in the database that performs a task and returns a single value.
- Create one with `CREATE FUNCTION`.
- Stored functions improve the modularity and efficiency of SQL statements.
