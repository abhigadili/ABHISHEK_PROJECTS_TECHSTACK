# MySQL SHOW INDEXES

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-index/mysql-show-indexes/ |
| **Category** | MySQL Indexes › Creating and Managing MySQL indexes |
| **Sample database** | none (own demo table `contacts`) |
| **MySQL version notes** | None stated in source |

## Overview
`SHOW INDEXES` returns information about the indexes defined on a table. The result can also be filtered
with a `WHERE` clause.

## Introduction to MySQL SHOW INDEXES command
Basic form — indexes of a table in the current database:

```sql
SHOW INDEXES FROM table_name;
```

If no database is selected, or the table lives in another database, name the database:

```sql
SHOW INDEXES FROM table_name 
IN database_name;
```

Equivalent form using a qualified name:

```sql
SHOW INDEXES FROM database_name.table_name;
```

Synonyms: `INDEX` and `KEYS` can replace `INDEXES`, and `IN` can replace `FROM`. For example:

```sql
SHOW INDEX IN table_name 
FROM database_name;
```

```sql
SHOW KEYS FROM tablename
IN databasename;
```

## Columns returned by SHOW INDEXES
- **table** – the table name.
- **non_unique** – `1` if the index allows duplicates, `0` if not.
- **key_name** – the index name; the primary key index is always `PRIMARY`.
- **seq_in_index** – position of the column within the index, starting at 1.
- **column_name** – the column name.
- **collation** – how the column is sorted in the index: `A` = ascending, descending (the source writes
  `B`; MySQL actually shows `D`), or `NULL` = not sorted.
- **cardinality** – an estimate of the number of unique values in the index. Higher cardinality makes it
  more likely the optimizer will use the index for lookups.
- **sub_part** – the index prefix: `NULL` if the whole column is indexed, otherwise the number of indexed
  characters for a partially indexed column.
- **packed** – how the key is packed; `NULL` if it is not (the source writes "NUL").
- **null** – `YES` if the column can contain `NULL` values, blank otherwise.
- **index_type** – the index method, e.g. `BTREE`, `HASH`, `RTREE`, `FULLTEXT`.
- **comment** – index information that has no dedicated column of its own.
- **index_comment** – the comment given via the `COMMENT` attribute when the index was created.
- **visible** – `YES` if the optimizer can see the index, `NO` if it is invisible.
- **expression** – for a functional key part (an expression instead of a column or prefix), the expression;
  in that case `column_name` is `NULL`.

## Filter index information
Add a `WHERE` clause using any of the returned columns:

```sql
SHOW INDEXES FROM table_name
WHERE condition;
```

For example, list only invisible indexes:

```sql
SHOW INDEXES FROM table_name
WHERE VISIBLE = 'NO';
```

## MySQL SHOW INDEXES examples

### Example 1: Demo table
```sql
CREATE TABLE contacts(
    contact_id INT AUTO_INCREMENT,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    email VARCHAR(100),
    phone VARCHAR(20),
    PRIMARY KEY(contact_id),
    UNIQUE(email),
    INDEX phone(phone) INVISIBLE,
    INDEX name(first_name, last_name) comment 'By first name and/or last name'
);
```

### Example 2: All indexes of `contacts`
```sql
SHOW INDEXES FROM contacts;
```
The source shows the output as a screenshot: rows for `PRIMARY`, `email`, `phone` (invisible) and the
two-column `name` index (one row per column, with its comment).

### Example 3: Only the invisible indexes
```sql
SHOW INDEXES FROM contacts
WHERE visible = 'NO';
```
The source's screenshot shows just the `phone` index.

## Key takeaways
- `SHOW INDEXES FROM table [IN db]` lists a table's indexes; `INDEX`/`KEYS` and `IN`/`FROM` are synonyms.
- The output describes uniqueness, column order, collation, cardinality, prefix length, type, comments,
  visibility and expressions.
- A `WHERE` clause filters the output on any of those columns.
