# MySQL DATETIME Data Type

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-basics/mysql-datetime/ |
| **Category** | MySQL Basics › MySQL data types |
| **Sample database** | none (own demo tables `events`, `timestamp_n_datetime`, `test_dt`, `datediff_test`) |
| **MySQL version notes** | None stated in source |

## Overview
`DATETIME` stores a value containing both a date and a time. This tutorial covers its format, range and storage,
compares it with `TIMESTAMP`, and demonstrates useful functions for working with `DATETIME` values.

## Introduction to DATETIME
MySQL shows `DATETIME` values in this format, and you use the same format when inserting:

```sql
'YYYY-MM-DD HH:MM:SS'
```

```sql
INSERT INTO table_name(datetime_column)
VALUES('2023-12-31 15:30:45');
```

### Example 1: Defaulting to the current date and time
Use `CURRENT_TIMESTAMP` (or `NOW()`) as the column default:

```sql
CREATE TABLE events(
    id INT AUTO_INCREMENT PRIMARY KEY,
    event_name VARCHAR(255) NOT NULL,
    started_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

INSERT INTO events(event_name)
VALUES('Connected to MySQL Server');

SELECT * FROM events;
```

**Output:**
```text
+----+---------------------------+---------------------+
| id | event_name                | started_at          |
+----+---------------------------+---------------------+
|  1 | Connected to MySQL Server | 2023-12-28 07:51:18 |
+----+---------------------------+---------------------+
1 row in set (0.00 sec)
```

### Range, storage and fractional seconds
- Range: `1000-01-01 00:00:00` to `9999-12-31 23:59:59`.
- Storage: 5 bytes.
- A value may carry fractional seconds down to microseconds: `YYYY-MM-DD HH:MM:SS[.fraction]`, e.g.
  `2015-12-20 10:01:00.999999`. Extra storage is needed for the fraction:

| Fractional Seconds Precision | Storage (Bytes) |
|---|---|
| 0 | 0 |
| 1, 2 | 1 |
| 3, 4 | 2 |
| 5, 6 | 3 |

So `2015-12-20 10:01:00.999999` takes 8 bytes (5 + 3), while `2015-12-20 10:01:00.9` takes 6 bytes (5 + 1).

## DATETIME vs. TIMESTAMP
- `TIMESTAMP` is similar but uses 4 bytes instead of 5; both need extra bytes for fractional seconds.
- `TIMESTAMP` covers only `1970-01-01 00:00:01 UTC` to `2038-01-19 03:14:07 UTC`. For values after 2038, use
  `DATETIME`.
- `TIMESTAMP` is stored as UTC; `DATETIME` is stored exactly as given, with no time zone.

### Example 2: Effect of the session time zone
Set the connection time zone to UTC:

```sql
SET time_zone = '+00:00';
```

Create a table with one column of each type:

```sql
CREATE TABLE timestamp_n_datetime (
    id INT AUTO_INCREMENT PRIMARY KEY,
    ts TIMESTAMP,
    dt DATETIME
);
```

Store the current date and time in both:

```sql
INSERT INTO timestamp_n_datetime(ts,dt)
VALUES(NOW(),NOW());
```

```sql
SELECT 
    ts, 
    dt
FROM
    timestamp_n_datetime;
```

The source showed the output as a screenshot: `ts` and `dt` hold identical values.

Switch to `+03:00` and query again:

```sql
SET time_zone = '+03:00';

SELECT 
    ts, 
    dt
FROM
    timestamp_n_datetime;
```

The source showed a screenshot where `ts` now differs from `dt` (shifted by the new time zone) while `dt` is
unchanged. Because `TIMESTAMP` is stored in UTC, it is converted to whatever time zone the session uses. Keep this in
mind if you move a database to a server in another time zone.

## DATETIME functions
Store the current date and time in a variable:

```sql
SET @dt =  NOW();
```

```sql
SELECT @dt;
```

(Source output is a screenshot showing the current date and time.)

### DATE() function
Extract the date part:

```sql
SELECT DATE(@dt);
```

(Source output is a screenshot showing only the date.)

`DATE()` is handy when the column stores date and time but you want to filter by date only.

#### Example 3: Filtering a DATETIME column by date
```sql
CREATE TABLE test_dt (
    id INT AUTO_INCREMENT PRIMARY KEY,
    created_at DATETIME
);

INSERT INTO test_dt(created_at)
VALUES('2015-11-05 14:29:36');
```

