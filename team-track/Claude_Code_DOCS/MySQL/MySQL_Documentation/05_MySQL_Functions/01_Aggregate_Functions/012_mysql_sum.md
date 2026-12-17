# MySQL SUM() function

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-aggregate-functions/mysql-sum/ |
| **Category** | MySQL Aggregate Functions |
| **Sample database** | classicmodels (`orderdetails`, `orders`); own demo table `sum_demo` |
| **MySQL version notes** | None stated in source |

## Overview
`SUM()` is an aggregate function that adds up the values in a set.

## Introduction to the MySQL SUM() function
Syntax:
```sql
SUM(DISTINCT expression)
```
Behaviour:
- If the `SELECT` returns no rows, `SUM()` returns NULL rather than 0.
- `DISTINCT` makes `SUM()` add only unique values.
- NULL values are skipped.

## MySQL SUM() function illustration
Step 1 – create `sum_demo`, which has a single `INT` column `n`:
```sql
CREATE TABLE sum_demo (
    n INT
);
```
Step 2 – insert some rows:
```sql
INSERT INTO sum_demo(n) 
VALUES 
  (1), 
  (1), 
  (2), 
  (NULL), 
  (3);
```

### Example 1: Sum of all values
```sql
SELECT 
    SUM(n)
FROM
    sum_demo;
```
**Output:** shown in the source only as a screenshot. Per the source, the function adds 1, 1, 2 and 3 and
ignores the NULL.

### Example 2: Sum of distinct values
```sql
SELECT 
    SUM(DISTINCT n)
FROM
    sum_demo;
```
**Output:** shown in the source only as a screenshot. With `DISTINCT`, only the unique values 1, 2 and 3 are
added.

## MySQL SUM() function examples
These use the `orderdetails` table (diagram in the source).

### Example 3: Simple SUM()
Total number of items across all order lines:
```sql
SELECT 
    SUM(quantityOrdered) SalesQuantity
FROM
    orderdetails;
```
**Output:** shown in the source only as a screenshot.

### Example 4: SUM() of an expression
The line items of one order:
```sql
SELECT 
    orderNumber, 
    quantityOrdered, 
    priceEach
FROM
    orderdetails
WHERE
    orderNumber = 10100;
```
**Output:** shown in the source only as a screenshot.

The order total:
```sql
SELECT 
	SUM(quantityOrdered * priceEach)  orderTotal
FROM
	orderdetails
WHERE
	orderNumber = 10100;
```
**Output:** shown in the source only as a screenshot.

`SUM()` evaluates this expression for each line item of the order and adds the results:
```sql
quantityOrdered * priceEach
```

> **Added note (not from source):** the source's prose refers to order number 10110, but both queries use
> `10100`. The queries are reproduced exactly.

### Example 5: SUM() with GROUP BY
Total amount of each order, largest first:
```sql
SELECT 
    orderNumber, 
    SUM(quantityOrdered * priceEach) orderTotal
FROM
    orderdetails
GROUP BY 
    orderNumber
ORDER BY 
    orderTotal DESC;
```
**Output:** shown in the source only as a screenshot.

- `GROUP BY` splits order lines into groups by order number.
- `SUM()` adds up the line amounts within each order.

### Example 6: SUM() with HAVING
Orders whose total exceeds 60,000:
```sql
SELECT 
    orderNumber, 
    SUM(quantityOrdered * priceEach) orderTotal
FROM
    orderdetails
GROUP BY 
    orderNumber
HAVING 
    SUM(quantityOrdered * priceEach) > 60000
ORDER BY 
    orderTotal;
```
**Output:** shown in the source only as a screenshot.

### Example 7: SUM() and NULL – returning 0 instead
Because `SUM()` returns NULL on an empty set, you may want to substitute 0. `COALESCE()` (as used here with
two arguments) returns the second argument when the first is NULL, otherwise the first:
```sql
SELECT 
    COALESCE(SUM(quantityOrdered * priceEach), 0) result
FROM
    orderdetails
WHERE
    productCode = 'S1_20';
```
**Output:** shown in the source only as a screenshot (no rows match the product code, so the result is 0
rather than NULL).

### Example 8: SUM() with a join
Using `orders` and `orderdetails` (diagram in the source), you can sum values in one table based on a
condition in another. Total value of cancelled orders:
```sql
SELECT 
    SUM(quantityOrdered * priceEach) cancelled_amount
FROM
    orderdetails
INNER JOIN orders USING (orderNumber)
WHERE 
    status = 'Cancelled';
```
**Output:**
```text
 cancelled_amount
------------------
        238854.18
(1 row)
```

### Example 9: SUM IF
Items sold per order status, one row per status:
```sql
SELECT 
    status, 
    SUM(quantityOrdered)
FROM
    orderdetails
        INNER JOIN
    orders USING (orderNumber)
GROUP BY status;
```
**Output:** shown in the source only as a screenshot.

To pivot those rows into columns, combine `SUM()` with `CASE` – a form of "SUMIF" logic:
```sql
SELECT 
    SUM(CASE
        WHEN status = 'Shipped' THEN quantityOrdered
    END) qty_shipped,
    SUM(CASE
        WHEN status = 'Resolved' THEN quantityOrdered
    END) qty_resolved,
    SUM(CASE
        WHEN status = 'Cancelled' THEN quantityOrdered
    END) qty_cancelled,
    SUM(CASE
        WHEN status = 'On Hold' THEN quantityOrdered
    END) qty_on_hold,
    SUM(CASE
        WHEN status = 'Disputed' THEN quantityOrdered
    END) qty_on_disputed,
    SUM(CASE
        WHEN status = 'In Process' THEN quantityOrdered
    END) qty_in_process
FROM
    orderdetails
        INNER JOIN
    orders USING (orderNumber);
```
**Output:** shown in the source only as a screenshot (one row with a quantity column per status).

## Key takeaways
- `SUM()` adds up the values in a set, skipping NULLs; `DISTINCT` sums unique values only.
- It returns NULL (not 0) when there are no rows – wrap it in `COALESCE(..., 0)` if you need 0.
- Use it with `GROUP BY`, `HAVING`, joins and `CASE` for grouped, filtered and conditional totals.
