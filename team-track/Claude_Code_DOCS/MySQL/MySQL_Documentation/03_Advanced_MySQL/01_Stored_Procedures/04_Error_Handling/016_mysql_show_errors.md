# MySQL SHOW ERRORS

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-stored-procedure/mysql-show-errors/ |
| **Category** | MySQL Stored Procedures › Error Handling |
| **Sample database** | classicmodels (`products`) |
| **MySQL version notes** | None stated in source |

## Overview
`SHOW ERRORS` displays error details for the most recently executed statement or stored procedure. It is the errors-only counterpart of `SHOW WARNINGS`: warnings and notes are left out.

## Introduction to the MySQL SHOW ERRORS statement
Basic syntax:
```sql
SHOW ERRORS;
```
Limit how many errors are returned (`LIMIT` means the same as in `SELECT`):
```sql
SHOW ERRORS [LIMIT [offset,] row_count];
```
Get the total number of errors:
```sql
SHOW COUNT(*) ERRORS;
```
Or read the `@@error_count` system variable:
```sql
SELECT @@error_count;
```

## MySQL SHOW ERRORS statement example
The demo uses the `products` table of the sample database (its structure is shown as a diagram image in the source).

Query a column that does not exist:
```sql
SELECT id FROM products;
```
MySQL fails because `products` has no `id` column:
```text
ERROR 1054 (42S22): Unknown column 'id' in 'field list'
```
Reading the message:
- `ERROR` – marks it as an error message.
- `1054` – the numeric MySQL error code.
- `42S22` – the five-character alphanumeric SQLSTATE code describing the outcome of the last statement.
- `Unknown column 'id' in 'field list'` – the descriptive message.

Display the error:
```sql
SHOW ERRORS;
```
**Output:**
```text
+-------+------+-------------------------------------+
| Level | Code | Message                             |
+-------+------+-------------------------------------+
| Error | 1054 | Unknown column 'id' in 'field list' |
+-------+------+-------------------------------------+
1 row in set (0.00 sec)
```

Check the error count through the variable:
```sql
SELECT @@error_count;
```
**Output:**
```text
+-----------------------+
| @@session.error_count |
+-----------------------+
|                     0 |
+-----------------------+
1 row in set (0.00 sec)
```

> **Added note (not from source):** The count shows `0` here because it was taken after `SHOW ERRORS` ran successfully, which reset the diagnostics. Run `SELECT @@error_count;` (or `SHOW COUNT(*) ERRORS;`) directly after the failing statement to see `1`.

## Key takeaways
- `SHOW ERRORS` lists the errors produced by the most recently executed statement.
- Use `LIMIT` to restrict the list, and `SHOW COUNT(*) ERRORS` or `@@error_count` to count them.
