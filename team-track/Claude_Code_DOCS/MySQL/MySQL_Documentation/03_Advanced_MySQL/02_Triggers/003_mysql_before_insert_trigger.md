# MySQL BEFORE INSERT Trigger

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-triggers/mysql-before-insert-trigger/ |
| **Category** | MySQL Triggers |
| **Sample database** | none (own demo tables `WorkCenters`, `WorkCenterStats`) |
| **MySQL version notes** | None stated in source |

## Overview
A `BEFORE INSERT` trigger fires automatically just before a row is inserted into its table. This tutorial uses one to keep a summary table up to date from another table.

## Introduction to MySQL BEFORE INSERT triggers
Basic syntax:
```sql
CREATE TRIGGER trigger_name
    BEFORE INSERT
    ON table_name FOR EACH ROW
trigger_body;
```
1. Give the trigger a name in the `CREATE TRIGGER` clause.
2. `BEFORE INSERT` sets when the trigger fires.
3. After `ON`, name the table the trigger belongs to.
4. Write the trigger body: one or more statements that run when the trigger fires.

For a body with several statements, wrap them in `BEGIN ... END` and change the delimiter:
```sql
DELIMITER $$

CREATE TRIGGER trigger_name
    BEFORE INSERT
    ON table_name FOR EACH ROW
BEGIN
    -- statements
END$$    

DELIMITER ;
```
- In a `BEFORE INSERT` trigger you can read **and modify** the `NEW` values. `OLD` values are not available, since the row did not exist before.

The source includes a diagram (image) of the `BEFORE INSERT` trigger firing before the row reaches the table.

## MySQL BEFORE INSERT trigger example

### Setting up sample tables
`WorkCenters`:
```sql
DROP TABLE IF EXISTS WorkCenters;

CREATE TABLE WorkCenters (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    capacity INT NOT NULL
);
```
`WorkCenterStats`, which holds the total capacity of all work centers:
```sql
DROP TABLE IF EXISTS WorkCenterStats;

CREATE TABLE WorkCenterStats(
    totalCapacity INT NOT NULL
);
```

### Creating the BEFORE INSERT trigger
Before each new work center is inserted into `WorkCenters`, the trigger updates the total capacity in `WorkCenterStats`:
```sql
DELIMITER $$

CREATE TRIGGER before_workcenters_insert
BEFORE INSERT
ON WorkCenters FOR EACH ROW
BEGIN
    DECLARE rowcount INT;
    
    SELECT COUNT(*) 
    INTO rowcount
    FROM WorkCenterStats;
    
    IF rowcount > 0 THEN
        UPDATE WorkCenterStats
        SET totalCapacity = totalCapacity + new.capacity;
    ELSE
        INSERT INTO WorkCenterStats(totalCapacity)
        VALUES(new.capacity);
    END IF; 

END $$

DELIMITER ;
```
Breaking it down:
- Trigger name:
  ```sql
  CREATE TRIGGER before_workcenters_insert
  ```
- Triggering event and timing:
  ```sql
  BEFORE INSERT
  ```
- Associated table:
  ```sql
  ON WorkCenters FOR EACH ROW
  ```
- Body: count the rows in `WorkCenterStats`. If a row already exists, add the new capacity to `totalCapacity`; otherwise insert a first row with the new capacity.

### Testing the trigger
Insert a work center:
```sql
INSERT INTO WorkCenters(name, capacity)
VALUES('Mold Machine',100);
```
Look at the summary table:
```sql
SELECT * FROM WorkCenterStats;    
```
The source shows the result as a screenshot: `WorkCenterStats` now contains one row with `totalCapacity` 100. The trigger fired and created that row.

Insert another work center:
```sql
INSERT INTO WorkCenters(name, capacity)
VALUES('Packing',200);
```
Query again:
```sql
SELECT * FROM WorkCenterStats;
```
The result is again a screenshot. The source text says the trigger updated the total capacity "from 100 to 200 as expected".

> **Added note (not from source):** By the trigger's logic, the total after the second insert is 100 + 200 = 300; the "200" in the source text appears to refer to the capacity that was added.

- To keep `WorkCenterStats` correct in every case, you would also need triggers for update and delete events on `WorkCenters`.

## Key takeaways
- A `BEFORE INSERT` trigger runs before each insert; it can use (and change) `NEW` values but has no `OLD` values.
- It can be used to maintain a summary table for another table.
