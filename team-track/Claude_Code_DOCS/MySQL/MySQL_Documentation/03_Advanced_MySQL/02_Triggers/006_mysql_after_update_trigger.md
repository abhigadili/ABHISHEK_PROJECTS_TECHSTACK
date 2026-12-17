# MySQL AFTER UPDATE Trigger

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-triggers/mysql-after-update-trigger/ |
| **Category** | MySQL Triggers |
| **Sample database** | none (own demo tables `Sales`, `SalesChanges`) |
| **MySQL version notes** | None stated in source |

## Overview
An `AFTER UPDATE` trigger fires automatically after a row of its table has been updated. The tutorial uses it to log changes into a separate table.

## Introduction to MySQL AFTER UPDATE triggers
Syntax:
```sql
CREATE TRIGGER trigger_name
AFTER UPDATE
ON table_name FOR EACH ROW
trigger_body
```
1. Name the trigger in the `CREATE TRIGGER` clause.
2. `AFTER UPDATE` sets the timing.
3. Name the table after `ON`; `FOR EACH ROW` makes the trigger fire once for every updated row.
4. Write the body (one or more statements).

With more than one statement, use `BEGIN ... END` and change the delimiter:
```sql
DELIMITER $$

CREATE TRIGGER trigger_name
    AFTER UPDATE
    ON table_name FOR EACH ROW
BEGIN
    -- statements
END$$    

DELIMITER ;
```
- Both `OLD` and `NEW` rows are readable in an `AFTER UPDATE` trigger, but neither can be changed.
- `OLD` holds the column values before the update; `NEW` holds the values after it.

The source includes a diagram (image) of the trigger firing after the update.

## MySQL AFTER UPDATE trigger example

### Setting up sample tables
Create `Sales`:
```sql
DROP TABLE IF EXISTS Sales;

CREATE TABLE Sales (
    id INT AUTO_INCREMENT,
    product VARCHAR(100) NOT NULL,
    quantity INT NOT NULL DEFAULT 0,
    fiscalYear SMALLINT NOT NULL,
    fiscalMonth TINYINT NOT NULL,
    CHECK(fiscalMonth >= 1 AND fiscalMonth <= 12),
    CHECK(fiscalYear BETWEEN 2000 and 2050),
    CHECK (quantity >=0),
    UNIQUE(product, fiscalYear, fiscalMonth),
    PRIMARY KEY(id)
);
```
Insert sample data:
```sql
INSERT INTO Sales(product, quantity, fiscalYear, fiscalMonth)
VALUES
    ('2001 Ferrari Enzo',140, 2021,1),
    ('1998 Chrysler Plymouth Prowler', 110,2021,1),
    ('1913 Ford Model T Speedster', 120,2021,1);
```
Show it:
```sql
SELECT * FROM Sales;
```
The source shows the result as a screenshot: the three rows (quantities 140, 110, 120 for fiscal year 2021, month 1).

Create the log table for `quantity` changes:
```sql
DROP TABLE IF EXISTS SalesChanges;

CREATE TABLE SalesChanges (
    id INT AUTO_INCREMENT PRIMARY KEY,
    salesId INT,
    beforeQuantity INT,
    afterQuantity INT,
    changedAt TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);
```

### Creating the AFTER UPDATE trigger
```sql
DELIMITER $$

CREATE TRIGGER after_sales_update
AFTER UPDATE
ON sales FOR EACH ROW
BEGIN
    IF OLD.quantity <> new.quantity THEN
        INSERT INTO SalesChanges(salesId,beforeQuantity, afterQuantity)
        VALUES(old.id, old.quantity, new.quantity);
    END IF;
END$$

DELIMITER ;
```
- `after_sales_update` fires for every updated row of `sales` (the source's prose says "before", but as an `AFTER UPDATE` trigger it fires after the update).
- When `quantity` actually changes, it writes a row to `SalesChanges` recording the old and new values.

In detail:
- Name:
  ```sql
  CREATE TRIGGER after_sales_update
  ```
- Event and timing:
  ```sql
  AFTER UPDATE
  ```
- Table:
  ```sql
  ON Sales FOR EACH ROW
  ```
- Body: compare old and new quantities with `IF-THEN`, and log the change when they differ:
  ```sql
  IF OLD.quantity <> new.quantity THEN
      INSERT INTO SalesChanges(salesId,beforeQuantity, afterQuantity)
      VALUES(old.id, old.quantity, new.quantity);
  END IF;
  ```

### Testing the trigger
Update row 1 to 350:
```sql
UPDATE Sales 
SET quantity = 350
WHERE id = 1;
```
The trigger runs automatically. Check the log:
```sql
SELECT * FROM SalesChanges;
```
The source's screenshot shows one log row: sales id 1, before quantity 140, after quantity 350, plus a timestamp.

Increase every row's quantity by 10%:
```sql
UPDATE Sales 
SET quantity = CAST(quantity * 1.1 AS UNSIGNED);
```
Check the log again:
```sql
SELECT * FROM SalesChanges;
```
The screenshot shows three additional rows, one per updated sale: the trigger fired three times because three rows were updated.

## Key takeaways
- An `AFTER UPDATE` trigger runs after each row update; it can read but not modify `OLD` and `NEW`.
- It is well suited to logging/auditing changes to a table. (The source's closing sentence says the tutorial showed how to "validate data before it is updated", which is a copy of the BEFORE UPDATE wording; the actual topic is logging changes.)
