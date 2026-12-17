# MySQL LEAD Function

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-window-functions/mysql-lead-function/ |
| **Category** | MySQL Window Functions |
| **Sample database** | own demo table `sales` |
| **MySQL version notes** | None stated in source (window functions need MySQL 8.0+) |

## Overview
`LEAD()` is a window function that lets the current row read a value from a following row of the result set. It suits queries such as finding the next value in a sequence or comparing the current value with the next one.

## Introduction to MySQL LEAD() function

```sql
LEAD(expression, offset, default_value) 
OVER (
  PARTITION BY partition_expression 
  ORDER BY sort_expression
)
```

### expression
The column or expression whose next value you want.

### offset
How many rows ahead to look; defaults to 1 (the immediately following row).

### default_value
Returned when there is no following row, e.g. for the last row of the result set or of a partition. Defaults to `NULL`.

### PARTITION BY partition_expression
Optional; splits the result set into partitions that `LEAD()` handles independently.

### ORDER BY order_expression
Sets the order in which rows are processed inside each partition.

## MySQL LEAD() function examples

The examples use this `sales` table:

```sql
CREATE TABLE sales(
    sales_employee VARCHAR(50) NOT NULL,
    fiscal_year INT NOT NULL,
    sale DECIMAL(14,2) NOT NULL,
    PRIMARY KEY(sales_employee,fiscal_year)
);

INSERT INTO sales(sales_employee,fiscal_year,sale)
VALUES('Bob',2016,100),
      ('Bob',2017,150),
      ('Bob',2018,200),
      ('Alice',2016,150),
      ('Alice',2017,100),
      ('Alice',2018,200),
       ('John',2016,200),
      ('John',2017,150),
      ('John',2018,250);

SELECT * FROM sales;
```
**Output:**
```text
+----------------+-------------+--------+
| sales_employee | fiscal_year | sale   |
+----------------+-------------+--------+
| Alice          |        2016 | 150.00 |
| Alice          |        2017 | 100.00 |
| Alice          |        2018 | 200.00 |
| Bob            |        2016 | 100.00 |
| Bob            |        2017 | 150.00 |
| Bob            |        2018 | 200.00 |
| John           |        2016 | 200.00 |
| John           |        2017 | 150.00 |
| John           |        2018 | 250.00 |
+----------------+-------------+--------+
```

### Example 1: Pulling next year's sale into the current row
```sql
SELECT 
  sales_employee,
  fiscal_year, 
  sale, 
  LEAD(sale) OVER (
    PARTITION BY sales_employee
    ORDER BY fiscal_year
  ) AS next_year_sale 
FROM 
  sales;
```
**Output:**
```text
+----------------+-------------+--------+----------------+
| sales_employee | fiscal_year | sale   | next_year_sale |
+----------------+-------------+--------+----------------+
| Alice          |        2016 | 150.00 |         100.00 |
| Alice          |        2017 | 100.00 |         200.00 |
| Alice          |        2018 | 200.00 |           NULL |
| Bob            |        2016 | 100.00 |         150.00 |
| Bob            |        2017 | 150.00 |         200.00 |
| Bob            |        2018 | 200.00 |           NULL |
| John           |        2016 | 200.00 |         150.00 |
| John           |        2017 | 150.00 |         250.00 |
| John           |        2018 | 250.00 |           NULL |
+----------------+-------------+--------+----------------+
9 rows in set (0.00 sec)
```

How it works:
- `PARTITION BY sales_employee` makes three partitions, one per sales employee.
- `ORDER BY fiscal_year` sorts each partition by year in ascending order.
- `LEAD()` therefore returns the following year's sale for each employee; for 2018 there is no following year, so it returns `NULL`.

### Example 2: Using LEAD() more than once
Add a percentage comparison with next year's sale:

```sql
SELECT 
  sales_employee, 
  fiscal_year, 
  sale, 
  LEAD(sale) OVER (
    PARTITION BY sales_employee 
    ORDER BY fiscal_year
  ) AS next_year_sale,
  ROUND(sale - (LEAD(sale) OVER (
    PARTITION BY sales_employee 
    ORDER BY fiscal_year)) / sale * 100, 2)  'vs_next_year (%)'
FROM 
  sales;
```
**Output:**
```text
+----------------+-------------+--------+----------------+------------------+
| sales_employee | fiscal_year | sale   | next_year_sale | vs_next_year (%) |
+----------------+-------------+--------+----------------+------------------+
| Alice          |        2016 | 150.00 |         100.00 |            83.33 |
| Alice          |        2017 | 100.00 |         200.00 |          -100.00 |
| Alice          |        2018 | 200.00 |           NULL |             NULL |
| Bob            |        2016 | 100.00 |         150.00 |           -50.00 |
| Bob            |        2017 | 150.00 |         200.00 |            16.67 |
| Bob            |        2018 | 200.00 |           NULL |             NULL |
| John           |        2016 | 200.00 |         150.00 |           125.00 |
| John           |        2017 | 150.00 |         250.00 |           -16.67 |
| John           |        2018 | 250.00 |           NULL |             NULL |
+----------------+-------------+--------+----------------+------------------+
9 rows in set (0.00 sec)
```

The new column `vs_next_year (%)` is described by the source as the percentage change between the current and next year's sales, using the formula:

```text
( current year's sale - next year's sale ) x 100 / next year's sale
```

> **Added note (not from source):** the SQL as written does not implement that formula. Because division
> binds tighter than subtraction, it computes `sale - (next_sale / sale * 100)`; e.g. Alice 2016:
> 150 - 100/150*100 = 83.33, which is what the output shows. To get the described percentage you would
> write something like `ROUND((sale - LEAD(sale) OVER (...)) * 100 / LEAD(sale) OVER (...), 2)`.

## Key takeaways
- `LEAD(expr, offset, default)` returns `expr` from the row `offset` rows after the current one in the ordered partition, or `default` (else `NULL`) when there is none.
