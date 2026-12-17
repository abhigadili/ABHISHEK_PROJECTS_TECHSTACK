# MySQL TO_DAYS() Function

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-date-functions/mysql-to_days/ |
| **Category** | MySQL Date Functions › Calculating Date and Time |
| **Sample database** | none (literal values only) |
| **MySQL version notes** | None stated in source |

## Overview
`TO_DAYS()` converts a date into a day number: the count of days from year 0 up to that date. Having dates as plain integers makes simple day arithmetic easy.

## Introduction to the TO_DAYS() function

```sql
TO_DAYS(date)
```

- `date`: a date or datetime value.

The function returns an integer giving the number of days between year 0 and `date`. If `date` is `NULL`, it returns `NULL`.

## TO_DAYS() examples

### Example 1: Convert a date to a day number
```sql
SELECT TO_DAYS('2023-10-23');
```
**Output:**
```text
+-----------------------+
| TO_DAYS('2023-10-23') |
+-----------------------+
|                739181 |
+-----------------------+
1 row in set (0.00 sec)
```
739181 days separate year 0 from 2023-10-23.

### Example 2: Days between two dates
Subtracting two day numbers gives the number of days between the dates:
```sql
SELECT 
  TO_DAYS('2023-11-15') - TO_DAYS('2023-10-23') AS days_difference;
```
**Output:**
```text
+-----------------+
| days_difference |
+-----------------+
|              23 |
+-----------------+
1 row in set (0.01 sec)
```
There are 23 days between 2023-10-23 and 2023-11-15.

## Key takeaways
- `TO_DAYS()` returns the number of days since year 0 for a date.
- Differences of `TO_DAYS()` values give day counts between dates.

## Additional explanation (not from source)
- `FROM_DAYS()` performs the inverse conversion, from a day number back to a date.
