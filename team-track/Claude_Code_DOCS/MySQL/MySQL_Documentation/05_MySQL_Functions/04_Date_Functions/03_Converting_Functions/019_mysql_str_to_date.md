# MySQL STR_TO_DATE() Function

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-date-functions/mysql-str_to_date/ |
| **Category** | MySQL Date Functions › Converting Functions |
| **Sample database** | none (literal values only) |
| **MySQL version notes** | Behaviour for missing date parts differs in MySQL 5.7 and earlier (see below) |

## Overview
`STR_TO_DATE()` parses a string according to a format pattern and produces a `DATE`, `TIME`, or `DATETIME` value. It is particularly useful during data migration, when dates arrive from external systems in non-MySQL layouts.

## Introduction to the STR_TO_DATE() function

```sql
STR_TO_DATE(str,fmt);
```

- `str`: the text to convert.
- `fmt`: a format string built from format specifiers, such as `%d` (day), `%m` (month) and `%y` (year).

Key behaviour:
- Depending on what the input and the format contain, the result is a `DATE`, a `TIME`, or a `DATETIME`.
- If the input cannot be parsed, the result is `NULL`.
- The function walks through the input, matching it against the format. The format can mix literal characters with specifiers that start with `%`.
- The full list of specifiers is the one documented for `DATE_FORMAT()`.

## STR_TO_DATE examples

### Example 1: String to DATE
```sql
SELECT STR_TO_DATE('21,5,2013','%d,%m,%Y');
```
**Output:**
```text
+-------------------------------------+
| STR_TO_DATE('21,5,2013','%d,%m,%Y') |
+-------------------------------------+
| 2013-05-21                          |
+-------------------------------------+
1 row in set (0.00 sec)
```
How the input `'21,5,2013'` is matched against `'%d,%m,%Y'`:
1. `%d` means day of month (01…31). The number 21 fits, so the day is 21.
2. The literal comma in the format lines up with the comma in the input. Next, `%m` (month, 01…12) matches 5, so the month is 5.
3. After the second comma, `%Y` (four-digit year such as 2012 or 2013) matches 2013, so the year is 2013.

### Example 2: Trailing characters are ignored
Anything left over at the end of the input after the format has been satisfied is skipped:
```sql
SELECT STR_TO_DATE('21,5,2013 extra characters','%d,%m,%Y');
```
**Output:**
```text
+------------------------------------------------------+
| STR_TO_DATE('21,5,2013 extra characters','%d,%m,%Y') |
+------------------------------------------------------+
| 2013-05-21                                           |
+------------------------------------------------------+
1 row in set, 1 warning (0.00 sec)
```

### Example 3: Incomplete date
If the input does not provide all the date parts, the missing ones are treated as `NULL`:
```sql
SELECT STR_TO_DATE('2013','%Y');
```
**Output:**
```text
+--------------------------+
| STR_TO_DATE('2013','%Y') |
+--------------------------+
| NULL                     |
+--------------------------+
1 row in set, 1 warning (0.00 sec)
```
Only a year is supplied, so the month and day are `NULL` and the overall result is `NULL`.

**Version note:** in MySQL 5.7 or earlier, the missing month and day were set to zero instead.

### Example 4: String to TIME
```sql
SELECT STR_TO_DATE('113005','%h%i%s');
```
**Output:**
```text
+--------------------------------+
| STR_TO_DATE('113005','%h%i%s') |
+--------------------------------+
| 11:30:05                       |
+--------------------------------+
1 row in set (0.00 sec)
```

### Example 5: Missing time parts become zero
Unlike missing date parts, missing time parts are filled with zero:
```sql
SELECT STR_TO_DATE('11','%h');
```
**Output:**
```text
+------------------------+
| STR_TO_DATE('11','%h') |
+------------------------+
| 11:00:00               |
+------------------------+
1 row in set (0.00 sec)
```

### Example 6: String to DATETIME
When the input supplies both date and time parts, the result is a `DATETIME`:
```sql
SELECT STR_TO_DATE('20130101 1130','%Y%m%d %h%i') ;
```
**Output:**
```text
+--------------------------------------------+
| STR_TO_DATE('20130101 1130','%Y%m%d %h%i') |
+--------------------------------------------+
| 2013-01-01 11:30:00                        |
+--------------------------------------------+
1 row in set (0.00 sec)
```

## Key takeaways
- `STR_TO_DATE(str, fmt)` converts text into date and/or time values using a format pattern.
- Unparseable input returns `NULL`; extra trailing text is ignored (with a warning).
- Missing date parts lead to `NULL` (zero in MySQL 5.7 and earlier); missing time parts default to zero.
