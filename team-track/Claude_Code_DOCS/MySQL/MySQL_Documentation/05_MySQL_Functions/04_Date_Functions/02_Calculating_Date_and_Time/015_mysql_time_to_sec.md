# MySQL TIME_TO_SEC() Function

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-date-functions/mysql-time_to_sec/ |
| **Category** | MySQL Date Functions › Calculating Date and Time |
| **Sample database** | none (literal values only) |
| **MySQL version notes** | None stated in source |

## Overview
`TIME_TO_SEC()` turns a time value into the total number of seconds it represents.

## Introduction to the TIME_TO_SEC() function

```sql
TIME_TO_SEC(time)
```

- `time`: the time value to convert.

The function returns the equivalent number of seconds. A `NULL` argument gives `NULL`.

## TIME_TO_SEC() example

### Example 1: Convert 5 minutes 30 seconds
```sql
SELECT TIME_TO_SEC('00:05:30');
```
**Output:**
```text
+-------------------------+
| TIME_TO_SEC('00:05:30') |
+-------------------------+
|                     330 |
+-------------------------+
1 row in set (0.00 sec)
```
Five minutes and thirty seconds equals 5 x 60 + 30 = 330 seconds.

## Key takeaways
- Use `TIME_TO_SEC()` to express a time as a number of seconds.

## Additional explanation (not from source)
- The reverse conversion is done by `SEC_TO_TIME()`.
