# MySQL CREATE INDEX

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-index/mysql-create-index/ |
| **Category** | MySQL Indexes › Creating and Managing MySQL indexes |
| **Sample database** | classicmodels (`employees`); own demo tables `phonebooks`, `t` |
| **MySQL version notes** | None stated in source |

## Overview
This tutorial introduces database indexes and the `CREATE INDEX` statement for adding an index to a table.

## The phone book analogy
- Looking up "Bob Cat" in a phone book is quick because names are sorted: you jump to the page for the last
  name `Cat`, then find `Bob`.
- If the book were unsorted, you would have to read every entry on every page until you found him. Reading
  entries one after another like this is **sequential searching**.

The equivalent table lookup:

```sql
SELECT
    phone_number
FROM 
    phonebooks
WHERE 
    first_name = 'Bob' AND 
    last_name = 'Cat';
```

The query is simple, but without an index the database must scan rows until it finds the match. With
millions of rows, that can take a long time.

## Introduction to Database Indexes
- An **index** is a data structure (for example a B-Tree) that speeds up reads from a table, at the price
  of extra writes and storage needed to keep it up to date.
- The query optimizer can use an index to find rows without reading every row.
- When a table has a primary key or unique key, MySQL automatically creates a special index called
  `PRIMARY`, known as the **clustered index**.
- `PRIMARY` is special because it is stored together with the table data, and it determines the physical
  order of rows.
- Every other index is a **secondary** (non-clustered) index.

> **Added note (not from source):** strictly, InnoDB uses the primary key as the clustered index; only if
> there is no primary key does it fall back to the first suitable `UNIQUE NOT NULL` index. The index named
> `PRIMARY` always refers to the primary key.

## MySQL CREATE INDEX statement
Indexes are usually defined when the table is created. This table gets an index over `c2` and `c3`:

```sql
CREATE TABLE t(
   c1 INT PRIMARY KEY,
   c2 INT NOT NULL,
   c3 INT NOT NULL,
   c4 VARCHAR(10),
   INDEX (c2,c3) 
);
```

To add an index later, use `CREATE INDEX`, giving the index name, the table, and the column list:

```sql
CREATE INDEX index_name 
ON table_name (column_list)
```

For example, an index on `c4`:

```sql
CREATE INDEX idx_c4 ON t(c4);
```

If no index type is given, MySQL builds a B-Tree index. Allowed index types depend on the storage engine:

| Storage Engine | Allowed Index Types |
|---|---|
| InnoDB | BTREE |
| MyISAM | BTREE |
| MEMORY/HEAP | HASH, BTREE |

The form above is a simplified version of `CREATE INDEX`; further options are covered in later tutorials.

## MySQL CREATE INDEX example

### Example 1: Query without an index
```sql
SELECT 
    employeeNumber, 
    lastName, 
    firstName
FROM
    employees
WHERE
    jobTitle = 'Sales Rep';
```
The source shows the result as a screenshot: 17 rows, i.e. 17 employees are Sales Reps.

Prefixing the query with `EXPLAIN` shows how MySQL executes it. The source's screenshot of that plan shows
a full table scan over all 23 rows of `employees`.

### Example 2: Add an index on `jobTitle` and re-check the plan
```sql
CREATE INDEX jobTitle 
ON employees(jobTitle);
```

```sql
EXPLAIN SELECT 
    employeeNumber, 
    lastName, 
    firstName
FROM
    employees
WHERE
    jobTitle = 'Sales Rep';
```
The source's screenshot shows the `key` column set to `jobTitle` and only 17 rows examined: MySQL used the
index instead of scanning the whole table.

### Example 3: List a table's indexes
```sql
SHOW INDEXES FROM employees;
```
The source shows the output as a screenshot listing the indexes of `employees`, including the new
`jobTitle` index.

## Key takeaways
- An index makes reads faster but adds overhead to writes (and storage).
- `CREATE INDEX` adds a new index to a table.
