# MySQL WEEK() Function

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-date-functions/mysql-week/ |
| **Category** | MySQL Date Functions › Extracting Date & Time Functions |
| **Sample database** | classicmodels (`orders`) |
| **MySQL version notes** | None stated in source |

## Overview
`WEEK()` returns the week number of a date. A normal year has 365 days and a leap year 366; split into 7-day weeks, that gives roughly 365 / 7 = 52 weeks. Exactly how the weeks at the start and end of a year are numbered depends on a mode setting, which this page explains.

## Introduction to the WEEK() function

```sql
WEEK(date, mode);
```

- `date`: the date whose week number you want.
- `mode`: optional. It decides whether weeks start on Sunday or Monday and whether the numbering runs 0-53 or 1-53.

The source states that the returned week number is based on ISO 8601:1988.

If `mode` is omitted, MySQL uses the `default_week_format` system variable. You can check it with:
```sql
SHOW VARIABLES LIKE 'default_week_format';
```
**Output:**
```text
+---------------------+-------+
| Variable_name       | Value |
+---------------------+-------+
| default_week_format | 0     |
+---------------------+-------+
1 row in set (0.01 sec)
```
The default is 0.

### How mode affects WEEK()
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

Meaning of "with 4 or more days this year":
- If the week that contains January 1st has at least 4 days in the new year, it counts as week 1.
- Otherwise, that week is treated as the last week of the previous year, and the following week becomes week 1.

## WEEK() examples

### Example 1: Week number of a literal date
```sql
SELECT WEEK('2023-10-16') as week_no;
```
**Output:**
```text
+---------+
| week_no |
+---------+
|      42 |
+---------+
1 row in set (0.01 sec)
```

### Example 2: Using WEEK() with table data
Using the `orders` table from the sample database (diagram in the source), count orders per week in 2003:
```sql
SELECT 
  WEEK(orderDate) week_no, 
  COUNT(*) 
FROM 
  orders 
WHERE 
  YEAR(orderDate) = 2003 
GROUP BY 
  WEEK(orderDate);
```
**Output:** shown only as a screenshot in the source. It lists week numbers of 2003 in the `week_no` column with the number of orders placed in each week in the `COUNT(*)` column.

## Key takeaways
- `WEEK(date[, mode])` returns the week number of a date.
- Without `mode`, the `default_week_format` system variable (default 0) decides the numbering rules.
