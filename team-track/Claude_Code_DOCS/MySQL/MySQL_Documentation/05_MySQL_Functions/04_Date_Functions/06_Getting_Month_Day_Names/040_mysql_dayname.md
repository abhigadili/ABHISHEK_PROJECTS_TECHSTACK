# MySQL DAYNAME() Function

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-date-functions/mysql-dayname/ |
| **Category** | MySQL Date Functions › Getting Month & Day Names |
| **Sample database** | classicmodels (`orders`) |
| **MySQL version notes** | None stated in source |

## Overview
`DAYNAME()` returns the name of the weekday (e.g. "Monday") for a date. The language of the name follows the `lc_time_names` locale setting.

## Introduction to the DAYNAME() function

```sql
DAYNAME(date);
```

- `date`: a `DATE` or `DATETIME` value.

The function returns the day name as a string.

### Locale of the day name
The name is produced in the locale held by the `lc_time_names` system variable. To see the current value:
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
With `en_US`, a Monday date produces `"Monday"`:
```sql
SELECT DAYNAME('2023-10-16');
```
**Output:**
```text
+-----------------------+
| DAYNAME('2023-10-16') |
+-----------------------+
| Monday                |
+-----------------------+
1 row in set (0.00 sec)
```

To get names in another language, change `lc_time_names`. Setting it to `'fr_FR'` switches to French:
```sql
SET @@lc_time_names = 'fr_FR';
```
The same query now returns the French name:
```sql
SELECT DAYNAME('2023-10-16');
```
**Output:**
```text
+-----------------------+
| DAYNAME('2023-10-16') |
+-----------------------+
| lundi                 |
+-----------------------+
1 row in set (0.00 sec)
```

`DAYNAME()` returns `NULL` if the date is `NULL` or invalid (for example `2017-02-30`).

## DAYNAME() examples

### Example 1: Day name of a literal date
```sql
SELECT DAYNAME('2000-01-01') dayname;
```
**Output:**
```text
+----------+
| dayname  |
+----------+
| Saturday |
+----------+
1 row in set (0.00 sec)
```

### Example 2: Using DAYNAME() with table data
Using the `orders` table (diagram in the source), count 2004 orders by weekday name, busiest day first:
```sql
SELECT 
  DAYNAME(orderdate) day, 
  COUNT(*) total_orders 
FROM 
  orders 
WHERE 
  YEAR(orderdate) = 2004 
GROUP BY 
  day
ORDER BY 
  total_orders DESC;
```
**Output:**
```text
+-----------+--------------+
| day       | total_orders |
+-----------+--------------+
| Friday    |           35 |
| Wednesday |           29 |
| Thursday  |           26 |
| Monday    |           24 |
| Tuesday   |           24 |
| Saturday  |           11 |
| Sunday    |            2 |
+-----------+--------------+
7 rows in set (0.00 sec)
```
Friday had the most orders; Sunday had only two.

## Key takeaways
- `DAYNAME(date)` returns the weekday name of a date.
- The language follows `@@lc_time_names` (e.g. `en_US`, `fr_FR`).
- `NULL` or invalid dates return `NULL`.

## Additional explanation (not from source)
- If you ran the `SET @@lc_time_names = 'fr_FR';` example, the later example would return French names; reset with `SET @@lc_time_names = 'en_US';` first to reproduce the English output.
