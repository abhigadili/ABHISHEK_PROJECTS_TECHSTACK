# MySQL Standard Deviation Functions

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-aggregate-functions/mysql-standard-deviation/ |
| **Category** | MySQL Aggregate Functions |
| **Sample database** | classicmodels (`orders`) |
| **MySQL version notes** | None stated in source |

## Overview
This tutorial explains standard deviation and shows the MySQL functions for population and sample standard
deviation (and, briefly, variance).

## Introduction to standard deviation
Standard deviation measures how widely the values of a data set are scattered around their mean.
- Low standard deviation: values sit close to the mean.
- High standard deviation: values are spread across a wide range.

Standard deviation is the square root of the variance, computed like this:
1. Find the mean. For the data set 1, 2, 3 the mean is (1+2+3)/3 = 2.
2. For each value, subtract the mean and square the difference: (1-2)² = 1, (2-2)² = 0, (3-2)² = 1.
3. Average those squares to get the variance, then take the square root:
   √((1 + 0 + 1)/3) = 0.816497.

### Population standard deviation vs. sample standard deviation
- **Population standard deviation**: computed from every value of the data set.
- **Sample standard deviation**: computed from a subset (sample) of the values.

Standard deviation is denoted by σ (sigma). The source gives the two formulas as images. The difference: for
the sample version, the variance is computed by dividing by N-1 instead of N, where N is the number of values.

> **Added note (not from source):** in text form, population σ = √( Σ(xᵢ − μ)² / N ) and sample
> s = √( Σ(xᵢ − x̄)² / (N − 1) ).

## MySQL standard deviation functions
Population standard deviation:
- `STD(expression)` – population standard deviation of the expression; NULL if no rows match.
- `STDDEV(expression)` – same as `STD`; exists only for compatibility with Oracle Database.
- `STDEV_POP(expression)` – same as `STD`.

Sample standard deviation:
- `STDDEV_SAMP(expression)`.

Variance functions:
- `VAR_POP(expression)` – population variance.
- `VARIANCE(expression)` – same as `VAR_POP`.
- `VAR_SAMP(expression)` – sample variance.

> **Added note (not from source):** the source spells the population function `STDEV_POP`; the actual MySQL
> function name is `STDDEV_POP`.

## Examples of MySQL standard deviation functions
The examples use the `orders` table (diagram in the source).

### Example 1: Population standard deviation
Step 1 – customer numbers and their order counts:
```sql
SELECT customerNumber, 
       COUNT(*) orderCount
FROM orders
WHERE status = 'Shipped'
GROUP BY customerNumber;
```
Step 2 – population standard deviation of the order counts:
```sql
SELECT FORMAT(STD(orderCount),2)
FROM (SELECT customerNumber, count(*) orderCount
FROM orders
GROUP BY customerNumber) t;
```
**Output:** shown in the source only as a screenshot.

`FORMAT()` is used to format the `STD` result to two decimals.

> **Added note (not from source):** note that the Step 1 query filters on `status = 'Shipped'`, whereas the
> derived table in Step 2 counts all orders. Both are reproduced exactly as in the source.

### Example 2: Sample standard deviation
Suppose you want to analyse shipped orders only.

Step 1 – customer numbers and their shipped-order counts:
```sql
SELECT
  customerNumber,
  count(*) orderCount
FROM
  orders
WHERE
  status = 'Shipped'
GROUP BY
  customerNumber;
```
Step 2 – sample standard deviation with `STDDEV_SAMP`:
```sql
SELECT
  FORMAT(STDDEV_SAMP(orderCount), 2)
FROM
  (
    SELECT
      customerNumber,
      count(*) orderCount
    FROM
      orders
    WHERE
      status = 'Shipped'
    GROUP BY
      customerNumber
  ) t;
```
**Output:** shown in the source only as a screenshot.

## Key takeaways
- Standard deviation is the square root of variance and measures spread around the mean.
- Population: `STD`, `STDDEV`, `STDDEV_POP`; sample: `STDDEV_SAMP` (divides by N-1).
- Variance: `VAR_POP` / `VARIANCE` (population) and `VAR_SAMP` (sample).
