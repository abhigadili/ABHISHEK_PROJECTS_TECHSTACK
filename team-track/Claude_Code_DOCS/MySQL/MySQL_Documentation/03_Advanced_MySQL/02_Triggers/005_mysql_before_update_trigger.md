# MySQL BEFORE UPDATE Trigger

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-triggers/mysql-before-update-trigger/ |
| **Category** | MySQL Triggers |
| **Sample database** | none (own demo table `sales`) |
| **MySQL version notes** | None stated in source |

## Overview
A `BEFORE UPDATE` trigger fires automatically before an update is applied to a row of its table. The tutorial uses it to validate the new data and reject unacceptable updates.

## Introduction to MySQL BEFORE UPDATE triggers
Syntax:
```sql
CREATE TRIGGER trigger_name
BEFORE UPDATE
ON table_name FOR EACH ROW
trigger_body
```
1. Name the trigger after `CREATE TRIGGER`.
2. `BEFORE UPDATE` specifies the timing.
3. After `ON`, name the table the trigger belongs to.
4. Write the trigger body (one or more statements).

For more than one statement, use `BEGIN ... END` and change the delimiter:
```sql
DELIMITER $$

CREATE TRIGGER trigger_name
    BEFORE UPDATE
    ON table_name FOR EACH ROW
BEGIN
    -- statements
END$$    

DELIMITER ;
```
- In a `BEFORE UPDATE` trigger, `NEW` values can be modified, while `OLD` values cannot.

The source includes a diagram (image) of the trigger firing before the update reaches the table.

## MySQL BEFORE UPDATE trigger example

### Setting up a sample table
`sales` stores sales volumes:
```sql
DROP TABLE IF EXISTS sales;

CREATE TABLE sales (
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
Insert sample rows:
```sql
INSERT INTO sales(product, quantity, fiscalYear, fiscalMonth)
VALUES
    ('2003 Harley-Davidson Eagle Drag Bike',120, 2020,1),
    ('1969 Corvair Monza', 150,2020,1),
    ('1970 Plymouth Hemi Cuda', 200,2020,1);
```
Verify:
```sql
SELECT * FROM sales;
```
The source shows the result as a screenshot: the three rows just inserted (ids 1–3, quantities 120, 150, 200, fiscal year 2020, month 1).

### Creating the BEFORE UPDATE trigger
```sql
DELIMITER $$

CREATE TRIGGER before_sales_update
BEFORE UPDATE
ON sales FOR EACH ROW
BEGIN
    DECLARE errorMessage VARCHAR(255);
    SET errorMessage = CONCAT('The new quantity ',
                        NEW.quantity,
                        ' cannot be 3 times greater than the current quantity ',
                        OLD.quantity);
                        
    IF new.quantity > old.quantity * 3 THEN
        SIGNAL SQLSTATE '45000' 
            SET MESSAGE_TEXT = errorMessage;
    END IF;
END $$

DELIMITER ;
```
- The trigger runs automatically before each row of `sales` is updated.
- If the new `quantity` is more than three times the current one, it raises an error and the update is stopped.

Piece by piece:
- Name:
  ```sql
  CREATE TRIGGER before_sales_update
  ```
- Event and timing:
  ```sql
  BEFORE UPDATE
  ```
- Table:
  ```sql
  ON sales FOR EACH ROW
  ```
- Build an error message in a local variable. Both the old and new column values are available in a before-update trigger via `OLD` and `NEW`; `CONCAT()` assembles the text:
  ```sql
  DECLARE errorMessage VARCHAR(255);
  SET errorMessage = CONCAT('The new quantity ',
                          NEW.quantity,
                          ' cannot be 3 times greater than the current quantity ',
                          OLD.quantity);
  ```
- Use `IF-THEN` to compare the values and raise the error with `SIGNAL` when the rule is broken:
  ```sql
  IF new.quantity > old.quantity * 3 THEN
          SIGNAL SQLSTATE '45000' 
              SET MESSAGE_TEXT = errorMessage;
  END IF;
  ```

### Testing the trigger
A valid update (id 1 to 150):
```sql
UPDATE sales 
SET quantity = 150
WHERE id = 1;
```
It succeeds because it does not break the rule.

Verify:
```sql
SELECT * FROM sales;
```
The source's screenshot shows row 1 now with quantity 150.

An invalid update (id 1 to 500):
```sql
UPDATE sales 
SET quantity = 500
WHERE id = 1;
```
**Error:**
```text
Error Code: 1644. The new quantity 500 cannot be 3 times greater than the current quantity 150
```
The trigger detected the violation and raised the error.

Display it:
```sql
SHOW ERRORS;
```
The source shows a screenshot of the `SHOW ERRORS` result: one row with level Error, code 1644 and the same message.

## Key takeaways
- A `BEFORE UPDATE` trigger runs before each row is updated; it can read `OLD` and `NEW` and modify `NEW`.
- Combine it with `SIGNAL` to validate data and block invalid updates.
