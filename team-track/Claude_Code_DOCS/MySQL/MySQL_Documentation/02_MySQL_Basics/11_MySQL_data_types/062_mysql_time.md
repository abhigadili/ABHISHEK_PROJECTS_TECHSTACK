# MySQL TIME Data Type

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-basics/mysql-time/ |
| **Category** | MySQL Basics › MySQL data types |
| **Sample database** | none (own demo table `tests`) |
| **MySQL version notes** | None stated in source |

## Overview
The `TIME` type stores times of day and time intervals. This tutorial covers its format, range and storage, the
time literals MySQL accepts, and functions for manipulating `TIME` values.

## Introduction to TIME
- A time of day (within 24 hours) is shown and queried as `'HH:MM:SS'`.
- An interval between events, which can exceed 24 hours, uses `'HHH:MM:SS'`.

```sql
column_name TIME;
```

For example:

```sql
start_at TIME;
```

- Range: `-838:59:59` to `838:59:59`.
- Optional fractional seconds up to microsecond precision (6 digits):

```sql
column_name TIME(N);
```

where `N` is the number of fractional digits (up to 6). Example with 3 digits:

```sql
begin_at TIME(3);
```

- Storage: 3 bytes, plus extra bytes for fractional seconds:

| Fractional Second Precision | Storage (BYTES) |
|---|---|
| 0 | 0 |
| 1, 2 | 1 |
| 3, 4 | 2 |
| 5, 6 | 3 |

So `TIME`/`TIME(0)` take 3 bytes, `TIME(1)`/`TIME(2)` take 4 bytes (3 + 1). The source states that `TIME(3)` and
`TIME(6)` take 5 and 6 bytes respectively.

## TIME data type example

### Example 1: A table with TIME columns
```sql
CREATE TABLE tests (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(255) NOT NULL,
    start_at TIME,
    end_at TIME
);
```

```sql
INSERT INTO tests(name,start_at,end_at)
VALUES('Test 1', '08:00:00','10:00:00');
```

```sql
SELECT 
    name, start_at, end_at
FROM
    tests;
```

**Output:**
```text
+--------+----------+----------+
| name   | start_at | end_at   |
+--------+----------+----------+
| Test 1 | 08:00:00 | 10:00:00 |
+--------+----------+----------+
1 row in set (0.00 sec)
```

The insert used `'HH:MM:SS'` literals. MySQL accepts several other forms, shown next.

## TIME literals

### Example 2: `'HHMMSS'` string without delimiters
`'08:30:00'` and `'10:15:00'` can be written `'083000'` and `'101500'`:

```sql
INSERT INTO tests(name,start_at,end_at)
VALUES('Test 2','083000','101500');
```

**Output (table contents):**
```text
+--------+----------+----------+
| name   | start_at | end_at   |
+--------+----------+----------+
| Test 1 | 08:00:00 | 10:00:00 |
| Test 2 | 08:30:00 | 10:15:00 |
+--------+----------+----------+
2 rows in set (0.00 sec)
```

### Example 3: Invalid time value
`108000` is invalid because 80 is not a valid minute. Inserting it fails:

```sql
INSERT INTO tests(name,start_at,end_at)
VALUES('Test invalid','083000','108000');
```

**Output (error):**
```text
Error Code: 1292. Incorrect time value: '108000' for column 'end_at' at row 1
```

### Example 4: Numeric `HHMMSS`
MySQL also accepts a number in `HHMMSS` form (and `SS` or `MMSS`). Instead of `'082000'` you can write `082000`:

```sql
INSERT INTO tests(name,start_at,end_at)
VALUES('Test 3',082000,102000);
```

**Output (table contents):**
```text
+----+--------+----------+----------+
| id | name   | start_at | end_at   |
+----+--------+----------+----------+
|  1 | Test 1 | 08:00:00 | 10:00:00 |
|  2 | Test 2 | 08:30:00 | 10:15:00 |
|  3 | Test 3 | 08:20:00 | 10:20:00 |
+----+--------+----------+----------+
3 rows in set (0.00 sec)
```

### Interval formats and single-digit parts
- For intervals you can use `'D HH:MM:SS'`, where `D` is days from 0 to 34. More relaxed forms include `'HH:MM'`,
  `'D HH:MM'`, `'D HH'` and `'SS'`.
- With `:` delimiters, each part may be a single digit, e.g. `9:5:0` for `'09:05:00'`.

### Example 5: Single-digit parts
```sql
INSERT INTO tests(name,start_at,end_at)
VALUES('Test 4','9:5:0',100500);
```

