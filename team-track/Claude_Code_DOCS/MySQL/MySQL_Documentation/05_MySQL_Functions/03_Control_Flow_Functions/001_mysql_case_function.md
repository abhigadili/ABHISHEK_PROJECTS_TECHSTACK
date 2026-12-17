# MySQL CASE Expression

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-control-flow-functions/mysql-case-function/ |
| **Category** | MySQL Control Flow Functions and Expressions |
| **Sample database** | classicmodels (`orders`, `customers`) |
| **MySQL version notes** | None stated in source (Example 1 uses a CTE, see added note) |

## Overview
The `CASE` expression brings if-else logic into a query. It can appear anywhere a valid expression is allowed,
such as the `SELECT`, `WHERE` and `ORDER BY` clauses.

There are two forms: **simple** `CASE` and **searched** `CASE`.

Note: this is not the same as the `CASE` *statement*, which exists only inside stored programs (stored
procedures, stored functions, events and triggers). This tutorial is about the `CASE` *expression*.

## Simple CASE expression
```sql
CASE value
   WHEN value1 THEN result1
   WHEN value2 THEN result2
   …
   [ELSE else_result]
END
```
- `value` is compared for equality with `value1`, `value2`, ... and the matching `result` is returned.
- If nothing matches, the `ELSE` result is returned (when an `ELSE` is given).
- Because the comparison is equality-based, you cannot use it to test for NULL: `NULL = NULL` is not true.

## Searched CASE expression
```sql
CASE
   WHEN expression1 THEN result1
   WHEN expression2 THEN result2
   …
   [ELSE else_result]
END
```
- Each `WHEN` expression is evaluated; for the first one that is true, its `THEN` result is returned.
- If none is true, the `ELSE` result is returned; with no `ELSE`, the result is NULL.

Result data type: it depends on context. In a string context the result is a character string; in a numeric
context it is an integer, decimal or real value.

## MySQL CASE expression examples

### Example 1: CASE in the SELECT clause
Using the `orders` and `customers` tables (diagram in the source), first list customers with their order
counts:
```sql
SELECT 
    customerName, 
    COUNT(*) orderCount
FROM
    orders
INNER JOIN customers 
	USING (customerNumber)
GROUP BY customerName
ORDER BY COUNT(*);
```
**Output:** shown in the source only as a screenshot.

Then classify each customer by order count using a simple `CASE`:
```sql
WITH cte AS (
	SELECT 
		customerName, 
		COUNT(*) orderCount
	FROM
		orders
	INNER JOIN customers 
		USING (customerNumber)
	GROUP BY customerName
)
SELECT 
    customerName, 
    orderCount,
    CASE orderCount
		WHEN 1 THEN 'One-time Customer'
        WHEN 2 THEN 'Repeated Customer'
        WHEN 3 THEN 'Frequent Customer'
        ELSE 'Loyal Customer'
	end customerType
FROM
    cte
ORDER BY customerName;
```
**Output:** shown in the source only as a screenshot (customer name, order count and the derived
`customerType`).

> **Added note (not from source):** `WITH` (common table expressions) requires MySQL 8.0 or later.

### Example 2: CASE in the ORDER BY clause
Sort customers by state when it is present, and by country when state is NULL:
```sql
SELECT 
    customerName, 
    state, 
    country
FROM
    customers
ORDER BY (
    CASE
	WHEN state IS NULL 
            THEN country
	ELSE state
END);
```
**Output:** shown in the source only as a screenshot.

### Example 3: CASE with an aggregate function
Count orders per status by combining `CASE` with `SUM()`:
```sql
SELECT 
    SUM(CASE
        WHEN status = 'Shipped' THEN 1
        ELSE 0
    END) AS 'Shipped',
    SUM(CASE
        WHEN status = 'On Hold' THEN 1
        ELSE 0
    END) AS 'On Hold',
    SUM(CASE
        WHEN status = 'In Process' THEN 1
        ELSE 0
    END) AS 'In Process',
    SUM(CASE
        WHEN status = 'Resolved' THEN 1
        ELSE 0
    END) AS 'Resolved',
    SUM(CASE
        WHEN status = 'Cancelled' THEN 1
        ELSE 0
    END) AS 'Cancelled',
    SUM(CASE
        WHEN status = 'Disputed' THEN 1
        ELSE 0
    END) AS 'Disputed',
    COUNT(*) AS Total
FROM
    orders;
```
**Output:** shown in the source only as a screenshot (one row with a count per status plus the total).

How it works:
- Each `CASE` yields 1 when the order has the given status (Shipped, On Hold, In Process, Resolved, Cancelled,
  Disputed) and 0 otherwise.
- `SUM()` adds those 1s, giving the number of orders per status.

## Key takeaways
- `CASE` adds if-else logic to queries and is usable wherever an expression is allowed.
- Simple `CASE` compares one value for equality; searched `CASE` evaluates arbitrary conditions.
- Without `ELSE`, an unmatched `CASE` returns NULL.
