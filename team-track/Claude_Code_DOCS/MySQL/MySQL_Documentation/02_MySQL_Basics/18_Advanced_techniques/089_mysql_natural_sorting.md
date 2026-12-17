# MySQL Natural Sorting

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-basics/mysql-natural-sorting/ |
| **Category** | MySQL Basics › Advanced techniques |
| **Sample database** | none (own demo table `items`) |
| **MySQL version notes** | None stated in source (the technique uses `REGEXP_SUBSTR()`, see added note) |

## Overview
Plain `ORDER BY` on a string column compares character by character, so values like `10Z` come before `2`. This tutorial explains natural ("human") sorting and shows how to approximate it in MySQL by splitting each value with regular expressions into a numeric part and a text part, then sorting by those parts.

## What is natural sorting?
Natural sorting (also called "human sorting" or "alphanumeric sorting") orders mixed text-and-number data the way a person would expect, instead of treating it purely as strings. Its usual principles:
- Numbers are ordered first (by numeric value).
- Text is ordered second.
- Letter case and leading zeros are ignored.
- Symbols and special characters are ordered by their ASCII/Unicode values last.

## Setting up a sample table
```sql
CREATE TABLE items (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL
);
```

- `id`: unique identifier, generated automatically by `AUTO_INCREMENT`.
- `name`: the item's name.

```sql
INSERT INTO items(name)
VALUES ('1'),
       ('1C'),
       ('10Z'),
       ('2A'),
       ('2'),
       ('3C'),
       ('20D');
```

### Example 1: Ordinary ORDER BY
```sql
SELECT 
  name 
FROM 
  items 
ORDER BY 
  name;
```

**Output:**
```text
+------+
| name |
+------+
| 1    |
| 10Z  |
| 1C   |
| 2    |
| 20D  |
| 2A   |
| 3C   |
+------+
7 rows in set (0.00 sec)
```

This is string order, not what a person would expect. The desired result is:

```text
+------+
| name |
+------+
| 1    |
| 1C   |
| 2    |
| 2A   |
| 3C   |
| 10Z  |
| 20D  |
+------+
7 rows in set (0.00 sec)
```

MySQL has no built-in natural-sort syntax or function, so a workaround is needed. The source demonstrates one based on regular expressions.

## MySQL natural sorting using regular expressions

### Example 2: Split values into prefix and suffix
```sql
SELECT
  name, 
  CAST(REGEXP_SUBSTR(name, '^\\d+') AS SIGNED) prefix, 
  REGEXP_SUBSTR(name, '\\D$') suffix 
FROM
  items;
```

**Output:**
```text
+------+--------+--------+
| name | prefix | suffix |
+------+--------+--------+
| 1    |      1 | NULL   |
| 1C   |      1 | C      |
| 10Z  |     10 | Z      |
| 2A   |      2 | A      |
| 2    |      2 | NULL   |
| 3C   |      3 | C      |
| 20D  |     20 | D      |
+------+--------+--------+
7 rows in set (0.00 sec)
```

- `'^\\d+'` matches the run of digits at the start of the string.
- `'\\D$'` matches the non-digit character(s) at the end of the string (the source describes it as "one or more").
- `REGEXP_SUBSTR()` returns a string, so `CAST(... AS SIGNED)` turns the prefix into an integer.
- Result: `prefix` holds the numeric part and `suffix` the alphabetic part.

> **Added note (not from source):** as written, `'\\D$'` matches exactly one trailing non-digit; for multi-letter suffixes use `'\\D+$'`.

### Example 3: Sort by prefix, then suffix
```sql
SELECT 
  name, 
  CAST(
    REGEXP_SUBSTR(name, '^\\d+') AS SIGNED
  ) prefix, 
  REGEXP_SUBSTR(name, '\\D$') suffix 
FROM 
  items 
ORDER BY 
  prefix, 
  suffix;
```

**Output:**
```text
+------+--------+--------+
| name | prefix | suffix |
+------+--------+--------+
| 1    |      1 | NULL   |
| 1C   |      1 | C      |
| 2    |      2 | NULL   |
| 2A   |      2 | A      |
| 3C   |      3 | C      |
| 10Z  |     10 | Z      |
| 20D  |     20 | D      |
+------+--------+--------+
7 rows in set (0.01 sec)
```

Data is now ordered numerically first, then alphabetically, which is the expected result.

### Example 4: Same sort without the helper columns
Put the expressions directly in `ORDER BY`:

```sql
SELECT 
  name 
FROM 
  items 
ORDER BY 
  CAST(
    REGEXP_SUBSTR(name, '^\\d+') AS SIGNED
  ), 
  REGEXP_SUBSTR(name, '\\D$')
```

**Output:**
```text
+------+
| name |
+------+
| 1    |
| 1C   |
| 2    |
| 2A   |
| 3C   |
| 10Z  |
| 20D  |
+------+
7 rows in set (0.00 sec)
```

Some programming languages have natural sorting built in; for example, PHP's `natsort()` sorts an array with a natural sorting algorithm.

## Key takeaways
- To sort naturally in MySQL, split each value into parts (numeric and text) and sort by those parts.

## Additional explanation (not from source)
- `REGEXP_SUBSTR()` is available from MySQL 8.0; it does not exist in MySQL 5.7.
- `NULL` sorts before non-`NULL` values in ascending order, which is why `2` comes before `2A`.
