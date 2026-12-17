# MySQL Derived Tables

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-basics/mysql-derived-table/ |
| **Category** | MySQL Basics › Subqueries |
| **Sample database** | classicmodels (`orders`, `orderdetails`, `products`) |
| **MySQL version notes** | None stated in source |

## Overview
A derived table is a virtual table produced by a `SELECT` used inside the `FROM` clause. It is used here
to break complex queries into simpler pieces.

## Introduction to derived tables
- A derived table is the result of a `SELECT` statement treated as a table.
- It resembles a temporary table, but it is easier to use because nothing has to be created beforehand.
- "Derived table" and "subquery" are often used as synonyms: a stand-alone subquery placed in the `FROM`
  clause of a `SELECT` is called a derived table. (The source shows an annotated diagram of such a query.)
- A *stand-alone* subquery is one that can run independently of the outer query.
- A derived table **must** be given an alias so the rest of the query can refer to it. Without one, MySQL
  reports:

```text
Every derived table must have its own alias.
```

Syntax:

```sql
SELECT 
    select_list
FROM
    (SELECT 
        select_list
    FROM
        table_1) derived_table_name
WHERE 
    derived_table_name.c1 > 0;
```

## Basic derived table example

Using `orders` and `orderdetails` (diagram in source), this query finds the five products with the highest
sales revenue in 2003:

```sql
SELECT 
    productCode, 
    ROUND(SUM(quantityOrdered * priceEach)) sales
FROM
    orderdetails
        INNER JOIN
    orders USING (orderNumber)
WHERE
    YEAR(shippedDate) = 2003
GROUP BY productCode
ORDER BY sales DESC
LIMIT 5;
```

**Output:** shown in the source only as a screenshot - five `productCode` values with their `sales`, highest first.

That result can be used as a derived table and joined with `products`:

```sql
SELECT 
    productName, sales
FROM
    (SELECT 
        productCode, 
        ROUND(SUM(quantityOrdered * priceEach)) sales
    FROM
        orderdetails
    INNER JOIN orders USING (orderNumber)
    WHERE
        YEAR(shippedDate) = 2003
    GROUP BY productCode
    ORDER BY sales DESC
    LIMIT 5) top5products2003
INNER JOIN
    products USING (productCode);
```

**Output:** shown in the source only as a screenshot - the product names and sales of the top five products of 2003.

- The subquery runs first and builds the derived table.
- The outer query then joins that derived table (aliased `top5products2003`) to `products` on `productCode`.

## A more complex derived table example

Goal: classify customers who bought in 2003 into `platinum`, `gold` and `silver` groups and count the
customers in each group:

- Platinum: order volume above 100K.
- Gold: order volume between 10K and 100K.
- Silver: order volume below 10K.

Step 1 - assign every customer to a group using a `CASE` expression and `GROUP BY`:

```sql
SELECT 
    customerNumber,
    ROUND(SUM(quantityOrdered * priceEach)) sales,
    (CASE
        WHEN SUM(quantityOrdered * priceEach) < 10000 THEN 'Silver'
        WHEN SUM(quantityOrdered * priceEach) BETWEEN 10000 AND 100000 THEN 'Gold'
        WHEN SUM(quantityOrdered * priceEach) > 100000 THEN 'Platinum'
    END) customerGroup
FROM
    orderdetails
        INNER JOIN
    orders USING (orderNumber)
WHERE
    YEAR(shippedDate) = 2003
GROUP BY customerNumber;
```

**Output:** shown in the source only as a screenshot - one row per customer with `customerNumber`, `sales`
and `customerGroup`.

Step 2 - treat that query as a derived table (alias `cg`) and group on it:

```sql
SELECT 
    customerGroup, 
    COUNT(cg.customerGroup) AS groupCount
FROM
    (SELECT 
        customerNumber,
            ROUND(SUM(quantityOrdered * priceEach)) sales,
            (CASE
                WHEN SUM(quantityOrdered * priceEach) < 10000 THEN 'Silver'
                WHEN SUM(quantityOrdered * priceEach) BETWEEN 10000 AND 100000 THEN 'Gold'
                WHEN SUM(quantityOrdered * priceEach) > 100000 THEN 'Platinum'
            END) customerGroup
    FROM
        orderdetails
    INNER JOIN orders USING (orderNumber)
    WHERE
        YEAR(shippedDate) = 2003
    GROUP BY customerNumber) cg
GROUP BY cg.customerGroup;    
```

**Output:** shown in the source only as a screenshot - each customer group with its number of customers.

## Key takeaways
- Derived tables are subqueries in the `FROM` clause; they help simplify complex queries.
- Every derived table needs an alias.
