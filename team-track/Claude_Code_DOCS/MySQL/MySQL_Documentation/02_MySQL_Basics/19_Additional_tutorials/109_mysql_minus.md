# MySQL MINUS

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-basics/mysql-minus/ |
| **Category** | MySQL Basics › Additional tutorials |
| **Sample database** | none (own demo tables `t1`, `t2`) |
| **MySQL version notes** | `EXCEPT` (equivalent to `MINUS`) supported from MySQL 8.0.31; emulation needed before that |

## Overview
This tutorial introduces the SQL `MINUS` set operator and shows how to get the same result in MySQL with a
`LEFT JOIN`.

**Version note:** MySQL added the `EXCEPT` operator, which does the same job as `MINUS`, in version 8.0.31. On
older versions, use the emulation described here.

## Introduction to SQL MINUS operator
Standard SQL has three set operators: `UNION`, `INTERSECT` and `MINUS`. `MINUS` compares two query results and
returns the rows of the first result that are absent from the second.

```sql
SELECT select_list1 
FROM table_name1
MINUS 
SELECT select_list2 
FROM table_name2;
```
Rules:
- Both select lists must have the same number of columns, in the same order.
- Corresponding columns must have compatible data types.

### Example 1: Sample tables
```sql
CREATE TABLE t1 (
    id INT PRIMARY KEY
);

CREATE TABLE t2 (
    id INT PRIMARY KEY
);

INSERT INTO t1 VALUES (1),(2),(3);
INSERT INTO t2 VALUES (2),(3),(4);
```

### Example 2: MINUS (standard SQL)
```sql
SELECT id FROM t1
MINUS
SELECT id FROM t2; 
```
This returns the distinct values from `t1` that are not in `t2`. The source shows the result as an image (the
value `1`, the only id in `t1` missing from `t2`) followed by a Venn diagram of the operation: the part of the
first set that does not overlap the second.

MySQL versions before 8.0.31 do not support `MINUS`, but a join can emulate it.

## MySQL MINUS operator emulation
General pattern:

```sql
SELECT 
    select_list
FROM 
    table1
LEFT JOIN table2 
    ON join_predicate
WHERE 
    table2.column_name IS NULL; 
```
The `LEFT JOIN` keeps every row of `table1`; rows with no partner in `table2` have `NULL` in `table2`'s columns,
and the `WHERE ... IS NULL` keeps only those.

### Example 3: Emulating `t1 MINUS t2`
```sql
SELECT 
    id
FROM
    t1
LEFT JOIN
    t2 USING (id)
WHERE
    t2.id IS NULL;
```
This returns the same result as the `MINUS` query.

## Key takeaways
- `MINUS` returns rows from the first query that do not appear in the second; column counts, order and types must
  match.
- MySQL 8.0.31+ offers the equivalent `EXCEPT`; earlier versions can emulate `MINUS` with `LEFT JOIN ... WHERE
  right_table.key IS NULL`.

## Additional explanation (not from source)
- On MySQL 8.0.31+: `SELECT id FROM t1 EXCEPT SELECT id FROM t2;`
- `NOT EXISTS` with a correlated subquery is another common way to emulate `MINUS`.
