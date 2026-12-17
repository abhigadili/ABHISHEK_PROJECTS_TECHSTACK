# MySQL NTILE Function

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-window-functions/mysql-ntile-function/ |
| **Category** | MySQL Window Functions |
| **Sample database** | own demo table `t`; classicmodels (`orders`, `orderdetails`, `products`) |
| **MySQL version notes** | None stated in source (window functions need MySQL 8.0+) |

## Overview
`NTILE()` splits the rows of a sorted partition into a chosen number of groups (buckets), numbered from 1. For every row it returns the number of the bucket that row falls into.

## Introduction to MySQL NTILE() function

```sql
NTILE(n) OVER (
    PARTITION BY <expression>[{,<expression>...}]
    ORDER BY <expression> [ASC|DESC], [{,<expression>...}]
)
```

- `n`: a literal positive integer; bucket numbers run from 1 to `n`.
- `PARTITION BY`: splits the rows returned by the `FROM` clause into partitions, each bucketed separately.
- `ORDER BY`: sets the order in which bucket numbers are assigned within a partition.

Group sizes:
- If the partition's row count is not divisible by `n`, the buckets come in two sizes differing by one, and the larger buckets come first in the `ORDER BY` order.
- If it is divisible by `n`, all buckets are the same size.

### Example 1: Nine rows into four and three buckets
Create a table of the integers 1 to 9:

```sql
CREATE TABLE t (
    val INT NOT NULL
);

INSERT INTO t(val) 
VALUES(1),(2),(3),(4),(5),(6),(7),(8),(9);


SELECT * FROM t;
```

Split the nine rows into four buckets:

```sql
SELECT 
    val, 
    NTILE (4) OVER (
        ORDER BY val
    ) bucket_no
FROM 
    t;
```
**Output:** shown only as a screenshot in the source. The first bucket holds three rows and each of the other buckets holds two.

> **Added note (not from source):** one sentence on the source page says the other three groups get "four
> rows"; that is a slip. Nine rows in four buckets gives sizes 3, 2, 2, 2, as the page's own output
> description states.

Now split them into three buckets:

```sql
SELECT 
    val, 
    NTILE (3) OVER (
        ORDER BY val
    ) bucket_no
FROM 
    t;
```
**Output:** shown only as a screenshot in the source: three buckets of equal size (three rows each).

## MySQL NTILE() function example

### Example 2: Grouping product lines by yearly sales
Using the `orders`, `orderdetails` and `products` tables of the sample database:

```sql
WITH productline_sales AS (
    SELECT productline,
           year(orderDate) order_year,
           ROUND(SUM(quantityOrdered * priceEach),0) order_value
    FROM orders
    INNER JOIN orderdetails USING (orderNumber)
    INNER JOIN products USING (productCode)
    GROUP BY productline, order_year
)
SELECT
    productline, 
    order_year, 
    order_value,
    NTILE(3) OVER (
        PARTITION BY order_year
        ORDER BY order_value DESC
    ) product_line_group
FROM 
    productline_sales;
```
How it works:
- The `productline_sales` CTE totals the order value of each product line per year.
- `NTILE(3)` then divides the product lines of each year into three groups, from highest to lowest order value.

**Output:** shown only as a screenshot in the source: product lines per year with a `product_line_group` value of 1, 2 or 3.

## Key takeaways
- `NTILE(n)` distributes the rows of each ordered partition into `n` numbered groups; when rows don't divide evenly, earlier groups get one extra row.
