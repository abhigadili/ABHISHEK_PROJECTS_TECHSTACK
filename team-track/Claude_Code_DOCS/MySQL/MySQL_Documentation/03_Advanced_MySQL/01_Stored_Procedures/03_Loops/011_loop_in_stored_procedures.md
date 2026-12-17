# MySQL LOOP

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-stored-procedure/loop-in-stored-procedures/ |
| **Category** | MySQL Stored Procedures › Loops |
| **Sample database** | none (own demo table `calendars`) |
| **MySQL version notes** | None stated in source |

## Overview
This tutorial explains the `LOOP` statement, which runs a block of statements over and over inside a stored program. A plain `LOOP` has no built-in exit condition, so you end it yourself (usually with `IF` + `LEAVE`) and can skip to the next pass with `ITERATE`.

## Introduction to the MySQL LOOP statement
- `LOOP` repeats one or more statements.
- A label may be placed before `LOOP` and, optionally, after `END LOOP`.

Basic syntax:
```sql
[begin_label:] LOOP
    statements;
END LOOP [end_label]
```

### Terminating the loop with LEAVE
The common pattern is to test a condition with `IF` and call `LEAVE` with the loop's label once the condition holds. Execution leaves the loop as soon as `LEAVE` runs.
```sql
[label]: LOOP
    ...
    -- terminate the loop
    IF condition THEN
        LEAVE [label];
    END IF;
    ...
END LOOP;
```

### Skipping an iteration with ITERATE
`ITERATE` abandons the rest of the current pass and jumps back to the start of the loop for the next pass.
```sql
[label]: LOOP
    ...
    -- terminate the loop
    IF condition THEN
        ITERATE [label];
    END IF;
    ...
END LOOP;
```

- `LEAVE` behaves like `break`, and `ITERATE` like `continue`, in languages such as PHP, C# and Java.

## MySQL LOOP statement example

### Step 1: Create the `calendars` table
```sql
CREATE TABLE calendars (
    date DATE PRIMARY KEY,
    month INT NOT NULL,
    quarter INT NOT NULL,
    year INT NOT NULL
);
```
Columns:
- `date` – the unique date (primary key).
- `month` – month number of that date.
- `quarter` – quarter of that date.
- `year` – year of that date.

### Step 2: Define the `fillDates` stored procedure
```sql
DELIMITER //

CREATE PROCEDURE fillDates(
	IN startDate DATE,
    IN endDate DATE
)
BEGIN
	DECLARE currentDate DATE DEFAULT startDate;
    
	insert_date: LOOP
		-- increase date by one day
		SET currentDate = DATE_ADD(currentDate, INTERVAL 1 DAY);
        
        -- leave the loop if the current date is after the end date
        IF currentDate > endDate THEN
			LEAVE insert_date;
        END IF;
        
        -- insert date into the table
        INSERT INTO calendars(date, month, quarter, year)
        VALUES(currentDate, MONTH(currentDate), QUARTER(currentDate), YEAR(currentDate));
		
    END LOOP;
END //

DELIMITER ;
```
How it works:
- The two `IN` parameters, `startDate` and `endDate`, mark the range of dates.
- The labelled loop `insert_date` moves `currentDate` forward by one day on every pass.
- On each pass it writes the date plus its month, quarter and year to `calendars`.
- When `currentDate` passes `endDate`, `LEAVE insert_date` ends the loop.

### Step 3: Fill the table for 2024
```sql
CALL fillDates('2024-01-01','2024-12-31');
```

### Step 4: Verify the row count
```sql
SELECT COUNT(*) FROM calendars;
```
**Output:**
```text
+----------+
| COUNT(*) |
+----------+
|      365 |
+----------+
1 row in set (0.00 sec)
```

### Step 5: Look at some sample rows
```sql
SELECT 
  * 
FROM 
  calendars 
ORDER BY 
  date DESC 
LIMIT 
  5;
```
**Output:**
```text
+------------+-------+---------+------+
| date       | month | quarter | year |
+------------+-------+---------+------+
| 2024-12-31 |    12 |       4 | 2024 |
| 2024-12-30 |    12 |       4 | 2024 |
| 2024-12-29 |    12 |       4 | 2024 |
| 2024-12-28 |    12 |       4 | 2024 |
| 2024-12-27 |    12 |       4 | 2024 |
+------------+-------+---------+------+
5 rows in set (0.00 sec)
```

The source also points out that the `month`, `quarter` and `year` columns could instead be filled automatically by defining them as generated columns derived from `date`.

## Key takeaways
- `LOOP` executes a block of code repeatedly; exit it with `LEAVE` and skip a pass with `ITERATE`.

## Additional explanation (not from source)
- Because the procedure increments the date *before* inserting, the start date itself is not inserted: calling it with `'2024-01-01'` stores 2024-01-02 through 2024-12-31. That is why the count is 365 even though 2024 is a leap year (366 days).
- A `LOOP` with no reachable `LEAVE` runs forever, so always make sure the exit condition will eventually be true.
