# MySQL UPDATE JOIN

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-basics/mysql-update-join/ |
| **Category** | MySQL Basics › Modifying data in MySQL |
| **Sample database** | own demo database `hr` (tables `merits`, `employees`) |
| **MySQL version notes** | None stated in source |

## Overview
`UPDATE JOIN` lets you change rows in one table using values from a related table, by putting an `INNER JOIN` or `LEFT JOIN` directly in the `UPDATE` statement.

## Introduction to MySQL UPDATE JOIN statement
- Joins are normally used in queries to fetch rows that have (`INNER JOIN`) or might not have (`LEFT JOIN`) matching rows in another table.
- MySQL also allows joins inside `UPDATE`, so data in one table can be updated from another, which is handy for related tables.

Syntax:

```sql
UPDATE T1
[INNER JOIN | LEFT JOIN] T2 ON T1.C1 = T2.C1
SET T1.C2 = T2.C2, 
    T2.C3 = expr
WHERE condition;
```

- Put the main table to update (`T1`) after `UPDATE`.
- Add an `INNER JOIN` or `LEFT JOIN` with its join condition. The join has to come immediately after the `UPDATE` clause.
- In `SET`, assign new values to the columns of `T1` you want to change.
- Use `WHERE` to restrict which rows are updated.

An older style updates across tables without the `JOIN` keyword:

```sql
UPDATE T1
SET T1.c2 = T2.c2,
    T2.c3 = expr
WHERE T1.c1 = T2.c1 AND condition;
```

It behaves like `UPDATE JOIN` with an implicit inner join and can be written as:

```sql
UPDATE T1
INNER JOIN T2 ON T1.C1 = T2.C1
SET T1.C2 = T2.C2,
      T2.C3 = expr
WHERE condition;
```

## MySQL UPDATE JOIN examples
A new database `hr` holds two tables:
- `employees`: id, name, performance score and salary.
- `merits`: performance score and the matching merit percentage.

Setup script:

```sql
CREATE DATABASE IF NOT EXISTS hr;

USE hr;

CREATE TABLE merits (
  performance INT PRIMARY KEY, 
  percentage DEC(11, 2) NOT NULL
);

CREATE TABLE employees (
  emp_id INT AUTO_INCREMENT PRIMARY KEY, 
  emp_name VARCHAR(255) NOT NULL, 
  performance INT DEFAULT NULL, 
  salary DEC(11, 2) DEFAULT NULL, 
  FOREIGN KEY (performance) REFERENCES merits (performance)
);

INSERT INTO merits(performance, percentage) 
VALUES 
  (1, 0), 
  (2, 0.01), 
  (3, 0.03), 
  (4, 0.05), 
  (5, 0.08);

INSERT INTO employees(emp_name, performance, salary) 
VALUES 
  ('Mary Doe', 1, 50000), 
  ('Cindy Smith', 3, 65000), 
  ('Sue Greenspan', 4, 75000), 
  ('Grace Dell', 5, 125000), 
  ('Nancy Johnson', 3, 85000), 
  ('John Doe', 2, 45000), 
  ('Lily Bush', 3, 55000);
```

### Example 1: UPDATE JOIN with INNER JOIN
Goal: raise each salary by the percentage that corresponds to the employee's performance.

```sql
UPDATE 
  employees 
  INNER JOIN merits ON employees.performance = merits.performance 
SET 
  salary = salary + salary * percentage;
```

**Output:**
```text
Query OK, 6 rows affected (0.01 sec)
Rows matched: 7  Changed: 6  Warnings: 0
```

How it works:
- `UPDATE employees`: the table being modified.
- `INNER JOIN merits ON employees.performance = merits.performance`: only employees whose performance value has a match in `merits` take part.
- `SET salary = salary + salary * percentage`: each salary grows by its merit percentage.
- With no `WHERE` clause, every (matched) row in `employees` is processed.

Verify:

```sql
SELECT * FROM employees;
```

