# MySQL UNION

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-basics/mysql-union/ |
| **Category** | MySQL Basics › Set operators |
| **Sample database** | own demo tables `t1`, `t2`; classicmodels (`customers`, `employees`) |
| **MySQL version notes** | None stated in source |

## Overview
`UNION` stacks the result sets of two or more `SELECT` statements into one result set.

## The UNION operator

```sql
SELECT column_list
UNION [DISTINCT | ALL]
SELECT column_list
UNION [DISTINCT | ALL]
SELECT column_list
...
```

Rules for combining queries with `UNION`:
- Every `SELECT` must return the same number of columns, in the same order.
- Corresponding columns must have the same or compatible data types.

By default `UNION` eliminates duplicate rows, even when `DISTINCT` is not written.

### Sample tables

```sql
DROP TABLE IF EXISTS t1;
DROP TABLE IF EXISTS t2;

CREATE TABLE t1 (
    id INT PRIMARY KEY
);

CREATE TABLE t2 (
    id INT PRIMARY KEY
);

INSERT INTO t1 VALUES (1),(2),(3);
INSERT INTO t2 VALUES (2),(3),(4);
```

### Example 1: UNION (duplicates removed)

```sql
SELECT id
FROM t1
UNION
SELECT id
FROM t2;
```

**Output:**
```text
 id
----
  1
  2
  3
  4
(4 rows)
```

The values 2 and 3 occur in both tables, so `UNION` keeps only one copy of each. (The source shows a Venn
diagram of the union of `t1` and `t2`.)

### Example 2: UNION ALL (duplicates kept)

Writing `UNION ALL` keeps duplicates. Since no duplicate elimination is needed, it runs faster than
`UNION DISTINCT`.

```sql
SELECT id
FROM t1
UNION ALL
SELECT id
FROM t2;
```

**Output:**
```text
 id
----
  1
  2
  3
  2
  3
  4
(6 rows)
```

## UNION vs. JOIN
A `JOIN` puts result sets side by side (adds columns), while `UNION` appends them one below the other
(adds rows). The source illustrates this with a picture.

## UNION and column aliases

Using `customers` and `employees` (diagram in source), combine employee and customer contact names:

```sql
SELECT 
    firstName, 
    lastName
FROM
    employees 
UNION 
SELECT 
    contactFirstName, 
    contactLastName
FROM
    customers;
```

**Output:** shown in the source only as a screenshot - a combined list of first/last names.

The column headings come from the first `SELECT` (`firstName`, `lastName`). For different headings, put
aliases in the first `SELECT`:

```sql
SELECT 
    CONCAT(firstName,' ',lastName) fullname
FROM
    employees 
UNION SELECT 
    CONCAT(contactFirstName,' ',contactLastName)
FROM
    customers;
```

**Output:** shown in the source only as a screenshot - one column headed `fullname`.

`CONCAT()` joins first name, a space and last name; the heading is taken from the first query's alias.

## UNION and ORDER BY

To sort the combined result, put `ORDER BY` after the last `SELECT`:

```sql
SELECT 
    concat(firstName,' ',lastName) fullname
FROM
    employees 
UNION SELECT 
    concat(contactFirstName,' ',contactLastName)
FROM
    customers
ORDER BY fullname;
```

**Output:** shown in the source only as a screenshot - the full names sorted alphabetically.

An `ORDER BY` inside each individual `SELECT` has no effect on the order of the final result.

Add a literal column to tell employees and customers apart:

```sql
SELECT 
    CONCAT(firstName, ' ', lastName) fullname, 
    'Employee' as contactType
FROM
    employees 
UNION SELECT 
    CONCAT(contactFirstName, ' ', contactLastName),
    'Customer' as contactType
FROM
    customers
ORDER BY 
    fullname
```

**Output:** shown in the source only as a screenshot - `fullname` plus `contactType` (`Employee`/`Customer`).

MySQL also lets you sort by column position:

```sql
SELECT 
    CONCAT(firstName,' ',lastName) fullname
FROM
    employees 
UNION SELECT 
    CONCAT(contactFirstName,' ',contactLastName)
FROM
    customers
ORDER BY 1;
```

**Output:**
```text
         fullname
--------------------------
 Adrian Huxley
 Akiko Shimamura
 Alejandra  Camino
 Alexander  Feuer
 Alexander  Semenov
 Allen Nelson
 Andy Fixter
 Ann  Brown
...
```

Sorting by column position is, however, considered poor practice.

## Key takeaways
- `UNION` merges rows from several queries into a single result set.
- Column count/order must match and types must be compatible.
- `UNION` (= `UNION DISTINCT`) removes duplicates; `UNION ALL` keeps them and is faster.
- Column names come from the first `SELECT`; `ORDER BY` goes at the end.
