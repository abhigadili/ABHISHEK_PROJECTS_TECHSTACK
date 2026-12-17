# MySQL SECOND() Function

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-date-functions/mysql-second/ |
| **Category** | MySQL Date Functions › Extracting Date & Time Functions |
| **Sample database** | none (literal values only) |
| **MySQL version notes** | None stated in source |

## Overview
`SECOND()` extracts the seconds part of a time value.

## Introduction to the SECOND() function

```sql
SECOND(time)
```

- `time`: the `TIME` value to read the seconds from.

The result is an integer. For a time of day it is between 0 and 59; the source says that larger time values can produce results above 59. A `NULL` argument returns `NULL`.

> **Added note (not from source):** in practice `SECOND()` always returns 0-59; only `HOUR()` can exceed its usual range for large `TIME` values.

## SECOND() example

### Example 1: Seconds of a time literal
```sql
SELECT SECOND('10:45:20');
```
**Output:**
```text
+--------------------+
| SECOND('10:45:20') |
+--------------------+
|                 20 |
+--------------------+
1 row in set (0.00 sec)
```

## Key takeaways
- `SECOND(time)` returns the second component of a time value.
