# MySQL UNIX_TIMESTAMP() Function

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-date-functions/mysql-unix_timestamp/ |
| **Category** | MySQL Date Functions › Converting Functions |
| **Sample database** | none; own demo table `events` |
| **MySQL version notes** | None stated in source |

## Overview
A Unix timestamp counts the seconds since `'1970-01-01 00:00:00'` UTC. `UNIX_TIMESTAMP()` converts a datetime into that number, or returns the current timestamp when called without an argument.

## Introduction to the UNIX_TIMESTAMP() function

```sql
UNIX_TIMESTAMP([date])
```

- `date`: optional. The date to convert. If left out, the function gives the **current** Unix timestamp.

Return value rules:
- Normally an integer timestamp for the given date.
- A decimal number if `date` has fractional seconds.
- `NULL` if `date` is `NULL`.
- `0` if the date is out of range.

## UNIX_TIMESTAMP() examples

### Example 1: Convert a datetime
```sql
SELECT UNIX_TIMESTAMP('2023-10-19 10:45:30');
```
**Output:**
```text
+---------------------------------------+
| UNIX_TIMESTAMP('2023-10-19 10:45:30') |
+---------------------------------------+
|                            1697687130 |
+---------------------------------------+
1 row in set (0.00 sec)
```

### Example 2: Fractional seconds give a decimal
```sql
SELECT UNIX_TIMESTAMP('2023-10-19 10:45:30.9999');
```
**Output:**
```text
+--------------------------------------------+
| UNIX_TIMESTAMP('2023-10-19 10:45:30.9999') |
+--------------------------------------------+
|                            1697687130.9999 |
+--------------------------------------------+
1 row in set (0.00 sec)
```

### Example 3: Current timestamp
With no argument, the current Unix timestamp is returned:
```sql
SELECT UNIX_TIMESTAMP();
```
**Output:**
```text
+------------------+
| UNIX_TIMESTAMP() |
+------------------+
|       1697686981 |
+------------------+
1 row in set (0.00 sec)
```

### Example 4: Invalid date returns 0
```sql
SELECT UNIX_TIMESTAMP('2023-99-99 10:45:30');
```
**Output:**
```text
+---------------------------------------+
| UNIX_TIMESTAMP('2023-99-99 10:45:30') |
+---------------------------------------+
|                              0.000000 |
+---------------------------------------+
1 row in set, 1 warning (0.00 sec)
```
Month 99 and day 99 are impossible, so the result is zero and a warning is raised.

### Example 5: Using UNIX_TIMESTAMP() with a table
First, create a table that stores event times as integers (Unix timestamps):
```sql
CREATE TABLE events(
    id INT AUTO_INCREMENT PRIMARY KEY,
    event_name VARCHAR(50) NOT NULL,
    event_time INT NOT NULL
);
```
The table has three columns: `id`, `event_name`, and `event_time`; `event_time` is an integer holding the timestamp.

Second, insert rows, converting readable datetimes into timestamps with `UNIX_TIMESTAMP()`:
```sql
INSERT INTO events(event_name, event_time ) 
VALUES
    ('MySQL Enterprise Workshop', UNIX_TIMESTAMP('2021-10-19 15:00:00')), 
    ('MySQL HeatWave and Database Day', UNIX_TIMESTAMP('2021-12-31 23:00:00')), 
    ('MySQL HeatWave Hands-on Lab', UNIX_TIMESTAMP('2022-06-01 12:20:00'));
```

Third, read the data, turning the stored timestamps back into datetimes with `FROM_UNIXTIME()`:
```sql
SELECT 
  event_name, 
  FROM_UNIXTIME(event_time) AS event_time 
FROM 
  events;
```
**Output:**
```text
+---------------------------------+---------------------+
| event_name                      | event_time          |
+---------------------------------+---------------------+
| MySQL Enterprise Workshop       | 2021-10-19 15:00:00 |
| MySQL HeatWave and Database Day | 2021-12-31 23:00:00 |
| MySQL HeatWave Hands-on Lab     | 2022-06-01 12:20:00 |
+---------------------------------+---------------------+
3 rows in set (0.00 sec)
```

## Key takeaways
- `UNIX_TIMESTAMP()` converts a datetime into a Unix timestamp; with no argument it gives the current one.
- Fractional seconds yield a decimal result; `NULL` yields `NULL`; out-of-range dates yield 0.
- `UNIX_TIMESTAMP()` and `FROM_UNIXTIME()` are inverses, useful for storing times as integers.
