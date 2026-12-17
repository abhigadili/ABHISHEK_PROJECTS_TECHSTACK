# MySQL CURDATE() Function

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-date-functions/mysql-curdate/ |
| **Category** | MySQL Date Functions › Getting the current Date & Time |
| **Sample database** | none |
| **MySQL version notes** | None stated in source |

## Overview
`CURDATE()` returns today's date.

## Introduction to MySQL CURDATE() function
The format of the returned value depends on context:
- string context → `'YYYY-MM-DD'`;
- numeric context → `YYYYMMDD` (the source writes "YYYMMDD", an obvious typo).

### Example 1: String context
```sql
mysql> SELECT CURDATE();
+------------+
| CURDATE()  |
+------------+
| 2017-07-13 |
+------------+
1 row in set (0.00 sec)
```

### Example 2: Numeric context
Adding 0 forces a numeric result:
```sql
mysql> SELECT CURDATE() + 0;
+---------------+
| CURDATE() + 0 |
+---------------+
|      20170713 |
+---------------+
1 row in set (0.04 sec)
```

### Example 3: Synonyms
`CURRENT_DATE` and `CURRENT_DATE()` are synonyms of `CURDATE()`:
```sql
mysql> SELECT CURRENT_DATE(), 
              CURRENT_DATE, 
              CURDATE();
+----------------+--------------+------------+
| CURRENT_DATE() | CURRENT_DATE | CURDATE()  |
+----------------+--------------+------------+
| 2017-07-13     | 2017-07-13   | 2017-07-13 |
+----------------+--------------+------------+
1 row in set (0.00 sec)
```
All three return the same value.

## CURDATE vs. NOW
`CURDATE()` gives only the date part, while `NOW()` gives both date and time. `CURDATE()` is therefore
equivalent to taking the date part of `NOW()`:

### Example 4: DATE(NOW())
```sql
mysql> SELECT DATE(NOW());
+-------------+
| DATE(NOW()) |
+-------------+
| 2017-07-13  |
+-------------+
1 row in set (0.00 sec)
```

## Key takeaways
- `CURDATE()` returns the current date as `'YYYY-MM-DD'` (string) or `YYYYMMDD` (number).
- `CURRENT_DATE` and `CURRENT_DATE()` are synonyms.
- `CURDATE()` equals `DATE(NOW())`.
