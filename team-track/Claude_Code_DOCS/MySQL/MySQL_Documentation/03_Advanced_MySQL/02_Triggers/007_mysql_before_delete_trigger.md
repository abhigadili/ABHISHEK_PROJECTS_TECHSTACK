# MySQL BEFORE DELETE Trigger

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-triggers/mysql-before-delete-trigger/ |
| **Category** | MySQL Triggers |
| **Sample database** | none (own demo tables `Salaries`, `SalaryArchives`) |
| **MySQL version notes** | None stated in source |

## Overview
A `BEFORE DELETE` trigger fires automatically right before a row is deleted from its table. The tutorial uses it to copy rows into an archive table before they are removed.

## Introduction to MySQL BEFORE DELETE triggers
Syntax:
```sql
CREATE TRIGGER trigger_name
    BEFORE DELETE
    ON table_name FOR EACH ROW
trigger_body
```
1. Name the trigger after `CREATE TRIGGER`.
2. `BEFORE DELETE` makes it fire just before a delete.
3. Name the associated table after `ON`.
4. Write the body (one or more statements run when the trigger fires).

For multiple statements, wrap them in `BEGIN ... END` and switch the delimiter temporarily:
```sql
DELIMITER $$

CREATE TRIGGER trigger_name
    BEFORE DELETE
    ON table_name FOR EACH ROW
BEGIN
    -- statements
END$$    

DELIMITER ;
```
- The `OLD` row is readable but cannot be updated.
- There is no `NEW` row in a `BEFORE DELETE` trigger.

The source includes a diagram (image) of the trigger firing before the delete.

## MySQL BEFORE DELETE trigger example

### Setting up sample tables
`Salaries` holds employee salary data:
```sql
DROP TABLE IF EXISTS Salaries;

CREATE TABLE Salaries (
    employeeNumber INT PRIMARY KEY,
    validFrom DATE NOT NULL,
    amount DEC(12 , 2 ) NOT NULL DEFAULT 0
);
```
Insert rows:
```sql
INSERT INTO salaries(employeeNumber,validFrom,amount)
VALUES
    (1002,'2000-01-01',50000),
    (1056,'2000-01-01',60000),
    (1076,'2000-01-01',70000);
```
Create the archive table for deleted salaries:
```sql
DROP TABLE IF EXISTS SalaryArchives;    

CREATE TABLE SalaryArchives (
    id INT PRIMARY KEY AUTO_INCREMENT,
    employeeNumber INT PRIMARY KEY,
    validFrom DATE NOT NULL,
    amount DEC(12 , 2 ) NOT NULL DEFAULT 0,
    deletedAt TIMESTAMP DEFAULT NOW()
);
```
> **Added note (not from source):** As printed, this statement declares two primary keys and MySQL rejects it ("Multiple primary key defined"). Remove `PRIMARY KEY` from `employeeNumber` (i.e. `employeeNumber INT,`) to run the example.

### Creating the BEFORE DELETE trigger
Before a `Salaries` row is deleted, the trigger copies it into `SalaryArchives`:
```sql
DELIMITER $$

CREATE TRIGGER before_salaries_delete
BEFORE DELETE
ON salaries FOR EACH ROW
BEGIN
    INSERT INTO SalaryArchives(employeeNumber,validFrom,amount)
    VALUES(OLD.employeeNumber,OLD.validFrom,OLD.amount);
END$$    

DELIMITER ;
```
- Name:
  ```sql
  CREATE TRIGGER before_salaries_delete
  ```
- Event and timing:
  ```sql
  BEFORE DELETE
  ```
- Table:
  ```sql
  ON Salaries FOR EACH ROW
  ```
- Body: insert the row being deleted (taken from `OLD`) into `SalaryArchives`.

### Testing the trigger
Delete one row:
```sql
DELETE FROM salaries 
WHERE employeeNumber = 1002;
```
Check the archive:
```sql
SELECT * FROM SalaryArchives;    
```
The source shows a screenshot with one archived row for employee 1002 (amount 50000) plus its deletion timestamp. The trigger fired and archived the row.

Delete all remaining rows:
```sql
DELETE FROM salaries;
```
Check again:
```sql
SELECT * FROM SalaryArchives;
```
The screenshot shows the archive now also containing employees 1056 and 1076. The trigger fired twice because this `DELETE` removed two rows.

## Key takeaways
- A `BEFORE DELETE` trigger runs before each row is deleted; it can read `OLD` (not modify it) and has no `NEW`.
- A typical use is archiving rows before they are deleted.
