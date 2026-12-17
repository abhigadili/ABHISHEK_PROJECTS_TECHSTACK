# MySQL Invisible Index

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-index/mysql-invisible-index/ |
| **Category** | MySQL Indexes › MySQL Index Types |
| **Sample database** | classicmodels (`employees`); own demo table `discounts` |
| **MySQL version notes** | None stated in source |

## Overview
An invisible index is hidden from the query optimizer but still maintained by MySQL. The tutorial shows how
to create one, how to toggle visibility, and the restrictions around primary keys.

## Introduction to MySQL invisible index
- Marking an index invisible makes it unavailable to the optimizer. MySQL nevertheless keeps it current as
  the indexed data changes.
- Indexes are visible by default. You make one invisible either when you create it or later with
  `ALTER TABLE`, using the `VISIBLE` / `INVISIBLE` keywords.

Create an invisible index:

```sql
CREATE INDEX index_name
ON table_name( c1, c2, ...) INVISIBLE;
```

- Give the index name after `CREATE INDEX`.
- Give the table and its column list; `INVISIBLE` marks the new index as hidden.

### Example 1: Invisible index on `employees.extension`
```sql
CREATE INDEX extension 
ON employees(extension) INVISIBLE;
```

Change the visibility of an existing index:

```sql
ALTER TABLE table_name
ALTER INDEX index_name [VISIBLE | INVISIBLE];
```

### Example 2: Make `extension` visible
```sql
ALTER TABLE employees
ALTER INDEX extension VISIBLE; 
```

### Example 3: Check visibility
Query `information_schema.statistics`:

```sql
SELECT 
    index_name, 
    is_visible
FROM
    information_schema.statistics
WHERE
    table_schema = 'classicmodels'
        AND table_name = 'employees';
```
The source shows the output as a screenshot listing each index of `employees` with its `is_visible` value.

`SHOW INDEXES` also shows every index of a table (including its visibility):

```sql
SHOW INDEXES FROM employees;
```

### Why use invisible indexes?
Since the optimizer ignores them, their main use is testing: make an index invisible to see whether
performance suffers without it, and make it visible again if it does — without having to drop and rebuild
the index.

## MySQL invisible index and primary key
- The primary key's index can never be invisible; trying raises an error.
- An *implicit* primary key can't be invisible either. If a table has no primary key but has a `UNIQUE`
  index on a `NOT NULL` column, MySQL treats that column as the primary key and refuses to hide its index.

### Example 4: Implicit primary key
```sql
CREATE TABLE discounts (
    discount_id INT NOT NULL,
    name VARCHAR(50) NOT NULL,
    valid_from DATE NOT NULL,
    valid_to DATE NOT NULL,
    amount DEC(5 , 2 ) NOT NULL DEFAULT 0,
    UNIQUE discount_id(discount_id)
);
```

```sql
ALTER TABLE discounts
ALTER INDEX discount_id INVISIBLE;
```
**Output:**
```text
Error Code: 3522. A primary key index cannot be invisible   
```

## MySQL invisible index system variables
Whether the optimizer may use invisible indexes is controlled by the `use_invisible_indexes` flag of the
`optimizer_switch` system variable. It is `off` by default. View the current setting with:

```sql
SELECT @@optimizer_switch;
```

## Key takeaways
- Invisible indexes are maintained but ignored by the optimizer.
- Create them with `... INVISIBLE`; toggle with `ALTER TABLE ... ALTER INDEX ... VISIBLE | INVISIBLE`.
- Primary key indexes (explicit or implicit) cannot be invisible.
- `optimizer_switch`'s `use_invisible_indexes` flag (off by default) governs their use.

## Additional explanation (not from source)
- Invisible indexes were introduced in MySQL 8.0.
- To test with invisible indexes enabled for your session only:
  `SET SESSION optimizer_switch = 'use_invisible_indexes=on';`
