# MySQL CEIL Function

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-math-functions/mysql-ceil/ |
| **Category** | MySQL Math Functions |
| **Sample database** | classicmodels (`products`) |
| **MySQL version notes** | None stated in source |

## Overview
`CEIL()` rounds a number up: it returns the smallest integer that is greater than or equal to its input.

## Introduction to the MySQL CEIL function
Syntax:
```sql
CEIL (numeric_expression)
```
- `numeric_expression` is a numeric literal or an expression that evaluates to a number.
- The return type follows the input: an exact numeric input yields an exact numeric result, and a
  floating-point input yields a floating-point result.
- `CEILING()` is a synonym; the two names are interchangeable.

The source includes an illustration (image) of `CEIL()` mapping a value up to the next integer on a number line.

## MySQL CEIL() function examples

### Example 1: CEIL() with a positive number
```sql
SELECT CEIL(1.59);
```
**Output:** shown as a screenshot; the text states the result is `2`, the smallest integer not less than 1.59.

### Example 2: CEIL() with a negative number
```sql
SELECT CEIL(-1.59);
```
**Output:** shown as a screenshot; the text states the result is `-1`, the smallest integer not less than -1.59.

### Example 3: CEIL() in a query
Using the `products` table (shown as a screenshot in the source), find the average MSRP per product line:
```sql
SELECT 
    productLine, 
    CEIL(AVG(msrp)) averageMsrp
FROM
    products
GROUP BY 
    productLine
ORDER BY
    averageMsrp;
```
**Output:** shown only as a screenshot (one row per product line with an integer `averageMsrp`).

`AVG()` produces decimal averages, and `CEIL()` rounds each of them up to an integer.

## Key takeaways
- `CEIL()` (or `CEILING()`) returns the smallest integer greater than or equal to the input.
- For negative numbers, rounding up moves toward zero (e.g. -1.59 becomes -1).
