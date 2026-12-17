# MySQL AFTER DELETE Trigger

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-triggers/mysql-after-delete-trigger/ |
| **Category** | MySQL Triggers |
| **Sample database** | none (own demo tables `Salaries`, `SalaryBudgets`) |
| **MySQL version notes** | None stated in source |

## Overview
An `AFTER DELETE` trigger fires automatically after a row has been deleted from its table. The tutorial uses it to keep a summary table (a salary budget total) in step with another table.

## Introduction to MySQL AFTER DELETE triggers
Syntax:
```sql
CREATE TRIGGER trigger_name
    AFTER DELETE
    ON table_name FOR EACH ROW
trigger_body;
```
1. Name the trigger in the `CREATE TRIGGER` clause.
2. `AFTER DELETE` sets the timing.
3. Name the associated table after `ON`.
4. Write the trigger body (one or more statements).

For several statements, wrap them in `BEGIN ... END` and switch the delimiter between `$$` and `;`:
```sql
DELIMITER $$

CREATE TRIGGER trigger_name
    AFTER DELETE
    ON table_name FOR EACH ROW
BEGIN
    -- statements
END$$    

DELIMITER ;
```
- The `OLD` row is readable but cannot be changed.
- There is no `NEW` row in an `AFTER DELETE` trigger.

The source includes a diagram (image) of the trigger firing after the delete.

## MySQL AFTER DELETE trigger example

### Setting up sample tables
Create `Salaries`:
```sql
DROP TABLE IF EXISTS Salaries;

CREATE TABLE Salaries (
    employeeNumber INT PRIMARY KEY,
    salary DECIMAL(10,2) NOT NULL DEFAULT 0
);
```
Insert rows:
```sql
INSERT INTO Salaries(employeeNumber,salary)
VALUES
    (1002,5000),
    (1056,7000),
    (1076,8000);
```
Create `SalaryBudgets`, which holds the total of all salaries:
```sql
DROP TABLE IF EXISTS SalaryBudgets;

CREATE TABLE SalaryBudgets(
    total DECIMAL(15,2) NOT NULL
);
```
Fill it with the current total using `SUM()`:
```sql
INSERT INTO SalaryBudgets(total)
SELECT SUM(salary) 
FROM Salaries;
```
Check it:
```sql
SELECT * FROM SalaryBudgets;        
```
The source shows the result as a screenshot: a single `total` value equal to the sum of the three salaries (5000 + 7000 + 8000 = 20000.00).

### Creating the AFTER DELETE trigger
After a row is deleted from `Salaries`, subtract its salary from the budget total. The body is a single statement, so no `BEGIN ... END` or delimiter change is needed:
```sql
CREATE TRIGGER after_salaries_delete
AFTER DELETE
ON Salaries FOR EACH ROW
UPDATE SalaryBudgets 
SET total = total - old.salary;
```
- Name:
  ```sql
  CREATE TRIGGER after_salaries_delete
  ```
- Event and timing:
  ```sql
  AFTER DELETE
  ```
- Table:
  ```sql
  ON Salaries FOR EACH ROW
  ```
- Body: deduct the deleted salary (`old.salary`) from `total`.

### Testing the trigger
Delete one row:
```sql
DELETE FROM Salaries
WHERE employeeNumber = 1002;
```
Check the total:
```sql
SELECT * FROM SalaryBudgets;    
```
The source's screenshot shows the total reduced by the deleted salary (employee 1002's 5000).

Delete all remaining rows:
```sql
DELETE FROM Salaries;
```
Check again:
```sql
SELECT * FROM SalaryBudgets;    
```
According to the source, the trigger brought the total down to zero (shown as a screenshot).

## Key takeaways
- An `AFTER DELETE` trigger runs after each row is deleted; it can read `OLD` (not change it) and has no `NEW`.
- It can keep a summary table of another table up to date.
