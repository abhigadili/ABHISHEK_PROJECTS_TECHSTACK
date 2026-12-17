# MySQL PERCENT_RANK Function

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-window-functions/mysql-percent_rank-function/ |
| **Category** | MySQL Window Functions |
| **Sample database** | classicmodels (`orders`, `orderDetails`, `products`) and derived table `productLineSales` |
| **MySQL version notes** | None stated in source (window functions need MySQL 8.0+) |

## Overview
`PERCENT_RANK()` is a window function that gives the percentile rank of a row within its partition or the whole result set, as a number between 0 and 1.

## Syntax and calculation

```sql
PERCENT_RANK() OVER (
  PARTITION BY partition_expression 
  ORDER BY 
    sort_expression [ASC | DESC]
)
```

For a row, the value is its rank minus one, divided by the number of evaluated rows minus one:

```sql
(rank - 1) / (total_rows - 1)
```

- `rank` is the row's rank; `total_rows` is the number of rows in the partition or result set.
- The first row in a partition always gets 0.
- Equal values get the same `PERCENT_RANK()`.
- `PARTITION BY` splits rows into partitions and `ORDER BY` sorts them; the function is computed for each sorted partition separately.
- Both clauses are optional, but since the function depends on order, you should always supply `ORDER BY`.

## MySQL PERCENT_RANK() function examples

Build a `productLineSales` table summarising product line, order year and order value from the sample database:

```sql
CREATE TABLE productLineSales
SELECT
    productLine,
    YEAR(orderDate) orderYear,
    quantityOrdered * priceEach orderValue
FROM
    orderDetails
        INNER JOIN
    orders USING (orderNumber)
        INNER JOIN
    products USING (productCode)
GROUP BY
    productLine ,
    YEAR(orderDate), 
    orderValue;
```

### Example 1: PERCENT_RANK() over the whole result set
Percentile rank of each product line by total order value:

```sql
WITH t AS (
    SELECT
        productLine,
        SUM(orderValue) orderValue
    FROM
        productLineSales
    GROUP BY
        productLine
)
SELECT
    productLine,
    orderValue,
    ROUND(
       PERCENT_RANK() OVER (
          ORDER BY orderValue
       )
    ,2) percentile_rank
FROM
    t;
```
- The CTE `t` totals order values per product line.
- `PERCENT_RANK()` ranks those totals, and `ROUND(..., 2)` keeps two decimals for readability.

**Output:**
```text
+------------------+------------+-----------------+
| productLine      | orderValue | percentile_rank |
+------------------+------------+-----------------+
| Trains           |  188532.92 |               0 |
| Ships            |  661622.34 |            0.17 |
| Planes           |  944295.37 |            0.33 |
| Trucks and Buses | 1014787.52 |             0.5 |
| Motorcycles      | 1114192.13 |            0.67 |
| Vintage Cars     | 1782234.23 |            0.83 |
| Classic Cars     | 3782065.50 |               1 |
+------------------+------------+-----------------+
7 rows in set (0.00 sec)
```

Interpretation given by the source:
- `Trains` (0) did not outperform any other product line.
- `Vintage Cars` is said to have performed better than 50% of the other product lines.
- `Classic Cars` (1) beat every other product line, i.e. 100%.

> **Added note (not from source):** going by the output, `Vintage Cars` has 0.83, meaning it beat about 83%
> of the other lines; the 50% figure applies to `Trucks and Buses` (0.5).

### Example 2: PERCENT_RANK() within partitions
Percentile rank of product lines by order value within each year:

```sql
SELECT
    productLine,
    orderYear,
    orderValue,
    ROUND(
    PERCENT_RANK()
    OVER (
        PARTITION BY orderYear
        ORDER BY orderValue
    ),2) percentile_rank
FROM
    productLineSales;
```
**Output:** shown only as a screenshot in the source.

The rows are partitioned by order year and `PERCENT_RANK()` is computed inside each partition. According to the source, in 2003 `Vintage Cars` outperformed 50% of the other product lines, while in 2004 `Ships` did.

## Key takeaways
- `PERCENT_RANK()` returns `(rank - 1) / (total_rows - 1)`, a value from 0 to 1, per partition or result set.
- The first row is always 0, ties share a value, and an `ORDER BY` should always be supplied.
