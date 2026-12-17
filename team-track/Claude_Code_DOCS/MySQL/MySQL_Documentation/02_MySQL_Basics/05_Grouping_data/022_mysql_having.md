# MySQL HAVING

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-basics/mysql-having/ |
| **Category** | MySQL Basics › Grouping data |
| **Sample database** | classicmodels (`orderdetails`, `orders`) |
| **MySQL version notes** | None stated in source |

## Overview
`HAVING` sets a filter condition on groups of rows (or on aggregate values) produced by `GROUP BY`.

## Introduction to the HAVING clause
- `HAVING` is paired with `GROUP BY`: it tests each group and keeps only the groups that satisfy the condition.

```sql
SELECT 
    select_list
FROM 
    table_name
WHERE 
    search_condition
GROUP BY 
    group_by_expression
HAVING 
    group_condition;
```

- Each group from `GROUP BY` is checked against `group_condition`; if it evaluates to true (1), the group is kept.
- `HAVING` filters groups, while `WHERE` filters individual rows.
- Without a `GROUP BY`, `HAVING` acts like `WHERE`.
- MySQL evaluates `HAVING` after `FROM`, `WHERE`, `SELECT` and `GROUP BY`, and before `DISTINCT`, `SELECT`,
  `ORDER BY` and `LIMIT` (the source shows a diagram; the list as written names `SELECT` on both sides).
- The SQL standard, by contrast, places `HAVING` after `GROUP BY` and before `SELECT`.

## HAVING examples

The examples use the `orderdetails` table (structure shown in the source as an image).

### Example 1: Grouping without a filter

Order number, items sold and total sales per order:

```sql
SELECT 
  ordernumber, 
  SUM(quantityOrdered) AS itemsCount, 
  SUM(priceeach * quantityOrdered) AS total 
FROM 
  orderdetails 
GROUP BY 
  ordernumber;
```

**Output:**
```text
+-------------+------------+----------+
| ordernumber | itemsCount | total    |
+-------------+------------+----------+
|       10100 |        151 | 10223.83 |
|       10101 |        142 | 10549.01 |
|       10102 |         80 |  5494.78 |
|       10103 |        541 | 50218.95 |
...
```

### Example 2: HAVING on an aggregate

Keep only orders whose total sales exceed `1000`:

```sql
SELECT 
  ordernumber, 
  SUM(quantityOrdered) AS itemsCount, 
  SUM(priceeach * quantityOrdered) AS total 
FROM 
  orderdetails 
GROUP BY 
  ordernumber 
HAVING 
  total > 1000;
```

**Output:**
```text
+-------------+------------+----------+
| ordernumber | itemsCount | total    |
+-------------+------------+----------+
|       10100 |        151 | 10223.83 |
|       10101 |        142 | 10549.01 |
|       10102 |         80 |  5494.78 |
...
```

### Example 3: Compound condition with AND

`HAVING` conditions can be combined with `AND` / `OR`. Orders with a total over `1000` *and* more than `600` items:

```sql
SELECT 
    ordernumber,
    SUM(quantityOrdered) AS itemsCount,
    SUM(priceeach*quantityOrdered) AS total
FROM
    orderdetails
GROUP BY ordernumber
HAVING 
    total > 1000 AND 
    itemsCount > 600;
```

**Output:** shown in the source only as a screenshot - the orders meeting both conditions.

### Example 4: HAVING with INNER JOIN

Shipped orders with a total above 1500: join `orderdetails` with `orders`, then test both `status` and
the `total` aggregate in `HAVING`:

```sql
SELECT 
    a.ordernumber, 
    status, 
    SUM(priceeach*quantityOrdered) total
FROM
    orderdetails a
INNER JOIN orders b 
    ON b.ordernumber = a.ordernumber
GROUP BY  
    ordernumber, 
    status
HAVING 
    status = 'Shipped' AND 
    total > 1500;
```

**Output:** shown in the source only as a screenshot - order number, status `Shipped` and total for
qualifying orders.

### When HAVING is useful
`HAVING` pays off together with `GROUP BY` when producing summary-level reports - e.g. counting the orders
this month, quarter or year whose total exceeds 10K.

## Key takeaways
- Combine `HAVING` with `GROUP BY` to filter groups of rows or aggregate values.

## Additional explanation (not from source)
- Filter plain row values (like `status`) in `WHERE` when possible; it removes rows before grouping, which
  is usually cheaper than filtering in `HAVING`.
