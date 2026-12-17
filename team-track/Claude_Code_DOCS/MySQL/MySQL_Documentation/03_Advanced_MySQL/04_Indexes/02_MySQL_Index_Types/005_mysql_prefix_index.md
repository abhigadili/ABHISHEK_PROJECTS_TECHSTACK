# MySQL Prefix Index

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-index/mysql-prefix-index/ |
| **Category** | MySQL Indexes › MySQL Index Types |
| **Sample database** | classicmodels (`products`) |
| **MySQL version notes** | Prefix length limits depend on storage engine / row format (see below) |

## Overview
A prefix index indexes only the first part of a string column's values. It saves space and write cost
compared with indexing the whole string, while still speeding up searches.

## Introduction to MySQL Prefix Index
- A secondary index keeps a copy of the column values in its own structure (e.g. B-Tree or Hash).
- For long string columns that copy can take a lot of disk space and slow `INSERT`s.
- MySQL lets you index just the leading part of the value with a column prefix key part:

```sql
column_name(length)
```

In `CREATE TABLE`:

```sql
CREATE TABLE table_name(
    column_list,
    INDEX(column_name(length))
);
```

On an existing table:

```sql
CREATE INDEX index_name
ON table_name(column_name(length));
```

Rules:

- `length` counts **characters** for non-binary string types (`CHAR`, `VARCHAR`, `TEXT`) and **bytes** for
  binary types (`BINARY`, `VARBINARY`, `BLOB`).
- A prefix is optional for `CHAR`, `VARCHAR`, `BINARY` and `VARBINARY`, but **required** when indexing
  `BLOB` and `TEXT` columns.
- Whether prefixes are supported, and how long they may be, depends on the storage engine:
  - InnoDB with `REDUNDANT` or `COMPACT` row format: up to 767 bytes.
  - InnoDB with `DYNAMIC` or `COMPRESSED` row format: up to 3,072 bytes.
  - MyISAM: up to 1,000 bytes.

## MySQL prefix index example
The example uses `products` (structure shown as a diagram in the source).

### Example 1: Query without an index
Find products whose names start with `1970`:

```sql
SELECT 
    productName, 
    buyPrice, 
    msrp
FROM
    products
WHERE
    productName LIKE '1970%';
```

There is no index on `productName`, so the optimizer has to scan every row, as `EXPLAIN` shows:

```sql
EXPLAIN SELECT 
    productName, 
    buyPrice, 
    msrp
FROM
    products
WHERE
    productName LIKE '1970%';
```
The source shows the plan as a screenshot indicating a full table scan (no key used).

### Choosing the prefix length
If you search by product name often, an index on `productName` pays off. The column holds up to 70
characters, so a prefix index is a good fit. To pick a length, look at the data and aim for a prefix that
keeps the values as unique as possible:

Step 1 – count the rows:

```sql
SELECT
   COUNT(*)
FROM
   products;
```

Step 2 – try different prefix lengths and count distinct prefixes until uniqueness is acceptable:

```sql
SELECT
   COUNT(DISTINCT LEFT(productName, 20)) unique_rows
FROM
   products;
```
The source's screenshot shows that the number of distinct 20-character prefixes equals the row count, so
a prefix of 20 makes every product name unique and is a good choice.

### Example 2: Create the prefix index and re-check
```sql
CREATE INDEX idx_productname 
ON products(productName(20));
```

```sql
EXPLAIN SELECT 
    productName, 
    buyPrice, 
    msrp
FROM
    products
WHERE
    productName LIKE '1970%';
```
The source's screenshot shows the optimizer now using `idx_productname`, which is far more efficient than
the earlier full scan.

## Key takeaways
- Use `column_name(length)` to index only the leading part of a string column.
- Prefixes are mandatory for `BLOB`/`TEXT` indexes and limited in length by engine and row format.
- Choose the length by testing how many distinct prefixes exist compared to the total row count.
