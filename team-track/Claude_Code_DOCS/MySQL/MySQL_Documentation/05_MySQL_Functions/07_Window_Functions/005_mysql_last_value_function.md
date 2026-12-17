# MySQL LAST_VALUE Function

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-window-functions/mysql-last_value-function/ |
| **Category** | MySQL Window Functions |
| **Sample database** | own demo table `overtime` |
| **MySQL version notes** | None stated in source (window functions need MySQL 8.0+) |

## Overview
`LAST_VALUE()` is a window function that returns a value from the last row of an ordered set of rows (the window frame).

## MySQL LAST_VALUE() Function Overview

```sql
LAST_VALUE (expression) OVER (
   [partition_clause]
   [order_clause]
   [frame_clause]
)
```

The function returns `expression` evaluated on the last row of the sorted frame. The `OVER` clause can include a `partition_clause`, an `order_clause` and a `frame_clause`.

### partition_clause
```sql
PARTITION BY expr1, expr2, ...
```
Splits the result set into partitions according to one or more expressions; `LAST_VALUE()` is evaluated in each partition separately.

### order_clause
```sql
ORDER BY  expr1 [ASC|DESC],...
```
Sets the logical order of rows within the partitions.

### frame_clause
Defines the subset of the current partition the function looks at. See the window functions overview tutorial for the full syntax.

## MySQL LAST_VALUE() function examples

Create and populate the `overtime` table:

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

### Example 1: LAST_VALUE() over the whole result set
Show each employee's overtime and the name of the employee with the most overtime:

```sql
SELECT
    employee_name,
    hours,
    LAST_VALUE(employee_name) OVER (
        ORDER BY hours
        RANGE BETWEEN
            UNBOUNDED PRECEDING AND
            UNBOUNDED FOLLOWING
    ) highest_overtime_employee
FROM
    overtime;
```
**Output:** shown only as a screenshot in the source: all employees sorted by hours ascending, with `highest_overtime_employee` showing the same name (the employee with the most hours) on every row.

Why the explicit frame is needed: `ORDER BY hours` sorts from lowest to highest, and the default frame is

```sql
RANGE BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW
```

which runs from the first row only up to the current row, so the "last" row would just be the current row. Widening the frame to

```sql
RANGE BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING
```

makes it cover everything from the first to the last row, so `LAST_VALUE()` returns the employee with the highest overtime.

### Example 2: LAST_VALUE() over partitions
Find the employee with the most overtime in each department:

```sql
SELECT
    employee_name,
    department,
    hours,
    LAST_VALUE(employee_name) OVER (
		PARTITION BY department
        ORDER BY hours
        RANGE BETWEEN
	    UNBOUNDED PRECEDING AND
            UNBOUNDED FOLLOWING
	) most_overtime_employee
FROM
    overtime;
```
**Output:** shown only as a screenshot in the source: rows grouped by department, each showing that department's highest-overtime employee in `most_overtime_employee`.

`PARTITION BY department` groups employees by department, `ORDER BY hours` sorts each group from low to high overtime, and the frame spans the whole partition, so `LAST_VALUE()` picks the last row of each partition: the employee with the most overtime there.

## Key takeaways
- `LAST_VALUE(expr)` returns `expr` from the last row of the window frame.
- Because the default frame ends at the current row, specify `RANGE BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING` to get the true last row of the partition.
