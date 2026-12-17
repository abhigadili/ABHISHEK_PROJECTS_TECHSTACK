# MySQL MONTH() Function

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-date-functions/mysql-month-function/ |
| **Category** | MySQL Date Functions › Extracting Date & Time Functions |
| **Sample database** | classicmodels (`orders`, `orderdetails`) |
| **MySQL version notes** | None stated in source |

## Overview
`MONTH()` returns the month number of a date. The page covers simple calls, the current month, zero and `NULL` dates, and a monthly sales summary from the sample database.

## Introduction to the MONTH() function

```sql
MONTH(date);
```

The single argument is a `DATE` or `DATETIME` value. The result is an integer from 1 (January) to 12 (December).

Special cases:
- `NULL` date: returns `NULL`.
- Zero date (`0000-00-00`): returns 0.

## MONTH() examples

### Example 1: Month of a literal date
```sql
SELECT MONTH('2010-01-01');
```
**Output:**
```text
+---------------------+
| MONTH('2010-01-01') |
+---------------------+
|                   1 |
+---------------------+
1 row in set (0.00 sec)
```

### Example 2: Current month
```sql
SELECT MONTH(NOW()) CURRENT_MONTH;
```
**Output:**
```text
+---------------+
| CURRENT_MONTH |
+---------------+
|            10 |
+---------------+
1 row in set (0.00 sec)
```
`NOW()` supplies the current date and time, and `MONTH()` reads its month (the output reflects when the author ran it).

### Example 3: Zero date
```sql
SELECT MONTH('0000-00-00');
```
**Output:**
```text
+---------------------+
| MONTH('0000-00-00') |
+---------------------+
|                   0 |
+---------------------+
1 row in set (0.00 sec)
```

### Example 4: NULL date
```sql
SELECT MONTH(NULL);
```
**Output:**
```text
+-------------+
| MONTH(NULL) |
+-------------+
|        NULL |
+-------------+
1 row in set (0.00 sec)
```

### Example 5: Using MONTH() with table data
Using the `orders` and `orderdetails` tables (diagram in the source), compute order volume per month in 2004:
```sql
SELECT 
  MONTH(orderDate) month, 
  ROUND(
    SUM(quantityOrdered * priceEach)
  ) subtotal 
FROM 
  orders 
  INNER JOIN orderdetails USING (orderNumber) 
WHERE 
  YEAR(orderDate) = 2004 
GROUP BY 
  month;
```
**Output:**
```text
+-------+----------+
| month | subtotal |
+-------+----------+
|     1 |   292385 |
|     2 |   289503 |
|     3 |   217691 |
|     4 |   187576 |
|     5 |   248325 |
|     6 |   343371 |
|     7 |   325563 |
|     8 |   419327 |
|     9 |   283800 |
|    10 |   500234 |
|    11 |   979292 |
|    12 |   428838 |
+-------+----------+
12 rows in set (0.03 sec)
```
How it works:
- `INNER JOIN ... USING (orderNumber)` links each order to its line items.
- `MONTH(orderDate)` gives the month of each order.
- `SUM(quantityOrdered * priceEach)` adds up the line-item amounts (rounded with `ROUND()`).
- `WHERE YEAR(orderDate) = 2004` restricts to 2004 orders.
- `GROUP BY month` produces one subtotal per month.

## Key takeaways
- `MONTH(date)` returns the month (1-12) of a date; 0 for a zero date, `NULL` for `NULL`.
- Use it with `GROUP BY` for monthly summaries.
