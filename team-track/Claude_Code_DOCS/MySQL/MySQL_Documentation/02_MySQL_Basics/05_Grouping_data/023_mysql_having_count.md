# MySQL HAVING COUNT

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-basics/mysql-having-count/ |
| **Category** | MySQL Basics › Grouping data |
| **Sample database** | own demo table `sales`; classicmodels (`customers`, `orders`) |
| **MySQL version notes** | None stated in source |

## Overview
Combining `HAVING` with `COUNT` lets you keep or discard groups based on how many rows each group contains.

## Introduction to HAVING COUNT
- `GROUP BY` forms groups; adding `COUNT` reports how many items are in each.
- To filter on that number, put `COUNT` in a `HAVING` clause.

```sql
SELECT 
  c1, 
  COUNT(c2) 
FROM 
  table_1 
GROUP BY 
  c1
HAVING 
  COUNT(c2)...
```

The source states that you cannot alias `COUNT(c2)` in the `SELECT` list and then refer to that alias in
`HAVING`, as here:

```sql
SELECT 
  c1, 
  COUNT(c2) count_c2
FROM 
  table_1 
GROUP BY 
  c1
HAVING 
  count_c2...
```

Its reasoning: `HAVING` is evaluated before `SELECT`, so the alias `count_c2` would not yet exist.

> **Added note (not from source):** in practice MySQL does accept a `SELECT` alias in `HAVING` as an
> extension (the HAVING tutorial itself uses `HAVING total > 1000`). Repeating `COUNT(c2)` is the portable,
> standard-SQL way, which is why the tutorial recommends it.

## HAVING COUNT examples

### Example 1: Simple HAVING COUNT

Step 1 - create a `sales` table:

```sql
CREATE TABLE sales (
    id INT AUTO_INCREMENT,
    product_name VARCHAR(50) NOT NULL,
    sale_amount DECIMAL(10, 2) NOT NULL,
    PRIMARY KEY(id)
);
```

Step 2 - add rows:

```sql
INSERT INTO sales (product_name, sale_amount)
VALUES
    ('Product A', 100.50),
    ('Product B', 75.25),
    ('Product A', 120.75),
    ('Product C', 50.00),
    ('Product B', 90.80);
```

Step 3 - count sales per product:

```sql
SELECT product_name, COUNT(id)
FROM sales
GROUP BY product_name;
```

**Output:**
```text
+--------------+-----------+
| product_name | COUNT(id) |
+--------------+-----------+
| Product A    |         2 |
| Product B    |         2 |
| Product C    |         1 |
+--------------+-----------+
3 rows in set (0.00 sec)
```

Products with exactly one sale:

```sql
SELECT 
  product_name, 
  COUNT(id) 
FROM 
  sales 
GROUP BY 
  product_name 
HAVING 
  COUNT(id) = 1;
```

**Output:**
```text
+--------------+-----------+
| product_name | COUNT(id) |
+--------------+-----------+
| Product C    |         1 |
+--------------+-----------+
1 row in set (0.00 sec)
```

Products with more than one sale, using `>`:

```sql
SELECT 
  product_name, 
  COUNT(id) 
FROM 
  sales 
GROUP BY 
  product_name 
HAVING 
  COUNT(id) > 1;
```

**Output:**
```text
+--------------+-----------+
| product_name | COUNT(id) |
+--------------+-----------+
| Product A    |         2 |
| Product B    |         2 |
+--------------+-----------+
2 rows in set (0.00 sec)
```

### Example 2: Practical HAVING COUNT

Using `customers` and `orders` (diagram in source), find customers with more than four orders:

```sql
SELECT 
  customerName, 
  COUNT(*) order_count 
FROM 
  orders 
  INNER JOIN customers using (customerNumber) 
GROUP BY 
  customerName 
HAVING 
  COUNT(*) > 4 
ORDER BY 
  order_count;
```

**Output:**
```text
+------------------------------+-------------+
| customerName                 | order_count |
+------------------------------+-------------+
| Australian Collectors, Co.   |           5 |
| Danish Wholesale Imports     |           5 |
| Dragon Souveniers, Ltd.      |           5 |
| Down Under Souveniers, Inc   |           5 |
| Reims Collectables           |           5 |
| Mini Gifts Distributors Ltd. |          17 |
| Euro+ Shopping Channel       |          26 |
+------------------------------+-------------+
7 rows in set (0.00 sec)
```

## Key takeaways
- `HAVING COUNT` filters groups by the number of items they contain.
