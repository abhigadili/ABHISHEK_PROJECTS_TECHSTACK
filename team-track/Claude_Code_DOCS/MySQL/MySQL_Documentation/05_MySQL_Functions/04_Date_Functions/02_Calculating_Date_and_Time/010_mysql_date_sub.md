# MySQL DATE_SUB() Function

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-date-functions/mysql-date_sub/ |
| **Category** | MySQL Date Functions › Calculating Date and Time |
| **Sample database** | none (literal values only) |
| **MySQL version notes** | None stated in source |

## Overview
`DATE_SUB()` takes a `DATE` or `DATETIME` value and moves it backwards by a given interval (a number of days, hours, months, and so on). This page covers its syntax, the type of value it returns, negative intervals, how it treats invalid input, and how it clamps the day of month.

## Introduction to the DATE_SUB() function

```sql
DATE_SUB(date,INTERVAL expr unit)
```

Arguments:
- `date`: the starting date that the interval is subtracted from.
- `expr`: a value giving the size of the interval to subtract.
- `unit`: the unit used to read `expr`, such as `DAY` or `HOUR`.

When `date` is `NULL`, the function returns `NULL`.

### Example 1: Subtract one day from a date
```sql
SELECT DATE_SUB('2017-07-04',INTERVAL 1 DAY) result;
```
**Output:**
```text
+------------+
| result     |
+------------+
| 2017-07-03 |
+------------+
1 row in set (0.00 sec) 
```
- The input `2017-07-04` uses the `yyyy-mm-dd` format.
- `INTERVAL 1 DAY` means an interval of one day.
- The result is a string representing July 3rd, 2017.

### Return type
Like `DATE_ADD()`, the type of the value returned depends on the inputs:
- It is a `DATETIME` when the first argument is a `DATETIME`, or when the interval contains time parts (hours, minutes, seconds, etc.).
- Otherwise it is a string.

### Example 2: Interval with a time unit gives a DATETIME
```sql
SELECT DATE_SUB('2017-07-04',INTERVAL 3 HOUR) result;
```
**Output:**
```text
+---------------------+
| result              |
+---------------------+
| 2017-07-03 21:00:00 |
+---------------------+
1 row in set (0.00 sec)
```
Since the interval is measured in hours, the result is a `DATETIME` value.

## Negative interval
`expr` may be negative. In that case `DATE_SUB()` moves the date forward, acting like `DATE_ADD()`.

### Example 3: Negative interval
```sql
SELECT DATE_SUB('2017-07-03',INTERVAL -1 DAY) result;
```
**Output:**
```text
+------------+
| result     |
+------------+
| 2017-07-04 |
+------------+
1 row in set (0.00 sec)
```

## Invalid or malformed date
If the first argument is an invalid date, a malformed date, or `NULL`, `DATE_SUB()` returns `NULL`.

### Example 4: Invalid date
```sql
SELECT DATE_SUB('2017-02-29', INTERVAL - 1 DAY) result;
```
**Output:**
```text
+--------+
| result |
+--------+
| NULL   |
+--------+
1 row in set, 1 warning (0.00 sec)
```
February 29th does not exist in 2017, so the result is `NULL` and MySQL raises a warning. (The source text mentions `2017-02-03` here, which is an obvious typo for `2017-02-29`.) You can view the warning:

```sql
SHOW WARNINGS;
```
**Output:**
```text
+---------+------+----------------------------------------+
| Level   | Code | Message                                |
+---------+------+----------------------------------------+
| Warning | 1292 | Incorrect datetime value: '2017-02-29' |
+---------+------+----------------------------------------+
1 row in set (0.00 sec)
```

### Example 5: Malformed date
```sql
SELECT DATE_SUB('03/07/2017', INTERVAL 1 DAY) result;
```
**Output:**
```text
+--------+
| result |
+--------+
| NULL   |
+--------+
1 row in set, 1 warning (0.00 sec)
```
The value is not in a format MySQL recognises as a date, so the result is `NULL` with a warning.

### Example 6: NULL date
```sql
SELECT DATE_SUB(NULL, INTERVAL 1 DAY) result;
```
**Output:**
```text
+--------+
| result |
+--------+
| NULL   |
+--------+
1 row in set (0.00 sec)
```

## Automatically adjusted day
When you subtract `MONTH`, `YEAR`, or `YEAR_MONTH` and the resulting month is shorter than the original day number, MySQL moves the day to the last valid day of that month.

### Example 7: Day clamped to end of month
```sql
SELECT DATE_SUB('2017-03-30', INTERVAL 1 MONTH) result;
```
**Output:**
```text
+------------+
| result     |
+------------+
| 2017-02-28 |
+------------+
1 row in set (0.00 sec)
```
Going back one month from March 30th, 2017 would give February 30th, which does not exist. Because February 2017 has only 28 days, the day becomes 28.

## Key takeaways
- `DATE_SUB()` subtracts an interval from a `DATE` or `DATETIME` value.
- The result is a `DATETIME` when the input is a `DATETIME` or the interval has time parts; otherwise it is a string.
- A negative interval moves the date forward.
- Invalid, malformed, or `NULL` dates produce `NULL` (invalid/malformed ones also produce a warning).
- Subtracting months or years clamps the day to the last day of the target month when needed.
