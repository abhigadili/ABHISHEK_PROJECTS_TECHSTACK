# MySQL Aggregate Functions

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-aggregate-functions/ |
| **Category** | MySQL Aggregate Functions |
| **Sample database** | classicmodels (`products`, `orderdetails`, `employees`, `customers`) |
| **MySQL version notes** | None stated in source |

## Overview
This page introduces MySQL aggregate functions, focusing on `AVG`, `COUNT`, `SUM`, `MAX`, `MIN` and also
showing `GROUP_CONCAT`.

## Introduction to MySQL aggregate functions
An aggregate function takes many values and produces one value from them. `AVG()`, for example, receives a set
of numbers and gives back their average.

General form:
```sql
function_name(DISTINCT | ALL expression)
```
- `function_name` is the aggregate to run, e.g. `AVG()`.
- `DISTINCT` makes the function work only on unique values; `ALL` includes duplicates. `ALL` is the default.
- `expression` is a column or an expression built from columns and arithmetic operators.

Aggregates are usually combined with `GROUP BY` so one value is computed per group (e.g. the average or total
for each group). The source includes a diagram (image) showing `SUM()` used together with `GROUP BY`.

### Aggregate functions supported by MySQL (with links to individual tutorials)

| Aggregate function | Purpose |
|---|---|
| AVG() | Average of the non-NULL values in a set (see note below). |
| BIT_AND() | Bitwise AND across the values of a column. |
| BIT_OR() | Bitwise OR across the values of a column. |
| BIT_XOR() | Bitwise XOR across the values of a column. |
| COUNT() | Number of rows in a group, including rows with NULL values. |
| COUNT(DISTINCT) | Number of unique values in a column. |
| COUNT(IF) | Number of values that satisfy a condition. |
| GROUP_CONCAT() | A string built by concatenating values. |
| JSON_ARRAYAGG() | The result set returned as one JSON array. |
| JSON_OBJECTAGG() | The result set returned as one JSON object. |
| MAX() | Largest of a set of non-NULL values. |
| MIN() | Smallest of a set of non-NULL values. |
| STDEV() | Standard deviation (see note below). |
| STDDEV_POP() | Population standard deviation. |
| STDDEV_SAMP() | Sample standard deviation. |
| SUM() | Total of the non-NULL values in a set. |
| SUM(IF) | Conditional sum using `SUM` together with `IF`. |
| VAR_POP() | Population variance (see note below). |
| VAR_SAMP() | Sample variance of the values in a column. |
| VARIANCE() | Population variance of the non-NULL values in a set. |

> **Added note (not from source):** the source table describes `AVG()`, `STDEV()` and `VAR_POP()` as
> "Return the summation of all non-NULL values in a set", which is evidently a copy-paste error; the purposes
> above give what these functions actually compute. The source's description of `VARIANCE()` ("population
> standard variance") has also been simplified to "population variance".

Linked tutorials in this category, in order: AVG(), BIT_AND(), BIT_OR(), BIT_XOR(), COUNT(), COUNT(DISTINCT),
COUNT(IF), GROUP_CONCAT(), MAX(), MIN(), STDEV() (standard deviation functions), SUM(), SUM(IF),
VAR_POP() (VARIANCE()), VAR_SAMP().

## MySQL aggregate function examples
The examples use the `products` and `orderdetails` tables (shown in the source as a diagram).

### The AVG() function
`AVG()` computes the average of a set of values and skips NULLs.
```sql
AVG(expression)
```

#### Example 1: Average buy price of all products
```sql
SELECT 
    AVG(buyPrice) average_buy_price
FROM 
    products;
```
**Output:** shown in the source only as a screenshot (one row with `average_buy_price`).

#### Example 2: Average buy price per product line
```sql
SELECT 
    productLine, 
    AVG(buyPrice)
FROM
    products
GROUP BY productLine
ORDER BY productLine;
```
**Output:** shown in the source only as a screenshot (one row per product line with its average buy price).

