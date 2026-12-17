# MySQL Row Count: How to Get Row Count in MySQL

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-basics/mysql-row-count/ |
| **Category** | MySQL Basics › Advanced techniques |
| **Sample database** | classicmodels |
| **MySQL version notes** | The CTE variant requires MySQL 8.0+ |

## Overview
Several ways to find how many rows tables contain: `COUNT(*)` on one table, `UNION` across a few tables, a dynamically built query covering every table in a database, and a quick (approximate) lookup in `information_schema`.

## Getting MySQL row count of a single table
```sql
SELECT 
    COUNT(*)
FROM
    table_name;
```

### Example 1: Rows in customers
```sql
SELECT 
    COUNT(*)
FROM
    customers;
```

**Output:**
```text
+----------+
| COUNT(*) |
+----------+
|      122 |
+----------+
1 row in set (0.01 sec)
```

## Getting MySQL row count of two or more tables
Combine one `COUNT(*)` query per table with `UNION`.

### Example 2: customers and orders together
```sql
SELECT 
    'customers' tablename, 
     COUNT(*) rows
FROM
    customers 
UNION 
SELECT 
    'orders' tablename, 
     COUNT(*) rows
FROM
    orders;
```

**Output:**
```text
+-----------+------+
| tablename | rows |
+-----------+------+
| customers |  122 |
| orders    |  326 |
+-----------+------+
2 rows in set (0.01 sec)
```

## Getting MySQL row count of all tables in a specific database
Approach for a database such as `classicmodels`:
1. Get the names of all its tables.
2. Build one SQL string with a `SELECT COUNT(*) FROM table_name` per table, joined with `UNION`.
3. Run that string as a prepared statement.

### Example 3: Count every table in classicmodels
Step 1. List the base tables from `information_schema`:

```sql
SELECT 
    table_name
FROM
    information_schema.tables
WHERE
    table_schema = 'classicmodels'
        AND table_type = 'BASE TABLE';
```

**Output:**
```text
+--------------+
| TABLE_NAME   |
+--------------+
| customers    |
| employees    |
| offices      |
| orderdetails |
| orders       |
| payments     |
| productlines |
| products     |
+--------------+
8 rows in set (0.02 sec)
```

Step 2. Build the SQL text with `GROUP_CONCAT` and `CONCAT`. Here `table_list` stands for the table names returned by step 1:

```sql
SELECT 
    CONCAT(GROUP_CONCAT(CONCAT('SELECT \'',
                        table_name,
                        '\' table_name,COUNT(*) rows FROM ',
                        table_name)
                SEPARATOR ' UNION '),
            ' ORDER BY table_name')
INTO @sql 
FROM
    table_list;
```

In practice, plug the step-1 query in as a derived table; the result is the SQL statement stored as a string in `@sql`:

```sql
SELECT 
    CONCAT(GROUP_CONCAT(CONCAT('SELECT \'',
                        table_name,
                        '\' table_name,COUNT(*) rows FROM ',
                        table_name)
                SEPARATOR ' UNION '),
            ' ORDER BY table_name')
INTO @sql 
FROM
    (SELECT 
        table_name
    FROM
        information_schema.tables
    WHERE
        table_schema = 'classicmodels'
            AND table_type = 'BASE TABLE') table_list
```

**Version note:** on MySQL 8.0+ a CTE can replace the derived table:

```sql
WITH table_list AS (
SELECT
    table_name
  FROM information_schema.tables 
  WHERE table_schema = 'classicmodels' AND
        table_type = 'BASE TABLE'
) 
SELECT CONCAT(
            GROUP_CONCAT(CONCAT("SELECT '",table_name,"' table_name,COUNT(*) rows FROM ",table_name) SEPARATOR " UNION "),
            ' ORDER BY table_name'
        )
INTO @sql
FROM table_list; 
```

Step 3. Execute the generated statement:

```sql
PREPARE s FROM  @sql;
EXECUTE s;
DEALLOCATE PREPARE s;
```

The source shows the result as a screenshot: one row per `classicmodels` table with its row count.

## Getting MySQL row count of all tables in a database with one query

### Example 4: Read table_rows from information_schema
```sql
SELECT 
    table_name, 
    table_rows
FROM
    information_schema.tables
WHERE
    table_schema = 'classicmodels'
ORDER BY table_name;
```

The source shows the result as a screenshot: each table name with its `table_rows` value.

- This is fast but not always accurate, because the statistics in `information_schema` are not kept in sync with the actual row counts.
- To refresh them, run `ANALYZE TABLE` on the tables first:

```sql
ANALYZE TABLE table_name, ...;
```

## Key takeaways
- `SELECT COUNT(*)` gives the exact row count of a table.
- `UNION` combines counts from several tables in one result.
- A prepared statement built from `information_schema.tables` can count every table in a database.
- `information_schema.tables.table_rows` is a quick estimate; run `ANALYZE TABLE` to improve it.

## Additional explanation (not from source)
- `ROWS` became a reserved word in MySQL 8.0.2 (window functions), so the alias `rows` used above causes a syntax error on MySQL 8.0. Quote it (`` `rows` ``) or choose another alias such as `row_count`.
- On MySQL 8.0, `information_schema.tables` statistics are cached; setting `information_schema_stats_expiry = 0` makes them refresh immediately.
