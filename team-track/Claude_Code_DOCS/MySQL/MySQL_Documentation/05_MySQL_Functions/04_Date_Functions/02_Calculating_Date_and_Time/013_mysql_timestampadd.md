# MySQL TIMESTAMPADD() Function

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-date-functions/mysql-timestampadd/ |
| **Category** | MySQL Date Functions › Calculating Date and Time |
| **Sample database** | none (literal values only) |
| **MySQL version notes** | None stated in source |

## Overview
`TIMESTAMPADD()` shifts a date or timestamp by a number of units, either forwards (positive count) or backwards (negative count).

## Introduction to the TIMESTAMPADD() function

```sql
TIMESTAMPADD(unit, interval, timestamp)
```

- `unit`: the time unit to add, for example `SECOND`, `MINUTE`, `HOUR`, `DAY`, `WEEK`, `MONTH`, `YEAR`.
- `interval`: how many units to add; it may be a positive or a negative integer.
- `timestamp`: the date or timestamp to start from.

The function returns the resulting date or timestamp. It returns `NULL` when `interval` or `timestamp` is `NULL`.

## TIMESTAMPADD examples

### Example 1: Add days to a timestamp
```sql
SELECT 
  TIMESTAMPADD(DAY, 7, '2023-10-19 15:30:00') AS new_timestamp
```
**Output:**
```text
+---------------------+
| new_timestamp       |
+---------------------+
| 2023-10-26 15:30:00 |
+---------------------+
1 row in set (0.01 sec)
```
Seven days are added to `'2023-10-19 15:30:00'`; the time of day stays the same.

### Example 2: Using a different unit
Add three months to `'2022-07-15'`:
```sql
SELECT 
  TIMESTAMPADD(MONTH, 3, '2022-07-15') AS new_date;
```
**Output:**
```text
+------------+
| new_date   |
+------------+
| 2022-10-15 |
+------------+
1 row in set (0.00 sec)
```

## Key takeaways
- `TIMESTAMPADD(unit, interval, timestamp)` adds (or, with a negative interval, subtracts) a number of units from a date or timestamp.
- `NULL` for the interval or the timestamp gives `NULL`.

## Additional explanation (not from source)
- Note the argument order: the unit comes first, unlike `DATE_ADD(date, INTERVAL n unit)`.
