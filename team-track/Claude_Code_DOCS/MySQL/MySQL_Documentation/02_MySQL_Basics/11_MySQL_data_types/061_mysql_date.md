# MySQL DATE Data Type

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-basics/mysql-date/ |
| **Category** | MySQL Basics › MySQL data types |
| **Sample database** | none (own demo table `people`) |
| **MySQL version notes** | None stated in source |

## Overview
`DATE` is one of MySQL's five temporal types and stores date values only. This tutorial covers its format, range,
two-digit year handling and a set of useful date functions.

## Introduction to DATE
- MySQL stores dates in the fixed format `yyyy-mm-dd`; you cannot change it. If you want another layout such as
  `mm-dd-yyyy`, keep the standard format and use `DATE_FORMAT` for display.
- Storage: 3 bytes.
- Range: `1000-01-01` to `9999-12-31`.
- Dates outside that range need a non-temporal representation, e.g. three integer columns for year, month and day,
  plus your own stored functions to imitate the built-in date functions — an approach the source does not
  recommend.

## Dates with two-digit years
MySQL stores four-digit years but accepts two-digit years using these rules:

- 00–69 become 2000–2069.
- 70–99 become 1970–1999.

Two-digit years are ambiguous, so avoid them.

### Example 1: Four-digit year
```sql
CREATE TABLE people (
    id INT AUTO_INCREMENT PRIMARY KEY,
    first_name VARCHAR(50) NOT NULL,
    last_name VARCHAR(50) NOT NULL,
    birth_date DATE NOT NULL
);
```

```sql
INSERT INTO people(first_name,last_name,birth_date)
VALUES('John','Doe','1990-09-01');
```

```sql
SELECT 
    first_name, 
    last_name, 
    birth_date
FROM
    people;
```

The source showed a screenshot: John Doe with birth date `1990-09-01`.

### Example 2: Two-digit years
```sql
INSERT INTO people(first_name,last_name,birth_date)
VALUES('Jack','Daniel','01-09-01'),
      ('Lily','Bush','80-09-01');
```

Year `01` (in 00–69) becomes 2001; year `80` (in 70–99) becomes 1980.

```sql
SELECT 
    first_name, 
    last_name, 
    birth_date
FROM
    people;
```

The source showed a screenshot confirming the conversion: Jack Daniel `2001-09-01`, Lily Bush `1980-09-01`.

## Date functions

### NOW() – current date and time
```sql
SELECT NOW();
```

**Output:**
```text
+---------------------+
| NOW()               |
+---------------------+
| 2017-05-13 07:59:38 |
+---------------------+
1 row in set (0.02 sec)
```

### DATE() – date part of a DATETIME
```sql
SELECT DATE(NOW());
```

**Output:**
```text
+-------------+
| DATE(NOW()) |
+-------------+
| 2015-07-13  |
+-------------+
1 row in set (0.01 sec)
```

### CURDATE() – current system date
```sql
SELECT CURDATE();
```

**Output:**
```text
+------------+
| CURDATE()  |
+------------+
| 2015-07-13 |
+------------+
1 row in set (0.02 sec)
```

### DATE_FORMAT() – formatting a date
Format as `mm/dd/yyyy` with the pattern `%m/%d/%Y`:

```sql
SELECT DATE_FORMAT(CURDATE(), '%m/%d/%Y') today;
```

**Output:**
```text
+------------+
| today      |
+------------+
| 07/13/2015 |
+------------+
1 row in set (0.02 sec)
```

### DATEDIFF() – days between two dates
```sql
SELECT DATEDIFF('2015-11-04','2014-11-04') days;
```

**Output:**
```text
+------+
| days |
+------+
|  365 |
+------+
1 row in set (0.02 sec)
```

### DATE_ADD() – adding an interval
```sql
SELECT 
    '2015-01-01' start,
    DATE_ADD('2015-01-01', INTERVAL 1 DAY) 'one day later',
    DATE_ADD('2015-01-01', INTERVAL 1 WEEK) 'one week later',
    DATE_ADD('2015-01-01', INTERVAL 1 MONTH) 'one month later',
    DATE_ADD('2015-01-01', INTERVAL 1 YEAR) 'one year later';
```

The source showed the output as a screenshot: the start date and the dates one day, week, month and year later.

### DATE_SUB() – subtracting an interval
```sql
SELECT 
    '2015-01-01' start,
    DATE_SUB('2015-01-01', INTERVAL 1 DAY) 'one day before',
    DATE_SUB('2015-01-01', INTERVAL 1 WEEK) 'one week before',
    DATE_SUB('2015-01-01', INTERVAL 1 MONTH) 'one month before',
    DATE_SUB('2015-01-01', INTERVAL 1 YEAR) 'one year before';
```

The source showed the output as a screenshot: the start date and the dates one day, week, month and year earlier.

### DAY(), MONTH(), QUARTER(), YEAR()
```sql
SELECT DAY('2000-12-31') day, 
       MONTH('2000-12-31') month, 
       QUARTER('2000-12-31') quarter, 
       YEAR('2000-12-31') year;
```

**Output:**
```text
+------+-------+---------+------+
| day  | month | quarter | year |
+------+-------+---------+------+
|   31 |    12 |       4 | 2000 |
+------+-------+---------+------+
1 row in set (0.00 sec)
```

### Week functions: WEEK(), WEEKDAY(), WEEKOFYEAR()
`WEEK` gives the week number, `WEEKDAY` the weekday index, and `WEEKOFYEAR` the calendar week.

```sql
SELECT 
    WEEKDAY('2000-12-31') weekday,
    WEEK('2000-12-31') week,
    WEEKOFYEAR('2000-12-31') weekofyear;
```

**Output:**
```text
+---------+------+------------+
| weekday | week | weekofyear |
+---------+------+------------+
|       6 |   53 |         52 |
+---------+------+------------+
1 row in set (0.04 sec)
```

Without a second argument, or with 0, `WEEK` numbers weeks from a zero-based index; with 1 it uses a 1-based index:

```sql
SELECT 
    WEEKDAY('2000-12-31') weekday,
    WEEK('2000-12-31',1) week,
    WEEKOFYEAR('2000-12-31') weekofyear;
```

**Output:**
```text
+---------+------+------------+
| weekday | week | weekofyear |
+---------+------+------------+
|       6 |   52 |         52 |
+---------+------+------------+
1 row in set (0.00 sec)
```

## Key takeaways
- `DATE` stores `yyyy-mm-dd` values from 1000-01-01 to 9999-12-31 in 3 bytes.
- Two-digit years are converted (00–69 → 20xx, 70–99 → 19xx) but should be avoided.
- Useful functions: `NOW()`, `DATE()`, `CURDATE()`, `DATE_FORMAT()`, `DATEDIFF()`, `DATE_ADD()`, `DATE_SUB()`,
  `DAY()`/`MONTH()`/`QUARTER()`/`YEAR()`, `WEEK()`/`WEEKDAY()`/`WEEKOFYEAR()`.

## Additional explanation (not from source)
- The second argument of `WEEK()` is a "mode" that controls both whether weeks start on Sunday or Monday and how
  the first week is counted, which is why the results above differ (53 vs. 52). `WEEKDAY()` returns 0 for Monday,
  so 6 means Sunday.
