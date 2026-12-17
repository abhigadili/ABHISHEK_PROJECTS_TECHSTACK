# MySQL COUNT IF

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-aggregate-functions/mysql-count-if/ |
| **Category** | MySQL Aggregate Functions |
| **Sample database** | none – own demo table `orders` (not the classicmodels `orders` table) |
| **MySQL version notes** | None stated in source |

## Overview
This tutorial combines `COUNT()` with `IF()` to count only the values that satisfy a condition.

## Introduction to MySQL COUNT IF function
`IF` evaluates an expression and returns one of two values depending on whether it is true or false:
```sql
IF(expression, value_if_true, value_if_false)
```
It returns `value_if_true` when the expression is true and `value_if_false` otherwise.

`COUNT()` counts non-NULL values. Because it takes an expression, you can feed it an `IF`:
```sql
COUNT(IF(condition,1, NULL));
```
The result is the number of rows for which the condition holds. The value 1 is arbitrary – any non-NULL value
works.

## MySQL COUNT IF example

### Setup
Step 1 – create an `orders` table:
```sql
CREATE TABLE orders (
    order_id INT AUTO_INCREMENT PRIMARY KEY,
    customer_name VARCHAR(50),
    order_date DATE,
    order_status VARCHAR(20)
);
```
Step 2 – insert orders with various statuses:
```sql
INSERT INTO orders (customer_name, order_date, order_status)
VALUES
    ('Alice', '2023-01-15', 'Shipped'),
    ('Bob', '2023-02-20', 'Pending'),
    ('Charlie', '2023-03-10', 'Shipped'),
    ('David', '2023-04-05', 'Delivered'),
    ('Eve', '2023-05-12', 'Shipped');
```
Step 3 – view the data:
```sql
SELECT * FROM orders;
```
**Output:**
```text
+----------+---------------+------------+--------------+
| order_id | customer_name | order_date | order_status |
+----------+---------------+------------+--------------+
|        1 | Alice         | 2023-01-15 | Shipped      |
|        2 | Bob           | 2023-02-20 | Pending      |
|        3 | Charlie       | 2023-03-10 | Shipped      |
|        4 | David         | 2023-04-05 | Delivered    |
|        5 | Eve           | 2023-05-12 | Shipped      |
+----------+---------------+------------+--------------+
5 rows in set (0.00 sec)
```

### Example 1: Count shipped orders
```sql
SELECT 
  COUNT(
    IF(order_status = 'Shipped', 1, NULL)
  ) AS shipped_orders_count 
FROM 
  orders;
```
**Output:**
```text
+----------------------+
| shipped_orders_count |
+----------------------+
|                    3 |
+----------------------+
1 row in set (0.00 sec)
```
- `IF(order_status = 'Shipped', 1, NULL)` gives 1 for shipped orders and NULL for the rest.
- `COUNT` counts the 1s and ignores NULLs, so the result is the number of shipped orders: 3.

### Example 2: Count orders for several statuses at once
```sql
SELECT 
  COUNT( IF(order_status = 'Shipped', 1, NULL)) AS shipped_orders_count, 
  COUNT( IF(order_status = 'Pending', 1, NULL)) AS pending_orders_count, 
  COUNT( IF(order_status = 'Delivered', 1, NULL)) AS delivered_orders_count 
FROM 
  orders;
```
**Output:**
```text
+----------------------+----------------------+------------------------+
| shipped_orders_count | pending_orders_count | delivered_orders_count |
+----------------------+----------------------+------------------------+
|                    3 |                    1 |                      1 |
+----------------------+----------------------+------------------------+
1 row in set (0.00 sec)
```
Each column applies its own condition, producing a per-status breakdown in a single row.

## Key takeaways
- `COUNT(IF(condition, 1, NULL))` counts the values that meet a condition.

## Additional explanation (not from source)
- If you already have the classicmodels database loaded, create this demo `orders` table in a separate schema,
  because classicmodels already has an `orders` table with different columns.
