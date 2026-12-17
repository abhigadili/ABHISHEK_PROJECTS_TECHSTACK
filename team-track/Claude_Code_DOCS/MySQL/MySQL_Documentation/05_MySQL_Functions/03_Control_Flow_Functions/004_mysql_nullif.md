# MySQL NULLIF

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-control-flow-functions/mysql-nullif/ |
| **Category** | MySQL Control Flow Functions and Expressions |
| **Sample database** | classicmodels (`orders`) |
| **MySQL version notes** | None stated in source |

## Overview
`NULLIF` is a control flow function; this tutorial shows how it works and how to use it to avoid
division-by-zero errors.

## Introduction to MySQL NULLIF function
`NULLIF` takes two arguments. It returns NULL when they are equal and the first argument otherwise.

Syntax:
```sql
NULLIF(expression_1,expression_2);
```
It returns NULL if `expression_1 = expression_2` is true; otherwise `expression_1`.

Equivalent `CASE` expression:
```sql
CASE WHEN expression_1 = expression_2
   THEN NULL
ELSE
   expression_1
END;
```
Do not confuse `NULLIF` with the similarly named `IFNULL` function.

## MySQL NULLIF examples

### Example 1: Basic behaviour
```sql
SELECT NULLIF(1,1); -- return NULL
```
```sql
SELECT NULLIF(1,2); -- return 1
```
```sql
SELECT NULLIF('MySQL NULLIF','MySQL NULLIF'); -- return NULL
```
```sql
SELECT NULLIF('MySQL NULLIF','MySQL IFNULL'); -- return MySQL NULLIF
```
```sql
SELECT NULLIF(1,NULL); -- return 1 because 1 <=> NULL
```
```sql
SELECT NULLIF(NULL,1); -- return NULL the first argument
```
Explanation:
- `NULLIF(1,1)` → NULL, since the arguments are equal.
- `NULLIF(1,2)` → 1 (the first argument), since 1 ≠ 2.
- `NULLIF('MySQL NULLIF','MySQL NULLIF')` → NULL, since both strings are identical.
- `NULLIF('MySQL NULLIF','MySQL IFNULL')` → `MySQL NULLIF`, since the strings differ.
- `NULLIF(1,NULL)` → 1, since 1 is not equal to NULL.
- `NULLIF(NULL,1)` → NULL, which is simply the first argument, since NULL is not equal to 1.

## Using NULLIF function to prevent division by zero error
`NULLIF` is commonly used to avoid division by zero. When the server has the `ERROR_FOR_DIVISION_BY_ZERO`
mode enabled, dividing by zero raises an error:
```sql
SELECT 1/0; -- cause error
```
Turn the zero divisor into NULL with `NULLIF`:
```sql
SELECT 1/NULLIF(0,0); -- return NULL
```
`NULLIF(0,0)` is NULL because the arguments are equal, so the division yields NULL instead of an error.

### Example 2: Ratio of shipped to cancelled orders in June 2003
Using the `orders` table (diagram in the source).

Step 1 – orders created in June 2003:
```sql
SELECT 
    orderNumber, orderdate, requiredDate, shippedDate, status
FROM
    orders
WHERE
    orderDate BETWEEN '2003-06-01' AND '2003-06-30';
```
**Output:** shown in the source only as a screenshot.

Step 2 – divide the number of shipped orders by the number of cancelled orders, using `SUM` and `IF`:
```sql
SELECT SUM(IF(status = 'Shipped',1,0)) / 
       SUM(IF(status = 'Cancelled',1,0))
FROM orders
WHERE orderDate BETWEEN '2003-06-01' and '2003-06-30';
```
According to the source, MySQL raises an error: no orders were cancelled in June 2003, so
`SUM(IF(status = 'Cancelled',1,0))` is zero.

Step 3 – guard the divisor with `NULLIF`:
```sql
SELECT 
    SUM(IF(status = 'Shipped', 1, 0)) / 
    NULLIF(SUM(IF(status = 'Cancelled', 1, 0)), 0)
FROM
    orders
WHERE
    orderDate BETWEEN '2003-06-01' AND '2003-06-30';
```
**Output:** shown in the source only as a screenshot (the result is NULL).

The cancelled-order sum is zero, so `NULLIF(..., 0)` turns it into NULL, and the whole expression evaluates to
NULL rather than failing.

## Key takeaways
- `NULLIF(a, b)` returns NULL when `a = b`, otherwise `a`; it is shorthand for a `CASE` expression.
- It is handy for protecting divisors from zero.

## Additional explanation (not from source)
- In MySQL 8.0, a plain `SELECT 1/0;` normally returns NULL with a warning; division by zero becomes an error
  mainly in `INSERT`/`UPDATE` statements under strict SQL mode with `ERROR_FOR_DIVISION_BY_ZERO`. Using
  `NULLIF` makes the intent explicit regardless of mode.