### The COUNT() function
`COUNT()` gives the number of values in a set.

#### Example 3: Number of products
```sql
SELECT 
    COUNT(*) AS total
FROM 
    products;
```
**Output:** shown in the source only as a screenshot (one row, `total`).

#### Example 4: Number of products per product line
```sql
SELECT 
    productLine, 
    COUNT(*)
FROM
    products
GROUP BY productLine
ORDER BY productLine;
```
**Output:** shown in the source only as a screenshot (product line plus product count).

### The SUM() function
`SUM()` adds up the values in a set while ignoring NULLs. When no row matches, it returns NULL.

#### Example 5: Total order value per product
```sql
SELECT 
    productCode, 
    SUM(priceEach * quantityOrdered) total
FROM
    orderdetails
GROUP BY productCode
ORDER BY total DESC;
```
**Output:** shown in the source only as a screenshot (product codes with their totals, largest first).

#### Example 6: Same totals, joining `orderdetails` with `products`
```sql
SELECT 
    productCode,
    SUM(priceEach * quantityOrdered) total
FROM
    orderdetails
        INNER JOIN
    products USING (productCode)
GROUP BY productCode
ORDER BY total;
```
**Output:**
```text
 productCode |   total
-------------+-----------
 S24_1937    |  28052.94
 S24_3969    |  29763.39
 S24_2972    |  30972.87
 S24_2840    |  31627.96
 S32_2206    |  33268.76
 S24_2022    |  38449.09
 S50_1341    |  41599.24
 S24_1628    |  42015.54
...
```
The join lets you pull product details alongside the totals; here results are sorted ascending.

### The MAX() function
`MAX()` returns the largest value in a set.
```sql
MAX(expression)
```

#### Example 7: Highest buy price
```sql
SELECT 
     MAX(buyPrice) highest_price
FROM 
     products;
```
**Output:** shown in the source only as a screenshot (one row, `highest_price`).

#### Example 8: Highest buy price per product line
```sql
SELECT 
    productLine, MAX(buyPrice)
FROM
    products
GROUP BY productLine
ORDER BY MAX(buyPrice) DESC;
```
**Output:** shown in the source only as a screenshot (product lines ordered by their maximum price, descending).

### The MIN() function
`MIN()` returns the smallest value in a set.
```sql
MIN(expression)
```

#### Example 9: Lowest buy price
```sql
SELECT 
    MIN(buyPrice) lowest_price
FROM 
    products;
```
**Output:** shown in the source only as a screenshot (one row, `lowest_price`).

#### Example 10: Lowest buy price per product line
```sql
SELECT 
    productLine, 
    MIN(buyPrice)
FROM
    products
GROUP BY productLine
ORDER BY MIN(buyPrice);
```
**Output:** shown in the source only as a screenshot (product lines ordered by minimum price, ascending).

### The GROUP_CONCAT() function
`GROUP_CONCAT()` joins a set of strings into one string. This example uses the `employees` and `customers`
tables (diagram in the source).

#### Example 11: Each sales rep and the customers they handle
```sql
SELECT 
    firstName,
    lastName,
    GROUP_CONCAT(
	DISTINCT customername
        ORDER BY customerName) customers
FROM
    employees
INNER JOIN customers 
	ON customers.salesRepEmployeeNumber = employeeNumber
GROUP BY  firstName, lastName
ORDER BY firstName , lastname;
```
**Output:** shown in the source only as a screenshot: one row per sales employee with a comma-separated,
alphabetically ordered list of their customers.

## Key takeaways
- Aggregate functions turn many values into one; `ALL` is the default, `DISTINCT` restricts to unique values.
- They are most often used with `GROUP BY` to get one value per group.
- The most common ones are `AVG`, `COUNT`, `SUM`, `MAX`, `MIN`, plus `GROUP_CONCAT` for strings.
