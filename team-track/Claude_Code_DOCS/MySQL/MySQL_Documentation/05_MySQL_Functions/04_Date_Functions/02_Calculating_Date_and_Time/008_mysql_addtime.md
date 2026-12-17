# MySQL ADDTIME() Function

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-date-functions/mysql-addtime/ |
| **Category** | MySQL Date Functions |
| **Sample database** | none |
| **MySQL version notes** | None stated in source |

## Overview
`ADDTIME()` adds a time interval to a `TIME` or `DATETIME` expression.

## Introduction to MySQL ADDTIME() function

```sql
ADDTIME(datetime, time_interval)
```

- `datetime`: the starting time or datetime value.
- `time_interval`: the amount to add, written as a time expression such as `'HH:MM:SS'`.
- Commonly used to add hours, minutes or seconds to a timestamp.

## MySQL ADDTIME() function examples

### 1) Basic example
Add 3 hours 30 minutes 45 seconds:
```sql
SELECT ADDTIME('2023-10-23 14:30:00', '03:30:45');
```
**Output:**
```text
+--------------------------------------------+
| ADDTIME('2023-10-23 14:30:00', '03:30:45') |
+--------------------------------------------+
| 2023-10-23 18:00:45                        |
+--------------------------------------------+
1 row in set (0.01 sec)
```

### 2) Adding minutes to a time value
Lengthen a 30-minute meeting by 15 minutes:
```sql
SELECT ADDTIME('00:30:00', '00:15:00');
```
**Output:**
```text
+---------------------------------+
| ADDTIME('00:30:00', '00:15:00') |
+---------------------------------+
| 00:45:00                        |
+---------------------------------+
1 row in set (0.00 sec)
```

### 3) Negative time intervals
A negative interval subtracts; take 10 minutes off a 15-minute break:
```sql
SELECT ADDTIME('00:15:00', '-00:10:00');
```
**Output:**
```text
+----------------------------------+
| ADDTIME('00:15:00', '-00:10:00') |
+----------------------------------+
| 00:05:00                         |
+----------------------------------+
1 row in set (0.00 sec)
```

## Key takeaways
- Use `ADDTIME()` to add a time interval (or subtract with a negative one) to a time or datetime value.
