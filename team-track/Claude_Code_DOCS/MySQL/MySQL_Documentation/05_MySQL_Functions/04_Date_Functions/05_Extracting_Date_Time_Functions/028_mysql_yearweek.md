# MySQL YEARWEEK() Function

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-date-functions/mysql-yearweek/ |
| **Category** | MySQL Date Functions › Extracting Date & Time Functions |
| **Sample database** | none (literal values only) |
| **MySQL version notes** | None stated in source |

## Overview
`YEARWEEK()` returns the year and the week number of a date combined into one number, for example `202312` (year 2023, week 12). An optional mode controls how weeks are counted.

## Introduction to the YEARWEEK() function

```sql
YEARWEEK(date)
```

- `date`: the date to take the year and week from.

The result has the form `yw`, e.g. `202312`, where `2023` is the year and `12` the week. A `NULL` date returns `NULL`.

A second, optional argument is also accepted:
```sql
YEARWEEK(date,mode)
```
`mode` decides how weeks are numbered, including whether numbering runs from 0 to 53 or from 1 to 53.

According to the source, when `mode` is omitted the function takes its value from the system variable `@@default_week_format`:
```sql
SELECT @@default_week_format;
```
**Output:**
```text
+-----------------------+
| @@default_week_format |
+-----------------------+
|                     0 |
+-----------------------+
1 row in set (0.00 sec)
```
Here the default is 0: weeks start on Sunday and numbers range from 0 to 53.

### Modes
| Mode | First day of week | Range | Week 1 is the first week ... |
|---|---|---|---|
| 0 | Sunday | 0-53 | with a Sunday in this year |
| 1 | Monday | 0-53 | with 4 or more days this year |
| 2 | Sunday | 1-53 | with a Sunday in this year |
| 3 | Monday | 1-53 | with 4 or more days this year |
| 4 | Sunday | 0-53 | with 4 or more days this year |
| 5 | Monday | 0-53 | with a Monday in this year |
| 6 | Sunday | 1-53 | with 4 or more days this year |
| 7 | Monday | 1-53 | with a Monday in this year |

> **Added note (not from source):** the source's mode table mixes up the columns for several rows (its "Range" and "Week 1 is..." text disagree for modes 2, 4, 5 and 6). The table above uses the standard definitions, which match the mode table on this site's `WEEK()` page and the MySQL manual.

## YEARWEEK examples

### Example 1: Simple YEARWEEK()
```sql
SELECT YEARWEEK('2023-01-01');
```
**Output:**
```text
+------------------------+
| YEARWEEK('2023-01-01') |
+------------------------+
|                 202301 |
+------------------------+
1 row in set (0.00 sec)
```
The result `202301` means year 2023, week 01. (The source's prose mentions the date '2023-10-17' and the value `202342`, which do not match the query and output shown; the query and output above are what the source actually displays.)

### Example 2: With a mode argument
Using mode 3 (weeks start on Monday, week 1 is the first week with 4 or more days in the year) changes the answer:
```sql
SELECT YEARWEEK('2023-01-01',3);
```
**Output:**
```text
+--------------------------+
| YEARWEEK('2023-01-01',3) |
+--------------------------+
|                   202252 |
+--------------------------+
1 row in set (0.00 sec)
```
January 1st, 2023 is a Sunday. Under mode 3 it belongs to the last week of 2022, so the result is `202252`.

## Key takeaways
- `YEARWEEK()` returns year and week together as one number (`yw`).
- The optional `mode` changes how weeks are counted and can even change the year part.

## Additional explanation (not from source)
- Per the MySQL manual, the one-argument `YEARWEEK(date)` always uses mode 0; unlike `WEEK()`, it is not affected by `default_week_format`.
