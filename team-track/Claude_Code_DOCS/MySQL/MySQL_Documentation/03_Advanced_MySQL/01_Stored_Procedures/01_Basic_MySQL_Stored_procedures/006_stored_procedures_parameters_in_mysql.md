# MySQL Stored Procedure Parameters

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-stored-procedure/stored-procedures-parameters-in-mysql/ |
| **Category** | MySQL Stored Procedures › Basic MySQL Stored procedures |
| **Sample database** | classicmodels (`offices`, `orders`) |
| **MySQL version notes** | None stated in source |

## Overview
Parameters make stored procedures more flexible and reusable. This tutorial explains the three parameter modes,
`IN`, `OUT` and `INOUT` (the source's summary misspells the last as "INTOUT"), and shows an example of each.

## Introduction to MySQL stored procedure parameters
Each parameter has one of three modes.

### IN parameters
- `IN` is the default mode.
- The caller must supply an argument for an `IN` parameter.
- The value is protected: the procedure works on a copy, so if the procedure changes the parameter, the caller's
  original value is unchanged after the procedure finishes.

### OUT parameters
- The procedure can change an `OUT` parameter, and the new value is passed back to the caller.
- The procedure cannot see the `OUT` parameter's initial value when it starts.

### INOUT parameters
- A combination of `IN` and `OUT`: the caller can pass a value in, the procedure can modify it, and the modified
  value is returned to the caller.

### Defining a parameter
```sql
[IN | OUT | INOUT] parameter_name datatype[(length)]
```
- **Mode:** `IN`, `OUT` or `INOUT`, depending on the parameter's purpose.
- **Name:** must follow MySQL's column naming rules.
- **Data type and maximum length.**

## MySQL stored procedure parameter examples

### Example 1: IN parameter – offices by country
```sql
DELIMITER //

CREATE PROCEDURE GetOfficeByCountry(
	IN countryName VARCHAR(255)
)
BEGIN
	SELECT * 
 	FROM offices
	WHERE country = countryName;
END //

DELIMITER ;
```
`countryName` is the `IN` parameter.

Offices in the USA:

```sql
CALL GetOfficeByCountry('USA');
```
Shown as a screenshot in the source: the offices whose country is USA.

Offices in France:

```sql
CALL GetOfficeByCountry('France')
```
Shown as a screenshot in the source: the office(s) in France.

Since `countryName` is an `IN` parameter, an argument is mandatory. Omitting it:

```sql
CALL GetOfficeByCountry();
```
**Output:**
```text
Error Code: 1318. Incorrect number of arguments for PROCEDURE classicmodels.GetOfficeByCountry; expected 1, got 0
```

### Example 2: OUT parameter – order count by status
```sql
DELIMITER $$

CREATE PROCEDURE GetOrderCountByStatus (
	IN  orderStatus VARCHAR(25),
	OUT total INT
)
BEGIN
	SELECT COUNT(orderNumber)
	INTO total
	FROM orders
	WHERE status = orderStatus;
END$$

DELIMITER ;
```
- `orderStatus` (`IN`) – the status to count.
- `total` (`OUT`) – receives the number of orders with that status.

Count shipped orders, passing the session variable `@total` to receive the result:

```sql
CALL GetOrderCountByStatus('Shipped',@total);
SELECT @total;
```
**Output:**
```text
+--------+
| @total |
+--------+
|    303 |
+--------+
1 row in set (0.00 sec)
```

Count orders that are in process:

```sql
CALL GetOrderCountByStatus('In Process',@total);
SELECT @total AS total_in_process;
```
**Output:**
```text
+------------------+
| total_in_process |
+------------------+
|                6 |
+------------------+
1 row in set (0.00 sec)
```

### Example 3: INOUT parameter – a counter
```sql
DELIMITER $$

CREATE PROCEDURE SetCounter(
	INOUT counter INT,
    IN inc INT
)
BEGIN
	SET counter = counter + inc;
END$$

DELIMITER ;
```
`SetCounter()` takes an `INOUT` parameter `counter` and an `IN` parameter `inc`, and adds `inc` to `counter`.

Calling it (the source's text calls it "SetSounter", a typo):

```sql
SET @counter = 1;
CALL SetCounter(@counter,1); -- 2
CALL SetCounter(@counter,1); -- 3
CALL SetCounter(@counter,5); -- 8
SELECT @counter; -- 8
```
The source shows the final output as a screenshot: `@counter` is 8, as the comments indicate.

## Key takeaways
- `IN` (default): caller must pass a value; the procedure works on a copy.
- `OUT`: the procedure sets a value that is returned to the caller (usually via a session variable such as
  `@total`).
- `INOUT`: the caller passes a value in, and the procedure can modify and return it.
