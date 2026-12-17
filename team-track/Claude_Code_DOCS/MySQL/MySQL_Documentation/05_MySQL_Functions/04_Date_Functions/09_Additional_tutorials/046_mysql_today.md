# How to Get MySQL Today’s Date

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-date-functions/mysql-today/ |
| **Category** | MySQL Date Functions › Additional tutorials |
| **Sample database** | none; own demo table `employees` (not the classicmodels one) |
| **MySQL version notes** | None stated in source |

## Overview
This tutorial shows how to find rows whose date equals today's date, using MySQL's built-in date functions, how to wrap `CURDATE()` in a custom `today()` stored function, and how to find employees whose birthday is today. (The page opens with an illustrative image.)

## Getting today's date with built-in functions
A common need is to select rows whose date column equals today, conceptually:
```sql
SELECT 
    column_list
FROM
    table_name
WHERE
    expired_date = today;
```

### Example 1: CURDATE()
`CURDATE()` returns today's date:
```sql
mysql> SELECT CURDATE() today;
+------------+
| today      |
+------------+
| 2017-07-08 |
+------------+
1 row in set (0.00 sec)
```

### Example 2: DATE(NOW())
Alternatively, take the date part of the current date-time returned by `NOW()`:
```sql
mysql> SELECT DATE(NOW()) today;
+------------+
| today      |
+------------+
| 2017-07-08 |
+------------+
1 row in set (0.00 sec)
```

### Example 3: Using it in a query
The conceptual query becomes:
```sql
SELECT 
    column_list
FROM
    table_name
WHERE
    expired_date = CURDATE();
```

If `expired_date` stores both date and time, strip the time with `DATE()` before comparing:
```sql
SELECT 
    column_list
FROM
    table_name
WHERE
    DATE(expired_date) = CURDATE();
```

## Creating your own today() stored function
If you use `CURDATE()` a lot and prefer the more readable name `today()`, create a stored function:
```sql
DELIMITER $$

CREATE FUNCTION today()
RETURNS DATE
DETERMINISTIC
BEGIN
   RETURN CURDATE();
END$$

DELIMITER ;
```

### Example 4: Calling today()
```sql
SELECT today();
```
**Output:**
```text
+------------+
| today()    |
+------------+
| 2017-07-08 |
+------------+
1 row in set (0.00 sec)
```

### Example 5: Tomorrow
```sql
SELECT today() + interval 1 day Tomorrow;
```
**Output:**
```text
+------------+
| Tomorrow   |
+------------+
| 2017-07-09 |
+------------+
1 row in set (0.00 sec)
```

### Example 6: Yesterday
```sql
SELECT today() - interval 1 day Yesterday;
```
**Output:**
```text
+------------+
| Yesterday  |
+------------+
| 2017-07-07 |
+------------+
1 row in set (0.00 sec)
```
(All dates in these outputs reflect the day the source was written.)

## Getting employees whose birthday is today

### Example 7: Birthday query
First, create an `employees` demo table:
```sql
CREATE TABLE employees (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    birthday DATE NOT NULL
);
```

Second, add some employees:
```sql
INSERT INTO employees (name, birthday) 
VALUES
    ('John Doe', '1990-01-06'),
    ('Jane Smith', '1985-08-22'),
    ('Bob Johnson', '1993-03-10'),
    ('Alice Brown', '1988-11-05'),
    ('Charlie White', '1995-07-18'),
    ('Eva Davis', '1982-09-30'),
    ('Mike Miller', '1998-01-25'),
    ('Sarah Jones', '1987-06-12'),
    ('David Taylor', '1991-12-08'),
    ('Emily Wilson', '1984-04-03');
```

Third, select employees whose birthday falls today:
```sql
SELECT *
FROM employees
WHERE DAY(birthday) = DAY(CURDATE()) 
      AND MONTH(birthday) = MONTH(CURDATE());
```
The query matches rows where the day and the month of `birthday` equal today's day and month (the year is ignored). No output is shown in the source, since it depends on the current date.

## Key takeaways
- Use `CURDATE()` or `DATE(NOW())` to get today's date.
- Use `DATE(column) = CURDATE()` when the column also stores a time.
- A small `today()` stored function can improve readability.

## Additional explanation (not from source)
- The `employees` table here is a standalone demo. Don't create it inside `classicmodels`, which already has a different `employees` table.
