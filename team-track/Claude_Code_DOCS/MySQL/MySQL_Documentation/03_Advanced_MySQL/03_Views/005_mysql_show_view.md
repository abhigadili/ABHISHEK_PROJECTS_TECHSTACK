# MySQL Show View

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-views/mysql-show-view/ |
| **Category** | MySQL Views |
| **Sample database** | classicmodels; also the built-in `sys` database |
| **MySQL version notes** | None stated in source |

## Overview
This tutorial lists two ways to find the views in a MySQL database: the `SHOW FULL TABLES` statement and
the `information_schema.tables` data-dictionary table. (To see the statement that defines a view, the
source points to the separate `SHOW CREATE VIEW` tutorial.)

## Using SHOW FULL TABLES
MySQL stores views alongside tables and marks them with the table type `'VIEW'`. `SHOW FULL TABLES` lists
both kinds, so you filter on the type to get only views in the current database:

```sql
SHOW FULL TABLES 
WHERE table_type = 'VIEW';
```

To look in a different database, name it after `FROM` or `IN`:

```sql
SHOW FULL TABLES
[{FROM | IN } database_name]
WHERE table_type = 'VIEW';
```

### Example 1: Views in the `sys` database
```sql
SHOW FULL TABLES IN sys 
WHERE table_type='VIEW';
```
The source shows the output as a screenshot: a list of `sys` view names with `Table_type` = `VIEW`.

### Pattern matching with LIKE
```sql
SHOW FULL TABLES
[{FROM | IN } database_name]
LIKE pattern;
```

### Example 2: `sys` views whose names start with `waits`
```sql
SHOW FULL TABLES 
FROM sys
LIKE 'waits%';
```
The source shows the result as a screenshot listing the matching `waits...` views.

Note: `SHOW TABLES` only lists views you have privileges to access.

## Using the INFORMATION_SCHEMA database
`information_schema` exposes database metadata (databases, tables, column data types, privileges, …). It is
also called the database dictionary or system catalog. Views appear in its `tables` table:

```sql
SELECT * 
FROM information_schema.tables;
```
The source shows a partial output as a screenshot.

Columns that matter for views:

- `table_schema` – the database the view (or table) belongs to.
- `table_name` – the name of the view (or table).
- `table_type` – `BASE TABLE` for a table, `VIEW` for a view, `SYSTEM VIEW` for an `INFORMATION_SCHEMA`
  table.

### Example 3: All views in `classicmodels`
```sql
SELECT 
    table_name view_name
FROM 
    information_schema.tables 
WHERE 
    table_type   = 'VIEW' AND 
    table_schema = 'classicmodels';
```

### Example 4: Views whose names start with `customer`
```sql
SELECT 
    table_name view_name
FROM 
    information_schema.tables 
WHERE 
    table_type   = 'VIEW' AND 
    table_schema = 'classicmodels' AND
    table_name   LIKE 'customer%';
```
No output is shown in the source for Examples 3 and 4.

## Key takeaways
- `SHOW FULL TABLES` filtered on table type `VIEW` lists views in the current database.
- Add `FROM` (or `IN`) to target a specific database.
- Add `LIKE` to match view names against a pattern.
- Querying `information_schema.tables` is an alternative way to list views.

(The source summary writes "`SHOW FULL TABLE`" and "`type_type`"; the correct forms are `SHOW FULL TABLES`
and `table_type`.)
