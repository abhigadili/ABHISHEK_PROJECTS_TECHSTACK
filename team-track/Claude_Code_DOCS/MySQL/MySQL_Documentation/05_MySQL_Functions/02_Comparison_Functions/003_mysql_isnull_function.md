# MySQL ISNULL Function

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-comparison-functions/mysql-isnull-function/ |
| **Category** | MySQL Comparison Functions |
| **Sample database** | none – own demo table `special_isnull` |
| **MySQL version notes** | None stated in source |

## Overview
`ISNULL` tests whether a value is NULL; the tutorial also covers a special behaviour with zero dates.

## Introduction to MySQL ISNULL function
`ISNULL` takes one argument and returns 1 if it is NULL, 0 if it is not.

Syntax:
```sql
ISNULL(expr)
```

### Example 1: Basic results
```sql
SELECT ISNULL(NULL); -- 1    
SELECT ISNULL(1);  -- 0
SELECT ISNULL(1 + NULL); -- 1;
SELECT ISNULL(1 / 0 ); -- 1;
```
Arithmetic with NULL produces NULL, and division by zero yields NULL in MySQL, so both of the last two return 1.

**Important:** MySQL's `ISNULL` is not the same as SQL Server's `ISNULL`. If you are looking for the MySQL
equivalent of SQL Server's `ISNULL` (replace NULL with a value), use MySQL's `IFNULL` function.

## MySQL ISNULL function & IS NULL operator
`ISNULL` shares some behaviour with the `IS NULL` operator. For instance, with a `DATE` column declared
`NOT NULL`, the special zero date `'0000-00-00'` can be found like this:
```sql
SELECT 
    *
FROM
    table_name
WHERE
    ISNULL(date);
```
MySQL does this deliberately to support ODBC applications, because ODBC cannot handle the special date value
`'0000-00-00'`.

### Example 2: Zero dates are treated as NULL
Step 1 – create the table:
```sql
CREATE TABLE special_isnull (
    start_date DATE NOT NULL
);
```
Step 2 – insert a normal date and a zero date:
```sql
INSERT INTO special_isnull(start_date) 
VALUES('2000-01-01'),
      ('0000-00-00');
```
Step 3 – query with `ISNULL`:
```sql
SELECT 
    *
FROM
    special_isnull
WHERE
    ISNULL(start_date); 
```
**Output:** shown in the source only as a screenshot. One row is returned (the zero-date row), even though you
might expect an empty result since the column is `NOT NULL`.

Negation: for the operator you write `IS NOT NULL`; for the function you write `!ISNULL`.

## Key takeaways
- `ISNULL(expr)` returns 1 for NULL and 0 otherwise.
- It differs from SQL Server's `ISNULL`; use `IFNULL` for that purpose in MySQL.
- On a `NOT NULL` `DATE` column, `ISNULL` matches the zero date `'0000-00-00'` (ODBC compatibility).
- Negate it with `!ISNULL(...)`.

## Additional explanation (not from source)
- With the default `sql_mode` in MySQL 5.7+/8.0 (`NO_ZERO_DATE` + strict mode), inserting `'0000-00-00'` is
  rejected; you may need to relax `sql_mode` in your session to reproduce Example 2.
