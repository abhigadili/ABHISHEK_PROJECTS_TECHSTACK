# MySQL FIRST_VALUE Function

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-window-functions/mysql-first_value-function/ |
| **Category** | MySQL Window Functions |
| **Sample database** | own demo table `overtime` |
| **MySQL version notes** | None stated in source (window functions need MySQL 8.0+) |

## Overview
`FIRST_VALUE()` is a window function that returns a value taken from the first row of a window frame, partition or result set.

## Introduction to MySQL FIRST_VALUE() function

```sql
FIRST_VALUE (expression) OVER (
   [partition_clause]
   [order_clause]
   [frame_clause]
)
```

### expression
The function returns the value of `expression` evaluated on the first row of the window frame. The `OVER` clause may contain a `partition_clause`, an `order_clause` and a `frame_clause`.

### partition_clause
Divides the result set into partitions; the function is applied to each independently.

```sql
PARTITION BY expr1, expr2, ...
```

### order_clause
Defines the logical order of rows inside each partition.

```sql
ORDER BY expr1 [ASC|DESC], expr2 [ASC|DESC], ...
```

### frame_clause
Defines the frame (subset) of the current partition. See the window functions overview tutorial for the full frame syntax.

## MySQL FIRST_VALUE() function examples

Create the `overtime` table with sample data:

```sql
CREATE TABLE overtime (
    employee_name VARCHAR(50) NOT NULL,
    department VARCHAR(50) NOT NULL,
    hours INT NOT NULL,
    PRIMARY KEY (employee_name , department)
);
INSERT INTO overtime(employee_name, department, hours)
VALUES('Diane Murphy','Accounting',37),
('Mary Patterson','Accounting',74),
('Jeff Firrelli','Accounting',40),
('William Patterson','Finance',58),
('Gerard Bondur','Finance',47),
('Anthony Bow','Finance',66),
('Leslie Jennings','IT',90),
('Leslie Thompson','IT',88),
('Julie Firrelli','Sales',81),
('Steve Patterson','Sales',29),
('Foon Yue Tseng','Sales',65),
('George Vanauf','Marketing',89),
('Loui Bondur','Marketing',49),
('Gerard Hernandez','Marketing',66),
('Pamela Castillo','SCM',96),
('Larry Bott','SCM',100),
('Barry Jones','SCM',65);
```

### Example 1: FIRST_VALUE() over the whole result set
Show each employee's overtime together with the name of the employee who has the least overtime overall:

```sql
SELECT
    employee_name,
    hours,
    FIRST_VALUE(employee_name) OVER (
        ORDER BY hours
    ) least_over_time
FROM
    overtime;
```
**Output:** shown only as a screenshot in the source: all employees ordered by hours, with the `least_over_time` column holding the same name (the employee with the fewest hours) on every row.

The `ORDER BY hours` sorts the rows by overtime, and `FIRST_VALUE()` takes the employee name from the first row, i.e. the one with the least overtime.

### Example 2: FIRST_VALUE() with partitions
Find the employee with the least overtime in each department:

```sql
SELECT
    employee_name,
    department,
    hours,
    FIRST_VALUE(employee_name) OVER (
        PARTITION BY department
        ORDER BY hours
    ) least_over_time
FROM
    overtime;
```
**Output:** shown only as a screenshot in the source: rows grouped by department, each showing the name of that department's lowest-overtime employee in `least_over_time`.

How it works:
- `PARTITION BY department` groups employees of the same department into one partition.
- `ORDER BY hours` sorts each partition by overtime.
- `FIRST_VALUE()` returns the first row of each sorted partition, the employee with the least overtime in that department.

## Key takeaways
- `FIRST_VALUE(expr)` returns `expr` from the first row of the window frame; combine with `PARTITION BY` and `ORDER BY` to find per-group minimum/first values.

## Additional explanation (not from source)
- With the inserted data, Example 1's `least_over_time` would be `Steve Patterson` (29 hours) on every row.
