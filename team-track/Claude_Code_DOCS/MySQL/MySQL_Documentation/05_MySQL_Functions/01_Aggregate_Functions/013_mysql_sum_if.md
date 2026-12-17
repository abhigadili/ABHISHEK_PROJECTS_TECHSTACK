# MySQL SUM IF

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-aggregate-functions/mysql-sum-if/ |
| **Category** | MySQL Aggregate Functions |
| **Sample database** | none – own demo table `sales` |
| **MySQL version notes** | None stated in source |

## Overview
Combining `SUM()` with `IF()` gives conditional summation: only values that satisfy a condition are added.

## Introduction to MySQL SUM IF functions
`SUM()` totals the values of a column:
```sql
SELECT SUM(column_name)
FROM table_name;
```
`IF()` is a flow-control function that returns one value when its condition is true and another when false:
```sql
IF(condition, value_if_true, value_if_false)
```
Put together, they make a flexible analysis tool:
```sql
SELECT SUM(IF(condition, value_to_sum, 0))
FROM table_name;
```
- `condition` – the test applied to each row.
- `value_to_sum` – what is added when the condition holds.
- `0` – what is added when it does not; you may replace it with another default.

## MySQL SUM IF example

### Setup
Step 1 – create the `sales` table:
```sql
CREATE TABLE sales (
    id INT AUTO_INCREMENT PRIMARY KEY,
    product_name VARCHAR(255),
    sale_date DATE,
    amount DECIMAL(10, 2)
);
```
Columns: `id` (unique identifier), `product_name` (name of the product), `sale_date` (date of sale),
`amount` (sale value).

Step 2 – insert sample sales (October–December 2023):
```sql
-- Insert data for October
INSERT INTO sales (product_name, sale_date, amount)
VALUES
    ('Phone', '2023-10-01', 200.00),
    ('Tablet', '2023-10-05', 150.00),
    ('Phone', '2023-10-10', 220.00),
    ('Tablet', '2023-10-15', 180.00),
    ('Phone', '2023-10-20', 250.00),
    ('Tablet', '2023-10-25', 190.00),
    ('Phone', '2023-11-02', 210.00),
    ('Tablet', '2023-11-07', 160.00),
    ('Phone', '2023-11-12', 230.00),
    ('Tablet', '2023-11-18', 170.00),
    ('Phone', '2023-11-23', 240.00),
    ('Tablet', '2023-11-28', 200.00),
    ('Phone', '2023-12-03', 190.00),
    ('Tablet', '2023-12-08', 140.00),
    ('Phone', '2023-12-13', 210.00),
    ('Tablet', '2023-12-19', 160.00),
    ('Phone', '2023-12-24', 230.00),
    ('Tablet', '2023-12-29', 180.00);
```

### Example 1: Total Phone sales in October 2023
```sql
SELECT 
  SUM(
    IF(
      product_name = 'Phone' 
      AND MONTH(sale_date) = 10 
      AND YEAR(sale_date) = 2023, 
      amount, 
      0
    )
  ) AS total_sales 
FROM 
  sales;
```
**Output:**
```text
+-------------+
| total_sales |
+-------------+
|      670.00 |
+-------------+
1 row in set (0.00 sec)
```
How it works:
- `SUM` adds up whatever the `IF` returns for each row.
- The `IF` condition combines three checks:
  - `product_name = 'Phone'` – only Phone rows;
  - `MONTH(sale_date) = 10` – sale made in October;
  - `YEAR(sale_date) = 2023` – sale made in 2023.
- Matching rows contribute `amount`; others contribute 0. The result (200 + 220 + 250 = 670.00) is the Phone
  total for October 2023.

## Key takeaways
- `SUM(IF(condition, value, 0))` performs conditional summation.