**Output (table contents):**
```text
+----+--------+----------+----------+
| id | name   | start_at | end_at   |
+----+--------+----------+----------+
|  1 | Test 1 | 08:00:00 | 10:00:00 |
|  2 | Test 2 | 08:30:00 | 10:15:00 |
|  3 | Test 3 | 08:20:00 | 10:20:00 |
|  4 | Test 4 | 09:05:00 | 10:05:00 |
+----+--------+----------+----------+
4 rows in set (0.00 sec)
```

## Useful TIME functions

### 1) Current time: CURRENT_TIME
`CURRENT_TIME` returns the server's current time either as a string (`'HH:MM:SS'`) or as a number (`HHMMSS`),
depending on context:

```sql
SELECT 
    CURRENT_TIME() AS string_now,
    CURRENT_TIME() + 0 AS numeric_now;
```

The source showed the output as a screenshot: the same time once as `HH:MM:SS` text and once as a number.

### 2) Adding and subtracting: ADDTIME, SUBTIME, TIMEDIFF
Add and subtract 2 hours 30 minutes to/from the current time:

```sql
SELECT 
    CURRENT_TIME(),
    ADDTIME(CURRENT_TIME(), 023000),	
    SUBTIME(CURRENT_TIME(), 023000);
```

**Output:**
```text
+----------------+---------------------------------+---------------------------------+
| CURRENT_TIME() | ADDTIME(CURRENT_TIME(), 023000) | SUBTIME(CURRENT_TIME(), 023000) |
+----------------+---------------------------------+---------------------------------+
| 16:23:31       | 18:53:31                        | 13:53:31                        |
+----------------+---------------------------------+---------------------------------+
1 row in set (0.00 sec)
```

`TIMEDIFF()` returns the difference between two `TIME` values:

```sql
SELECT 
    TIMEDIFF(end_at, start_at)
FROM
    tests;
```

(The source shows no output for this query.)

### 3) Formatting: TIME_FORMAT
`TIME_FORMAT` works like `DATE_FORMAT` but only for `TIME` values:

```sql
SELECT 
    name,
    TIME_FORMAT(start_at, '%h:%i %p') start_at,
    TIME_FORMAT(end_at, '%h:%i %p') end_at
FROM
    tests;
```

**Output:**
```text
+--------+----------+----------+
| name   | start_at | end_at   |
+--------+----------+----------+
| Test 1 | 08:00 AM | 10:00 AM |
| Test 2 | 08:30 AM | 10:15 AM |
| Test 3 | 08:20 AM | 10:20 AM |
| Test 4 | 09:05 AM | 10:05 AM |
+--------+----------+----------+
4 rows in set (0.00 sec)
```

Format specifiers used:
- `%h` – two-digit hour on a 12-hour clock.
- `%i` – two-digit minutes.
- `%p` – AM or PM.

### 4) Extracting parts: HOUR, MINUTE, SECOND
```sql
SELECT 
  start_at, 
  hour(start_at) hour, 
  minute(start_at) minute, 
  second(start_at) second 
FROM 
  tests;
```

**Output:**
```text
+----------+------+--------+--------+
| start_at | hour | minute | second |
+----------+------+--------+--------+
| 08:00:00 |    8 |      0 |      0 |
| 08:30:00 |    8 |     30 |      0 |
| 08:20:00 |    8 |     20 |      0 |
| 09:05:00 |    9 |      5 |      0 |
+----------+------+--------+--------+
4 rows in set (0.00 sec)
```

### 5) UTC time: UTC_TIME
```sql
SELECT 
   CURRENT_TIME(), 
   UTC_TIME();
```

**Output:**
```text
+----------------+------------+
| CURRENT_TIME() | UTC_TIME() |
+----------------+------------+
| 16:24:43       | 09:24:43   |
+----------------+------------+
1 row in set (0.00 sec)
```

## Key takeaways
- `TIME` covers times of day and intervals from `-838:59:59` to `838:59:59`, with optional fractional seconds.
- MySQL accepts many literal forms: `'HH:MM:SS'`, `'HHMMSS'`, numeric `HHMMSS`, `'D HH:MM:SS'`, single-digit parts.
- Functions: `CURRENT_TIME`, `ADDTIME`, `SUBTIME`, `TIMEDIFF`, `TIME_FORMAT`, `HOUR`/`MINUTE`/`SECOND`, `UTC_TIME`.

## Additional explanation (not from source)
- By the storage table, `TIME(3)` needs 3 + 2 = 5 bytes and `TIME(6)` needs 3 + 3 = 6 bytes, matching the source's
  figures.
