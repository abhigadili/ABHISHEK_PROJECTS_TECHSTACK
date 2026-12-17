# MySQL Interval

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-basics/mysql-interval/ |
| **Category** | MySQL Basics › Advanced techniques |
| **Sample database** | none (own demo table `memberships`) |
| **MySQL version notes** | None stated in source |

## Overview
Interval values let you do date and time arithmetic in MySQL: adding or subtracting days, months, minutes and
other units to or from date/time values, directly with `+`/`-` or through temporal functions.

## Introduction to MySQL interval values
An interval is written as:

```sql
INTERVAL expr unit
```
- `expr` is the amount.
- `unit` is the unit of time.

A one-day interval:

```sql
INTERVAL 1 DAY
```

The keyword and the unit are case-insensitive, so this is the same thing:

```sql
interval 1 day
```

Typical use in arithmetic:

```sql
date + INTERVAL expr unit
date - INTERVAL expr unit
```

Intervals are also accepted by temporal functions such as `DATE_ADD`, `DATE_SUB`, `TIMESTAMPADD` and
`TIMESTAMPDIFF`.

### Units and expression formats
MySQL defines the following standard formats for `expr` for each `unit`:

| unit | expr |
|---|---|
| DAY | DAYS |
| DAY_HOUR | ‘DAYS HOURS’ |
| DAY_MICROSECOND | ‘DAYS HOURS:MINUTES:SECONDS.MICROSECONDS’ |
| DAY_MINUTE | ‘DAYS HOURS:MINUTES’ |
| DAY_SECOND | ‘DAYS HOURS:MINUTES:SECONDS’ |
| HOUR | HOURS |
| HOUR_MICROSECOND | ‘HOURS:MINUTES:SECONDS.MICROSECONDS’ |
| HOUR_MINUTE | ‘HOURS:MINUTES’ |
| HOUR_SECOND | ‘HOURS:MINUTES:SECONDS’ |
| MICROSECOND | MICROSECONDS |
| MINUTE | MINUTES |
| MINUTE_MICROSECOND | ‘MINUTES:SECONDS.MICROSECONDS’ |
| MINUTE_SECOND | ‘MINUTES:SECONDS’ |
| MONTH | MONTHS |
| QUARTER | QUARTERS |
| SECOND | SECONDS |
| SECOND_MICROSECOND | ‘SECONDS.MICROSECONDS’ |
| WEEK | WEEKS |
| YEAR | YEARS |
| YEAR_MONTH | ‘YEARS-MONTHS’ |

## MySQL interval examples

### Example 1: Add one day
Adding one day to January 1st 2020 gives January 2nd 2020:

```sql
 SELECT '2020-01-01' + INTERVAL 1 DAY;
+-------------------------------+
| '2020-01-01' + INTERVAL 1 DAY |
+-------------------------------+
| 2020-01-02                    |
+-------------------------------+
1 row in set (0.01 sec)
```

### Example 2: Negative interval
When the interval is on the right-hand side of an expression with a `DATE` or `DATETIME` value, `expr` may be
negative:

```sql
SELECT '2020-01-01' + INTERVAL -1 DAY;
+--------------------------------+
| '2020-01-01' + INTERVAL -1 DAY |
+--------------------------------+
| 2019-12-31                     |
+--------------------------------+
1 row in set (0.00 sec) 
```

### Example 3: DATE_ADD and DATE_SUB with one month
```sql
SELECT DATE_ADD('2020-01-01', INTERVAL 1 MONTH) 1_MONTH_LATER, 
       DATE_SUB('2020-01-01',INTERVAL 1 MONTH) 1_MONTH_BEFORE;
+---------------+----------------+
| 1_MONTH_LATER | 1_MONTH_BEFORE |
+---------------+----------------+
| 2020-02-01    | 2019-12-01     |
+---------------+----------------+
1 row in set (0.00 sec)
```

### Example 4: TIMESTAMPADD
`TIMESTAMPADD(unit,interval,expression)` adds an amount of a unit to a value; here, 30 minutes:

```sql
SELECT TIMESTAMPADD(MINUTE,30,'2020-01-01') 30_MINUTES_LATER;
+---------------------+
| 30_MINUTES_LATER    |
+---------------------+
| 2020-01-01 00:30:00 |
+---------------------+
1 row in set (0.00 sec)
```

## MySQL interval practical example

> **Added note (not from source):** email values in the extracted source appear as `[email protected]` due to the
> website's email obfuscation; the SQL is kept exactly as extracted.

### Example 5: The `memberships` table
```sql
CREATE TABLE memberships (
    id INT AUTO_INCREMENT PRIMARY KEY,
    email VARCHAR(355) NOT NULL,
    plan VARCHAR(255) NOT NULL,
    expired_date DATE NOT NULL
);
```
`expired_date` holds the date each membership expires.

```sql
INSERT INTO memberships(email, plan, expired_date)
VALUES('[email protected]','Gold','2017-07-13'),
      ('[email protected]','Platinum','2017-07-10'),
      ('[email protected]','Silver','2017-07-15'),
      ('[email protected]','Gold','2017-07-20'),
      ('[email protected]','Silver','2017-07-08');
```

### Example 6: Memberships expiring within 7 days
Assuming today is `2017-07-06`:

```sql
SELECT 
    email,
    plan,
    expired_date,
    DATEDIFF(expired_date, '2017-07-06') remaining_days
FROM
    memberships
WHERE
    '2017-07-06' BETWEEN DATE_SUB(expired_date, INTERVAL 7 DAY) AND expired_date;
```
`DATE_SUB(expired_date, INTERVAL 7 DAY)` moves each expiry date back by seven days; a member qualifies when
"today" lies between that date and the expiry date. `DATEDIFF` shows how many days remain. The source shows the
result as a screenshot of the matching members with their remaining days.

## Key takeaways
- Write intervals as `INTERVAL expr unit`; keyword and unit are case-insensitive.
- Use them with `+`/`-` or functions such as `DATE_ADD`, `DATE_SUB`, `TIMESTAMPADD`, `TIMESTAMPDIFF` for date and
  time arithmetic.
- Composite units (e.g. `DAY_HOUR`, `YEAR_MONTH`) take a quoted string in a specific format.
