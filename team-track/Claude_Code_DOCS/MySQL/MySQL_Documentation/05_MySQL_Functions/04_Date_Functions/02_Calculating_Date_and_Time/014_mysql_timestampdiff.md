# MySQL TIMESTAMPDIFF() Function

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-date-functions/mysql-timestampdiff/ |
| **Category** | MySQL Date Functions › Calculating Date and Time |
| **Sample database** | none; own demo table `persons` |
| **MySQL version notes** | None stated in source |

## Overview
`TIMESTAMPDIFF()` measures the distance between two `DATE` or `DATETIME` expressions and reports it as a whole number in a unit you choose (years, months, days, hours, minutes, seconds, ...). The page shows basic literal examples, how the unit controls precision, and a practical age calculation.

## Introduction to the TIMESTAMPDIFF() function

```sql
TIMESTAMPDIFF(unit, begin, end);
```

- `begin`: a date or datetime expression marking the start.
- `end`: a date or datetime expression marking the finish.
- `unit`: the unit in which the integer result is expressed.

The result is the difference between the two expressions as an integer in `unit`. The source's prose at one point writes this as `begin - end` and at another as `(end - begin)`; the examples confirm it is `end - begin` (a later `end` gives a positive number).

The two arguments may be of different types, for example `begin` a `DATE` and `end` a `DATETIME`. A `DATE` value is treated as a `DATETIME` with time `'00:00:00'`.

Valid units:
- `MICROSECOND`
- `SECOND`
- `MINUTE`
- `HOUR`
- `DAY`
- `WEEK`
- `MONTH`
- `QUARTER`
- `YEAR`

## TIMESTAMPDIFF examples

### Example 1: Difference in months
```sql
SELECT 
  TIMESTAMPDIFF(
    MONTH, '2010-01-01', '2010-06-01'
  ) result;
```
**Output:**
```text
+--------+
| result |
+--------+
|      5 |
+--------+
1 row in set (0.00 sec)
```

### Example 2: Same dates, difference in days
Changing the unit from `MONTH` to `DAY` reports the gap in days:
```sql
SELECT 
  TIMESTAMPDIFF(DAY, '2010-01-01', '2010-06-01') result;
```
**Output:**
```text
+--------+
| result |
+--------+
|    151 |
+--------+
1 row in set (0.00 sec)
```

### Example 3: Difference between DATETIME values in minutes
```sql
SELECT 
  TIMESTAMPDIFF(
    MINUTE, '2010-01-01 10:00:00', '2010-01-01 10:45:00'
  ) result;
```
**Output:**
```text
+--------+
| result |
+--------+
|     45 |
+--------+
1 row in set (0.00 sec)
```

### Example 4: Smaller parts than the unit are dropped
Only the portion that fits the chosen unit counts:
```sql
SELECT 
  TIMESTAMPDIFF(
    MINUTE, '2010-01-01 10:00:00', '2010-01-01 10:45:59'
  ) result;
```
**Output:**
```text
+--------+
| result |
+--------+
|     45 |
+--------+
1 row in set (0.00 sec)
```
The real gap is 45 minutes and 59 seconds, but because the unit is `MINUTE` the extra 59 seconds are discarded.

### Example 5: Same values, measured in seconds
```sql
SELECT 
  TIMESTAMPDIFF(
    SECOND, '2010-01-01 10:00:00', '2010-01-01 10:45:59'
  ) result;
```
**Output:**
```text
+--------+
| result |
+--------+
|   2759 |
+--------+
1 row in set (0.00 sec)
```
With `SECOND` as the unit, the seconds are included: 45 x 60 + 59 = 2759 seconds.

### Example 6: Calculating ages
First, create a demo table `persons`:
```sql
CREATE TABLE persons (
    id INT AUTO_INCREMENT PRIMARY KEY,
    full_name VARCHAR(255) NOT NULL,
    date_of_birth DATE NOT NULL
);
```

Second, add some rows:
```sql
INSERT INTO persons(full_name, date_of_birth)
VALUES('John Doe', '1990-01-01'),
      ('David Taylor', '1989-06-06'),
      ('Peter Drucker', '1985-03-02'),
      ('Lily Smith', '1992-05-05'),
      ('Mary William', '1995-12-01');
```

Third, compute each person's age as of January 1st, 2017:
```sql
SELECT 
    id,
    full_name,
    date_of_birth,
    TIMESTAMPDIFF(YEAR,
        date_of_birth,
        '2017-01-01') age
FROM
    persons;
```
**Output:** the source shows the result only as a screenshot. It lists the five persons with their `id`, `full_name`, `date_of_birth` and the computed `age` in whole years at 2017-01-01.

To get ages as of today, swap the literal date for `NOW()`:
```sql
SELECT 
    id,
    full_name,
    date_of_birth,
    TIMESTAMPDIFF(YEAR,
        date_of_birth,
        NOW()) age
FROM
    persons; 
```
(No output shown in the source.)

## Key takeaways
- `TIMESTAMPDIFF(unit, begin, end)` returns the difference between two `DATE`/`DATETIME` values as an integer in the given unit.
- Parts smaller than the unit are ignored, so pick the unit that gives the precision you need.
- `TIMESTAMPDIFF(YEAR, date_of_birth, NOW())` is a common way to compute age.
