# MySQL DENSE_RANK Function

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-window-functions/mysql-dense_rank-function/ |
| **Category** | MySQL Window Functions |
| **Sample database** | own demo tables `t` and `sales` |
| **MySQL version notes** | None stated in source (window functions need MySQL 8.0+) |

## Overview
`DENSE_RANK()` is a window function that ranks each row within a partition or result set, without leaving gaps in the rank numbers. A row's rank is one more than the number of distinct rank values that precede it.

## Introduction to MySQL DENSE_RANK function

```sql
DENSE_RANK() OVER (
    PARTITION BY partition_expression
    ORDER BY sort_expression [ASC|DESC]
)
```

- `PARTITION BY` splits the rows produced by the `FROM` clause into partitions; ranking is done independently in each.
- `ORDER BY` sets the order of rows within each partition that the ranking follows.
- Rows with equal values in a partition receive the same rank.
- Unlike `RANK()`, `DENSE_RANK()` always produces consecutive rank values.

### Example 1: Ranking a simple list of values
Create a table `t` with some duplicate values:

```sql
CREATE TABLE t (
    val INT
);

INSERT INTO t(val)
VALUES(1),(2),(2),(3),(4),(4),(5);


SELECT * FROM t;
```
**Output:**
```text
+------+
| val  |
+------+
|    1 |
|    2 |
|    2 |
|    3 |
|    4 |
|    4 |
|    5 |
+------+
7 rows in set (0.00 sec)
```

Rank the rows:

```sql
SELECT
    val,
    DENSE_RANK() OVER (
        ORDER BY val
    ) my_rank
FROM t;
```
**Output:**
```text
+------+---------+
| val  | my_rank |
+------+---------+
|    1 |       1 |
|    2 |       2 |
|    2 |       2 |
|    3 |       3 |
|    4 |       4 |
|    4 |       4 |
|    5 |       5 |
+------+---------+
7 rows in set (0.01 sec)
```
The duplicates share a rank and the next value continues with the very next number (no gaps).

## MySQL DENSE_RANK() function example

### Example 2: Ranking sales employees per fiscal year
The `sales` table:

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

Rank employees by sale amount within each fiscal year:

```sql
SELECT 
  sales_employee, 
  fiscal_year, 
  sale, 
  DENSE_RANK() OVER (
    PARTITION BY fiscal_year 
    ORDER BY sale DESC
  ) sales_rank 
FROM 
  sales;
```
**Output:** shown only as a screenshot in the source: each row with a `sales_rank` column, ranks restarting at 1 for every fiscal year.

How it works:
- `PARTITION BY fiscal_year` creates one partition per fiscal year.
- `ORDER BY sale DESC` orders employees in each partition from highest to lowest sale.
- `DENSE_RANK()` is then applied within each partition in that order.

## Key takeaways
- `DENSE_RANK()` ranks rows within each partition; ties share a rank and no rank numbers are skipped.
