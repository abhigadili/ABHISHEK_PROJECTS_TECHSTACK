# MySQL INNER JOIN

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-basics/mysql-inner-join/ |
| **Category** | MySQL Basics › Joining tables |
| **Sample database** | classicmodels (`products`, `productlines`, `orders`, `orderdetails`, `customers`) |
| **MySQL version notes** | None stated in source |

## Overview
This tutorial shows how to use `INNER JOIN` to combine rows from several tables based on join conditions: with `ON`
and `USING`, together with `GROUP BY`, across three and four tables, and with non-equality join conditions.

## Introduction to the MySQL INNER JOIN clause
- `INNER JOIN` compares each row of one table with every row of the other table(s) and lets you return rows made of
  columns from both.
- It is an optional clause of `SELECT`, placed directly after `FROM`.

General syntax:

```sql
SELECT
    select_list
FROM t1
INNER JOIN t2 ON join_condition1
INNER JOIN t3 ON join_condition2
...;
```

- The main table goes in `FROM` (`t1`).
- Each table to join with it goes in an `INNER JOIN` clause (`t2`, `t3`, ...).
- After `ON`, the join condition states the rule for matching rows between the main table and the joined table.

Two-table form:

```sql
SELECT 
     select_list
FROM 
     t1
INNER JOIN t2 ON join_condition;
```

How it works:
- Every row in `t1` is compared with every row in `t2` using the join condition.
- When a pair of rows makes the condition `TRUE`, a new row with all columns of both is added to the result;
  otherwise the pair is ignored.
- If no pair satisfies the condition, the result set is empty.
- The same logic applies when more than two tables are joined.

(The source includes a Venn diagram showing that only the overlap of the two tables is returned.)

## MySQL INNER JOIN examples

### Example 1: Join products and productlines with ON
In the `products` / `productlines` diagram (source image), `products.productLine` references
`productlines.productline`; `products.productLine` is the **foreign key column**. Tables with a foreign-key
relationship like this are what you usually join.

Goal: `productCode` and `productName` from `products`, plus the product line's `textDescription` from
`productlines`, matching rows on `productline`:

```sql
SELECT 
    productCode, 
    productName, 
    textDescription
FROM
    products t1
INNER JOIN productlines t2 
    ON t1.productline = t2.productline;
```
(Output shown in the source as a screenshot of product codes, names and product-line descriptions.)

### Example 2: The same join with USING
Since the joined columns have the same name (`productline`) in both tables, `USING` works:

```sql
SELECT 
    productCode, 
    productName, 
    textDescription
FROM
    products
INNER JOIN productlines USING (productline);
```
**Output:**
```text
 productCode |                 productName                 |                       textDescription
-------------+---------------------------------------------+--------------------------------------------------------------
 S10_1949    | 1952 Alpine Renault 1300                    | Attention car enthusiasts: Make your wildest car ownership …
 S10_4757    | 1972 Alfa Romeo GTA                         | Attention car enthusiasts: Make your wildest car ownership …
 S10_4962    | 1962 LanciaA Delta 16V                      | Attention car enthusiasts: Make your wildest car ownership …
 S12_1099    | 1968 Ford Mustang                           | Attention car enthusiasts: Make your wildest car ownership …
 S12_1108    | 2001 Ferrari Enzo                           | Attention car enthusiasts: Make your wildest car ownership …
 S12_3148    | 1969 Corvair Monza                          | Attention car enthusiasts: Make your wildest car ownership …
 S12_3380    | 1968 Dodge Charger                          | Attention car enthusiasts: Make your wildest car ownership …
 S12_3891    | 1969 Ford Falcon                            | Attention car enthusiasts: Make your wildest car ownership …
...
```
Same result set as Example 1, but the `USING` version is shorter and cleaner.

### Example 3: INNER JOIN with GROUP BY
Using `orders` and `orderdetails` (diagram in source), return each order number and its total sales:

```sql
SELECT 
    t1.orderNumber,
    t1.status,
    SUM(quantityOrdered * priceEach) total
FROM
    orders t1
INNER JOIN orderdetails t2 
    ON t1.orderNumber = t2.orderNumber
GROUP BY t1.orderNumber;
```
**Output** (as shown in the source):
```text
 orderNumber |  total
-------------+----------
       10100 | 10223.83
       10101 | 10549.01
       10102 |  5494.78
       10103 | 50218.95
       10104 | 40206.20
       10105 | 53959.21
       10106 | 52151.81
       10107 | 22292.62
...
```
> **Added note (not from source):** the query also selects `t1.status`, so the real result has a `status` column
> as well; the source's output omits it.

### Example 4: INNER JOIN with GROUP BY and USING
```sql
SELECT 
    orderNumber,
    SUM(quantityOrdered * priceEach) total
FROM
    orders
INNER JOIN orderdetails USING (orderNumber)
GROUP BY orderNumber;
```
**Output:**
```text
 orderNumber |  total
-------------+----------
       10100 | 10223.83
       10101 | 10549.01
       10102 |  5494.78
       10103 | 50218.95
       10104 | 40206.20
       10105 | 53959.21
       10106 | 52151.81
       10107 | 22292.62
...
```

### Example 5: Join three tables
Using `products`, `orders` and `orderdetails` (diagram in source), two `INNER JOIN` clauses connect the three
tables:

```sql
SELECT 
    orderNumber,
    orderDate,
    orderLineNumber,
    productName,
    quantityOrdered,
    priceEach
FROM
    orders
INNER JOIN
    orderdetails USING (orderNumber)
INNER JOIN
    products USING (productCode)
ORDER BY 
    orderNumber, 
    orderLineNumber;
```
(Partial output shown in the source as a screenshot: order number, date, line number, product name, quantity and
price for each line item.)

### Example 6: Join four tables
Adding `customers` (diagram in source), three `INNER JOIN` clauses query four tables:

```sql
SELECT
  orderNumber,
  orderDate,
  customerName,
  orderLineNumber,
  productName,
  quantityOrdered,
  priceEach
FROM
  orders
  INNER JOIN orderdetails USING (orderNumber)
  INNER JOIN products USING (productCode)
  INNER JOIN customers USING (customerNumber)
ORDER BY
  orderNumber,
  orderLineNumber;
```
(Output shown in the source as a screenshot, now including the customer name.)

## MySQL INNER JOIN using other operators
The join conditions so far used `=`. Other operators - greater than (`>`), less than (`<`), not equal (`<>`) - can
also form the join condition.

### Example 7: Join with a less-than condition
For product `S10_1678`, find the sales (order lines) where the price paid was below the product's MSRP
(manufacturer's suggested retail price):

```sql
SELECT
  orderNumber,
  productName,
  msrp,
  priceEach
FROM
  products p
  INNER JOIN orderdetails o ON p.productcode = o.productcode
  AND p.msrp > o.priceEach
WHERE
  p.productcode = 'S10_1678';
```
(Output shown in the source as a screenshot of order numbers, product name, MSRP and price each.)

## Key takeaways
- `INNER JOIN` returns only rows that satisfy the join condition in both tables.
- Use `ON` for any join condition, or `USING (col)` when the join column has the same name in both tables.
- Chain multiple `INNER JOIN` clauses to join three, four or more tables.
- Join conditions can use operators other than `=`, such as `>`, `<` and `<>`.
