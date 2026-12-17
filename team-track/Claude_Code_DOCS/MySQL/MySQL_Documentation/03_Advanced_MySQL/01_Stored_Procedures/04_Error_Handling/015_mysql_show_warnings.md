# MySQL SHOW WARNINGS

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-stored-procedure/mysql-show-warnings/ |
| **Category** | MySQL Stored Procedures › Error Handling |
| **Sample database** | classicmodels (session context only; no tables queried) |
| **MySQL version notes** | None stated in source |

## Overview
After a statement produces errors, warnings or notes, `SHOW WARNINGS` lists the details of those messages. This tutorial covers the basic statement, limiting and counting the messages, and the `max_error_count` variable that caps how many messages are kept.

## Introduction to the MySQL SHOW WARNINGS statement
Basic syntax:
```sql
SHOW WARNINGS;
```

### Example 1: Warning from dropping a missing table
Dropping a table `abc` that does not exist:
```sql
DROP TABLE IF EXISTS abc;
```
MySQL reports success but mentions a warning:
```text
Query OK, 0 rows affected, 1 warning (0.01 sec)
```
Show the warning:
```sql
SHOW WARNINGS;
```
**Output:**
```text
+-------+------+-----------------------------------+
| Level | Code | Message                           |
+-------+------+-----------------------------------+
| Note  | 1051 | Unknown table 'classicmodels.abc' |
+-------+------+-----------------------------------+
1 row in set (0.00 sec)
```
The result has three columns:
- `Level` – the severity, for example Note or Error (the examples below also show Warning).
- `Code` – the numeric MySQL error code.
- `Message` – the full text of the warning or error.

Here the note says that table `abc` is not present in the `classicmodels` database.

### Limiting and counting the messages
To restrict how many conditions (errors, warnings, notes) are returned, add `LIMIT`, which works just like it does in `SELECT`:
```sql
SHOW WARNINGS [LIMIT [offset,] row_count]
```
To get the total number of errors and warnings, use the `COUNT(*)` form:
```sql
SHOW COUNT(*) WARNINGS;
```
The same number is available in the `@@warning_count` system variable:
```sql
SELECT @@warning_count;
```

## MySQL SHOW WARNINGS statement example

### Example 2: Invalid dates passed to DATE_SUB()
```sql
SELECT 
    DATE_SUB('2017-02-29', INTERVAL - 1 DAY) d1,
    DATE_SUB('2017-12-32', INTERVAL + 2 DAY) d2,
    DATE_SUB('2017-15-03', INTERVAL + 5 DAY) d3;
```
**Output:**
```text
+------+------+------+
| d1   | d2   | d3   |
+------+------+------+
| NULL | NULL | NULL |
+------+------+------+
1 row in set, 3 warnings (0.00 sec)
```
All three dates are invalid, so each result is `NULL` and three warnings are raised.

List all of them:
```sql
SHOW WARNINGS;
```
**Output:**
```text
+---------+------+----------------------------------------+
| Level   | Code | Message                                |
+---------+------+----------------------------------------+
| Warning | 1292 | Incorrect datetime value: '2017-02-29' |
| Warning | 1292 | Incorrect datetime value: '2017-12-32' |
| Warning | 1292 | Incorrect datetime value: '2017-15-03' |
+---------+------+----------------------------------------+
3 rows in set (0.00 sec)
```

### Example 3: Only the first two warnings
```sql
SHOW WARNINGS LIMIT 2;
```
**Output:**
```text
+---------+------+----------------------------------------+
| Level   | Code | Message                                |
+---------+------+----------------------------------------+
| Warning | 1292 | Incorrect datetime value: '2017-02-29' |
| Warning | 1292 | Incorrect datetime value: '2017-12-32' |
+---------+------+----------------------------------------+
2 rows in set (0.00 sec)
```

### Example 4: Total number of warnings
```sql
SHOW COUNT(*) WARNINGS;
```
**Output:**
```text
+-------------------------+
| @@session.warning_count |
+-------------------------+
|                       3 |
+-------------------------+
1 row in set (0.00 sec)
```

## The max_error_count system variable
`max_error_count` sets the upper limit on how many errors, warnings and notes the server keeps for display.

View its current value:
```sql
SHOW VARIABLES LIKE 'max_error_count';
```
**Output:**
```text
+-----------------+-------+
| Variable_name   | Value |
+-----------------+-------+
| max_error_count | 1024  |
+-----------------+-------+
1 row in set (0.02 sec)
```
Change it with `SET`, e.g. to 2048:
```sql
SET max_error_count=2048;
```
- Setting it to `0` turns off message storage. `warning_count` still reports how many errors and warnings happened, but the messages themselves are not saved.

## Key takeaways
- `SHOW WARNINGS` displays the errors, warnings and notes produced by the most recently executed statement.
- Use `LIMIT` to restrict the list and `SHOW COUNT(*) WARNINGS` or `@@warning_count` to get the total.
- `max_error_count` controls how many messages are stored.

## Additional explanation (not from source)
- The list is reset by the next statement that generates diagnostics, so run `SHOW WARNINGS` immediately after the statement you want to inspect.
