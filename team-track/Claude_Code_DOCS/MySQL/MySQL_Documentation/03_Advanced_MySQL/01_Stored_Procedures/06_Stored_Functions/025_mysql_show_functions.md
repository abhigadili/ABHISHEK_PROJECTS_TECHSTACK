# Listing Stored Functions

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-stored-procedure/mysql-show-functions/ |
| **Category** | MySQL Stored Procedures › Stored Functions |
| **Sample database** | classicmodels |
| **MySQL version notes** | None stated in source |

## Overview
This tutorial shows three ways to list stored functions: the `SHOW FUNCTION STATUS` statement, a query on the data dictionary (`information_schema.routines`), and the MySQL Workbench navigator.

## Listing stored functions with SHOW FUNCTION STATUS
`SHOW FUNCTION STATUS` is the stored-function equivalent of `SHOW PROCEDURE STATUS`.

Syntax:
```sql
SHOW FUNCTION STATUS 
[LIKE 'pattern' | WHERE search_condition];
```
It returns every characteristic of the stored functions. To list all stored functions on the server:
```sql
SHOW FUNCTION STATUS;
```
- Only functions you have privileges to access are shown.

### Filtering by database with WHERE
```sql
SHOW FUNCTION STATUS 
WHERE search_condition;
```
Example – all stored functions in `classicmodels`:
```sql
SHOW FUNCTION STATUS 
WHERE db = 'classicmodels';
```

### Filtering by name with LIKE
```sql
SHOW FUNCTION STATUS 
LIKE '%pattern%';
```
Example – functions whose names contain `Customer`:
```sql
SHOW FUNCTION STATUS LIKE '%Customer%';
```

## Listing stored functions using the data dictionary
The `routines` table in the data dictionary (`information_schema`) describes the stored functions of every database on the server.

Find all functions in one database:
```sql
SELECT 
    routine_name
FROM
    information_schema.routines
WHERE
    routine_type = 'FUNCTION'
        AND routine_schema = '<database_name>';
```
Example for `classicmodels`:
```sql
SELECT 
    routine_name
FROM
    information_schema.routines
WHERE
    routine_type = 'FUNCTION'
        AND routine_schema = 'classicmodels';
```

## Showing stored functions using MySQL Workbench
1. Connect to the database whose functions you want to see.
2. Expand the **Functions** node; it lists the functions belonging to that database (shown as a screenshot in the source).

## Key takeaways
- `SHOW FUNCTION STATUS` (with `WHERE` or `LIKE`) and queries on `information_schema.routines` both list stored functions in a database; MySQL Workbench shows them in its Functions node.
