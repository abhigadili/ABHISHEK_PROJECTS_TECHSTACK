# MySQL LAG Function

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-window-functions/mysql-lag-function/ |
| **Category** | MySQL Window Functions |
| **Sample database** | own demo table `sales` |
| **MySQL version notes** | None stated in source (window functions need MySQL 8.0+) |

## Overview
`LAG()` is a window function that lets the current row read a value from an earlier row of the same result set, without needing a self-join. It is handy for computing differences between a row and the row before it.

## Introduction to MySQL LAG() function

```sql
LAG(expression,offset, default_value) 
OVER (
    PARTITION BY partition_expression
    ORDER BY order_expresion ASC|DESC
)
```

### expression
The column or expression whose earlier value you want.

### offset
How many rows to step back from the current row. It must be 0 or a positive integer. An offset of 0 returns the current row's value; when omitted, the offset is 1.

### default_value
Returned when no such preceding row exists. If not given, `NULL` is returned.

### PARTITION BY clause
Splits the result set into partitions that `LAG()` processes independently. Without it, the whole result set is one partition.

### ORDER BY clause
Determines the order of rows inside each partition before `LAG()` is evaluated.

## MySQL LAG() function examples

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
9 rows in set (0.00 sec)
```

### Example 1: Comparing each year's sale with the previous year
```sql
SELECT 
  sales_employee, 
  fiscal_year, 
  sale, 
  LAG(sale, 1 , 0) OVER (
    PARTITION BY sales_employee 
    ORDER BY fiscal_year
  ) 'previous year sale' 
FROM 
  sales;
```
**Output:**
```text
+----------------+-------------+--------+--------------------+
| sales_employee | fiscal_year | sale   | previous year sale |
+----------------+-------------+--------+--------------------+
| Alice          |        2016 | 150.00 |               0.00 |
| Alice          |        2017 | 100.00 |             150.00 |
| Alice          |        2018 | 200.00 |             100.00 |
| Bob            |        2016 | 100.00 |               0.00 |
| Bob            |        2017 | 150.00 |             100.00 |
| Bob            |        2018 | 200.00 |             150.00 |
| John           |        2016 | 200.00 |               0.00 |
| John           |        2017 | 150.00 |             200.00 |
| John           |        2018 | 250.00 |             150.00 |
+----------------+-------------+--------+--------------------+
9 rows in set (0.00 sec)
```

How it works:

- The rows are split into one partition per sales employee (three partitions):

  ```sql
  PARTITION BY sales_employee 
  ```

- Inside each partition, rows are sorted by fiscal year:

  ```sql
  ORDER BY fiscal_year
  ```

- For each row, `LAG()` fetches `sale` from the row one step back; when there is no earlier row (the first year), the default 0 is used:

  ```sql
  LAG(sale, 1 , 0)
  ```

So the new column shows the previous year's sale, or 0 for the first year.

### Example 2: Using LAG() more than once
A second `LAG()` call computes the change from the previous year:

```sql
SELECT 
  sales_employee, 
  fiscal_year, 
  sale, 
  LAG(sale, 1, 0) OVER (
    PARTITION BY sales_employee 
    ORDER BY fiscal_year
  ) AS previous_year_sale,
  sale - LAG(sale, 1, 0) OVER (
    PARTITION BY sales_employee 
    ORDER BY fiscal_year
  ) AS vs_previous_year
FROM 
  sales;
```
**Output:**
```text
+----------------+-------------+--------+--------------------+------------------+
| sales_employee | fiscal_year | sale   | previous_year_sale | vs_previous_year |
+----------------+-------------+--------+--------------------+------------------+
| Alice          |        2016 | 150.00 |               0.00 |           150.00 |
| Alice          |        2017 | 100.00 |             150.00 |           -50.00 |
| Alice          |        2018 | 200.00 |             100.00 |           100.00 |
| Bob            |        2016 | 100.00 |               0.00 |           100.00 |
| Bob            |        2017 | 150.00 |             100.00 |            50.00 |
| Bob            |        2018 | 200.00 |             150.00 |            50.00 |
| John           |        2016 | 200.00 |               0.00 |           200.00 |
| John           |        2017 | 150.00 |             200.00 |           -50.00 |
| John           |        2018 | 250.00 |             150.00 |           100.00 |
+----------------+-------------+--------+--------------------+------------------+
9 rows in set (0.00 sec)
```

## Key takeaways
- `LAG(expr, offset, default)` returns `expr` from the row `offset` rows before the current one in the ordered partition, or `default` (else `NULL`) if there is none.
- Useful for year-over-year and other row-to-previous-row comparisons.
