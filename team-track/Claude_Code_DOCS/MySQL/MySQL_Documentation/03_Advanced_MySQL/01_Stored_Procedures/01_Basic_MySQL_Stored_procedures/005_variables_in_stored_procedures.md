# MySQL Stored Procedure Variables

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-stored-procedure/variables-in-stored-procedures/ |
| **Category** | MySQL Stored Procedures › Basic MySQL Stored procedures |
| **Sample database** | classicmodels (`products`, `orders`) |
| **MySQL version notes** | As of MySQL 8.0.34, one `DECLARE` cannot declare variables of different types |

## Overview
A variable is a named data object whose value can change while a stored procedure runs. Variables usually hold
intermediate results and are local to the procedure. Every variable must be declared before it is used.

## Declaring variables
```sql
DECLARE variable_name datatype(size) [DEFAULT default_value];
```
- **Name:** comes after `DECLARE` and must follow the naming rules for MySQL table columns.
- **Data type and size:** any MySQL type, e.g. `INT`, `VARCHAR`, `DATETIME`.
- **Default:** set with `DEFAULT`; without it the variable starts as `NULL`.

### Example 1: One variable with a default
```sql
DECLARE totalSale DEC(10,2) DEFAULT 0.0;
```
`totalSale` is a `DEC(10,2)` initialised to `0.0`.

### Example 2: Several variables of the same type
One `DECLARE` can define multiple variables that share a type:

```sql
DECLARE totalQty, stockCount INT DEFAULT 0;
```
Both integers start at zero. Once declared, the variables can be used.

### Example 3: Different types need separate DECLAREs
**Version note:** as of MySQL 8.0.34, you cannot declare variables of different data types in one `DECLARE`
statement. This causes a syntax error:

```sql
DECLARE amount DECMIAL(10,2), 
        currency CHAR(3) DEFAULT 'USD';
```

Use one `DECLARE` per type instead:

```sql
DECLARE amount DECMIAL(10,2);
DECLARE currency CHAR(3) DEFAULT 'USD';
```
> **Added note (not from source):** `DECMIAL` is a typo in the source for `DECIMAL` (kept as in the source). As
> written, even the "fixed" version fails because of the typo; use `DECLARE amount DECIMAL(10,2);` when you try it.

## Assigning variables
Use `SET`:

```sql
SET variable_name = value;
```

### Example 4: SET
```sql
DECLARE total INT DEFAULT 0;
SET total = 10;
```
After the assignment `total` is 10.

### Example 5: SELECT INTO
`SELECT ... INTO` stores the result of a query in a variable:

```sql
DECLARE productCount INT DEFAULT 0;

SELECT COUNT(*) 
INTO productCount
FROM products;
```
- `productCount` is declared and initialised to 0.
- `SELECT INTO` then puts the number of rows in `products` into it.

## Variable scopes
- A variable's scope determines how long it lives. A variable declared in a stored procedure goes out of scope when
  the procedure's `END` is reached.
- A variable declared inside a `BEGIN ... END` block goes out of scope at that block's `END`.
- Because a variable is valid only within its scope, you may declare variables with the same name in different
  scopes, but doing so is considered poor practice.
- A variable whose name starts with `@` is a session variable; it remains available until the session ends.

## MySQL Stored Procedure Variable Example

### Example 6: `GetTotalOrder()`
```sql
DELIMITER $$

CREATE PROCEDURE GetTotalOrder()
BEGIN
	DECLARE totalOrder INT DEFAULT 0;
    
	SELECT 
		COUNT(*)
	INTO totalOrder FROM
		orders;
    
	SELECT totalOrder;
END$$

DELIMITER ;
```

How it works:

1. Declare `totalOrder`, defaulting to zero, to hold the number of orders:

```sql
DECLARE totalOrder INT DEFAULT 0;
```

2. Store the count of rows in `orders` in the variable:

```sql
SELECT COUNT(*) 
INTO totalOrder 
FROM orders;
```

3. Return the variable's value:

```sql
SELECT totalOrder;
```

This example is only meant to illustrate the concept; practical uses follow in later tutorials.

Call the procedure:

```sql
CALL GetTotalOrder();
```
The source shows the output as a screenshot: a single `totalOrder` column with the number of orders.

## Key takeaways
- Variables hold intermediate results inside a stored procedure; declare them with `DECLARE` and assign them with
  `SET` or `SELECT ... INTO`.
- A variable's scope determines its lifetime.
