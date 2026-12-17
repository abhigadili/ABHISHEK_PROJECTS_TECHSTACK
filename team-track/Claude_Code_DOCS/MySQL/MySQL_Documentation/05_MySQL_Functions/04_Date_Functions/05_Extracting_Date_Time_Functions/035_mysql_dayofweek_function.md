# MySQL DAYOFWEEK() Function

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-date-functions/mysql-dayofweek-function/ |
| **Category** | MySQL Date Functions › Extracting Date & Time Functions |
| **Sample database** | classicmodels (`orders`) |
| **MySQL version notes** | None stated in source |

## Overview
`DAYOFWEEK()` returns the weekday index of a date, counting from Sunday: 1 = Sunday, 2 = Monday, ..., 7 = Saturday.

## Introduction to the DAYOFWEEK() function

```sql
DAYOFWEEK(date)
```

- Accepts a `DATE` or `DATETIME` value.
- Returns an integer 1-7 (Sunday to Saturday). This numbering follows the ODBC standard, in which Sunday is 1.
- Returns `NULL` if the date is `NULL`, the zero date (`0000-00-00`), or invalid.

## DAYOFWEEK() examples

### Example 1: Weekday index of a literal date
```sql
SELECT 
  DAYNAME('2012-12-01'), 
  DAYOFWEEK('2012-12-01');
```
**Output:**
```text
+-----------------------+-------------------------+
| DAYNAME('2012-12-01') | DAYOFWEEK('2012-12-01') |
+-----------------------+-------------------------+
| Saturday              |                       7 |
+-----------------------+-------------------------+
1 row in set (0.02 sec)
```
`DAYNAME()` returns the day name and `DAYOFWEEK()` its index for December 1st, 2012.

### Example 2: Using DAYOFWEEK() with table data
Using the `orders` table (shown as an image in the source), get the weekday index of each order date:
```sql
SELECT 
  orderNumber, 
  orderDate, 
  DAYOFWEEK(orderDate) 
FROM 
  orders;
```
**Output:**
```text
+-------------+------------+----------------------+
| orderNumber | orderDate  | DAYOFWEEK(orderDate) |
+-------------+------------+----------------------+
|       10100 | 2003-01-06 |                    2 |
|       10101 | 2003-01-09 |                    5 |
|       10102 | 2003-01-10 |                    6 |
|       10103 | 2003-01-29 |                    4 |
...
```

## Key takeaways
- `DAYOFWEEK(date)` returns 1 (Sunday) through 7 (Saturday), following ODBC.
- `NULL`, zero, or invalid dates give `NULL`.

## Additional explanation (not from source)
- `WEEKDAY()` uses a different scheme (0 = Monday ... 6 = Sunday); check which one your logic expects.
