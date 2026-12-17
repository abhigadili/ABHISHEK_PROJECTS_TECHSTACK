# MySQL NTH_VALUE Function

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-window-functions/mysql-nth_value-function/ |
| **Category** | MySQL Window Functions |
| **Sample database** | own demo table `basic_pays` |
| **MySQL version notes** | MySQL supports only `FROM FIRST` (not `FROM LAST`) |

## Overview
`NTH_VALUE()` is a window function that returns a value from the N-th row of an ordered set of rows (the window frame).

## Introduction to MySQL NTH_VALUE() function

```sql
NTH_VALUE(expression, N)
FROM FIRST
OVER (
    partition_clause
    order_clause
    frame_clause
)
```

- Returns `expression` from the N-th row of the window frame, or `NULL` if that row does not exist.
- `N` must be a positive integer (1, 2, 3, ...).
- `FROM FIRST` means counting starts at the first row of the frame.
- The SQL standard defines both `FROM FIRST` and `FROM LAST`, but MySQL implements only `FROM FIRST`. To get the effect of `FROM LAST`, reverse the sort order with `ORDER BY` in the `OVER` clause.

## MySQL NTH_VALUE() function examples

Create the demo table (the source text calls it `basic_pay`, but the script creates `basic_pays`):

```sql
CREATE TABLE basic_pays(
    employee_name VARCHAR(50) NOT NULL,
    department VARCHAR(50) NOT NULL,
    salary INT NOT NULL,
    PRIMARY KEY (employee_name , department)
);

INSERT INTO 
	basic_pays(employee_name, 
			   department, 
			   salary)
VALUES
	('Diane Murphy','Accounting',8435),
	('Mary Patterson','Accounting',9998),
	('Jeff Firrelli','Accounting',8992),
	('William Patterson','Accounting',8870),
	('Gerard Bondur','Accounting',11472),
	('Anthony Bow','Accounting',6627),
	('Leslie Jennings','IT',8113),
	('Leslie Thompson','IT',5186),
	('Julie Firrelli','Sales',9181),
	('Steve Patterson','Sales',9441),
	('Foon Yue Tseng','Sales',6660),
	('George Vanauf','Sales',10563),
	('Loui Bondur','SCM',10449),
	('Gerard Hernandez','SCM',6949),
	('Pamela Castillo','SCM',11303),
	('Larry Bott','SCM',11798),
	('Barry Jones','SCM',10586);
```

### Example 1: NTH_VALUE() over the whole result set
Find the employee with the second-highest salary:

```sql
SELECT
    employee_name,
    salary,
    NTH_VALUE(employee_name, 2) OVER  (
        ORDER BY salary DESC
    ) second_highest_salary
FROM
    basic_pays;
```
**Output:** shown only as a screenshot in the source: employees sorted by salary descending, with the `second_highest_salary` column showing the name of the employee with the second-highest salary.

### Example 2: NTH_VALUE() over partitions
Find the employee with the second-highest salary in each department:

```sql
SELECT
	employee_name,
	department,
	salary,
	NTH_VALUE(employee_name, 2) OVER  (
		PARTITION BY department
		ORDER BY salary DESC
		RANGE BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING
	) second_highest_salary
FROM
	basic_pays;
```
**Output:** shown only as a screenshot in the source: rows grouped by department, each with that department's second-highest earner in `second_highest_salary`.

`PARTITION BY department` splits employees by department, and `NTH_VALUE()` is evaluated separately in each partition.

## Key takeaways
- `NTH_VALUE(expr, N)` returns `expr` from the N-th row of the window frame, or `NULL` if there is no such row.
- MySQL supports only `FROM FIRST`; reverse the `ORDER BY` to emulate `FROM LAST`.

## Additional explanation (not from source)
- In Example 1 no frame is specified, so the default frame (`RANGE BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW`) applies; on the very first row the frame has only one row, so `second_highest_salary` is `NULL` there. Example 2 avoids this by spanning the whole partition.
