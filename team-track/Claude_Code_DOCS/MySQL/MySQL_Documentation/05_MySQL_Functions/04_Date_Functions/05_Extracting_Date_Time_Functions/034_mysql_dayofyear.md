# MySQL DAYOFYEAR() Function

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-date-functions/mysql-dayofyear/ |
| **Category** | MySQL Date Functions › Extracting Date & Time Functions |
| **Sample database** | classicmodels (`orders`) |
| **MySQL version notes** | None stated in source |

## Overview
`DAYOFYEAR()` returns the position of a date within its year, from 1 (January 1st) to 366.

## Introduction to the DAYOFYEAR() function

```sql
DAYOFYEAR(date)
```

- `date`: the date to examine.

The result ranges from 1 to 366; a `NULL` date returns `NULL`.

## DAYOFYEAR() examples

### Example 1: Day of year of a literal date
```sql
SELECT DAYOFYEAR('2023-10-20')
```
**Output:**
```text
+-------------------------+
| DAYOFYEAR('2023-10-20') |
+-------------------------+
|                     293 |
+-------------------------+
1 row in set (0.00 sec)
```

### Example 2: Using DAYOFYEAR() with table data
Using the `orders` table (diagram in the source), compute the day of year of each order date:
```sql
SELECT
  orderNumber, 
  orderDate, 
  DAYOFYEAR(orderDate) 
FROM
  orders;
```
**Output:**
```text
+-------------+------------+----------------------+
| orderNumber | orderDate  | dayofyear(orderDate) |
+-------------+------------+----------------------+
|       10100 | 2003-01-06 |                    6 |
|       10101 | 2003-01-09 |                    9 |
|       10102 | 2003-01-10 |                   10 |
|       10103 | 2003-01-29 |                   29 |
|       10104 | 2003-01-31 |                   31 |
...
```

## Key takeaways
- `DAYOFYEAR(date)` returns the day number within the year (1-366).
