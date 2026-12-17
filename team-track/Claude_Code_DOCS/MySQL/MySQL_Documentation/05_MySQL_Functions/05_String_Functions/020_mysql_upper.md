# MySQL UPPER() Function

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-string-functions/mysql-upper/ |
| **Category** | MySQL String Functions |
| **Sample database** | classicmodels (`employees`) |
| **MySQL version notes** | None stated in source |

## Overview
`UPPER()` returns its string argument converted to uppercase letters.

## Introduction to MySQL UPPER() function

```sql
UPPER(str)
```

- `str` is the value to convert.

`UCASE()` is an equivalent function that gives identical results:

```sql
UCASE(str)
```

For lowercase conversion, use `LOWER()`.

## MySQL UPPER() function examples

### Example 1: Converting a literal string
```sql
SELECT 
    UPPER('MySQL');
```
**Output:**
```text
+----------------+
| UPPER('MySQL') |
+----------------+
| MYSQL          |
+----------------+
1 row in set (0.00 sec)
```

### Example 2: Using UPPER() with table data
Show employees' last names next to an uppercase version, sorted by last name, first 10 rows:

```sql
SELECT 
    lastname, 
    UPPER(lastname) uppercase
FROM
    employees
ORDER BY 
    lastname
LIMIT 10;
```
**Output:** shown only as a partial screenshot in the source: columns `lastname` and `uppercase`, the latter holding each last name in capitals.

## Handling binary string data
`UPPER()` has no effect on binary strings (`BINARY`, `VARBINARY`, `BLOB`). Convert such values to a nonbinary string first:

```sql
SET @str = BINARY 'Binary String';
SELECT UPPER(@str), UPPER(CONVERT(@str USING utf8mb4)) uppercase;
```
**Output:**
```text
+---------------+---------------+
| UPPER(@str)   | uppercase     |
+---------------+---------------+
| Binary String | BINARY STRING |
+---------------+---------------+
1 row in set (0.00 sec)
```
The binary value comes back unchanged, while the converted value is uppercased.

## Key takeaways
- `UPPER()` (synonym `UCASE()`) converts a string to uppercase.
- Convert binary strings to a nonbinary character set before calling it.