Looking for rows created on 2015-11-05:

```sql
SELECT 
    *
FROM
    test_dt
WHERE
    created_at = '2015-11-05';
```

This returns no rows, because the stored value also contains a time. Use `DATE()`:

```sql
SELECT 
    *
FROM
    test_dt
WHERE
    DATE(created_at) = '2015-11-05';
```

The source showed a screenshot with the one expected row. Note that on large tables this form forces a full table
scan.

### TIME() function
Extract the time part:

```sql
SELECT TIME(@dt);
```

(Source output is a screenshot showing only the time.)

### YEAR, QUARTER, MONTH, WEEK, DAY, HOUR, MINUTE and SECOND functions
```sql
SELECT 
    HOUR(@dt),
    MINUTE(@dt),
    SECOND(@dt),
    DAY(@dt),
    WEEK(@dt),
    MONTH(@dt),
    QUARTER(@dt),
    YEAR(@dt);
```

(Source output is a screenshot listing each component of `@dt`.)

### DATE_FORMAT() function
Format a `DATETIME` using the pattern `%H:%i:%s - %W %M %Y`:

```sql
SELECT DATE_FORMAT(@dt, '%H:%i:%s - %W %M %Y');
```

(Source output is a screenshot showing the formatted string: time, weekday name, month name and year.)

### DATE_ADD() function
Add intervals:

```sql
SELECT @dt start, 
       DATE_ADD(@dt, INTERVAL 1 SECOND) '1 second later',
       DATE_ADD(@dt, INTERVAL 1 MINUTE) '1 minute later',
       DATE_ADD(@dt, INTERVAL 1 HOUR) '1 hour later',
       DATE_ADD(@dt, INTERVAL 1 DAY) '1 day later',
       DATE_ADD(@dt, INTERVAL 1 WEEK) '1 week later',
       DATE_ADD(@dt, INTERVAL 1 MONTH) '1 month later',
       DATE_ADD(@dt, INTERVAL 1 YEAR) '1 year later';
```

(Source output is a screenshot.)

### DATE_SUB() function
Subtract intervals:

```sql
SELECT @dt start, 
       DATE_SUB(@dt, INTERVAL 1 SECOND) '1 second before',
       DATE_SUB(@dt, INTERVAL 1 MINUTE) '1 minute before',
       DATE_SUB(@dt, INTERVAL 1 HOUR) '1 hour before',
       DATE_SUB(@dt, INTERVAL 1 DAY) '1 day before',
       DATE_SUB(@dt, INTERVAL 1 WEEK) '1 week before',
       DATE_SUB(@dt, INTERVAL 1 MONTH) '1 month before',
       DATE_SUB(@dt, INTERVAL 1 YEAR) '1 year before';
```

(Source output is a screenshot.)

### DATEDIFF() function
`DATEDIFF` returns the difference in days between two values, using only their date parts.

#### Example 4: Days between now and stored values
```sql
CREATE TABLE datediff_test (
    dt DATETIME
);
```

```sql
INSERT INTO datediff_test(dt)
VALUES('2010-04-30 07:27:39'),
	('2010-05-17 22:52:21'),
	('2010-05-18 01:19:10'),
	('2010-05-22 14:17:16'),
	('2010-05-26 03:26:56'),
	('2010-06-10 04:44:38'),
	('2010-06-13 13:55:53');
```

```sql
SELECT 
    dt, 
    DATEDIFF(NOW(), dt)
FROM
    datediff_test;
```

(Source output is a screenshot listing each `dt` with the number of days between it and the current date.)

## Key takeaways
- `DATETIME` stores date and time as `YYYY-MM-DD HH:MM:SS[.fraction]`, range 1000–9999, 5 bytes plus fraction bytes.
- Unlike `TIMESTAMP`, `DATETIME` is not time-zone converted and works beyond 2038.
- Helpful functions: `NOW()`, `DATE()`, `TIME()`, `YEAR()` & friends, `DATE_FORMAT()`, `DATE_ADD()`, `DATE_SUB()`,
  `DATEDIFF()`.

## Additional explanation (not from source)
- To keep an index usable when filtering by day, prefer a range:
  `created_at >= '2015-11-05' AND created_at < '2015-11-06'`.
