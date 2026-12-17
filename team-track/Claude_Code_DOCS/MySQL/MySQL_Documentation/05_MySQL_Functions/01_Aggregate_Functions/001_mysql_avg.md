# MySQL AVG() Function

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-aggregate-functions/mysql-avg/ |
| **Category** | MySQL Aggregate Functions |
| **Sample database** | classicmodels (`products`); own demo table `t` |
| **MySQL version notes** | None stated in source |

## Overview
`AVG()` is an aggregate function that returns the average (arithmetic mean) of a set of values.

## Introduction to MySQL AVG() function
Syntax:
```sql
AVG(DISTINCT expression)
```
- Adding `DISTINCT` makes `AVG()` average only the unique values.
- Example: for the values 1, 1, 2, 3, `AVG(DISTINCT ...)` gives 2, i.e. ` (1 + 2 + 3) / 3`, because the
  duplicate 1 is counted once.

## MySQL AVG() function examples
The examples use the `products` table from the sample database (shown as a diagram in the source).

### Example 1: Average of all values in a column
Average buy price across every product:
```sql
SELECT 
    AVG(buyprice) 'Average Price'
FROM
    products;
```
**Output:** shown in the source only as a screenshot (one value labelled `Average Price`).

### Example 2: AVG() with a WHERE clause
Average buy price for the `Classic Cars` product line only:
```sql
SELECT 
    AVG(buyprice) 'Average Classic Cars Price'
FROM
    products
WHERE
    productline = 'Classic Cars';
```
**Output:** shown in the source only as a screenshot.

The `WHERE` filter keeps only Classic Cars rows, so the average is computed over those products alone.

### Example 3: AVG() with DISTINCT
First, check whether some products share the same price (number of prices minus number of distinct prices):
```sql
SELECT 
    COUNT(buyprice) - COUNT(DISTINCT buyprice)
FROM
    products;
```
**Output:** shown in the source only as a screenshot (a non-zero count, meaning duplicate prices exist).

Then average only the distinct buy prices:
```sql
SELECT 
    FORMAT(AVG(DISTINCT buyprice), 2)
FROM
    products;
```
**Output:** shown in the source only as a screenshot.

The value differs from the plain average because duplicate prices are counted only once.

### Example 4: AVG() with GROUP BY
`AVG()` is commonly paired with `GROUP BY` to get one average per group. Average buy price per product line:
```sql
SELECT 
    productline, 
    AVG(buyprice) 'Average Price'
FROM
    products
GROUP BY productline;
```
**Output:** shown in the source only as a screenshot (one row per product line).

### Example 5: AVG() in a HAVING clause
`AVG()` can be used in `HAVING` to filter groups by their average. Only product lines whose average buy price
exceeds 50:
```sql
SELECT 
    productline, 
    AVG(buyprice) 'Average Price'
FROM
    products
GROUP BY productline
HAVING AVG(buyprice) > 50;
```
**Output:** shown in the source only as a screenshot.

### Example 6: AVG() with a subquery
You can nest averages, e.g. take the average of the per-product-line averages:
```sql
SELECT 
    AVG(pl_avg) 'Average Product'
FROM
    (SELECT 
        AVG(buyprice) pl_avg
    FROM
        products
    GROUP BY productline) avgs;
```
**Output:** shown in the source only as a screenshot.

How it works:
- The inner query (derived table `avgs`) computes the average buy price for each product line.
- The outer query averages those per-line averages.

### Example 7: AVG() and NULL
`AVG()` leaves NULL values out of the calculation.

Step 1 – create table `t` whose `val` column allows NULL:
```sql
CREATE TABLE IF NOT EXISTS t (
    id INT AUTO_INCREMENT PRIMARY KEY,
    val INT
);
```
Step 2 – insert rows, one of which is NULL:
```sql
INSERT INTO t(val)
VALUES(1),(2),(nulL),(3);
```
Step 3 – average the `val` column:
```sql
SELECT 
    AVG(val)
FROM
    t;
```
**Output:** shown in the source only as a screenshot; the text states the result is 2.

The answer is 2 (i.e. (1 + 2 + 3) / 3) because the NULL row is skipped.

### Example 8: AVG() with control flow functions
Combining `AVG()` with control flow functions such as `IF`, `CASE`, `IFNULL` and `NULLIF` lets you compute an
overall average and a conditional average in one statement. Ratio of the Classic Cars average buy price to the
average buy price of all products:
```sql
SELECT 
    AVG(IF(productline = 'Classic Cars',
        buyprice,
        NULL)) / AVG(buyprice) 'Classic Cars/ Products'
FROM
    products;
```
**Output:** shown in the source only as a screenshot.

- `IF(productline='Classic Cars',buyprice,NULL)` yields the buy price for Classic Cars rows and NULL otherwise.
- Since `AVG()` skips NULLs, `AVG(IF(...))` is the average for Classic Cars products only; dividing by
  `AVG(buyprice)` gives the ratio.

## Key takeaways
- `AVG()` returns the average of a set of values; NULLs are ignored.
- Combine it with `GROUP BY` to get an average per group (and with `HAVING` to filter groups).
- `DISTINCT` averages unique values only.
