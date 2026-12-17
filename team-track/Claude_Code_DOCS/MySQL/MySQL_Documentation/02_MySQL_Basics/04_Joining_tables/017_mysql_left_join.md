# MySQL LEFT JOIN

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-basics/mysql-left-join/ |
| **Category** | MySQL Basics › Joining tables |
| **Sample database** | classicmodels (`customers`, `orders`, `employees`, `payments`, `orderdetails`) |
| **MySQL version notes** | None stated in source |

## Overview
This tutorial explains the `LEFT JOIN` clause, which returns every row of the left table along with matching rows from
the right table (or `NULL`s when there is no match). It covers two- and three-table joins, finding unmatched rows,
and the difference between putting a condition in `WHERE` versus `ON`.

## Introduction to the MySQL LEFT JOIN clause
- `LEFT JOIN` retrieves data from two or more tables. Like `INNER JOIN`, it is an optional `SELECT` clause written
  immediately after `FROM`.

Joining `t1` and `t2`:

```sql
SELECT 
    select_list
FROM
    t1
LEFT JOIN t2 ON 
    join_condition;
```

- `t1` is the **left** table and `t2` the **right** table.
- MySQL starts from the left table and matches each of its rows with every corresponding row of the right table
  according to `join_condition`.
- Matching rows are combined into a new result row.
- A left-table row with no match is still returned as a new row, with the right-table columns filled with `NULL`.
- So `LEFT JOIN` always returns all left-table rows, whether or not a matching right-table row exists; missing
  right-side values become `NULL`.

(The source shows a Venn diagram: the whole left circle, including its overlap with the right one.)

## MySQL LEFT JOIN clause examples
Query outputs on the source page are screenshots and are described rather than reproduced.

### Example 1a: Join customers and orders
In the `customers`/`orders` diagram (source image), a customer has zero or more orders and every order belongs to
exactly one customer. List all customers with their orders:

```sql
SELECT 
    customers.customerNumber, 
    customerName, 
    orderNumber, 
    status
FROM
    customers
LEFT JOIN orders ON 
    orders.customerNumber = customers.customerNumber;
```

### Example 1b: The same query with table aliases
```sql
SELECT
    c.customerNumber,
    customerName,
    orderNumber,
    status
FROM
    customers c
LEFT JOIN orders o 
    ON c.customerNumber = o.customerNumber;
```
(Output: screenshot.)
- `customers` is the left table, `orders` the right table.
- Every customer is returned, including those with no orders; for them `orderNumber` and `status` are `NULL`.

### Example 1c: The same query with USING
Both tables use the same column name (`customerNumber`) in an equality condition, so `USING` applies:

```sql
SELECT
	customerNumber,
	customerName,
	orderNumber,
	status
FROM
	customers
LEFT JOIN orders USING (customerNumber);
```

These two clauses are equivalent:

```sql
USING (customerNumber)
```

```sql
ON c.customerNumber = o.customerNumber
```

Replacing `LEFT JOIN` with `INNER JOIN` would return only customers that have at least one order.

### Example 2: Find unmatched rows (customers without orders)
`LEFT JOIN` is very handy for finding rows in one table that have no match in another:

```sql
SELECT 
    c.customerNumber, 
    c.customerName, 
    o.orderNumber, 
    o.status
FROM
    customers c
LEFT JOIN orders o 
    ON c.customerNumber = o.customerNumber
WHERE
    orderNumber IS NULL;
```
(Output: screenshot of customers whose order number and status are `NULL`.)

### Example 3: Join three tables
Using `employees`, `customers` and `payments` (diagram in source), two `LEFT JOIN` clauses join the three tables:

```sql
SELECT 
    lastName, 
    firstName, 
    customerName, 
    checkNumber, 
    amount
FROM
    employees
LEFT JOIN customers ON 
    employeeNumber = salesRepEmployeeNumber
LEFT JOIN payments ON 
    payments.customerNumber = customers.customerNumber
ORDER BY 
    customerName, 
    checkNumber;
```
(Partial output: screenshot.)

How it works:
- The first `LEFT JOIN` returns every employee with the customers they represent, or `NULL` if the employee looks after
  no customers.
- The second `LEFT JOIN` adds the payments of each of those customers, or `NULL` if a customer has no payments.

## Condition in the WHERE clause vs. the ON clause

### Example 4: Condition in WHERE
```sql
SELECT 
    o.orderNumber, 
    customerNumber, 
    productCode
FROM
    orders o
LEFT JOIN orderdetails 
    USING (orderNumber)
WHERE
    orderNumber = 10123;
```
Returns only order `10123` together with its line items. (Output: screenshot.)

### Example 5: Condition moved into ON
```sql
SELECT 
    o.orderNumber, 
    customerNumber, 
    productCode
FROM
    orders o
LEFT JOIN orderDetails d 
    ON o.orderNumber = d.orderNumber AND 
       o.orderNumber = 10123;
```
This means something different: **all** orders are returned, but only order `10123` has line items attached; the
others show `NULL` for `productCode`. (Output: screenshot.)

For `INNER JOIN`, by contrast, putting the condition in `ON` or in `WHERE` gives the same result.

## Key takeaways
- `LEFT JOIN` returns all rows of the left table plus matching right-table rows; unmatched right-side columns are
  `NULL`.
- Use `ON` or, for same-named columns, `USING`.
- `LEFT JOIN ... WHERE right_col IS NULL` finds left rows with no match.
- Multiple `LEFT JOIN`s can be chained.
- With `LEFT JOIN`, a condition in `ON` restricts which right rows are matched, while a condition in `WHERE`
  filters the final result; with `INNER JOIN` both placements are equivalent.
