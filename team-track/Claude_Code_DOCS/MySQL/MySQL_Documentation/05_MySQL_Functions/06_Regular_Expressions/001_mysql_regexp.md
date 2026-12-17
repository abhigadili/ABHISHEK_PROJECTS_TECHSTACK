# MySQL REGEXP

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-regular-expressions/mysql-regexp/ |
| **Category** | MySQL Regular Expressions |
| **Sample database** | classicmodels (`products`) |
| **MySQL version notes** | None stated in source |

## Overview
The `REGEXP` operator tests whether a string matches a regular expression pattern.

## Introduction to MySQL REGEXP operator

```sql
expression REGEXP pattern
```

- Result is 1 when `expression` matches `pattern`, 0 when it does not.
- If `expression` or `pattern` is `NULL`, the result is `NULL`.
- `REGEXP` is a synonym for the `REGEXP_LIKE()` function.

## MySQL REGEXP operator examples

### Example 1: Simple REGEXP checks
Does the string contain any digits? `'\\d+'` means one or more digits (the backslash is escaped inside the SQL string):

```sql
SELECT 'MySQL 8.0' REGEXP '\\d+';
```
**Output:**
```text
+---------------------------+
| 'MySQL 8.0' REGEXP '\\d+' |
+---------------------------+
|                         1 |
+---------------------------+
1 row in set (0.00 sec)
```
`MySQL 8.0` contains the digits `8` and `0`, so the result is 1.

Does the string contain a version number in the form digit, dot, digit?

```sql
SELECT 
  'MySQL 8.0' REGEXP '\\d\.\\d';
```
**Output:**
```text
+-------------------------------+
| 'MySQL 8.0' REGEXP '\\d\.\\d' |
+-------------------------------+
|                             1 |
+-------------------------------+
1 row in set (0.00 sec)
```
The pattern `'\\d\.\\d'` describes a digit, then a `.` character, then another digit.

With `'MySQL 8'` there is no dot-separated pair of digits, so the result is 0:

```sql
SELECT 
  'MySQL 8' REGEXP '\\d\.\\d';
```
**Output:**
```text
+-----------------------------+
| 'MySQL 8' REGEXP '\\d\.\\d' |
+-----------------------------+
|                           0 |
+-----------------------------+
1 row in set (0.00 sec)
```

### Example 2: Using REGEXP with table data
Using the `products` table (shown as an image in the source), find products whose name contains `193` followed by any one digit (e.g. `1930`):

```sql
SELECT 
  productName 
FROM 
  products 
WHERE 
  productName REGEXP '193\\d';
```
**Output:**
```text
+-------------------------------------------+
| productName                               |
+-------------------------------------------+
| 1937 Lincoln Berline                      |
| 1936 Mercedes-Benz 500K Special Roadster  |
| 1932 Model A Ford J-Coupe                 |
| 1936 Harley Davidson El Knucklehead       |
| 1934 Ford V8 Coupe                        |
| 1932 Alfa Romeo 8C2300 Spider Sport       |
| 1939 Cadillac Limousine                   |
| 1939 Chevrolet Deluxe Coupe               |
| 1938 Cadillac V-16 Presidential Limousine |
| 1937 Horch 930V Limousine                 |
| 1936 Mercedes Benz 500k Roadster          |
| 1936 Chrysler Airflow                     |
| 1930 Buick Marquette Phaeton              |
+-------------------------------------------+
13 rows in set (0.00 sec)
```

## Key takeaways
- `expression REGEXP pattern` returns 1 on a match, 0 otherwise, and `NULL` if an operand is `NULL`.
- It is a synonym for `REGEXP_LIKE()`.

## Additional explanation (not from source)
- In `'\\d\.\\d'`, the single `\.` becomes just `.` after SQL string unescaping, which in a regex matches *any* character, not only a literal dot. Writing `'\\d\\.\\d'` guarantees a literal dot.
