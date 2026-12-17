# MySQL SYSDATE Function

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-date-functions/mysql-sysdate/ |
| **Category** | MySQL Date Functions › Getting the current Date & Time |
| **Sample database** | none – own demo table `tests` |
| **MySQL version notes** | The recursive CTE used to generate test data requires MySQL 8.0+ (stated in source) |

## Overview
This tutorial covers `SYSDATE()` and an important caveat: it prevents index use.

## Introduction to MySQL SYSDATE() function
`SYSDATE()` returns the date and time at the moment it executes.
- String context → `'YYYY-MM-DD HH:MM:SS'`.
- Numeric context → `YYYYMMDDHHMMSS`.

Syntax:
```sql
SYSDATE(fsp);
```
The optional `fsp` argument (0 to 6) sets how many fractional-second digits the result includes.

### Example 1: Without fsp
```sql
SELECT SYSDATE();
```
**Output:**
```text
+---------------------+
| SYSDATE()           |
+---------------------+
| 2017-07-13 17:42:37 |
+---------------------+
1 row in set (0.00 sec)
```

### Example 2: With fractional seconds
```sql
SELECT SYSDATE(3);
```
**Output:**
```text
+-------------------------+
| SYSDATE(3)              |
+-------------------------+
| 2017-07-13 17:42:55.875 |
+-------------------------+
1 row in set (0.00 sec)
```

## SYSDATE vs. NOW

### Example 3: Side by side
```sql
SELECT 
  SYSDATE(), 
  NOW();
```
**Output:**
```text
+---------------------+---------------------+
| SYSDATE()           | NOW()               |
+---------------------+---------------------+
| 2017-07-13 17:46:30 | 2017-07-13 17:46:30 |
+---------------------+---------------------+
1 row in set (0.00 sec)
```
They look identical here, but they are not the same: `SYSDATE()` reports the time at which *it* runs, while
`NOW()` reports a constant – the time the *statement* started.

### Example 4: NOW() with a pause
```sql
SELECT 
  NOW(), 
  SLEEP(5), 
  NOW();
```
**Output:**
```text
+---------------------+----------+---------------------+
| NOW()               | SLEEP(5) | NOW()               |
+---------------------+----------+---------------------+
| 2017-07-13 17:49:18 |        0 | 2017-07-13 17:49:18 |
+---------------------+----------+---------------------+
1 row in set (5.00 sec)
```
`SLEEP(5)` pauses for five seconds, but within one statement `NOW()` stays at the statement's start time.

### Example 5: SYSDATE() with a pause
```sql
SELECT 
  SYSDATE(), 
  SLEEP(5), 
  SYSDATE();
```
**Output:**
```text
+---------------------+----------+---------------------+
| SYSDATE()           | SLEEP(5) | SYSDATE()           |
+---------------------+----------+---------------------+
| 2017-07-13 17:50:57 |        0 | 2017-07-13 17:51:02 |
+---------------------+----------+---------------------+
1 row in set (5.00 sec)
```
Each `SYSDATE()` call reflects its own execution time, so the values differ within the same statement.

## The caveat: SYSDATE() and indexes
`SYSDATE()` is non-deterministic, so MySQL cannot use an index to evaluate expressions that reference it.

### Example 6: Demonstration
Create a `tests` table with a unique (indexed) `DATETIME` column and fill it with hourly timestamps for the
past year:
```sql
CREATE TABLE tests (
    id INT AUTO_INCREMENT PRIMARY KEY,
    t DATETIME UNIQUE
);

INSERT INTO tests(t) 
WITH RECURSIVE times(t) AS
( 
    SELECT now() - interval 1 YEAR t
        UNION ALL 
    SELECT t + interval 1 hour
    FROM times
    WHERE t < now() 
)
SELECT t
FROM times;
```
**Version note:** the recursive CTE used to generate the time series is available from MySQL 8.0.

Since `t` has a unique index, this query ought to be quick:
```sql
SELECT 
    id, 
    t
FROM
    tests
WHERE
    t >= SYSDATE() - INTERVAL 1 DAY;
```
Yet in the source it took 15 ms. Inspect the plan:
```sql
EXPLAIN SELECT 
    id, t
FROM
    tests
WHERE
    t >= SYSDATE() - INTERVAL 1 DAY;
```
**Output:** shown in the source only as a screenshot; it shows a full table scan – the index was not used.

Switch to `NOW()`:
```sql
SELECT 
    id, 
    t
FROM
    tests
WHERE
    t >= NOW() - INTERVAL 1 DAY;
```
```sql
EXPLAIN SELECT 
    id, 
    t
FROM
    tests
WHERE
    t >= NOW() - INTERVAL 1 DAY;
```
**Output:** shown in the source only as a screenshot; this time the plan shows the index being used.

### The `--sysdate-is-now` option
MySQL offers a `--sysdate-is-now` server option that makes `SYSDATE()` behave exactly like `NOW()`.

## Key takeaways
- `SYSDATE([fsp])` returns the actual execution time, with optional fractional seconds.
- `NOW()` is constant for the whole statement; `SYSDATE()` is not.
- Being non-deterministic, `SYSDATE()` prevents index use in conditions; prefer `NOW()` in `WHERE` clauses, or
  start the server with `--sysdate-is-now`.

## Additional explanation (not from source)
- `SYSDATE()` is also unsafe for statement-based replication for the same reason; `--sysdate-is-now` is often
  recommended on replication setups.
