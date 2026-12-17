# MySQL TIMEDIFF() Function

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-date-functions/mysql-timediff/ |
| **Category** | MySQL Date Functions › Calculating Date and Time |
| **Sample database** | classicmodels (`orders`) |
| **MySQL version notes** | None stated in source |

## Overview
`TIMEDIFF()` subtracts one `TIME` or `DATETIME` value from another and returns the gap as a `TIME` value. The page covers syntax, range limits, literal and table examples, formatting the result, and `NULL` handling.

## Introduction to the TIMEDIFF() function

```sql
TIMEDIFF(time1, time2);
```

- `time1`: the first `TIME` or `DATETIME` value.
- `time2`: the second `TIME` or `DATETIME` value.

The result is `time1 - time2`, formatted as `'HH:MM:SS'`.

- Because the result is a `TIME` value, it can only lie between `-838:59:59` and `838:59:59`.
- If either argument is `NULL`, the result is `NULL`.
- The function works on `TIME` or `DATETIME` arguments. For a difference expressed in days between dates, the source points to `DATEDIFF()` instead.

## TIMEDIFF examples

### Example 1: Simple TIMEDIFF with literal times
```sql
SELECT TIMEDIFF('12:00:00','10:00:00') diff;
```
**Output:**
```text
+----------+
| diff     |
+----------+
| 02:00:00 |
+----------+
1 row in set (0.00 sec)
```
The gap between `'12:00:00'` and `'10:00:00'` is two hours, `'02:00:00'`.

### Example 2: Using TIMEDIFF() with table data
This uses the `orders` table of the sample database (shown as a diagram in the source). It measures how long each order took to ship:
```sql
SELECT 
  orderNumber, 
  TIMEDIFF(shippedDate, orderDate) shipTime 
FROM 
  orders;
```
**Output:**
```text
+-------------+-----------+
| orderNumber | shipTime  |
+-------------+-----------+
|       10100 | 96:00:00  |
|       10101 | 48:00:00  |
|       10102 | 96:00:00  |
|       10103 | 96:00:00  |
...
```
The `shipTime` column holds `shippedDate - orderDate` for each row, in the default `HH:MM:SS` form.

To present the result differently, pass it to `TIME_FORMAT()`. Here it is shown as hours and minutes:
```sql
SELECT 
  orderNumber, 
  TIME_FORMAT(
    TIMEDIFF(shippedDate, orderDate), 
    '%H hours %i minutes'
  ) shipTime 
FROM 
  orders;
```
**Output:**
```text
+-------------+----------------------+
| orderNumber | shipTime             |
+-------------+----------------------+
|       10100 | 96 hours 00 minutes  |
|       10101 | 48 hours 00 minutes  |
|       10102 | 96 hours 00 minutes  |
|       10103 | 96 hours 00 minutes  |
|       10104 | 24 hours 00 minutes  |
...
```

### Example 3: TIMEDIFF() with NULL
If either argument is `NULL`, the result is `NULL`:
```sql
SELECT TIMEDIFF('2010-01-01',NULL) diff;
```
**Output:**
```text
+------+
| diff |
+------+
| NULL |
+------+
1 row in set, 1 warning (0.00 sec)
```

## Key takeaways
- `TIMEDIFF(time1, time2)` returns `time1 - time2` as a `TIME` value.
- The result is limited to the `TIME` range `-838:59:59` .. `838:59:59`.
- Use `TIME_FORMAT()` to change how the difference is displayed.
