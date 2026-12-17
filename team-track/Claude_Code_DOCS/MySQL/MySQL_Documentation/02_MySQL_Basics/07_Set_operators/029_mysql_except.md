# MySQL EXCEPT

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-basics/mysql-except/ |
| **Category** | MySQL Basics › Set operators |
| **Sample database** | own demo tables `t1`, `t2`; classicmodels (`employees`, `customers`) |
| **MySQL version notes** | `EXCEPT` requires MySQL 8.0.31+ |

## Overview
`EXCEPT` returns the set difference: rows produced by one query that are absent from another query's result.

**Version note:** `EXCEPT` is available from MySQL 8.0.31. On older versions you have to emulate
`EXCEPT` (also known as `MINUS`) another way.

## Introduction to the EXCEPT operator

```sql
query1
EXCEPT [ALL | DISTINCT]
query2;
```

- `EXCEPT` compares the result of `query1` with that of `query2` and returns the `query1` rows that are not
  found in `query2`.
- If neither option is given, `DISTINCT` is used, so duplicates are removed from the result.
- Write `ALL` explicitly to keep duplicate rows.

Rules for the two queries:
- Same number of columns in the same order.
- Compatible data types for corresponding columns.

The result's column names come from the first query (`query1`).

## EXCEPT examples

### Example 1: Simple EXCEPT

Create the tables:

```sql
DROP TABLE IF EXISTS t1;

DROP TABLE IF EXISTS t2;

CREATE TABLE t1 (
    id INT PRIMARY KEY
);

CREATE TABLE t2 (
    id INT PRIMARY KEY
);
```

Insert rows:

```sql
INSERT INTO t1 VALUES (1),(2),(3);
INSERT INTO t2 VALUES (2),(3),(4);
```

Rows in `t1` that are not in `t2`:

```sql
SELECT id FROM t1
EXCEPT
SELECT id FROM t2;
```

**Output:**
```text
 id
----
  1
(1 row)
```

The first query yields (1,2,3), the second (2,3,4). Only 1 is in the first set but not the second, so
that is what `EXCEPT` returns. (The source shows this as a Venn diagram.)

### Example 2: Practical EXCEPT

Using `employees` and `customers` (diagram in source):

```sql
SELECT firstName
FROM employees
EXCEPT
SELECT contactFirstName
FROM customers;
```

**Output:**
```text
+-----------+
| firstName |
+-----------+
| Gerard    |
| Loui      |
| Larry     |
| Anthony   |
| Pamela    |
| Andy      |
| Martin    |
| Barry     |
| Yoshimi   |
| Tom       |
| Diane     |
| Mami      |
| Foon Yue  |
| George    |
+-----------+
14 rows in set (0.03 sec)
```

The result column is named after the first query's column, `firstName`.

> **Added note (not from source):** the source's prose describes this query as finding names that are in
> `customers` but not in `employees`, but the query (employees EXCEPT customers) actually returns employee
> first names that do not appear among customer contact first names - which matches Example 3's description.

### Example 3: EXCEPT with ORDER BY

Add `ORDER BY` to sort the difference. Employee first names not used by any customer contact, alphabetically:

```sql
SELECT firstName
FROM employees
EXCEPT
SELECT contactFirstName
FROM customers
ORDER BY firstName;
```

**Output:**
```text
+-----------+
| firstName |
+-----------+
| Andy      |
| Anthony   |
| Barry     |
| Diane     |
| Foon Yue  |
| George    |
| Gerard    |
| Larry     |
| Loui      |
| Mami      |
| Martin    |
| Pamela    |
| Tom       |
| Yoshimi   |
+-----------+
14 rows in set (0.01 sec)
```

### Example 4: EXCEPT ALL

`ALL` keeps duplicate first names:

```sql
SELECT firstName
FROM employees
EXCEPT ALL
SELECT contactFirstName
FROM customers
ORDER BY firstName;
```

**Output:**
```text
+-----------+
| firstName |
+-----------+
| Andy      |
| Anthony   |
| Barry     |
| Diane     |
| Foon Yue  |
| George    |
| Gerard    |
| Gerard    |
| Larry     |
| Loui      |
| Mami      |
| Martin    |
| Pamela    |
| Tom       |
| Yoshimi   |
+-----------+
15 rows in set (0.00 sec)
```

`Gerard` now appears twice.

## Key takeaways
- `EXCEPT` returns rows of one result set that are missing from another.
- `EXCEPT DISTINCT` drops duplicates; `EXCEPT ALL` keeps them.
- `DISTINCT` is the default.
