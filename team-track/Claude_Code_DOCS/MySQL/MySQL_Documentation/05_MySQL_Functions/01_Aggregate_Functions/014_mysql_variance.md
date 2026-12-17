# MySQL VARIANCE() Function

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-aggregate-functions/mysql-variance/ |
| **Category** | MySQL Aggregate Functions |
| **Sample database** | classicmodels (`products`); own demo table `apples` |
| **MySQL version notes** | None stated in source |

## Overview
`VARIANCE()` computes the **population variance** of the numbers in a column.

## Introduction to the MySQL VARIANCE() function
Variance is the mean of the squared deviations from the mean. To compute it:
1. Calculate the mean of the numbers.
2. For each number, subtract the mean and square the result (the *squared difference*).
3. Average the squared differences.

Syntax:
```sql
SELECT VARIANCE(numeric_expression)
FROM table_name;
```
- `numeric_expression` – a numeric expression or numeric column.
- `table_name` – the table holding the column.

`VARIANCE()` returns NULL when the expression is NULL or the column has no rows.

`VARIANCE()` is the same as `VAR_POP()`. `VAR_POP()` is standard SQL; `VARIANCE()` is not.

## MySQL VARIANCE examples

### Example 1: Simple VARIANCE example
Step 1 – create the `apples` table:
```sql
CREATE TABLE apples(
   id INT AUTO_INCREMENT,
   color VARCHAR(255) NOT NULL,
   weight DECIMAL(6,2) NOT NULL,
   PRIMARY KEY(id)
);
```
Step 2 – insert rows:
```sql
INSERT INTO apples (color, weight) VALUES
    ('Red', 0.6),
    ('Green', 0.4),
    ('Yellow', 0.35),
    ('Red', 0.28),
    ('Green', 0.42),
    ('Orange', 0.38),
    ('Red', 0.31),
    ('Purple', 0.45),
    ('Green', 0.37),
    ('Yellow', 0.33);
```
Step 3 – view the data:
```sql
SELECT * FROM apples;
```
**Output:**
```text
+----+--------+--------+
| id | color  | weight |
+----+--------+--------+
|  1 | Red    |   0.60 |
|  2 | Green  |   0.40 |
|  3 | Yellow |   0.35 |
|  4 | Red    |   0.28 |
|  5 | Green  |   0.42 |
|  6 | Orange |   0.38 |
|  7 | Red    |   0.31 |
|  8 | Purple |   0.45 |
|  9 | Green  |   0.37 |
| 10 | Yellow |   0.33 |
+----+--------+--------+
```
Step 4 – population variance of `weight` for each color:
```sql
SELECT
  color,
  VARIANCE(weight)
FROM
  apples
GROUP BY
  color;
```
**Output:**
```text
 color  | VARIANCE(weight)
--------+------------------
 Green  |         0.000422
 Orange |         0.000000
 Purple |         0.000000
 Red    |         0.020822
 Yellow |         0.000100
(5 rows)
```
Interpreting the results:
- A small variance (Yellow, Green) means the weights sit close to their mean – little variability.
- A large variance (Red) means the weights are spread out – more variability.
- Zero means no variation at all: Orange and Purple each have just one row.

### Example 2: Variance of quantity in stock per product line
Using the `products` table (diagram in the source):
```sql
SELECT
  productLine, 
  CAST(
    VARIANCE (quantityInStock) as DECIMAL(10, 2)
  ) var 
FROM
  products 
GROUP BY
  productLine 
ORDER BY
  var;
```
**Output:**
```text
+------------------+-------------+
| productLine      | var         |
+------------------+-------------+
| Ships            |  4243681.14 |
| Trucks and Buses |  4855676.15 |
| Planes           |  7335654.08 |
| Classic Cars     |  8079830.03 |
| Vintage Cars     |  8136973.06 |
| Trains           |  8455640.22 |
| Motorcycles      | 10638768.40 |
+------------------+-------------+
7 rows in set (0.00 sec)
```
`Ships` stock levels are the most consistent (closest to that line's average), while `Motorcycles` vary the
most. `CAST(... AS DECIMAL(10, 2))` rounds the variance to two decimals for display.

## Key takeaways
- `VARIANCE()` (equivalent to standard-SQL `VAR_POP()`) returns the population variance of a column's values.
- It returns NULL for NULL input or when there are no rows.
