# MySQL MINUTE() Function

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-date-functions/mysql-minute-function/ |
| **Category** | MySQL Date Functions › Extracting Date & Time Functions |
| **Sample database** | none; own demo table `appointments` |
| **MySQL version notes** | None stated in source |

## Overview
`MINUTE()` extracts the minute part of a time value.

## Introduction to the MINUTE() function

```sql
MINUTE(time)
```

- `time`: the `TIME` value to read the minute from.

The result is an integer. For a time of day it lies between 0 and 59; the source adds that for larger time values it can be greater than 59. A `NULL` argument returns `NULL`.

> **Added note (not from source):** in practice MySQL's `MINUTE()` always returns 0-59, even for `TIME` values above 24 hours (only `HOUR()` grows beyond its normal range); e.g. `MINUTE('100:45:20')` returns 45.

## MINUTE() examples

### Example 1: Minute of a time literal
```sql
SELECT MINUTE('10:45:20');
```
**Output:**
```text
+--------------------+
| MINUTE('10:45:20') |
+--------------------+
|                 45 |
+--------------------+
1 row in set (0.00 sec)
```

### Example 2: Using MINUTE() with table data
First, create a simplified `appointments` table:
```sql
CREATE TABLE appointments (
    id INT PRIMARY KEY AUTO_INCREMENT,
    time DATETIME
);
```

Second, add some appointments (the source text says "orders" table here, but the statement inserts into `appointments`):
```sql
INSERT INTO appointments (time) 
VALUES
    ('2023-10-18 08:15:00'),
    ('2023-10-18 08:30:00'),
    ('2023-10-18 08:45:00'),
    ('2023-10-18 09:00:00'),
    ('2023-10-18 09:15:00');
```

Third, count appointments by minute value:
```sql
SELECT 
  MINUTE(time) AS scheduled_minute, 
  COUNT(*) AS appointment_count 
FROM 
  appointments 
GROUP BY 
  scheduled_minute;
```
**Output:**
```text
+------------------+-------------------+
| scheduled_minute | appointment_count |
+------------------+-------------------+
|               15 |                 2 |
|               30 |                 1 |
|               45 |                 1 |
|                0 |                 1 |
+------------------+-------------------+
4 rows in set (0.00 sec)
```
Appointments at 08:15 and 09:15 share minute 15, so that group has 2.

## Key takeaways
- `MINUTE(time)` returns the minute component of a time value; `NULL` gives `NULL`.
