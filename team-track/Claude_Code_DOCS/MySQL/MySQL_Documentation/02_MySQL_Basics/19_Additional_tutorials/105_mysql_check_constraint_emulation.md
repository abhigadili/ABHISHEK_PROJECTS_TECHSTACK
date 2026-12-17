# MySQL CHECK Constraint Emulation

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-basics/mysql-check-constraint-emulation/ |
| **Category** | MySQL Basics › Additional tutorials |
| **Sample database** | none (own demo tables `parts`, `parts_data`, view `parts`; error text references `classicmodels`) |
| **MySQL version notes** | Real `CHECK` constraints are fully supported from MySQL 8.0.16; this emulation targets older versions |

## Overview
Before MySQL 8.0.16, `CHECK` constraints were not enforced. This tutorial shows two ways to emulate them: with
`BEFORE INSERT` / `BEFORE UPDATE` triggers, and with an updatable view defined `WITH CHECK OPTION`.

**Version note:** MySQL 8.0.16 and later implement the SQL `CHECK` constraint fully; on those versions use the
native `CHECK` constraint instead (covered in its own tutorial).

## Emulating CHECK constraints using triggers
Two triggers, `BEFORE INSERT` and `BEFORE UPDATE`, validate the row before it is written.

### Example 1: The `parts` table
```sql
CREATE TABLE IF NOT EXISTS parts (
    part_no VARCHAR(18) PRIMARY KEY,
    description VARCHAR(40),
    cost DECIMAL(10 , 2 ) NOT NULL,
    price DECIMAL(10,2) NOT NULL
);
```

### Example 2: A stored procedure holding the checks
The procedure raises an error with `SIGNAL` if the cost is negative, the price is negative, or the price is lower
than the cost:

```sql
DELIMITER $

CREATE PROCEDURE `check_parts`(IN cost DECIMAL(10,2), IN price DECIMAL(10,2))
BEGIN
    IF cost < 0 THEN
        SIGNAL SQLSTATE '45000'
           SET MESSAGE_TEXT = 'check constraint on parts.cost failed';
    END IF;
    
    IF price < 0 THEN
	SIGNAL SQLSTATE '45001'
	   SET MESSAGE_TEXT = 'check constraint on parts.price failed';
    END IF;
    
    IF price < cost THEN
	SIGNAL SQLSTATE '45002'
           SET MESSAGE_TEXT = 'check constraint on parts.price & parts.cost failed';
    END IF;
END$
DELIMITER ;
```

### Example 3: Triggers that call the procedure
```sql
-- before insert
DELIMITER $
CREATE TRIGGER `parts_before_insert` BEFORE INSERT ON `parts`
FOR EACH ROW
BEGIN
    CALL check_parts(new.cost,new.price);
END$   
DELIMITER ; 
-- before update
DELIMITER $
CREATE TRIGGER `parts_before_update` BEFORE UPDATE ON `parts`
FOR EACH ROW
BEGIN
    CALL check_parts(new.cost,new.price);
END$   
DELIMITER ;
```
Both triggers pass the new `cost` and `price` values to `check_parts()`.

### Example 4: A valid insert
The row satisfies all conditions: cost > 0, price > 0 and price >= cost.

```sql
INSERT INTO parts(part_no, description,cost,price)
VALUES('A-001','Cooler',100,120);
```
**Output:**
```text
1 row(s) affected
```
The `BEFORE INSERT` trigger ran and accepted the values.

### Example 5: Negative cost is rejected
```sql
INSERT INTO parts(part_no, description,cost,price)
VALUES('A-002','Heater',-100,120);
```
**Output:**
```text
Error Code: 1644. check constraint on parts.cost failed
```

### Example 6: Negative price is rejected
```sql
INSERT INTO parts(part_no, description,cost,price)
VALUES('A-002','Heater',100,-120);
```
**Output:**
```text
Error Code: 1644. check constraint on parts.price failed
```

### Example 7: Price lower than cost is rejected
```sql
INSERT INTO parts(part_no, description,cost,price)
VALUES('A-003','wiper',120,100);
```
This insert also fails, because price must not be lower than cost (the source does not show the error text; it
would be the `parts.price & parts.cost` message from the procedure).

Checking the table:

```sql
SELECT * FROM parts;
```
The source shows the result as a screenshot; only the valid row `A-001` (Cooler, cost 100, price 120) was stored.

### Example 8: An invalid update is rejected
The statement tries to set the price below the cost (the source's wording says "cost lower than the price", but
the statement changes the price):

```sql
UPDATE parts
SET price = 10
WHERE part_no = 'A-001';
```
**Output:**
```text
Error Code: 1644. check constraint on parts.price & parts.cost failed
```
The `BEFORE UPDATE` trigger blocked the change.

Together the two triggers enforce the rules on both inserts and updates.

## Emulate CHECK constraints using views
The idea: create a view over the base table whose `SELECT` returns only valid rows, and declare it
`WITH CHECK OPTION`. Any insert or update through the view that would produce a row not visible in the view is
rejected.

### Example 9: Rename the storage table
Drop `parts` (which also removes its triggers) and create the data table under a new name, `parts_data`:

```sql
DROP TABLE IF EXISTS parts;

CREATE TABLE IF NOT EXISTS parts_data (
    part_no VARCHAR(18) PRIMARY KEY,
    description VARCHAR(40),
    cost DECIMAL(10,2) NOT NULL,
    price DECIMAL(10,2) NOT NULL
);
```

### Example 10: The `parts` view
Naming the view `parts` means application code that used the old table keeps working, and existing privileges on
`parts` stay the same.

```sql
CREATE VIEW parts AS
    SELECT 
        part_no, description, cost, price
    FROM
        parts_data
    WHERE
        cost > 0 AND price > 0 AND price >= cost 
WITH CHECK OPTION;
```

### Example 11: Valid insert through the view
```sql
INSERT INTO parts(part_no, description,cost,price)
VALUES('A-001','Cooler',100,120);
```
Accepted: the new row is valid and therefore visible through the view.

### Example 12: Invalid insert through the view
```sql
INSERT INTO parts_checked(part_no, description,cost,price)
VALUES('A-002','Heater',-100,120);
```
**Output:**
```text
Error Code: 1369. CHECK OPTION failed 'classicmodels.parts_checked'
```
The row would not appear in the view, so it is rejected.

> **Added note (not from source):** this statement and its error refer to `parts_checked`, which is not created
> anywhere on the page; it appears to be a leftover name for the `parts` view. Against the view defined above you
> would run `INSERT INTO parts(...)` and get the same 1369 error naming `parts`.

## Key takeaways
- On MySQL versions before 8.0.16, emulate `CHECK` constraints with `BEFORE INSERT` and `BEFORE UPDATE` triggers
  that raise an error via `SIGNAL` (here through a shared stored procedure).
- Alternatively, store data in a base table and expose it through a view `WITH CHECK OPTION` that only shows
  valid rows.

## Additional explanation (not from source)
- The view approach only protects writes that go through the view; direct writes to `parts_data` bypass the check.
- `SIGNAL SQLSTATE '45000'` is the conventional "unhandled user-defined exception" state; MySQL reports such errors
  with error code 1644.
