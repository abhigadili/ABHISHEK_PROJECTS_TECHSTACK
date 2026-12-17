# MySQL QUARTER() Function

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-date-functions/mysql-quarter/ |
| **Category** | MySQL Date Functions › Extracting Date & Time Functions |
| **Sample database** | classicmodels (`orders`) |
| **MySQL version notes** | None stated in source |

## Overview
`QUARTER()` tells you which quarter of the year (1 to 4) a date falls in. It is especially handy in analytics, e.g. breaking down sales, revenue or expenses by quarter.

## Introduction to the QUARTER() function

```sql
QUARTER(date)
```

- `date`: the date whose quarter you want.

It returns an integer from 1 to 4. A `NULL` date gives `NULL`.

## QUARTER() examples

### Example 1: Quarter of a literal date
```sql
SELECT QUARTER('2023-10-18');
```
**Output:**
```text
+-----------------------+
| quarter('2023-10-18') |
+-----------------------+
|                     4 |
+-----------------------+
1 row in set (0.01 sec)
```
October is in the fourth quarter.

Quarter of the current date:
```sql
SELECT QUARTER(NOW());
```
(No output shown in the source.)

### Example 2: Using QUARTER() with table data
Using the `orders` table of the sample database (shown as an image in the source), count orders per quarter in 2004:
```sql
SELECT 
  QUARTER(orderDate) quarter, 
  COUNT(*) orderCount 
FROM 
  orders 
WHERE 
  year(orderDate) = 2004 
GROUP BY 
  QUARTER(orderDate);
```
**Output:**
```text
+---------+------------+
| quarter | orderCount |
+---------+------------+
|       1 |         27 |
|       2 |         30 |
|       3 |         35 |
|       4 |         59 |
+---------+------------+
4 rows in set (0.00 sec)
```
Each order's quarter is computed from `orderDate`, and the orders are grouped and counted by quarter.

## Key takeaways
- `QUARTER(date)` returns the quarter (1-4) of a date, or `NULL` for `NULL`.
- Combine it with `GROUP BY` for quarterly reports.
