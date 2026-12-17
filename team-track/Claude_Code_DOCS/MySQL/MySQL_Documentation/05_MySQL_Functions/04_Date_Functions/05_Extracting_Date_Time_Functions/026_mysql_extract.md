# MySQL EXTRACT() Function

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-date-functions/mysql-extract/ |
| **Category** | MySQL Date Functions › Extracting Date & Time Functions |
| **Sample database** | none (literal values only) |
| **MySQL version notes** | None stated in source |

## Overview
`EXTRACT()` pulls a single component (or a combination of adjacent components) out of a `DATE` or `DATETIME` value, for example the day, the hour, or the year and month together.

## Introduction to the EXTRACT() function

```sql
EXTRACT(unit FROM date)
```

It takes two arguments:
- `unit`: which part (interval) to pull out of `date`.
- `date`: the `DATE` or `DATETIME` value to read from.

Valid `unit` values:
- `DAY`
- `DAY_HOUR`
- `DAY_MICROSECOND`
- `DAY_MINUTE`
- `DAY_SECOND`
- `HOUR`
- `HOUR_MICROSECOND`
- `HOUR_MINUTE`
- `HOUR_SECOND`
- `MICROSECOND`
- `MINUTE`
- `MINUTE_MICROSECOND`
- `MINUTE_SECOND`
- `MONTH`
- `QUARTER`
- `SECOND`
- `SECOND_MICROSECOND`
- `WEEK`
- `YEAR`
- `YEAR_MONTH`

Compound units (such as `DAY_HOUR`) return the parts run together as one number, from the first named part down to the last.

## EXTRACT() examples
Every example below reads from the datetime `'2017-07-14 09:04:44'`. The source shows each as a `mysql>` session with its output.

### Example 1: DAY
```sql
mysql> SELECT EXTRACT(DAY FROM '2017-07-14 09:04:44') DAY;
+------+
| DAY  |
+------+
|   14 |
+------+
1 row in set (0.00 sec)
```

### Example 2: DAY_HOUR
```sql
mysql> SELECT EXTRACT(DAY_HOUR FROM '2017-07-14 09:04:44') DAYHOUR;
+---------+
| DAYHOUR |
+---------+
|    1409 |
+---------+
1 row in set (0.00 sec)
```
Day 14 followed by hour 09.

### Example 3: DAY_MICROSECOND
```sql
mysql> SELECT EXTRACT(DAY_MICROSECOND FROM '2017-07-14 09:04:44') DAY_MS;
+----------------+
| DAY_MS         |
+----------------+
| 14090444000000 |
+----------------+
1 row in set (0.00 sec)
```

### Example 4: DAY_MINUTE
```sql
mysql> SELECT EXTRACT(DAY_MINUTE FROM '2017-07-14 09:04:44') DAY_M;
+--------+
| DAY_M  |
+--------+
| 140904 |
+--------+
1 row in set (0.00 sec)
```

### Example 5: DAY_SECOND
```sql
mysql> SELECT EXTRACT(DAY_SECOND FROM '2017-07-14 09:04:44') DAY_S;
+----------+
| DAY_S    |
+----------+
| 14090444 |
+----------+
1 row in set (0.00 sec)
```

### Example 6: HOUR
```sql
mysql> SELECT EXTRACT(HOUR FROM '2017-07-14 09:04:44') HOUR;
+------+
| HOUR |
+------+
|    9 |
+------+
1 row in set (0.00 sec)
```

### Example 7: HOUR_MICROSECOND
```sql
mysql> SELECT EXTRACT(HOUR_MICROSECOND FROM '2017-07-14 09:04:44') HOUR_MS;
+-------------+
| HOUR_MS     |
+-------------+
| 90444000000 |
+-------------+
1 row in set (0.00 sec)
```

### Example 8: HOUR_MINUTE
```sql
mysql> SELECT EXTRACT(HOUR_MINUTE FROM '2017-07-14 09:04:44') HOUR_M;
+--------+
| HOUR_M |
+--------+
|    904 |
+--------+
1 row in set (0.00 sec)
```

### Example 9: HOUR_SECOND
```sql
mysql> SELECT EXTRACT(HOUR_SECOND FROM '2017-07-14 09:04:44') HOUR_S;
+--------+
| HOUR_S |
+--------+
|  90444 |
+--------+
1 row in set (0.00 sec)
```

### Example 10: MICROSECOND
```sql
mysql> SELECT EXTRACT(MICROSECOND FROM '2017-07-14 09:04:44') MICROSECOND;
+-------------+
| MICROSECOND |
+-------------+
|           0 |
+-------------+
1 row in set (0.00 sec)
```
The literal has no fractional seconds, so the result is 0.

### Example 11: MINUTE
```sql
mysql> SELECT EXTRACT(MINUTE FROM '2017-07-14 09:04:44') MINUTE;
+--------+
| MINUTE |
+--------+
|      4 |
+--------+
1 row in set (0.00 sec)
```

### Example 12: MINUTE_MICROSECOND
```sql
mysql> SELECT EXTRACT(MINUTE_MICROSECOND FROM '2017-07-14 09:04:44') MINUTE_MS;
+-----------+
| MINUTE_MS |
+-----------+
| 444000000 |
+-----------+
1 row in set (0.00 sec)
```

### Example 13: MINUTE_SECOND
```sql
mysql> SELECT EXTRACT(MINUTE_SECOND FROM '2017-07-14 09:04:44') MINUTE_S;
+----------+
| MINUTE_S |
+----------+
|      444 |
+----------+
1 row in set (0.00 sec)
```

### Example 14: MONTH
```sql
mysql> SELECT EXTRACT(MONTH FROM '2017-07-14 09:04:44') MONTH;
+-------+
| MONTH |
+-------+
|     7 |
+-------+
1 row in set (0.00 sec)
```

### Example 15: QUARTER
```sql
mysql> SELECT EXTRACT(QUARTER FROM '2017-07-14 09:04:44') QUARTER;
+---------+
| QUARTER |
+---------+
|       3 |
+---------+
1 row in set (0.00 sec)
```

### Example 16: SECOND
```sql
mysql> SELECT EXTRACT(SECOND FROM '2017-07-14 09:04:44') SECOND;
+--------+
| SECOND |
+--------+
|     44 |
+--------+
1 row in set (0.00 sec)
```

### Example 17: SECOND_MICROSECOND
```sql
mysql> SELECT EXTRACT(SECOND_MICROSECOND FROM '2017-07-14 09:04:44') SECOND_MS;
+-----------+
| SECOND_MS |
+-----------+
|  44000000 |
+-----------+
1 row in set (0.00 sec)
```

### Example 18: WEEK
```sql
mysql> SELECT EXTRACT(WEEK FROM '2017-07-14 09:04:44') WEEK;
+------+
| WEEK |
+------+
|   28 |
+------+
1 row in set (0.00 sec)
```

### Example 19: YEAR
```sql
mysql> SELECT EXTRACT(YEAR FROM '2017-07-14 09:04:44') YEAR;
+------+
| YEAR |
+------+
| 2017 |
+------+
1 row in set (0.00 sec)
```

### Example 20: YEAR_MONTH
```sql
mysql> SELECT EXTRACT(YEAR_MONTH FROM '2017-07-14 09:04:44') YEARMONTH;
+-----------+
| YEARMONTH |
+-----------+
|    201707 |
+-----------+
1 row in set (0.00 sec)
```

## Key takeaways
- `EXTRACT(unit FROM date)` returns a part of a `DATE` or `DATETIME` value.
- Simple units return one component; compound units (`DAY_HOUR`, `YEAR_MONTH`, ...) concatenate several components into one number.
