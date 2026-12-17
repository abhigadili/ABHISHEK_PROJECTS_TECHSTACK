# MySQL REGEXP_SUBSTR() Function

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-regular-expressions/mysql-regexp_substr/ |
| **Category** | MySQL Regular Expressions |
| **Sample database** | classicmodels (`products`) |
| **MySQL version notes** | Return character set changed in MySQL 8.0.17 (see below) |

## Overview
`REGEXP_SUBSTR()` returns the part of a string that matches a regular expression.

## Introduction to the MySQL REGEXP_SUBSTR() function

```sql
REGEXP_SUBSTR (
    string, 
    pattern, 
    position, 
    occurrence, 
    match_type
)
```

- `string`: the input value (literal or column) to extract from.
- `pattern`: the regular expression to match.
- `position`: optional start position for matching; default 1 (beginning).
- `occurrence`: when there are several matches, which one to return; default 1 (the first).
- `match_type`: a string of flags controlling matching, e.g. `c` for case-sensitive and `i` for case-insensitive.

Returns `NULL` when nothing matches, and also when `string` or `pattern` is `NULL`.

**Version note:** before MySQL 8.0.17 the returned string used the UTF-16 character set; from 8.0.17 on, the result uses the character set and collation of the input expression.

## MySQL REGEXP_SUBSTR() function examples

### Example 1: Extracting a version number
```sql
SELECT 
  REGEXP_SUBSTR('MySQL 8.0', '\\d+\.\\d+') version;
```
**Output:**
```text
+---------+
| version |
+---------+
| 8.0     |
+---------+
1 row in set (0.00 sec)    
```
The pattern describes one or more digits, a `.` character, then one or more digits, so `8.0` is returned.

### Example 2: The position argument
Matching normally starts at the beginning; here it starts at position 2:

```sql
SELECT 
  REGEXP_SUBSTR(
    '3 apples weighs 400 grams ', '\\d+',
     2
  ) weight;
```
**Output:**
```text
+--------+
| weight |
+--------+
| 400    |
+--------+
1 row in set (0.00 sec)
```
Because the search begins after the leading `3`, the first number found is `400`.

### Example 3: The occurrence argument
Ask for the second match explicitly:

```sql
SELECT 
  REGEXP_SUBSTR(
    '3 apples weighs 400 grams ', '\\d+',
     1,
     2
  ) weight;
```
**Output:**
```text
+--------+
| weight |
+--------+
| 400    |
+--------+
1 row in set (0.00 sec)
```
`\\d+` matches two numbers, `3` and `400`; the second one is returned.

> **Added note (not from source):** the source text says the two matches are "2 and 400"; from the input
> string they are actually `3` and `400`.

### Example 4: Using REGEXP_SUBSTR() with table data
Using the `products` table (shown as a diagram in the source), pull a 4-digit year out of each product name and keep only rows where one was found:

```sql
SELECT 
  productName, 
  REGEXP_SUBSTR(productName, '\\d{4}') year 
FROM 
  products 
WHERE 
  REGEXP_SUBSTR(productName, '\\d{4}') IS NOT NULL;
```
**Output:**
```text
+---------------------------------------------+------+
| productName                                 | year |
+---------------------------------------------+------+
| 1969 Harley Davidson Ultimate Chopper       | 1969 |
| 1952 Alpine Renault 1300                    | 1952 |
| 1996 Moto Guzzi 1100i                       | 1996 |
| 2003 Harley-Davidson Eagle Drag Bike        | 2003 |
| 1972 Alfa Romeo GTA                         | 1972 |
...
```

## Key takeaways
- `REGEXP_SUBSTR()` extracts the substring matching a regular expression, with optional `position`, `occurrence` and `match_type`; it returns `NULL` when there is no match.
