# MySQL LOWER() Function

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-string-functions/mysql-lower/ |
| **Category** | MySQL String Functions |
| **Sample database** | classicmodels (`employees`) |
| **MySQL version notes** | None stated in source |

## Overview
`LOWER()` takes one string and gives back the same text converted to lowercase letters.

## Introduction to MySQL LOWER() function

Syntax:

```sql
LOWER(str)
```

- `str` is the string to be converted to lowercase.

`LCASE()` is a synonym that produces exactly the same result:

```sql
LCASE(str)
```

For the opposite conversion (to uppercase), use `UPPER()`.

## MySQL LOWER() function examples

### Example 1: Converting a literal string to lowercase
The string `MySQL` is converted to lowercase:

```sql
SELECT 
    LOWER('MySQL');
```
**Output:**
```text
+----------------+
| LOWER('MySQL') |
+----------------+
| mysql          |
+----------------+
1 row in set (0.00 sec)
```

### Example 2: Using LOWER() with table data
The example uses the `employees` table of the sample database (the source shows its structure as an image). It returns each employee's first name alongside a lowercase version, sorted by first name, limited to 10 rows:

```sql
SELECT 
    firstname, 
    LOWER(firstname) lowercase
FROM
    employees
ORDER BY 
    firstname
LIMIT 10;
```
**Output:** the source shows the result only as a screenshot: two columns, `firstname` with the original names and `lowercase` with the same names in all lowercase letters (10 rows).

## Handling binary string data
`LOWER()` does nothing to binary string data (`BINARY`, `VARBINARY`, `BLOB`). To lowercase such data, first convert it into a nonbinary string, for example with `CONVERT(... USING utf8mb4)`.

```sql
SET @str = BINARY 'BINARY STRING';
SELECT LOWER(@str), LOWER(CONVERT(@str USING utf8mb4));
```
**Output:**
```text
+---------------+---------------+
| LOWER(@str)   | lower_case    |
+---------------+---------------+
| BINARY STRING | binary string |
+---------------+---------------+
1 row in set (0.00 sec)
```
The first column is unchanged because the value is binary; the second column, which converts the value to a `utf8mb4` string first, is lowercased.

> **Added note (not from source):** the source output labels the second column `lower_case`, but the query has
> no such alias; when you run it yourself the column heading will be the expression
> `LOWER(CONVERT(@str USING utf8mb4))` unless you add `AS lower_case`.

## Key takeaways
- `LOWER()` (or its synonym `LCASE()`) returns the lowercase form of a string.
- Binary strings must be converted to a nonbinary character set before `LOWER()` has any effect.
