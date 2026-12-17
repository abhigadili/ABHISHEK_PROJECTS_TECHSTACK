# MySQL MONTHNAME() Function

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-date-functions/mysql-monthname/ |
| **Category** | MySQL Date Functions › Getting Month & Day Names |
| **Sample database** | classicmodels (`orders`) |
| **MySQL version notes** | None stated in source |

## Overview
`MONTHNAME()` returns the name of the month (e.g. "October") for a date. Like `DAYNAME()`, the language is controlled by the `lc_time_names` variable.

## Introduction to the MONTHNAME() function

```sql
MONTHNAME(date)
```

- `date`: the date whose month name you want.

The function returns the month name as a string, or `NULL` if `date` is `NULL`.

## MONTHNAME() examples

### Example 1: Month name of a literal date
```sql
SELECT MONTHNAME('2023-10-16') Month;
```
**Output:**
```text
+---------+
| Month   |
+---------+
| October |
+---------+
1 row in set (0.00 sec)
```

### Example 2: Using MONTHNAME() with table data
Using the `orders` table (shown as an image in the source), count 2004 orders by month name:
```sql
SELECT 
  MONTHNAME(orderDate) month, 
  COUNT(*) orderCount 
FROM 
  orders 
WHERE YEAR(orderDate) = 2004
GROUP BY 
  MONTHNAME(orderDate)
```
**Output:**
```text
+-----------+------------+
| month     | orderCount |
+-----------+------------+
| January   |          8 |
| February  |         11 |
| March     |          8 |
| April     |         10 |
| May       |          8 |
| June      |         12 |
| July      |         11 |
| August    |         12 |
| September |         12 |
| October   |         13 |
| November  |         33 |
| December  |         13 |
+-----------+------------+
12 rows in set (0.00 sec)
```

## Language
The `@@lc_time_names` system variable decides which language month names use. Check the current locale:
```sql
SELECT @@lc_time_names;
```
**Output:**
```text
+-----------------+
| @@lc_time_names |
+-----------------+
| en_US           |
+-----------------+
1 row in set (0.00 sec)
```
With `en_US`, names come out in English (January, February, ...).

To switch language, change the locale, for example to French:
```sql
SET @@lc_time_names = 'fr_FR';
```
Now month names come back in French:
```sql
SELECT MONTHNAME('2023-10-16') Month;
```
**Output:**
```text
+---------+
| Month   |
+---------+
| octobre |
+---------+
1 row in set (0.00 sec)
```

## Key takeaways
- `MONTHNAME(date)` returns the month name of a date.
- `@@lc_time_names` controls the language of the name.

## Additional explanation (not from source)
- Grouping by `MONTHNAME()` alone does not guarantee calendar order; add `ORDER BY MONTH(orderDate)` (or group by both) if you need January-to-December ordering.
