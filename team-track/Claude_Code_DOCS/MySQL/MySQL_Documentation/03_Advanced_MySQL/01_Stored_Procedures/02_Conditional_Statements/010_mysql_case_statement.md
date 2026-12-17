# MySQL CASE Statement

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-stored-procedure/mysql-case-statement/ |
| **Category** | MySQL Stored Procedures |
| **Sample database** | classicmodels (`customers`, `orders`) |
| **MySQL version notes** | None stated in source |

## Overview
The `CASE` **statement** is a conditional construct for stored programs, an alternative to `IF`. It has two forms: *simple* and *searched*. Do not confuse it with the `CASE` **expression** used inside SQL statements.

## Simple CASE statement

```sql
CASE case_value
   WHEN when_value1 THEN statements
   WHEN when_value2 THEN statements
   ...
   [ELSE else-statements]
END CASE;
```

- `case_value` is compared in order with each `when_value`; the first equal one runs its `THEN` statements.
- If none match, the `ELSE` statements run.
- With no match and no `ELSE`, MySQL raises: `Case not found for CASE statement`.
- `case_value` may be a literal or an expression; the statements list cannot be empty.
- To avoid the error without doing anything, use an empty block:
```sql
CASE case_value
    WHEN when_value1 THEN ...
    WHEN when_value2 THEN ...
    ELSE 
        BEGIN
        END;
END CASE;
```
- It tests equality (`=`), so it cannot match `NULL` (`NULL = NULL` is not true).

### Simple CASE example
```sql
DELIMITER $$ 

CREATE PROCEDURE GetCustomerShipping(
  IN pCustomerNumber INT, 
  OUT pShipping VARCHAR(50)
) 
BEGIN 
	DECLARE customerCountry VARCHAR(100);
	SELECT 
	  country INTO customerCountry 
	FROM 
	  customers 
	WHERE 
	  customerNumber = pCustomerNumber;

	CASE customerCountry 
		WHEN 'USA' THEN 
			SET pShipping = '2-day Shipping';
		WHEN 'Canada' THEN 
			SET pShipping = '3-day Shipping';
		ELSE 
			SET pShipping = '5-day Shipping';
	END CASE;
END$$ 

DELIMITER ;
```
- Takes a customer number (`IN`) and returns shipping time (`OUT`).
- USA → 2-day, Canada → 3-day, anything else → 5-day.

```sql
CALL GetCustomerShipping(112,@shipping);
SELECT @shipping;
```
**Output:**
```text
+----------------+
| @shipping      |
+----------------+
| 2-day Shipping |
+----------------+
1 row in set (0.00 sec)
```

## Searched CASE statement
Needed for ranges and other complex conditions; equivalent to `IF` but more readable.

```sql
CASE
    WHEN search_condition1 THEN statements
    WHEN search_condition2 THEN statements
    ...
    [ELSE else-statements]
END CASE;
```
(The source prints the second branch as `search_condition1`; it is a typo for a second condition.)

- Conditions are evaluated in order; the first that is `TRUE` runs its statements.
- No true condition and no `ELSE` → the same `Case not found` error. Empty `THEN`/`ELSE` bodies are not allowed; use an empty `BEGIN...END` if needed.

### Searched CASE example
```sql
DELIMITER $$ 

CREATE PROCEDURE GetDeliveryStatus(
  IN pOrderNumber INT, 
  OUT pDeliveryStatus VARCHAR(100)
) 

BEGIN 
	-- get the waiting day from the orders table
	DECLARE waitingDay INT DEFAULT 0;
	SELECT 
	  DATEDIFF(shippedDate, requiredDate) INTO waitingDay 
	FROM 
	  orders 
	WHERE 
	  orderNumber = pOrderNumber;

	-- determine delivery status	  
	CASE 
		WHEN waitingDay < 0 THEN 
			SET pDeliveryStatus = 'Early Delivery';
        WHEN waitingDay = 0 THEN 
			SET pDeliveryStatus = 'On Time';
		WHEN waitingDay >= 1 AND waitingDay < 5 THEN 
			SET pDeliveryStatus = 'Late';
		WHEN waitingDay >= 5 THEN 
			SET pDeliveryStatus = 'Very Late';
		ELSE 
			SET pDeliveryStatus = 'No Information';
	END CASE;

END$$ 

DELIMITER ;
```
- Waiting days = `DATEDIFF(shippedDate, requiredDate)`: negative → early, 0 → on time, 1–4 → late, 5 or more → very late, `NULL`/other → no information.

```sql
CALL GetDeliveryStatus(10100,@delivery);
SELECT @delivery;
```
**Output:**
```text
+----------------+
| @delivery      |
+----------------+
| Early Delivery |
+----------------+
1 row in set (0.00 sec)
```

## CASE statement vs. IF statement
- Choosing between them is partly personal preference.
- A simple `CASE` is more readable and efficient when comparing one expression against distinct values; for complex multi-value conditions `IF` is easier to follow.
- `CASE` requires at least one branch to match (or an `ELSE`/error handler); `IF` does not.
- You can combine both when it improves clarity.

## Key takeaways
- Use a simple `CASE` to test one expression against several values and run matching actions; use searched `CASE` for arbitrary conditions.
