# MySQL IF Statement

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-stored-procedure/mysql-if-statement/ |
| **Category** | MySQL Stored Procedures › Conditional Statements |
| **Sample database** | classicmodels (`customers`) |
| **MySQL version notes** | None stated in source |

## Overview
The `IF` statement in stored programs evaluates one or more conditions and runs the block of code that belongs to
the first true condition. It is different from MySQL's `IF()` *function*, which is used inside expressions.

The statement has three forms:
- **`IF...THEN`** – one condition; run a block if it is true.
- **`IF...THEN...ELSE`** – one condition; run one block if it is true and another if it is not.
- **`IF...THEN...ELSEIF...ELSE`** – several conditions checked in turn; run the block of the first true one, or
  the `ELSE` block if none is true.

## IF-THEN statement
```sql
IF condition THEN 
   statements;
END IF;
```
- If `condition` is true, the statements between `IF ... THEN` and `END IF` run.
- Otherwise execution continues with the statement after `END IF`.

The examples use the `customers` table (shown as a diagram in the source).

### Example 1: `GetCustomerLevel()` with IF-THEN
```sql
DELIMITER $$

CREATE PROCEDURE GetCustomerLevel(
    IN  pCustomerNumber INT, 
    OUT pCustomerLevel  VARCHAR(20))
BEGIN
    DECLARE credit DECIMAL(10,2) DEFAULT 0;

    SELECT creditLimit 
    INTO credit
    FROM customers
    WHERE customerNumber = pCustomerNumber;

    IF credit > 50000 THEN
        SET pCustomerLevel = 'PLATINUM';
    END IF;
END$$

DELIMITER ;
```
The procedure takes `pCustomerNumber` (`IN`) and `pCustomerLevel` (`OUT`):
- It reads the `creditLimit` of the given customer into the local variable `credit`.
- If the credit limit exceeds 50,000, it sets `pCustomerLevel` to `PLATINUM`.

Customers whose credit limit is above 50,000:

```sql
SELECT 
    customerNumber, 
    creditLimit
FROM 
    customers
WHERE 
    creditLimit > 50000
ORDER BY 
    creditLimit DESC;
```
The source shows part of the output as a screenshot.

Call the procedure for customer 141:

```sql
CALL GetCustomerLevel(141, @level);
SELECT @level;
```
**Output:**
```text
+----------+
| @level   |
+----------+
| PLATINUM |
+----------+
1 row in set (0.00 sec)
```
Customer 141's credit limit is over 50,000, so the level is `PLATINUM`.

## IF-THEN-ELSE statement
To run other statements when the condition is not true:

```sql
IF condition THEN
   statements;
ELSE
   else-statements;
END IF;
```
If `condition` is true, `statements` run; otherwise `else-statements` (between `ELSE` and `END IF`) run.

### Example 2: `GetCustomerLevel()` with IF-THEN-ELSE
Drop the old version:

```sql
DROP PROCEDURE GetCustomerLevel;
```

Recreate it with an `ELSE` branch:

```sql
DELIMITER $$

CREATE PROCEDURE GetCustomerLevel(
    IN  pCustomerNumber INT, 
    OUT pCustomerLevel  VARCHAR(20))
BEGIN
    DECLARE credit DECIMAL DEFAULT 0;

    SELECT creditLimit 
    INTO credit
    FROM customers
    WHERE customerNumber = pCustomerNumber;

    IF credit > 50000 THEN
        SET pCustomerLevel = 'PLATINUM';
    ELSE
        SET pCustomerLevel = 'NOT PLATINUM';
    END IF;
END$$

DELIMITER ;
```
When the credit is not above 50,000, the `ELSE` branch sets the level to `NOT PLATINUM`.

Customers with a credit limit of 50,000 or less:

```sql
SELECT 
    customerNumber, 
    creditLimit
FROM 
    customers
WHERE 
    creditLimit <= 50000
ORDER BY 
    creditLimit DESC;
```
The source shows part of the output as a screenshot.

Call it for customer 447:

```sql
CALL GetCustomerLevel(447, @level);
SELECT @level;
```
**Output:**
```text
+--------------+
| @level       |
+--------------+
| NOT PLATINUM |
+--------------+
1 row in set (0.00 sec)
```
Customer 447's credit limit is below 50,000, so the `ELSE` branch runs.

## IF-THEN-ELSEIF-ELSE statement
Checks several conditions in sequence:

```sql
IF condition THEN
   statements;
ELSEIF elseif-condition THEN
   statements;
...
ELSE
   statements;
END IF;
```
- If the first condition is true, its statements run; otherwise the next `ELSEIF` condition is tested.
- The statements of the first `ELSEIF` whose condition is true are executed.
- If no condition is true, the `ELSE` block runs.

### Example 3: `GetCustomerLevel()` with IF-THEN-ELSEIF-ELSE
Drop the procedure:

```sql
DROP PROCEDURE GetCustomerLevel;
```

Recreate it:

```sql
DELIMITER $$

CREATE PROCEDURE GetCustomerLevel(
    IN  pCustomerNumber INT, 
    OUT pCustomerLevel  VARCHAR(20))
BEGIN
    DECLARE credit DECIMAL DEFAULT 0;

    SELECT creditLimit 
    INTO credit
    FROM customers
    WHERE customerNumber = pCustomerNumber;

    IF credit > 50000 THEN
        SET pCustomerLevel = 'PLATINUM';
    ELSEIF credit <= 50000 AND credit > 10000 THEN
        SET pCustomerLevel = 'GOLD';
    ELSE
        SET pCustomerLevel = 'SILVER';
    END IF;
END $$

DELIMITER ;
```
Rules:
- credit > 50,000 → `PLATINUM`
- 10,000 < credit <= 50,000 → `GOLD`
- otherwise → `SILVER`

Call it for customer 447:

```sql
CALL GetCustomerLevel(447, @level); 
SELECT @level;
```
**Output:**
```text
+--------+
| @level |
+--------+
| GOLD   |
+--------+
1 row in set (0.00 sec)
```

## Key takeaways
- `IF...THEN` runs a block only when a condition is true.
- `IF...THEN...ELSE` adds an alternative block for when the condition is false.
- `IF...THEN...ELSEIF...ELSE` tests conditions in order, runs the block of the first true one, and optionally falls
  back to `ELSE` when none is true.

## Additional explanation (not from source)
- In Examples 2 and 3, `credit` is declared as plain `DECIMAL`, which means `DECIMAL(10,0)`; fractional credit
  limits are rounded. Example 1's `DECIMAL(10,2)` keeps the cents.
