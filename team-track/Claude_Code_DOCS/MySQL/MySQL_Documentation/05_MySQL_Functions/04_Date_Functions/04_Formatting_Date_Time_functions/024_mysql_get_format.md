# MySQL GET_FORMAT() Function

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-date-functions/mysql-get_format/ |
| **Category** | MySQL Date Functions › Formatting Date & Time functions |
| **Sample database** | none (literal values only) |
| **MySQL version notes** | None stated in source |

## Overview
`GET_FORMAT()` does not format anything itself; it returns a ready-made format string for a `DATE`, `TIME`, `DATETIME`, or `TIMESTAMP` in a named regional style. You then pass that string to `DATE_FORMAT()`, `TIME_FORMAT()` or `STR_TO_DATE()` to format or parse values in that style.

## Introduction to the GET_FORMAT() function

```sql
GET_FORMAT(
   {DATE|TIME|DATETIME|TIMESTAMP}, 
   {'EUR'|'USA'|'JIS'|'ISO'|'INTERNAL'}
)
```

- First argument: which kind of value you want a format for: `DATE`, `TIME`, `DATETIME`, or `TIMESTAMP`.
- Second argument: the style: `'EUR'`, `'USA'`, `'JIS'`, `'ISO'`, or `'INTERNAL'`.

The `ISO` style means ISO 9075, not ISO 8601.

The function returns a format string.

## GET_FORMAT() examples

### Example 1: DATE in European style
```sql
SELECT 
  DATE_FORMAT(
    '2023-10-19', 
    GET_FORMAT(DATE, 'EUR')
  ) AS formatted_date;
```
**Output:**
```text
+----------------+
| formatted_date |
+----------------+
| 19.10.2023     |
+----------------+
1 row in set (0.00 sec)
```
`GET_FORMAT(DATE, 'EUR')` supplies the European date pattern, which `DATE_FORMAT()` then applies to `'2023-10-19'`.

### Example 2: TIME in INTERNAL style
Combined with `TIME_FORMAT()`:
```sql
SELECT 
  TIME_FORMAT(
    '14:30:15', 
    GET_FORMAT(TIME, 'INTERNAL')
  ) AS formatted_time;
```
**Output:**
```text
+----------------+
| formatted_time |
+----------------+
| 143015         |
+----------------+
1 row in set (0.00 sec)
```

### Example 3: DATETIME in ISO 9075 style
```sql
SELECT 
  DATE_FORMAT(
    '2023-10-19 15:30:00', 
    GET_FORMAT(DATETIME, 'ISO')
  ) AS formatted_datetime;
```
**Output:**
```text
+---------------------+
| formatted_datetime  |
+---------------------+
| 2023-10-19 15:30:00 |
+---------------------+
1 row in set (0.00 sec)
```

### Example 4: TIMESTAMP in USA style
```sql
SELECT 
  DATE_FORMAT(
    '2023-10-19 15:30:00', 
    GET_FORMAT(TIMESTAMP, 'USA')
  ) AS formatted_timestamp;
```
**Output:**
```text
+---------------------+
| formatted_timestamp |
+---------------------+
| 2023-10-19 15.30.00 |
+---------------------+
1 row in set (0.00 sec)
```

## Key takeaways
- `GET_FORMAT()` returns a format string for `DATE`, `TIME`, `DATETIME`, or `TIMESTAMP` in the `EUR`, `USA`, `JIS`, `ISO`, or `INTERNAL` style.
- Use the returned string with `DATE_FORMAT()`, `TIME_FORMAT()`, or `STR_TO_DATE()`.

## Additional explanation (not from source)
- You can see the pattern itself with e.g. `SELECT GET_FORMAT(DATE, 'EUR');`, which returns `'%d.%m.%Y'`.
