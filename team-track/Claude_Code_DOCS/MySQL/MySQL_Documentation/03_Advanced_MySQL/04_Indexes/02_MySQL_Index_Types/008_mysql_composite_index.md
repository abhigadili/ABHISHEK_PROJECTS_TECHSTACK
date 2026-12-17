# MySQL Composite Index

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-index/mysql-composite-index/ |
| **Category** | MySQL Indexes › MySQL Index Types |
| **Sample database** | classicmodels (`employees`) |
| **MySQL version notes** | None stated in source |

## Overview
A composite (multiple-column) index covers several columns. The tutorial explains the leftmost-prefix rule
that decides which queries can use it, and demonstrates it on `employees`.

## Introduction to MySQL Composite Index
- A composite index is built over more than one column; MySQL allows up to 16 columns in one.
- It is also called a **multiple-column index**.
- The optimizer can use it for queries that test all of its columns, or the first column, or the first two
  columns, and so on.
- With the columns in the right order, one composite index can speed up many queries on that table.

Defined in `CREATE TABLE` (index on `c2`, `c3`, `c4`):

```sql
CREATE TABLE table_name (
    c1 data_type PRIMARY KEY,
    c2 data_type,
    c3 data_type,
    c4 data_type,
    INDEX index_name (c2,c3,c4)
);
```

Added to an existing table:

```sql
CREATE INDEX index_name 
ON table_name(c2,c3,c4);
```

### The leftmost-prefix rule
An index on `(c1,c2,c3)` supports indexed searches on these combinations:

```sql
(c1)
(c1,c2)
(c1,c2,c3)
```

For example, all of these can use it:

```sql
SELECT
    *
FROM
    table_name
WHERE
    c1 = v1;


SELECT
    *
FROM
    table_name
WHERE
    c1 = v1 AND 
    c2 = v2;


SELECT  
    *
FROM
    table_name
WHERE
    c1 = v1 AND 
    c2 = v2 AND 
    c3 = v3;
```

If the columns tested are not a leftmost prefix of the index, the index can't be used for lookups — the
source gives this as an example:

```sql
SELECT
    *
FROM
    table_name
WHERE
    c1 = v1 AND 
    c3 = v3;
```

> **Added note (not from source):** in practice MySQL can still use the `c1` part of the index for this
> query (since `c1` is a leftmost prefix) and then filter on `c3`; what it cannot do is use the index to
> look up `c3` directly, because `c2` is skipped.

## MySQL composite index example
Uses the `employees` table (diagram in the source).

```sql
CREATE INDEX name 
ON employees(lastName, firstName);
```

The `name` index helps queries that give a `lastName` (the leftmost column) and queries that give both
`lastName` and `firstName`.

### Example 1: Filter on last name only
```sql
SELECT 
    firstName, 
    lastName, 
    email
FROM
    employees
WHERE
    lastName = 'Patterson';
```
`lastName` is the leftmost prefix, so the index is used. Verify:

```sql
EXPLAIN SELECT 
    firstName, 
    lastName, 
    email
FROM
    employees
WHERE
    lastName = 'Patterson';
```
The source's screenshot shows `name` as the key used.

### Example 2: Last name and first name
```sql
SELECT 
    firstName, 
    lastName, 
    email
FROM
    employees
WHERE
    lastName = 'Patterson' AND
    firstName = 'Steve';
```

```sql
EXPLAIN SELECT 
    firstName, 
    lastName, 
    email
FROM
    employees
WHERE
    lastName = 'Patterson' AND
    firstName = 'Steve';
```
Both indexed columns are used for the lookup; the screenshot shows the `name` index.

### Example 3: Last name and one of two first names
```sql
SELECT 
    firstName, 
    lastName, 
    email
FROM
    employees
WHERE
    lastName = 'Patterson' AND
    (firstName = 'Steve' OR 
    firstName = 'Mary');
```

```sql
EXPLAIN SELECT 
    firstName, 
    lastName, 
    email
FROM
    employees
WHERE
    lastName = 'Patterson' AND
    (firstName = 'Steve' OR 
    firstName = 'Mary');
```
Like Example 2, both columns drive the lookup; the screenshot shows the `name` index in use.

### Example 4: Queries that cannot use the index
Only `firstName`, which is not the leftmost column:

```sql
SELECT 
    firstName, 
    lastName, 
    email
FROM
    employees
WHERE
    firstName = 'Leslie';
```

Either column joined with `OR` (rows may match on `firstName` alone):

```sql
SELECT 
    firstName, 
    lastName, 
    email
FROM
    employees
WHERE
    firstName = 'Anthony' OR
    lastName = 'Steve';
```

## Key takeaways
- A composite index spans more than one column.
- Create one when queries filter or sort on several columns together.
- Column order matters: only leftmost prefixes of the index can be used for lookups.
- Used well, composite indexes can greatly speed up filtering and sorting on the indexed columns.
