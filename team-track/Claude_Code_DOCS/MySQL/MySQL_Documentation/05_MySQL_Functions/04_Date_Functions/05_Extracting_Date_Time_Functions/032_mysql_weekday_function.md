# MySQL WEEKDAY() Function

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-date-functions/mysql-weekday-function/ |
| **Category** | MySQL Date Functions › Extracting Date & Time Functions |
| **Sample database** | classicmodels (`orders`) |
| **MySQL version notes** | None stated in source |

## Overview
`WEEKDAY()` returns a numeric index for the day of the week, counting from Monday: 0 = Monday, 1 = Tuesday, ..., 6 = Sunday.

## Introduction to the WEEKDAY() function

```sql
WEEKDAY(date)
```

- `date`: a `DATE` or `DATETIME` value.

The result is an integer for Monday through Sunday (0-6). It is `NULL` when `date` is `NULL`, invalid, or the zero date (`0000-00-00`).

## WEEKDAY() examples

### Example 1: Weekday index of a literal date
```sql
SELECT 
  DAYNAME('2010-01-01'), 
  WEEKDAY('2010-01-01');
```
**Output:**
```text
+-----------------------+-----------------------+
| DAYNAME('2010-01-01') | WEEKDAY('2010-01-01') |
+-----------------------+-----------------------+
| Friday                |                     4 |
+-----------------------+-----------------------+
1 row in set (0.00 sec)
```
`DAYNAME()` shows the day name and `WEEKDAY()` its index: January 1st, 2010 was a Friday, index 4.

### Example 2: Using WEEKDAY() with table data
Using the `orders` table from the sample database (diagram in the source), count orders placed on a Monday in 2004:
```sql
SELECT 
  COUNT(*) 
FROM 
  orders 
WHERE 
  WEEKDAY(orderDate) = 0 
  AND YEAR(orderDate) = 2004;
```
**Output:**
```text
+----------+
| count(*) |
+----------+
|       24 |
+----------+
1 row in set (0.01 sec)
```
How the query works:
- `SELECT COUNT(*)` returns the number of matching rows.
- `FROM orders` reads from the orders table.
- The `WHERE` clause combines two conditions:
  - `WEEKDAY(orderDate) = 0` keeps orders placed on a Monday.
  - `YEAR(orderDate) = 2004` keeps orders from 2004.

## Key takeaways
- `WEEKDAY(date)` returns 0 (Monday) through 6 (Sunday).
- `NULL`, invalid, or zero dates return `NULL`.

## Additional explanation (not from source)
- Don't confuse it with `DAYOFWEEK()`, which uses 1 = Sunday ... 7 = Saturday.
