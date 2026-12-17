# MySQL DISTINCT

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-basics/mysql-distinct/ |
| **Category** | MySQL Basics › Filtering data |
| **Sample database** | classicmodels (`employees`, `customers`) |
| **MySQL version notes** | None stated in source |

## Overview
This tutorial shows how to remove duplicate rows from a result set with `SELECT DISTINCT`, how `DISTINCT` treats
`NULL`, and how it works with more than one column.

## Introduction to the MySQL DISTINCT clause
A query can return duplicate rows. `DISTINCT` in the `SELECT` statement removes them:

```sql
SELECT DISTINCT
    select_list
FROM
    table_name
WHERE 
    search_condition
ORDER BY 
    sort_expression;
```

- Put the column(s) whose distinct values you want after `SELECT DISTINCT`.
- With one column, uniqueness is judged on that column's values alone.
- With two or more columns, uniqueness is judged on the combination of their values.
- **Evaluation order:** MySQL applies `DISTINCT` after `FROM`, `WHERE` and `SELECT`, and before `ORDER BY` (shown as a
  diagram in the source).

## MySQL DISTINCT clause examples
These use the `employees` table (diagram in source).

### Example 1a: Last names without DISTINCT
```sql
SELECT 
    lastname
FROM
    employees
ORDER BY 
    lastname;
```
**Output** (trimmed as in source):
```text
+-----------+
| lastname  |
+-----------+
| Bondur    |
| Bondur    |
| Bott      |
| Bow       |
| Castillo  |
| Firrelli  |
| Firrelli  |
| Fixter    |
....
| Jones     |

| Patterson |
| Patterson |
| Patterson |
| Thompson  |
...
+-----------+
23 rows in set (0.00 sec)
```
Several employees share a last name, for example `Bondur` and `Firrelli`.

### Example 1b: Unique last names with DISTINCT
```sql
SELECT 
    DISTINCT lastname
FROM
    employees
ORDER BY 
    lastname;
```
**Output:**
```text
+-----------+
| lastname  |
+-----------+
| Bondur    |
| Bott      |
| Bow       |
| Castillo  |
| Firrelli  |

...
| Nishi     |
| Patterson |
| Thompson  |
| Tseng     |
| Vanauf    |
+-----------+
19 rows in set (0.01 sec)
```
The duplicates are gone: 23 rows shrink to 19.

## MySQL DISTINCT and NULL values
`DISTINCT` regards all `NULL`s as equal, so if the column contains `NULL`s, only one `NULL` row is kept.

### Example 2: DISTINCT on a column containing NULLs
The `state` column of the `customers` table (diagram in source) has `NULL` values:

```sql
SELECT DISTINCT state
FROM customers;
```
**Output:**
```text
+---------------+
| state         |
+---------------+
| NULL          |
| NV            |
| Victoria      |
| CA            |
| NY            |
| PA            |
...
| Co. Cork      |
| Pretoria      |
| NH            |
| Tokyo         |
+---------------+
19 rows in set (0.00 sec)
```
The result lists each distinct state once, plus a single `NULL`.

## MySQL DISTINCT with multiple columns
With several columns, `DISTINCT` uses the combination of their values to decide whether a row is a duplicate.

### Example 3a: Unique city/state combinations
```sql
SELECT DISTINCT
    state, city
FROM
    customers
WHERE
    state IS NOT NULL
ORDER BY 
    state, 
    city;
```
**Output:**
```text
+---------------+----------------+
| state         | city           |
+---------------+----------------+
| BC            | Tsawassen      |
| BC            | Vancouver      |
| CA            | Brisbane       |
| CA            | Burbank        |
| CA            | Burlingame     |
| CA            | Glendale       |
| CA            | Los Angeles    |
| CA            | Pasadena       |
| CA            | San Diego      |
...
```

### Example 3b: The same query without DISTINCT
```sql
SELECT 
    state, city
FROM
    customers
WHERE
    state IS NOT NULL
ORDER BY 
    state , 
    city;
```
**Output:**
```text
+---------------+----------------+
| state         | city           |
+---------------+----------------+
| BC            | Tsawassen      |
| BC            | Vancouver      |
| CA            | Brisbane       |
| CA            | Burbank        |
..
| CA            | San Francisco  |
| CA            | San Francisco  |
...
| MA            | Boston         |
| MA            | Boston         |
| MA            | Brickhaven     |
| MA            | Brickhaven     |
| MA            | Brickhaven     |
...
| NY            | NYC            |
| NY            | NYC            |
| NY            | NYC            |
| NY            | NYC            |
| NY            | NYC            |
...
```
Without `DISTINCT`, repeated state/city pairs (e.g. `CA / San Francisco`, `MA / Boston`, `NY / NYC`) appear multiple
times.

## Key takeaways
- `SELECT DISTINCT` removes duplicate rows from a result set.
- All `NULL`s count as one value for `DISTINCT`.
- With multiple columns, uniqueness is based on the combination of values.
