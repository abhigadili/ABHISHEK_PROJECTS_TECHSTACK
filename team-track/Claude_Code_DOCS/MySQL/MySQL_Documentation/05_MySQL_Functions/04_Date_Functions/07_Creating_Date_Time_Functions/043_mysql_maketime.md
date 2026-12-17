# MySQL MAKETIME() Function

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-date-functions/mysql-maketime/ |
| **Category** | MySQL Date Functions › Creating Date & Time Functions |
| **Sample database** | none (literal values only) |
| **MySQL version notes** | None stated in source |

## Overview
`MAKETIME()` assembles a time value from separate hour, minute and second values.

## Introduction to the MAKETIME() function

```sql
MAKETIME(hour,minute,second)
```

- `hour`: the hour, described in the source as an integer from 0 to 23.
- `minute`: the minute, an integer from 0 to 59.
- `second`: the second; it may include a fractional part, allowing fractions of a second.

## MAKETIME() example

### Example 1: Build 12:15:30
```sql
SELECT MAKETIME(12, 15, 30);
```
**Output:**
```text
+----------------------+
| MAKETIME(12, 15, 30) |
+----------------------+
| 12:15:30             |
+----------------------+
1 row in set (0.00 sec)
```

## Key takeaways
- `MAKETIME(hour, minute, second)` creates a time value from its components.

## Additional explanation (not from source)
- Because the result is a `TIME` (which can represent durations), MySQL also accepts hours above 23, e.g. `MAKETIME(100, 0, 0)` gives `100:00:00`.
