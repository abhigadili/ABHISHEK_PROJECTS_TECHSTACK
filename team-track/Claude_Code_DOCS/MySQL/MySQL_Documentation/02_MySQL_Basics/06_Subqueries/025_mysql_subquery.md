# MySQL Subquery

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-basics/mysql-subquery/ |
| **Category** | MySQL Basics › Subqueries |
| **Sample database** | classicmodels (`employees`, `offices`, `payments`, `customers`, `orders`, `orderdetails`, `products`) |
| **MySQL version notes** | None stated in source |

## Overview
A subquery is a query placed inside another statement. This tutorial shows subqueries in `WHERE` and
`FROM`, and explains correlated subqueries and `EXISTS` / `NOT EXISTS`.

## Introduction to MySQL subqueries
- A subquery is nested inside a `SELECT`, `INSERT`, `UPDATE` or `DELETE` statement, and subqueries can also
  be nested inside other subqueries.
- The nested query is the *inner query*; the statement around it is the *outer query*.
- A subquery may appear wherever an expression is allowed, and it must be wrapped in parentheses.

### Example: employees working in US offices

```sql
SELECT 
    lastName, firstName
FROM
    employees
WHERE
    officeCode IN (SELECT 
            officeCode
        FROM
            offices
        WHERE
            country = 'USA');
```

- The subquery collects the office codes of every office in the USA.
- The outer query returns first and last names of employees whose `officeCode` is in that list.
- MySQL runs the subquery first and feeds its result to the outer query (the source illustrates this with
  an animated diagram).

## Subqueries in the WHERE clause

The next examples use the `payments` table (structure shown in the source as an image).

### Subquery with comparison operators
When a subquery returns one value, compare it with operators such as `=`, `>`, `<`.

Example - the payment with the largest amount:

```sql
SELECT 
    customerNumber, 
    checkNumber, 
    amount
FROM
    payments
WHERE
    amount = (SELECT MAX(amount) FROM payments);
```

**Output:**
```text
+----------------+-------------+-----------+
| customerNumber | checkNumber | amount    |
+----------------+-------------+-----------+
|            141 | JE105477    | 120166.58 |
+----------------+-------------+-----------+
1 row in set (0.00 sec)
```

Other comparison operators work too: `>`, `>=`, `<`, `<=`. Example - payments above the average payment:

```sql
SELECT 
    customerNumber, 
    checkNumber, 
    amount
FROM
    payments
WHERE
    amount > (SELECT 
            AVG(amount)
        FROM
            payments);
```

**Output:**
```text
+----------------+-------------+-----------+
| customerNumber | checkNumber | amount    |
+----------------+-------------+-----------+
|            112 | HQ55022     |  32641.98 |
|            112 | ND748579    |  33347.88 |
|            114 | GG31455     |  45864.03 |
|            114 | MA765515    |  82261.22 |
...
```

- The subquery calculates the average payment.
- The outer query keeps the payments larger than that average.

### Subquery with IN and NOT IN
When a subquery can return several values, use `IN` or `NOT IN`. Using `customers` and `orders` (diagram in
source), find customers who have never placed an order:

```sql
SELECT 
    customerName
FROM
    customers
WHERE
    customerNumber NOT IN (SELECT DISTINCT
            customerNumber
        FROM
            orders);
```

**Output:**
```text
+--------------------------------+
| customerName                   |
+--------------------------------+
| Havel & Zbyszek Co             |
| American Souvenirs Inc         |
| Porto Imports Co.              |
| Asian Shopping Network, Co     |
...
```

## Subqueries in the FROM clause

A subquery in `FROM` produces a result set that is treated like a temporary table, called a *derived table*
or *materialized subquery*.

Example - maximum, minimum and average number of items per sales order:

```sql
SELECT 
    MAX(items), 
    MIN(items), 
    FLOOR(AVG(items))
FROM
    (SELECT 
        orderNumber, COUNT(orderNumber) AS items
    FROM
        orderdetails
    GROUP BY orderNumber) AS lineitems;
```

**Output:**
```text
+------------+------------+-------------------+
| MAX(items) | MIN(items) | FLOOR(AVG(items)) |
+------------+------------+-------------------+
|         18 |          1 |                 9 |
+------------+------------+-------------------+
1 row in set (0.01 sec)
```

