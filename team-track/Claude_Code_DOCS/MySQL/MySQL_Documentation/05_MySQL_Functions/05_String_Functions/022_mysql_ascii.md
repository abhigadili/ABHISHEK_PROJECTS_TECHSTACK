# MySQL ASCII() Function

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-string-functions/mysql-ascii/ |
| **Category** | MySQL String Functions |
| **Sample database** | classicmodels (`products`) |
| **MySQL version notes** | None stated in source |

## Overview
ASCII (American Standard Code for Information Interchange) is a character encoding that maps text and control characters to numbers. It is a 7-bit code, so it defines 128 characters numbered 0 to 127; for instance, `A` is 65. MySQL's `ASCII()` function returns the numeric code of the first character of a string.

## Introduction to MySQL ASCII function

```sql
ASCII(string)
```

- `string`: the character or string whose (first character's) code you want.
- A `NULL` argument returns `NULL`.

## MySQL ASCII function examples

### Example 1: Code of a single character
```sql
SELECT ASCII('A');
```
**Output:**
```text
+------------+
| ASCII('A') |
+------------+
|         65 |
+------------+
1 row in set (0.00 sec)
```

### Example 2: Code of the leftmost character of a longer string
Only the first character counts, so this returns the code for `M`:

```sql
SELECT 
  ASCII('MySQL');
```
**Output:**
```text
+----------------+
| ASCII('MySQL') |
+----------------+
|             77 |
+----------------+
1 row in set (0.00 sec)
```

### Example 3: Using ASCII() with table data
Using the `products` table (shown as an image in the source), list products whose name starts with a character whose code is greater than 66:

```sql
SELECT 
  productName 
FROM 
  products 
WHERE 
  ASCII(productName) > 66;
```
**Output:**
```text
+----------------------------------+
| productName                      |
+----------------------------------+
| P-51-D Mustang                   |
| Collectable Wooden Train         |
| Corsair F4U ( Bird Cage)         |
| Diamond T620 Semi-Skirted Tanker |
| The Schooner Bluenose            |
| The Mayflower                    |
| HMS Bounty                       |
| The USS Constitution Ship        |
| F/A 18 Hornet 1/72               |
| The Titanic                      |
| The Queen Mary                   |
| Pont Yacht                       |
+----------------------------------+
12 rows in set (0.02 sec)
```

## Key takeaways
- `ASCII()` returns the ASCII code of the leftmost character of a string (or `NULL` for `NULL`).

## Additional explanation (not from source)
- Product names starting with digits (codes 48-57) fall below 66, which is why many classicmodels products (e.g. "1969 Harley ...") do not appear in Example 3.
