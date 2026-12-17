# MySQL WHILE Loop

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-stored-procedure/mysql-while-loop/ |
| **Category** | MySQL Stored Procedures › Loops |
| **Sample database** | none (own demo table `calendars`) |
| **MySQL version notes** | None stated in source |

## Overview
The `WHILE` statement runs a block of statements again and again for as long as a condition stays true. The condition is checked before each pass.

## Introduction to the MySQL WHILE loop statement
Basic syntax:
```sql
[begin_label:] WHILE search_condition DO
    statement_list
END WHILE [end_label]
```
Parts of the syntax:
1. **`search_condition`** – written after `WHILE`. It is evaluated at the start of every iteration; while it is `TRUE`, the `statement_list` keeps running. Since the test happens before the body executes, `WHILE` is known as a *pretest* loop (the body may run zero times).
2. **`statement_list`** – one or more statements placed between `DO` and `END WHILE`.
3. **Labels** – optional labels may appear at the beginning and the end of the construct.

The source includes a flowchart (shown as an image) of the `WHILE` loop: the condition is tested first; if true, the statements run and control returns to the test; if false, the loop ends.

## MySQL WHILE loop statement example

### Step 1: Create the `calendars` table
```sql
DROP TABLE IF EXISTS calendars;

CREATE TABLE calendars(
    date DATE PRIMARY KEY,
    month INT NOT NULL,
    quarter INT NOT NULL,
    year INT NOT NULL
);
```
The table holds a date together with its month, quarter and year.

### Step 2: Create the `loadDates()` stored procedure
```sql
DELIMITER $$

CREATE PROCEDURE loadDates(
    startDate DATE, 
    day INT
)
BEGIN
    
    DECLARE counter INT DEFAULT 0;
    DECLARE currentDate DATE DEFAULT startDate;

    WHILE counter <= day DO
        CALL InsertCalendar(currentDate);
        SET counter = counter + 1;
        SET currentDate = DATE_ADD(currentDate ,INTERVAL 1 day);
    END WHILE;

END$$

DELIMITER ;
```
Parameters:
- `startDate` – the first date to insert into `calendars`.
- `day` – how many days to insert, counting from `startDate`.

### Examining the loadDates() stored procedure
- Two local variables hold intermediate values: `counter` (starts at `0`) and `currentDate` (starts at `startDate`).
- On each pass, while `counter` has not exceeded `day`:
  - the current date is inserted into `calendars` (via the `InsertCalendar` procedure call);
  - `counter` goes up by one and `currentDate` moves one day ahead using `DATE_ADD()`.
- The loop keeps repeating the insert as long as `counter <= day`.

> **Added note (not from source):** The procedure calls `InsertCalendar(currentDate)`, but the source page does not show that procedure's definition. It is assumed to insert one row (date, month, quarter, year) into `calendars`, e.g. a body like `INSERT INTO calendars(date, month, quarter, year) VALUES(dt, MONTH(dt), QUARTER(dt), YEAR(dt));`. You must create it before calling `loadDates()`.

### Calling the stored procedure
Load dates starting from January 1st 2024:
```sql
CALL loadDates('2024-01-01',365);
```
Check the inserted rows:
```sql
SELECT 
  * 
FROM 
  calendars 
ORDER BY 
  date DESC ;
```
**Partial output:**
```text
+------------+-------+---------+------+
| date       | month | quarter | year |
+------------+-------+---------+------+
| 2024-12-31 |    12 |       4 | 2024 |
| 2024-12-30 |    12 |       4 | 2024 |
| 2024-12-29 |    12 |       4 | 2024 |
| 2024-12-28 |    12 |       4 | 2024 |
| 2024-12-27 |    12 |       4 | 2024 |
...
```

## Key takeaways
- Use `WHILE` to run one or more statements repeatedly while a condition remains true.

## Additional explanation (not from source)
- The source says the call inserts 365 rows; with the condition `counter <= day` and `day = 365`, the loop actually runs 366 times (counter 0 to 365), which covers 2024-01-01 through 2024-12-31 because 2024 is a leap year.
