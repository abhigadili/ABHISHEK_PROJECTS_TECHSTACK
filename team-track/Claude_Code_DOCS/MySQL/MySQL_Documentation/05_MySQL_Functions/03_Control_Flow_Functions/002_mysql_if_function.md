# MySQL IF Function

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-control-flow-functions/mysql-if-function/ |
| **Category** | MySQL Control Flow Functions and Expressions |
| **Sample database** | classicmodels (`customers`, `orders`) |
| **MySQL version notes** | None stated in source (reference link points to the MySQL 5.7 manual) |

## Overview
The `IF` function is a control flow function that returns one of two values depending on a condition. It is
sometimes called the `IF ELSE` or `IF THEN ELSE` function.

## Introduction to MySQL IF function
Syntax:
```sql
IF(expr,if_true_expr,if_false_expr)
```
- When `expr` is true – meaning it is neither NULL nor 0 – `IF` returns `if_true_expr`; otherwise it returns
  `if_false_expr`.
- The result is numeric or a string, depending on how the function is used.
- This `IF` function is different from the `IF` statement (used in stored programs).

## MySQL IF function examples

### Example 1: A simple IF
`IF` can be used in a `SELECT` with no `FROM` clause:
```sql
SELECT IF(1 = 2,'true','false'); -- false
```
```sql
SELECT IF(1 = 1,' true','false'); -- true
```
The comments show the results.

### Example 2: Displaying N/A instead of NULL
In `customers`, many rows lack a state, so the `state` column shows NULL, which is not helpful in reports:
```sql
SELECT 
    customerNumber, customerName, state, country
FROM
    customers;
```
**Output:** shown in the source only as a screenshot (many NULL states).

Use `IF` to show `N/A` when state is NULL:
```sql
SELECT 
    customerNumber,
    customerName,
    IF(state IS NULL, 'N/A', state) state,
    country
FROM
    customers;
```
**Output:** shown in the source only as a screenshot (NULL states replaced by N/A).

## MySQL IF function with aggregate functions

### Example 3: SUM IF – IF combined with SUM
How many orders were shipped and how many cancelled:
```sql
SELECT 
    SUM(IF(status = 'Shipped', 1, 0)) AS Shipped,
    SUM(IF(status = 'Cancelled', 1, 0)) AS Cancelled
FROM
    orders;
```
**Output:** shown in the source only as a screenshot.

`IF` returns 1 when the status matches and 0 otherwise; `SUM` adds those values, giving the number of shipped
and cancelled orders.

### Example 4: COUNT IF – IF combined with COUNT
Step 1 – list the distinct order statuses:
```sql
SELECT DISTINCT
    status
FROM
    orders
ORDER BY status;
```
**Output:** shown in the source only as a screenshot (the list of statuses).

Step 2 – count orders per status. `COUNT` ignores NULLs, so `IF` returns 1 for the wanted status and NULL
otherwise:
```sql
SELECT 
    COUNT(IF(status = 'Cancelled', 1, NULL)) Cancelled,
    COUNT(IF(status = 'Disputed', 1, NULL)) Disputed,
    COUNT(IF(status = 'In Process', 1, NULL)) 'In Process',
    COUNT(IF(status = 'On Hold', 1, NULL)) 'On Hold',
    COUNT(IF(status = 'Resolved', 1, NULL)) 'Resolved',
    COUNT(IF(status = 'Shipped', 1, NULL)) 'Shipped'
FROM
    orders;
```
**Output:** shown in the source only as a screenshot (one row, one column per status).

A similar result (as rows instead of columns) can be had with `GROUP BY` and `COUNT`, without `IF`:
```sql
SELECT status, COUNT(STATUS)
FROM orders
GROUP BY status
```

## Key takeaways
- `IF(expr, a, b)` returns `a` when `expr` is true (not NULL and not 0), else `b`.
- It lets you embed conditions in the `SELECT` clause, e.g. replacing NULLs or building conditional
  `SUM`/`COUNT` aggregates.

## Reference
- MySQL manual: http://dev.mysql.com/doc/refman/5.7/en/control-flow-functions.html#function_if – MySQL IF
  function
