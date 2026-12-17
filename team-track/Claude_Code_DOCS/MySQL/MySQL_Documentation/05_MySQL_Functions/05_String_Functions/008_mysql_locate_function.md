# MySQL LOCATE() Function

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-string-functions/mysql-locate-function/ |
| **Category** | MySQL String Functions |
| **Sample database** | classicmodels (`products`) |
| **MySQL version notes** | None stated in source |

## Overview
`LOCATE()` tells you where a substring first appears inside a string, optionally starting the search from a given position.

## Introduction to MySQL LOCATE() function

```sql
LOCATE(substring, string, position)
```

- `substring`: the text you are looking for.
- `string`: the string that is searched.
- `position`: optional starting point for the search. When omitted, searching begins at the first character.

Return values:
- If the substring is not found (from the starting position onward), the result is `0`.
- If any argument is `NULL`, the result is `NULL`.

## MySQL LOCATE() function examples

### Example 1: Simple LOCATE() call
Find `'MySQL'` within `'Hello, MySQL'`:

```sql
SELECT 
  LOCATE('MySQL', 'Hello, MySQL') position;
```
**Output:**
```text
+----------+
| position |
+----------+
|        8 |
+----------+
1 row in set (0.01 sec)
```
`'MySQL'` begins at character 8. No `position` argument was supplied, so the search started at the beginning of the string.

### Example 2: Using the position parameter
Search for `"know"` in `"You don't know what you don't know"`, starting at position 12:

```sql
SELECT 
  LOCATE(
    'know', "You don't know what you don't know", 
    12
  ) position;
```
**Output:**
```text
+----------+
| position |
+----------+
|       31 |
+----------+
1 row in set (0.00 sec)
```
The word `"know"` occurs twice, at positions 11 and 31. Because the search starts at position 12, the first occurrence is skipped and the function reports 31.

### Example 3: No match
```sql
SELECT 
  LOCATE('alien', 'earth');
```
**Output:**
```text
+--------------------------+
| LOCATE('alien', 'earth') |
+--------------------------+
|                        0 |
+--------------------------+
1 row in set (0.00 sec)
```
`"alien"` does not occur in `"earth"`, so the result is 0.

### Example 4: Using LOCATE() with table data
Using the `products` table (structure shown as an image in the source), find products whose description contains `"Harley Davidson"`. A result greater than 0 means the text was found:

```sql
SELECT 
  productName 
FROM 
  products 
WHERE 
  LOCATE(
    "Harley Davidson", productDescription
  ) > 0;
```
**Output:**
```text
+--------------------------------------+
| productName                          |
+--------------------------------------+
| 2003 Harley-Davidson Eagle Drag Bike |
+--------------------------------------+
1 row in set (0.01 sec)
```

## Key takeaways
- `LOCATE(substring, string[, position])` returns the position of a substring in a string, searching from an optional start position.
- It returns 0 when there is no match and `NULL` when any argument is `NULL`.

## Additional explanation (not from source)
- Positions in MySQL strings are 1-based: the first character is position 1.
