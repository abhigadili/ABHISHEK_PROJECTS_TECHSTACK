# MySQL RIGHT JOIN

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-basics/mysql-right-join/ |
| **Category** | MySQL Basics › Joining tables |
| **Sample database** | classicmodels (`customers`, `employees`) |
| **MySQL version notes** | None stated in source |

## Overview
This tutorial explains how `RIGHT JOIN` pulls data from two tables while keeping every row of the
right-hand table. It behaves like `LEFT JOIN`, but with the roles of the two tables swapped.

## Introduction to the RIGHT JOIN clause

General form for joining tables `t1` and `t2`:

```sql
SELECT 
    select_list
FROM t1
RIGHT JOIN t2 ON 
    join_condition;
```

- `t1` is the left table; `t2` is the right table.
- `join_condition` defines how rows of the two tables are matched.

When the condition is an equality test and the joined columns share the same name in both tables,
the shorter `USING` form can be used:

```sql
SELECT 
    select_list
FROM t1
RIGHT JOIN t2 USING(column_name);
```

So these two conditions mean the same thing:

```sql
ON t1.column_name = t2.column_name
```

```sql
USING (column_name);
```

### How RIGHT JOIN works
- Processing starts from the right table (`t2`). Each of its rows is compared with every row of the left table.
- When a pair of rows satisfies the join condition (evaluates to `TRUE`), their columns are merged into one
  output row.
- When a right-table row has no partner in the left table, it is still output: its own columns are kept
  and every column coming from the left table is filled with `NULL`.
- Net effect: all rows of the right table appear in the result, matched or not.

> **Added note (not from source):** the source text says the unmatched row gets `NULL` values "for all
> columns of the right table"; this is a slip - it is the left table's columns that become `NULL`.

- `RIGHT JOIN` and `LEFT JOIN` are interchangeable in power: swapping the table order turns one into the other.
- `RIGHT OUTER JOIN` is just another name for `RIGHT JOIN`.

## RIGHT JOIN examples

The examples use the `employees` and `customers` tables (the source shows their relationship in a diagram).

- `customers.salesRepEmployeeNumber` refers to `employees.employeeNumber`.
- One sales rep (employee) can look after zero or more customers; each customer has zero or one sales rep.
- A `NULL` in `salesRepEmployeeNumber` means the customer has no sales rep.

### Example 1: Simple RIGHT JOIN

Join `customers` to `employees`, keeping every employee:

```sql
SELECT 
    employeeNumber, 
    customerNumber
FROM
    customers
RIGHT JOIN employees 
    ON salesRepEmployeeNumber = employeeNumber
ORDER BY 
	employeeNumber;
```

**Output:** shown in the source only as a screenshot - a two-column list of `employeeNumber` and
`customerNumber`, ordered by employee number, with `NULL` in `customerNumber` for employees with no customers.

- Every row of `employees` is returned, whether or not some customer's `salesRepEmployeeNumber` points to it.
- For employees with no matching customer, `customerNumber` is `NULL`.

### Example 2: Finding unmatched rows with RIGHT JOIN

List employees who are not responsible for any customer by filtering for the `NULL` side:

```sql
SELECT 
    employeeNumber, 
    customerNumber
FROM
    customers
RIGHT JOIN employees ON 
	salesRepEmployeeNumber = employeeNumber
WHERE customerNumber is NULL
ORDER BY employeeNumber;
```

**Output:** shown in the source only as a screenshot - the employees whose `customerNumber` is `NULL`,
i.e. employees without customers.

## Key takeaways
- `RIGHT JOIN` queries data from two or more related tables.
- It starts from the right table and always returns its rows, whether or not the left table has a match.
- `RIGHT OUTER JOIN` is a synonym for `RIGHT JOIN`.
