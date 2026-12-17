# MySQL INSERT() Function

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-string-functions/mysql-insert-function/ |
| **Category** | MySQL String Functions |
| **Sample database** | classicmodels (`products`) |
| **MySQL version notes** | None stated in source |

## Overview
The string function `INSERT()` (not to be confused with the `INSERT` statement) replaces a section of a string, identified by a start position and a length, with another string.

## Introduction to MySQL INSERT() function

```sql
INSERT(str, pos, len, newstr)
```

- `str`: the original string.
- `pos`: where the replacement starts.
- `len`: how many characters to replace.
- `newstr`: the text that goes in their place.

Behaviour:
- Returns `str` with the `len` characters starting at `pos` swapped for `newstr`.
- If `len` reaches past the end of the string, everything from `pos` to the end is replaced.
- If `pos` falls outside the string's length, the original string is returned unchanged.
- Any `NULL` argument makes the result `NULL`.
- It is multibyte safe, so strings with multibyte characters are handled correctly, which makes it usable for many languages.
- It does not alter the input; it returns a new string.

## MySQL INSERT function examples

### Example 1: Basic usage
Replace `SQL` in `MySQL` with `Database`:

```sql
SELECT 
  INSERT('MySQL', 3, 8, 'Database');
```
**Output:**
```text
+-----------------------------------+
| INSERT('MySQL', 3, 8, 'Database') |
+-----------------------------------+
| MyDatabase                        |
+-----------------------------------+
1 row in set (0.01 sec)
```

### Example 2: Position out of range
A negative position is outside the string, so the original is returned as-is:

```sql
SELECT 
  INSERT('MySQL', -1, 2, 'DB');
```
**Output:**
```text
+------------------------------+
| INSERT('MySQL', -1, 2, 'DB') |
+------------------------------+
| MySQL                        |
+------------------------------+
1 row in set (0.00 sec)
```

### Example 3: Length longer than the remaining string
The length 50 exceeds what is left after position 3, so everything from position 3 onward is replaced:

```sql
SELECT INSERT('MySQL', 3, 50, 'DB');
```
**Output:**
```text
+------------------------------+
| INSERT('MySQL', 3, 50, 'DB') |
+------------------------------+
| MyDB                         |
+------------------------------+
1 row in set (0.00 sec)
```

### Example 4: Using INSERT() with table data
Using the `products` table (shown as an image in the source), replace everything from position 4 of `productCode` with an empty string, keeping only the prefix:

```sql
SELECT 
  productCode, 
  INSERT(productCode, 4, 10, '') 
from 
  products;
```
**Output:**
```text
+-------------+--------------------------------+
| productCode | INSERT(productCode, 4, 10, '') |
+-------------+--------------------------------+
| S10_1949    | S10                            |
| S10_4757    | S10                            |
| S10_4962    | S10                            |
| S12_1099    | S12                            |
| S12_1108    | S12                            |
| S12_3148    | S12                            |
| S12_3380    | S12                            |
| S12_3891    | S12                            |
| S12_3990    | S12                            |
| S12_4675    | S12                            |
| S18_1129    | S18                            |
...
```

## Key takeaways
- `INSERT(str, pos, len, newstr)` returns a new string in which a substring of `str` is replaced by `newstr`.