`FLOOR()` drops the decimal part of the average.

## Correlated subqueries

The subqueries so far were independent - each could run on its own, e.g.:

```sql
SELECT 
    orderNumber, 
    COUNT(orderNumber) AS items
FROM
    orderdetails
GROUP BY orderNumber;
```

A *correlated* subquery instead refers to values from the outer query, so it depends on it and is evaluated
once for every row the outer query processes.

### Example: products priced above their product line's average
Using the `products` table (structure shown in source as an image):

```sql
SELECT 
    productname, 
    buyprice
FROM
    products p1
WHERE
    buyprice > (SELECT 
            AVG(buyprice)
        FROM
            products
        WHERE
            productline = p1.productline);
```

**Output:**
```text
+-----------------------------------------+----------+
| productname                             | buyprice |
+-----------------------------------------+----------+
| 1952 Alpine Renault 1300                |    98.58 |
| 1996 Moto Guzzi 1100i                   |    68.99 |
| 2003 Harley-Davidson Eagle Drag Bike    |    91.02 |
| 1972 Alfa Romeo GTA                     |    85.68 |
| 1962 LanciaA Delta 16V                  |   103.42 |
| 1968 Ford Mustang                       |    95.34 |
..
```

- The outer query and the subquery both read `products`, so the outer occurrence is given the alias `p1`.
- The correlated subquery cannot be run by itself; MySQL would not know what `p1` is and would raise an error:

```sql
SELECT 
    AVG(buyprice)
FROM
    products
WHERE
    productline = p1.productline;
```

- For each row of `products` (`p1`), the subquery runs once to compute the average buy price of that row's
  product line; the row is kept if its own buy price is higher.

### Subqueries with EXISTS and NOT EXISTS
With `EXISTS` / `NOT EXISTS`, the subquery yields a Boolean `TRUE` or `FALSE`:

```sql
SELECT 
    *
FROM
    table_name
WHERE
    EXISTS( subquery );
```

- `EXISTS (subquery)` is `TRUE` if the subquery returns at least one row, otherwise `FALSE`.
- `EXISTS` and `NOT EXISTS` are typically used with correlated subqueries.

Using `orders` and `orderdetails` (diagram in source), first find orders with a total above 60K:

```sql
SELECT 
    orderNumber, 
    SUM(priceEach * quantityOrdered) total
FROM
    orderdetails
        INNER JOIN
    orders USING (orderNumber)
GROUP BY orderNumber
HAVING SUM(priceEach * quantityOrdered) > 60000;
```

**Output:**
```text
+-------------+----------+
| orderNumber | total    |
+-------------+----------+
|       10165 | 67392.85 |
|       10310 | 61234.67 |
|       10287 | 61402.00 |
+-------------+----------+
3 rows in set (0.01 sec)
```

Three orders exceed 60K. Turning this into a correlated subquery with `EXISTS` finds the customers who placed
at least one such order:

```sql
SELECT 
    customerNumber, 
    customerName
FROM
    customers
WHERE
    EXISTS( SELECT 
            orderNumber, SUM(priceEach * quantityOrdered)
        FROM
            orderdetails
                INNER JOIN
            orders USING (orderNumber)
        WHERE
            customerNumber = customers.customerNumber
        GROUP BY orderNumber
        HAVING SUM(priceEach * quantityOrdered) > 60000);
```

**Output:**
```text
+----------------+--------------------------+
| customerNumber | customerName             |
+----------------+--------------------------+
|            148 | Dragon Souveniers, Ltd.  |
|            259 | Toms Spezialit├ñten, Ltd |
|            298 | Vida Sport, Ltd          |
+----------------+--------------------------+
3 rows in set (0.01 sec)
```

> **Added note (not from source):** the garbled name `Toms Spezialit├ñten, Ltd` in the output is a
> character-encoding artifact in the source page (the name is "Toms Spezialitäten, Ltd"); it is kept as shown.

## Key takeaways
- A subquery is a query nested inside another (outer) query.
- A correlated subquery depends on values from the outer query.
