# MySQL LAST_DAY() Function

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-date-functions/mysql-last_day/ |
| **Category** | MySQL Date Functions › Extracting Date & Time Functions |
| **Sample database** | none (literal values only) |
| **MySQL version notes** | None stated in source |

## Overview
`LAST_DAY()` returns the final date of the month that a given date falls in. The page shows simple use, the last day of the current and next month, and a technique (plus a stored function) for finding the first day of a month. (The page opens with an illustrative image of the function.)

## Introduction to the LAST_DAY() function

```sql
LAST_DAY(date);
```

- `date` must be a valid `DATE` or `DATETIME` value.
- The result is `NULL` if `date` is the zero date (`0000-00-00`), invalid, or `NULL`.

## LAST_DAY() examples

### Example 1: Simple LAST_DAY()
Last day of the month containing February 3rd, 2016:
```sql
SELECT LAST_DAY('2016-02-03');
```
**Output:**
```text
+------------------------+
| LAST_DAY('2016-02-03') |
+------------------------+
| 2016-02-29             |
+------------------------+
1 row in set (0.00 sec)
```
2016 is a leap year, so February ends on the 29th.

### Example 2: Last day of the current month
Combine `LAST_DAY()` with `NOW()` or `CURDATE()`:
```sql
SELECT LAST_DAY(NOW());
```
**Output:**
```text
+-----------------+
| LAST_DAY(NOW()) |
+-----------------+
| 2017-07-31      |
+-----------------+
1 row in set (0.00 sec)
```

```sql
SELECT LAST_DAY(CURDATE());
```
**Output:**
```text
+---------------------+
| LAST_DAY(CURDATE()) |
+---------------------+
| 2017-07-31          |
+---------------------+
1 row in set (0.00 sec)
```
(The outputs reflect the date when the source was written.)

### Example 3: Last day of the next month
Add one month to today and pass the result to `LAST_DAY()`:
```sql
SELECT LAST_DAY(CURDATE() + INTERVAL 1 MONTH);
```
**Output:**
```text
+----------------------------------------+
| LAST_DAY(CURDATE() + INTERVAL 1 MONTH) |
+----------------------------------------+
| 2017-08-31                             |
+----------------------------------------+
1 row in set (0.00 sec)
```

### Example 4: First day of the month for a date
MySQL has no built-in "first day of month" function, but `LAST_DAY()` makes one easy:
1. Find the last day of the date's month.
2. Add one day with `DATE_ADD()`, giving the first day of the following month.
3. Subtract one month, giving the first day of the original month.

For `2017-07-14`:
```sql
SELECT 
    DATE_ADD(DATE_ADD(LAST_DAY('2017-07-14'),
            INTERVAL 1 DAY),
        INTERVAL - 1 MONTH) AS first_day;
```
**Output:**
```text
+------------+
| first_day  |
+------------+
| 2017-07-01 |
+------------+
1 row in set (0.00 sec)
```

For convenience, wrap the logic in a stored function `FIRST_DAY()`:
```sql
DELIMITER $$

CREATE FUNCTION first_day(dt DATETIME) RETURNS date
BEGIN
    RETURN DATE_ADD(DATE_ADD(LAST_DAY(dt),
                INTERVAL 1 DAY),
            INTERVAL - 1 MONTH);
END
```

> **Added note (not from source):** as shown, the definition is not terminated. In the mysql client you need to finish it with `$$` after `END` and then restore the delimiter with `DELIMITER ;`. With binary logging enabled, you may also need to declare the function `DETERMINISTIC`.

Calling the function:
```sql
SELECT FIRST_DAY('2017-02-15');
```
**Output:**
```text
+-------------------------+
| FIRST_DAY('2017-02-15') |
+-------------------------+
| 2017-02-01              |
+-------------------------+
1 row in set (0.00 sec)
```

## Key takeaways
- `LAST_DAY(date)` returns the last day of the month for a date.
- Combine it with `NOW()`/`CURDATE()` and intervals to get the end of the current or next month.
- `LAST_DAY() + 1 day - 1 month` gives the first day of the month.
