# MySQL RPAD() Function

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-string-functions/mysql-rpad/ |
| **Category** | MySQL String Functions |
| **Sample database** | classicmodels (`products`) |
| **MySQL version notes** | None stated in source |

## Overview
`RPAD()` appends padding characters to the right of a string until it reaches a specified length. Like `LPAD()`, it helps produce fixed-width values, align text in columns and format data for display.

## Introduction to the MySQL RPAD function

```sql
RPAD(string, length, pad_string)
```

- `string`: the value to pad.
- `length`: the total length of the result.
- `pad_string`: the character(s) used for padding.

Behaviour:
- Returns `string` padded on the right with `pad_string` up to `length` characters.
- If `string` is already longer than `length`, it is cut down to `length` characters.
- If any of `string`, `length` or `pad_string` is `NULL`, the result is `NULL`.
- Works with multibyte encodings such as UTF-8 and UTF-16.

## MySQL RPAD function examples

### Example 1: Basic usage
Pad `'123'` with three `'0'` characters to make it 6 characters long:

```sql
SELECT RPAD('123', 6, '0');
```
**Output:**
```text
+---------------------+
| RPAD('123', 6, '0') |
+---------------------+
| 123000              |
+---------------------+
1 row in set (0.00 sec)
```

### Example 2: Right-padding table data
Using the `products` table (shown as a diagram in the source), pad product names with `.` to 50 characters, showing the first 5 rows:

```sql
SELECT 
  RPAD(productName, 50, '.') 
FROM 
  products 
LIMIT 
  5;
```
**Output:**
```text
+----------------------------------------------------+
| RPAD(productName, 50, '...')                       |
+----------------------------------------------------+
| 1969 Harley Davidson Ultimate Chopper............. |
| 1952 Alpine Renault 1300.......................... |
| 1996 Moto Guzzi 1100i............................. |
| 2003 Harley-Davidson Eagle Drag Bike.............. |
| 1972 Alfa Romeo GTA............................... |
+----------------------------------------------------+
```

> **Added note (not from source):** the column heading in the source output shows `'...'`, while the query
> uses `'.'`; running the query as written produces the heading `RPAD(productName, 50, '.')`.

## Key takeaways
- `RPAD()` right-pads a string with the specified characters to obtain a consistent length.
