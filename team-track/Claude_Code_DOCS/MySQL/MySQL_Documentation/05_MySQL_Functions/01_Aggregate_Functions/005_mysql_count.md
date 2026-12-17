# MySQL COUNT() Function

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-aggregate-functions/mysql-count/ |
| **Category** | MySQL Aggregate Functions |
| **Sample database** | classicmodels (`products`, `orders`); own demo table `count_demos` |
| **MySQL version notes** | None stated in source |

## Overview
`COUNT()` is an aggregate function that tells you how many rows there are – either all rows or only those that
satisfy some condition.

## Introduction to the MySQL COUNT() function
`COUNT()` comes in three forms:
- `COUNT(*)`
- `COUNT(expression)`
- `COUNT(DISTINCT expression)`

### COUNT(*)
Counts every row in the result set of a `SELECT`, whether the row is a duplicate, contains NULLs or not.

### COUNT(expression)
Counts the rows for which the expression evaluates to a non-NULL value.

### COUNT(DISTINCT expression)
Counts the distinct non-NULL values produced by the expression.

Return type: `BIGINT`. When no rows match, `COUNT()` returns 0.

## MySQL COUNT() function illustration

### Setting up a sample table
Step 1 – create `count_demos`:
```sql
CREATE TABLE count_demos (
    id INT AUTO_INCREMENT PRIMARY KEY,
    val INT
);
```
Step 2 – insert rows (including duplicates and two NULLs):
```sql
INSERT INTO count_demos(val) 
VALUES(1),(1),(2),(2),(NULL),(3),(4),(NULL),(5);
```
Step 3 – view the data:
```sql
SELECT * FROM count_demos;
```
**Output:** shown in the source only as a screenshot (the nine rows just inserted).

### Example 1: COUNT(*)
Count all rows of `count_demos`:
```sql
SELECT COUNT(*) FROM count_demos;
```
**Output:** shown in the source only as a screenshot.

### Example 2: COUNT(*) with WHERE
Count only rows whose `val` equals 2:
```sql
SELECT COUNT(*) 
FROM count_demos
WHERE val = 2;
```
**Output:** shown in the source only as a screenshot.

### Example 3: COUNT(expression)
Passing the `val` column counts only rows where `val` is not NULL:
```sql
SELECT COUNT(val) 
FROM count_demos;
```
**Output:** shown in the source only as a screenshot. The source points out that the two NULL values are not
counted.

### Example 4: COUNT(DISTINCT expression)
Count the distinct, non-NULL values in `val`:
```sql
SELECT COUNT(DISTINCT val)
FROM count_demos;
```
**Output:** shown in the source only as a screenshot.

> **Added note (not from source):** working from the inserted data, Examples 1–4 should return 9, 2, 7 and 5
> respectively.

## MySQL COUNT() function practical examples
These use the `products` table from the sample database.

### Example 5: COUNT(*) with GROUP BY – products per product line
`COUNT(*)` is frequently paired with `GROUP BY` to count the members of each group:
```sql
SELECT 
    productLine, 
    COUNT(*)
FROM
    products
GROUP BY productLine;
```
**Output:** shown in the source only as a screenshot (product line and its product count).

### Example 6: COUNT(*) with GROUP BY – products per vendor
```sql
SELECT 
    productVendor, 
    COUNT(*)
FROM
    products
GROUP BY productVendor
ORDER BY COUNT(*) DESC;
```
**Output:** shown in the source only as a screenshot (vendors sorted by number of products, highest first).

### Example 7: COUNT(*) in a HAVING clause
Vendors that supply at least 9 products:
```sql
SELECT 
    productVendor, 
    COUNT(*)
FROM
    products
GROUP BY productVendor
HAVING COUNT(*) >= 9
ORDER BY COUNT(*) DESC;
```
**Output:** shown in the source only as a screenshot.

### Example 8: COUNT IF
Control flow expressions and functions (`IF`, `IFNULL`, `CASE`) can be placed inside `COUNT()` so that only
rows matching a condition are counted. Using the `orders` table, count cancelled, on-hold and disputed orders:
```sql
SELECT 
    COUNT(IF(status = 'Cancelled', 1, NULL)) 'Cancelled',
    COUNT(IF(status = 'On Hold', 1, NULL)) 'On Hold',
    COUNT(IF(status = 'Disputed', 1, NULL)) 'Disputed'
FROM
    orders;
```
**Output:** shown in the source only as a screenshot (one row with three counts).

- Each `IF()` returns 1 when the status matches and NULL otherwise.
- `COUNT` counts the 1s and skips the NULLs, so each column holds the number of orders with that status.

## Key takeaways
- `COUNT(*)` counts all rows; `COUNT(expr)` skips NULLs; `COUNT(DISTINCT expr)` counts unique non-NULL values.
- `COUNT()` returns a `BIGINT` and gives 0 when nothing matches.
- Combine it with `GROUP BY`, `HAVING`, and `IF`/`CASE` for per-group and conditional counts.
