# MySQL INSERT INTO SELECT

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-basics/mysql-insert-into-select/ |
| **Category** | MySQL Basics › Modifying data in MySQL |
| **Sample database** | classicmodels (`customers`, `products`, `orders`) plus own tables `suppliers`, `stats` |
| **MySQL version notes** | None stated in source |

## Overview
`INSERT INTO SELECT` fills a table with the rows produced by a `SELECT` query instead of literal values. The tutorial also shows scalar subqueries used inside a normal `VALUES` list.

## Introduction to MySQL INSERT INTO SELECT statement
The ordinary form supplies values directly:

```sql
INSERT INTO table_name(c1,c2,...)
VALUES(v1,v2,..);
```

Instead of `VALUES`, the data can come from a query:

```sql
INSERT INTO table_name(column_list)
SELECT 
   select_list 
FROM 
   another_table
WHERE
   condition;
```

- The `SELECT` may read from one table or several.
- `column_list` and `select_list` must contain the same number of columns.
- Typical uses: copying data from other tables, or storing summaries built from several tables.
- The source and target may be the same table; `table_name` and `another_table` can refer to one table.

## MySQL INSERT INTO SELECT example

### Example 1: Copy California customers into a suppliers table
Create the target table:

```sql
CREATE TABLE suppliers (
    supplierNumber INT AUTO_INCREMENT,
    supplierName VARCHAR(50) NOT NULL,
    phone VARCHAR(50),
    addressLine1 VARCHAR(50),
    addressLine2 VARCHAR(50),
    city VARCHAR(50),
    state VARCHAR(50),
    postalCode VARCHAR(50),
    country VARCHAR(50),
    customerNumber INT,
    PRIMARY KEY (supplierNumber)
);
```

Scenario: every customer in California, USA becomes a supplier. This query finds them:

```sql
SELECT 
    customerNumber,
    customerName,
    phone,
    addressLine1,
    addressLine2,
    city,
    state,
    postalCode,
    country
FROM
    customers
WHERE
    country = 'USA' AND 
    state = 'CA';
```

The source shows the matching customer rows as a screenshot (the California customers that will be copied).

Copy them into `suppliers`:

```sql
INSERT INTO suppliers (
    supplierName, 
    phone, 
    addressLine1,
    addressLine2,
    city,
    state,
    postalCode,
    country,
    customerNumber
)
SELECT 
    customerName,
    phone,
    addressLine1,
    addressLine2,
    city,
    state ,
    postalCode,
    country,
    customerNumber
FROM 
    customers
WHERE 
    country = 'USA' AND 
    state = 'CA';
```

**Output:**
```text
11 row(s) affected Records: 11  Duplicates: 0  Warnings: 0
```

Eleven rows were inserted. Verify:

```sql
SELECT * FROM suppliers;
```

The source shows the resulting `suppliers` rows only as a screenshot: the 11 California customers, now with generated `supplierNumber` values.

## Using SELECT statement in the VALUES list

### Example 2: Store counts from several tables
Create the table:

```sql
CREATE TABLE stats (
    totalProduct INT,
    totalCustomer INT,
    totalOrder INT
);
```

Insert values produced by subqueries:

```sql
INSERT INTO stats(totalProduct, totalCustomer, totalOrder)
VALUES(
	(SELECT COUNT(*) FROM products),
	(SELECT COUNT(*) FROM customers),
	(SELECT COUNT(*) FROM orders)
);
```

- Each `SELECT COUNT(*)` returns a single total (products, customers, orders).
- Those results take the place of literal values in the `VALUES` clause.

> **Added note (not from source):** the source text says "total products, employees, and orders", but the query actually counts products, customers and orders.

Check the result:

```sql
SELECT * FROM stats;
```

The source shows the result only as a screenshot: one row containing the three totals.

## Key takeaways
- Use `INSERT INTO SELECT` to insert the result set of a query into a table.

## Additional explanation (not from source)
- When you select from and insert into the same table, MySQL materialises the `SELECT` result first, so newly inserted rows are not re-read by the same statement.
