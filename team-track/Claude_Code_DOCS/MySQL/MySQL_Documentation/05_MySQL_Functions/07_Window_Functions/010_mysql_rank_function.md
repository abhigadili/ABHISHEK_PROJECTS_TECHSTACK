# MySQL RANK Function

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-window-functions/mysql-rank-function/ |
| **Category** | MySQL Window Functions |
| **Sample database** | own demo tables `t` and `sales`; classicmodels (`orders`, `orderdetails`) for the CTE example |
| **MySQL version notes** | `RANK()` and the other window functions require MySQL 8.0+ |

## Overview
This tutorial explains the `RANK()` window function, which gives every row of a result set (or of each
partition of it) a rank number.

**Version note:** MySQL supports `RANK()` and the other window functions starting with version 8.0.

## Introduction to MySQL RANK() function
`RANK()` assigns a rank to each row inside its partition. A row's rank equals one plus the number of ranks
that precede it.

Syntax:
```sql
RANK() OVER (
    PARTITION BY <expression>[{,<expression>...}]
    ORDER BY <expression> [ASC|DESC], [{,<expression>...}]
)
```

- `PARTITION BY` splits the result set into partitions. Ranking happens inside each partition and starts over
  when a new partition begins.
- `ORDER BY` determines the order of rows inside a partition, using one or more columns or expressions.

Unlike `ROW_NUMBER()`, `RANK()` does not necessarily produce consecutive integers: tied rows share a rank and
the following rank numbers are skipped.

### Example 1: Ranking values in a simple table
Create and fill a sample table:
```sql
CREATE TABLE t (
    val INT
);

INSERT INTO t(val)
VALUES(1),(2),(2),(3),(4),(4),(5);


SELECT * FROM t;
```

Rank each row by `val`:
```sql
SELECT
    val,
    RANK() OVER (
        ORDER BY val
    ) my_rank
FROM
    t;
```
**Output:** the source shows the result only as a screenshot. According to the page's text, the second and
third rows (both `val` = 2) are tied and both get rank 2; the fourth row then gets rank 4, because rank 3 is
skipped.

## MySQL RANK() function example
This example reuses the `sales` table from the window functions overview tutorial. Script to create it if needed:
```sql
CREATE TABLE IF NOT EXISTS sales(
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
Contents of the `sales` table:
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

### Example 2: Ranking sales employees by sales amount each year
```sql
SELECT
    sales_employee,
    fiscal_year,
    sale,
    RANK() OVER (PARTITION BY
                     fiscal_year
                 ORDER BY
                     sale DESC
                ) sales_rank
FROM
    sales;
```
**Output:**
```text
+----------------+-------------+--------+------------+
| sales_employee | fiscal_year | sale   | sales_rank |
+----------------+-------------+--------+------------+
| John           |        2016 | 200.00 |          1 |
| Alice          |        2016 | 150.00 |          2 |
| Bob            |        2016 | 100.00 |          3 |
| Bob            |        2017 | 150.00 |          1 |
| John           |        2017 | 150.00 |          1 |
| Alice          |        2017 | 100.00 |          3 |
| John           |        2018 | 250.00 |          1 |
| Alice          |        2018 | 200.00 |          2 |
| Bob            |        2018 | 200.00 |          2 |
+----------------+-------------+--------+------------+
9 rows in set (0.00 sec)
```
- `PARTITION BY fiscal_year` creates one partition per year.
- `ORDER BY sale DESC` orders employees inside each year from highest to lowest sale. Note the tie in 2017
  (Bob and John both rank 1, Alice ranks 3).

### Example 3: RANK() with a CTE - top three order values per year
Uses the `orders` and `orderdetails` tables from classicmodels.
```sql
WITH order_values AS(
    SELECT 
        orderNumber, 
        YEAR(orderDate) order_year,
        quantityOrdered*priceEach AS order_value,
        RANK() OVER (
            PARTITION BY YEAR(orderDate)
            ORDER BY quantityOrdered*priceEach DESC
        ) order_value_rank
    FROM
        orders
    INNER JOIN orderdetails USING (orderNumber)
)
SELECT 
    * 
FROM 
    order_values
WHERE 
    order_value_rank <=3;
```
**Output:**
```text
+-------------+------------+-------------+------------------+
| orderNumber | order_year | order_value | order_value_rank |
+-------------+------------+-------------+------------------+
|       10196 |       2003 |     9571.08 |                1 |
|       10206 |       2003 |     9568.73 |                2 |
|       10201 |       2003 |     9394.28 |                3 |
|       10312 |       2004 |    10286.40 |                1 |
|       10348 |       2004 |     9974.40 |                2 |
|       10304 |       2004 |     9467.68 |                3 |
|       10403 |       2005 |    11503.14 |                1 |
|       10405 |       2005 |    11170.52 |                2 |
|       10407 |       2005 |    10723.60 |                3 |
+-------------+------------+-------------+------------------+
9 rows in set (0.01 sec)
```
- The CTE `order_values` computes the order number, the order year, the value of each line
  (`quantityOrdered*priceEach`) and a rank, partitioned by order year and sorted by value descending.
- The outer query keeps only rows whose rank is 3 or lower.

## Key takeaways
- `RANK()` assigns a rank to each row in a result set or partition.
- Tied rows receive the same rank, and the next rank values are skipped (gaps).
- `PARTITION BY` restarts ranking per group; `ORDER BY` decides the ranking order.

## Additional explanation (not from source)
- If you want ties to share a rank without leaving gaps, use `DENSE_RANK()` instead.