**Output:**
```text
+--------+---------------+-------------+--------+
| emp_id | emp_name      | performance | salary |
+--------+---------------+-------------+--------+
|      1 | Mary Doe      |           1 |  50000 |
|      2 | Cindy Smith   |           3 |  66950 |
|      3 | Sue Greenspan |           4 |  78750 |
|      4 | Grace Dell    |           5 | 135000 |
|      5 | Nancy Johnson |           3 |  87550 |
|      6 | John Doe      |           2 |  45450 |
|      7 | Lily Bush     |           3 |  56650 |
+--------+---------------+-------------+--------+
7 rows in set (0.00 sec)
```

Seven rows matched but only six changed: Mary Doe's percentage is 0, so her salary stays the same.

### Example 2: UPDATE JOIN with LEFT JOIN
Two new hires have no performance score yet (`NULL`). The table is reloaded including them:

```sql
TRUNCATE TABLE employees;

INSERT INTO employees(emp_name, performance, salary) 
VALUES 
  ('Mary Doe', 1, 50000), 
  ('Cindy Smith', 3, 65000), 
  ('Sue Greenspan', 4, 75000), 
  ('Grace Dell', 5, 125000), 
  ('Nancy Johnson', 3, 85000), 
  ('John Doe', 2, 45000), 
  ('Lily Bush', 3, 55000),
  ('Jack William', NULL, 43000), 
  ('Ricky Bond', NULL, 52000);
```

```sql
SELECT * FROM employees;
```

**Output:**
```text
+--------+---------------+-------------+--------+
| emp_id | emp_name      | performance | salary |
+--------+---------------+-------------+--------+
|      1 | Mary Doe      |           1 |  50000 |
|      2 | Cindy Smith   |           3 |  66950 |
|      3 | Sue Greenspan |           4 |  78750 |
|      4 | Grace Dell    |           5 | 135000 |
|      5 | Nancy Johnson |           3 |  87550 |
|      6 | John Doe      |           2 |  45450 |
|      7 | Lily Bush     |           3 |  56650 |
|      8 | Jack William  |        NULL |  43000 |
|      9 | Ricky Bond    |        NULL |  52000 |
+--------+---------------+-------------+--------+
9 rows in set (0.00 sec)
```

> **Added note (not from source):** this output is reproduced exactly from the source. After `TRUNCATE` and the re-insert shown, rows 2-7 would actually hold the original salaries (65000, 75000, ...), not the already-raised ones; the source's tables appear to have been captured without the truncate step.

- An `INNER JOIN` update would miss the new hires, because their `NULL` performance has no match in `merits`.
- A `LEFT JOIN` keeps every row of `employees`, even those with no matching `merits` row, so they can still be updated.

Give new hires a 1.5% raise and everyone else their merit percentage:

```sql
UPDATE 
  employees 
  LEFT JOIN merits ON employees.performance = merits.performance 
SET 
  salary = salary + salary * COALESCE(percentage, 0.015);
```

**Output:**
```text
Query OK, 8 rows affected (0.01 sec)
Rows matched: 9  Changed: 8  Warnings: 0
```

`COALESCE(percentage, 0.015)` uses 0.015 when there is no matching percentage. Mary Doe (performance 1, percentage 0) is unchanged, hence 8 rows changed out of 9.

```sql
SELECT * FROM employees;
```

**Output:**
```text
+--------+---------------+-------------+--------+
| emp_id | emp_name      | performance | salary |
+--------+---------------+-------------+--------+
|      1 | Mary Doe      |           1 |  50000 |
|      2 | Cindy Smith   |           3 |  66950 |
|      3 | Sue Greenspan |           4 |  78750 |
|      4 | Grace Dell    |           5 | 135000 |
|      5 | Nancy Johnson |           3 |  87550 |
|      6 | John Doe      |           2 |  45450 |
|      7 | Lily Bush     |           3 |  56650 |
|      8 | Jack William  |        NULL |  43645 |
|      9 | Ricky Bond    |        NULL |  52780 |
+--------+---------------+-------------+--------+
9 rows in set (0.00 sec)
```

The two new hires received the 1.5% increase (43000 to 43645, 52000 to 52780).

## Key takeaways
- Use `UPDATE` with `INNER JOIN` or `LEFT JOIN` to update rows based on data in another table.

## Additional explanation (not from source)
- Because `salary` is `DEC(11, 2)`, the real mysql client would display values such as `66950.00`; the source's output omits the decimals.
