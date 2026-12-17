# MySQL DATE_ADD() Function

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-date-functions/mysql-date_add/ |
| **Category** | MySQL Date Functions |
| **Sample database** | none |
| **MySQL version notes** | None stated in source |

## Overview
`DATE_ADD()` adds an interval to a `DATE` or `DATETIME` value.

## Introduction to MySQL DATE_ADD function

```sql
DATE_ADD(start_date, INTERVAL expr unit);
```

- `start_date`: the starting `DATE` or `DATETIME`.
- `INTERVAL expr unit`: the interval to add.
- The return type is `DATETIME` if the first argument is a `DATETIME` or the interval has a time part (hour, minute, second...); otherwise it is a string.

## MySQL DATE_ADD function examples

Add one second:
```sql
SELECT DATE_ADD('1999-12-31 23:59:59', INTERVAL 1 SECOND) result;
```
```text
+---------------------+
| result              |
+---------------------+
| 2000-01-01 00:00:00 |
+---------------------+
```
Add one day:
```sql
SELECT DATE_ADD('1999-12-31 00:00:01', INTERVAL 1 DAY) result;
```
```text
| 2000-01-01 00:00:01 |
```
Add 1 minute and 1 second:
```sql
SELECT DATE_ADD('1999-12-31 23:59:59', INTERVAL '1:1' MINUTE_SECOND) result;
```
```text
| 2000-01-01 00:01:00 |
```
Add -1 day and 5 hours:
```sql
SELECT DATE_ADD('2000-01-01 00:00:00', INTERVAL '-1 5' DAY_HOUR) result;
```
```text
| 1999-12-30 19:00:00 |
```
Add 1 second and 999999 microseconds:
```sql
SELECT DATE_ADD('1999-12-31 23:59:59.000002', INTERVAL '1.999999' SECOND_MICROSECOND) result;
```
```text
| 2000-01-01 00:00:01.000001 |
```

## MySQL DATE_ADD function usage notes

### Interval handling
`expr` is treated as a string, so be careful with non-string values. With `HOUR_MINUTE`, `5/2` evaluates to `2.5000` (not `2.5`) and is read as 2 hours 5000 minutes:
```sql
SELECT DATE_ADD('2000-01-01', INTERVAL 5 / 2 HOUR_MINUTE) result;
```
```text
| 2000-01-04 13:20:00 |
```
Use `CAST` to force the intended interpretation:
```sql
SELECT DATE_ADD('2000-01-01', INTERVAL CAST(6/4 AS DECIMAL(3,1)) HOUR_MINUTE) result;
```
```text
| 2000-01-01 01:05:00 |
```

### Automatic DATETIME conversion
Adding a time unit to a date yields a `DATETIME`:
```sql
SELECT DATE_ADD('2000-01-01', INTERVAL 12 HOUR) result;
```
```text
| 2000-01-01 12:00:00 |
```

### Invalid starting date
An invalid date returns `NULL` with a warning:
```sql
SELECT DATE_ADD('2000-02-30', INTERVAL 1 DAY) result;
SHOW WARNINGS;
```
```text
| NULL |
| Warning | 1292 | Incorrect datetime value: '2000-02-30' |
```

### Adjusted day, month, or year
Adding `MONTH`, `YEAR` or `YEAR_MONTH` clamps the day to the last day of the new month:
```sql
SELECT DATE_ADD('2010-01-30', INTERVAL 1 MONTH) result;   -- 2010-02-28
SELECT DATE_ADD('2012-01-30', INTERVAL 1 MONTH) result;   -- 2012-02-29 (leap year)
```

## Key takeaways
- Use `DATE_ADD()` to add an interval to a `DATE` or `DATETIME` value.
