# MySQL FLOOR Function

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-math-functions/mysql-floor-function/ |
| **Category** | MySQL Math Functions |
| **Sample database** | classicmodels (`products`) |
| **MySQL version notes** | None stated in source |

## Overview
`FLOOR()` rounds a number down: it returns the **largest integer that is not greater than** its argument.

## Introduction to MySQL FLOOR function
Syntax:
```sql
FLOOR(numeric_expression)
```
- `numeric_expression` is the number or numeric expression to round down.
- If the argument is `NULL`, the result is `NULL`.

## MySQL FLOOR() function examples

### Example 1: FLOOR() with a positive number
```sql
SELECT FLOOR(1.59);
-- 1
```
The result is `1`, the closest integer that does not exceed 1.59.

### Example 2: FLOOR() with a negative number
```sql
SELECT FLOOR(-1.59);
-- -2
```
The result is `-2`, the closest integer that does not exceed -1.59.

### Example 3: FLOOR() in a query
Using the `products` table (shown as a screenshot in the source), compute the average stock per product line:
```sql
SELECT 
    productLine, 
    FLOOR(AVG(quantityInStock)) averageStock
FROM
    products
GROUP BY 
    productLine
ORDER BY 
    averageStock;
```
**Output:** shown only as a screenshot (one row per product line with an integer `averageStock`).

`AVG()` returns a decimal, so `FLOOR()` is applied to get whole-number averages.

## Key takeaways
- `FLOOR()` returns the largest integer less than or equal to the input.
- For negative numbers, rounding down moves away from zero (e.g. -1.59 becomes -2).
