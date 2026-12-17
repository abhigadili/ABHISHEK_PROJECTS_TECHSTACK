# MySQL MAKEDATE() Function

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-date-functions/mysql-makedate/ |
| **Category** | MySQL Date Functions › Creating Date & Time Functions |
| **Sample database** | none (literal values only) |
| **MySQL version notes** | None stated in source |

## Overview
`MAKEDATE()` builds a date from a year and a day-of-year number (1 = January 1st).

## Introduction to the MAKEDATE() function

```sql
MAKEDATE(year, dayofyear)
```

- `year`: the year of the date to build.
- `dayofyear`: the day number within that year.

If either argument is `NULL`, the result is `NULL`.

## MAKEDATE() example

### Example 1: The 60th day of 2023
```sql
SELECT MAKEDATE(2023, 60);
```
**Output:**
```text
+--------------------+
| MAKEDATE(2023, 60) |
+--------------------+
| 2023-03-01         |
+--------------------+
1 row in set (0.00 sec)
```
January (31) plus February 2023 (28) is 59 days, so day 60 is March 1st.

## Key takeaways
- `MAKEDATE(year, dayofyear)` creates a date from a year and a day-of-year value.

## Additional explanation (not from source)
- `MAKEDATE()` is the counterpart of `DAYOFYEAR()`; a `dayofyear` of 0 or less returns `NULL`.
