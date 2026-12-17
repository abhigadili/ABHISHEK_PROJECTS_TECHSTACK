# MySQL DAY() Function

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-date-functions/mysql-day/ |
| **Category** | MySQL Date Functions › Extracting Date & Time Functions |
| **Sample database** | classicmodels (`orders`) |
| **MySQL version notes** | None stated in source |

## Overview
`DAY()` returns the day-of-month number of a date. It is a synonym for `DAYOFMONTH()`.

## Introduction to the DAY() function

```sql
DAY(date);
```

The argument is a `DATE` or `DATETIME` value.

Special cases:
- Zero date `'0000-00-00'`: returns 0.
- `NULL`: returns `NULL`.

## DAY() examples

### Example 1: Day of month of a literal date
```sql
SELECT DAY('2010-01-15');
```
**Output:**
```text
+-------------------+
| DAY('2010-01-15') |
+-------------------+
|                15 |
+-------------------+
1 row in set (0.00 sec)
```

### Example 2: Number of days in a month
Combine `LAST_DAY()` and `DAY()`:
```sql
SELECT DAY(LAST_DAY('2016-02-03'));
```
**Output:**
```text
+-----------------------------+
| DAY(LAST_DAY('2016-02-03')) |
+-----------------------------+
|                          29 |
+-----------------------------+
1 row in set (0.00 sec)
```
`LAST_DAY()` finds the final day of the month of the given date (`2016-02-29`). `DAY()` then reads its day number, which equals the number of days in that month.

### Example 3: Using DAY() with table data
Using the `orders` table (diagram in the source), count 2004 orders by day of the month:
```sql
SELECT 
  DAY(orderdate) dayofmonth, 
  COUNT(*) 
FROM 
  orders 
WHERE 
  YEAR(orderdate) = 2004 
GROUP BY 
  dayofmonth 
ORDER BY 
  dayofmonth;
```
**Output:**
```text
+------------+----------+
| dayofmonth | COUNT(*) |
+------------+----------+
|          1 |        5 |
|          2 |        9 |
|          3 |        7 |
|          4 |        8 |
|          5 |        6 |
|          6 |        3 |
|          7 |        4 |
|          8 |        4 |
|          9 |        7 |
|         10 |        7 |
|         11 |        3 |
|         12 |        5 |
|         13 |        3 |
|         14 |        3 |
|         15 |        9 |
|         16 |        8 |
|         17 |        5 |
|         18 |        3 |
|         19 |        6 |
|         20 |        8 |
|         21 |        6 |
|         22 |        5 |
|         23 |        2 |
|         24 |        5 |
|         25 |        2 |
|         26 |        4 |
|         27 |        2 |
|         28 |        2 |
|         29 |        6 |
|         30 |        4 |
+------------+----------+
30 rows in set (0.00 sec)
```

## Key takeaways
- `DAY(date)` (same as `DAYOFMONTH()`) returns the day of the month.
- `DAY(LAST_DAY(date))` gives the number of days in the month.
