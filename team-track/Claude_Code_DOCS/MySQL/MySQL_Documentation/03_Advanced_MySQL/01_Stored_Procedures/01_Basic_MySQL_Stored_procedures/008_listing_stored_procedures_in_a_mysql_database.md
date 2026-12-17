# Listing Stored Procedures

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-stored-procedure/listing-stored-procedures-in-a-mysql-database/ |
| **Category** | MySQL Stored Procedures › Basic MySQL Stored procedures |
| **Sample database** | classicmodels |
| **MySQL version notes** | None stated in source |

## Overview
This tutorial shows three ways to list the stored procedures on a MySQL server: the `SHOW PROCEDURE STATUS`
statement, the `information_schema.routines` data-dictionary table, and MySQL Workbench.

## Listing stored procedures using SHOW PROCEDURE STATUS statement
```sql
SHOW PROCEDURE STATUS [LIKE 'pattern' | WHERE search_condition]
```
The statement returns every characteristic of the stored procedures, including their names, but only for the
procedures you have privileges to access.

### Example 1: All procedures on the server
```sql
SHOW PROCEDURE STATUS;
```
The source shows part of the output as a screenshot (one row per procedure, with columns such as database, name,
type, definer and dates).

### Example 2: Procedures in one database
Filter with `WHERE`:

```sql
SHOW PROCEDURE STATUS 
WHERE search_condition;
```

For instance, all procedures in `classicmodels`:

```sql
SHOW PROCEDURE STATUS WHERE db = 'classicmodels';
```

### Example 3: Procedures whose names contain a word
Use `LIKE`:

```sql
SHOW PROCEDURE STATUS LIKE '%pattern%'
```

All procedures whose names contain `Order`:

```sql
SHOW PROCEDURE STATUS LIKE '%Order%'
```
Shown as a screenshot in the source.

## Listing stored procedures using the data dictionary
The `routines` table in the `information_schema` database holds information about all stored procedures and
stored functions in every database on the server.

Template for the procedures of one database:

```sql
SELECT 
    routine_name
FROM
    information_schema.routines
WHERE
    routine_type = 'PROCEDURE'
        AND routine_schema = '<database_name>';
```

### Example 4: Procedures in `classicmodels`
```sql
SELECT 
    routine_name
FROM
    information_schema.routines
WHERE
    routine_type = 'PROCEDURE'
        AND routine_schema = 'classicmodels';
```
The source shows the result (a list of procedure names) as a screenshot.

## Showing stored procedures using MySQL Workbench
1. Open the database whose procedures you want to see.
2. Expand its **Stored Procedures** node to see the procedures that belong to that database (screenshot in the
   source).

## Key takeaways
- `SHOW PROCEDURE STATUS`, optionally with `WHERE db = '...'` or `LIKE '%...%'`, lists stored procedures you can
  access.
- Querying `information_schema.routines` with `routine_type = 'PROCEDURE'` lists procedure names per schema.
- MySQL Workbench shows them under the **Stored Procedures** node.
