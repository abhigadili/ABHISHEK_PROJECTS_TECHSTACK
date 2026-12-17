# MySQL INTERSECT

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-basics/mysql-intersect/ |
| **Category** | MySQL Basics › Set operators |
| **Sample database** | own demo tables `t1`, `t2`; classicmodels (`customers`, `employees`) |
| **MySQL version notes** | `INTERSECT` is supported from MySQL 8.0.31 |

## Overview
`INTERSECT` is a set operator that returns only the rows common to the results of two or more queries.

**Version note:** MySQL supports `INTERSECT` starting with version 8.0.31.

## Introduction to the INTERSECT operator

```sql
query1
INTERSECT [ALL | DISTINCT]
query2;
```

- The two result sets are compared and the rows found in both are returned.
- Rules: same number and order of columns; compatible data types in corresponding columns.
- `DISTINCT` is the default, removing duplicates on both sides; specify `ALL` to keep duplicates.
- The source's diagram: left query gives (1,2,3), right query gives (2,3,4), and `INTERSECT` returns (2,3).
- Contrast with `UNION`: `UNION` merges the rows of both queries, `INTERSECT` keeps only those they share.

## INTERSECT examples

### Setting up sample tables

Create and fill `t1` and `t2`:

```sql
DROP TABLE IF EXISTS t1;

DROP TABLE IF EXISTS t2;

CREATE TABLE t1 (id INT PRIMARY KEY);

CREATE TABLE t2 LIKE t1;

INSERT INTO
  t1 (id)
VALUES
  (1),
  (2),
  (3);

INSERT INTO
  t2 (id)
VALUES
  (2),
  (3),
  (4);
```

Contents of `t1`:

```sql
SELECT id FROM t1;
```

**Output:**
```text
 id
----
  1
  2
  3
(3 rows)
```

Contents of `t2`:

```sql
SELECT id FROM t2;
```

**Output:**
```text
 id
----
  2
  3
  4
(3 rows)
```

### Example 1: Basic INTERSECT

```sql
SELECT id FROM t1
INTERSECT
SELECT id FROM t2;
```

**Output:**
```text
 id
----
  2
  3
(2 rows)
```

Same result with `DISTINCT` written explicitly:

```sql
SELECT id FROM t1
INTERSECT DISTINCT
SELECT id FROM t2;
```

**Output:**
```text
 id
----
  2
  3
(2 rows)
```

### Example 2: Practical INTERSECT

Using `customers` and `employees` (diagram in source), first names shared by employees and customer contacts:

```sql
SELECT 
    firstName
FROM
    employees 
INTERSECT
SELECT 
    contactFirstname
FROM
    customers;
```

**Output:**
```text
+-----------+
| firstName |
+-----------+
| Mary      |
| Jeff      |
| William   |
| Leslie    |
| Julie     |
| Steve     |
| Peter     |
| Martín    |
+-----------+
```

### Example 3: INTERSECT with ORDER BY

Sort with `ORDER BY`; the result's column names are taken from the first query:

```sql
SELECT 
    firstName
FROM
    employees 
INTERSECT
SELECT 
    contactFirstname
FROM
    customers
ORDER BY firstName;
```

**Output:**
```text
+-----------+
| firstName |
+-----------+
| Jeff      |
| Julie     |
| Leslie    |
| Martín    |
| Mary      |
| Peter     |
| Steve     |
| William   |
+-----------+
```

### Example 4: INTERSECT ALL

Keep duplicates with `ALL`:

```sql
SELECT 
    firstName
FROM
    employees 
INTERSECT ALL
SELECT 
    contactFirstname
FROM
    customers
ORDER BY firstName;
```

**Output:**
```text
+-----------+
| firstName |
+-----------+
| Jeff      |
| Julie     |
| Leslie    |
| Leslie    |
| Martín    |
| Mary      |
| Peter     |
| Steve     |
| William   |
+-----------+
```

`Leslie` now appears twice.

## Key takeaways
- `INTERSECT` finds rows common to several query results.
- `INTERSECT DISTINCT` removes duplicates; `INTERSECT ALL` keeps them.
- `DISTINCT` is the default.
