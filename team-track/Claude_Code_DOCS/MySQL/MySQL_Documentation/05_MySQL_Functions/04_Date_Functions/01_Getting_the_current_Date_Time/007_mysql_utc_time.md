# MySQL UTC_TIME() Function

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-date-functions/mysql-utc_time/ |
| **Category** | MySQL Date Functions › Getting the current Date & Time |
| **Sample database** | none |
| **MySQL version notes** | None stated in source |

## Overview
`UTC_TIME()` returns the current time in Coordinated Universal Time (UTC).

## Introduction MySQL UTC_TIME() function
Syntax:
```sql
UTC_TIME()
```
- It has no parameters.
- It returns the current UTC time either as a string `hh:mm:ss` or as a number.
- Use it to handle times consistently, whatever the server's time zone setting.

## MySQL UTC_TIME() function examples

### Example 1: Current UTC time
```sql
SELECT UTC_TIME();
```
**Output:**
```text
+------------+
| UTC_TIME() |
+------------+
| 02:10:33   |
+------------+
1 row in set (0.00 sec)
```

### Example 2: Numeric context
Adding 0 forces a numeric result:
```sql
SELECT UTC_TIME() + 0;
```
**Output:**
```text
+----------------+
| UTC_TIME() + 0 |
+----------------+
|          21411 |
+----------------+
1 row in set (0.00 sec)
```
`21411` reads as 2 hours, 14 minutes, 11 seconds (`hhmmss` without the leading zero).

## Key takeaways
- `UTC_TIME()` returns the current UTC time as `hh:mm:ss` or as a number `hhmmss`.
