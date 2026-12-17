# MySQL VAR_SAMP() Function

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-aggregate-functions/mysql-var_samp/ |
| **Category** | MySQL Aggregate Functions |
| **Sample database** | none – own demo table `apples` |
| **MySQL version notes** | None stated in source |

## Overview
`VAR_SAMP()` is an aggregate function that returns the **sample variance** of a column's values.

## Introduction to the MySQL VAR_SAMP() function
Syntax:
```sql
SELECT VAR_SAMP(column_name)
FROM table_name;
```
- Returns NULL when the values are NULL or no rows match.
- Use it when your data is a sample drawn from a population rather than the whole population.
- For population variance, use `VAR_POP()` or `VARIANCE()` instead.

## MySQL VAR_SAMP() function example
Step 1 – create the `apples` table:
```sql
CREATE TABLE apples(
   id INT AUTO_INCREMENT,
   color VARCHAR(255) NOT NULL,
   weight DECIMAL(6,2) NOT NULL,
   PRIMARY KEY(id)
);
```
Step 2 – insert rows:
```sql
INSERT INTO apples (color, weight) VALUES
    ('Red', 0.6),
    ('Green', 0.4),
    ('Yellow', 0.35),
    ('Red', 0.28),
    ('Green', 0.42),
    ('Orange', 0.38),
    ('Red', 0.31),
    ('Purple', 0.45),
    ('Green', 0.37),
    ('Yellow', 0.33);
```
Step 3 – view the data:
```sql
SELECT * FROM apples;
```
**Output:**
```text
 id | color  | weight
----+--------+--------
  1 | Red    |   0.60
  2 | Green  |   0.40
  3 | Yellow |   0.35
  4 | Red    |   0.28
  5 | Green  |   0.42
  6 | Orange |   0.38
  7 | Red    |   0.31
  8 | Purple |   0.45
  9 | Green  |   0.37
 10 | Yellow |   0.33
(10 rows)
```

### Example 1: Sample variance of weight per color
```sql
SELECT
  color,
  VAR_SAMP(weight)
FROM
  apples
GROUP BY
  color;
```
**Output:**
```text
 color  | VAR_SAMP(weight)
--------+------------------
 Green  |         0.000633
 Orange |             NULL
 Purple |             NULL
 Red    |         0.031233
 Yellow |         0.000200
(5 rows)
```
Orange and Purple have a single row each, so no sample variance can be computed and the result is NULL.

## Key takeaways
- `VAR_SAMP()` calculates the sample variance of a column's values.

## Additional explanation (not from source)
- Sample variance divides by N-1 rather than N. With N = 1 that would be division by zero, which is why
  single-row groups give NULL here (compare `VARIANCE()`, which returns 0 for them).
- If you created `apples` for the `VARIANCE()` tutorial already, skip the `CREATE`/`INSERT` steps or drop the
  table first.
