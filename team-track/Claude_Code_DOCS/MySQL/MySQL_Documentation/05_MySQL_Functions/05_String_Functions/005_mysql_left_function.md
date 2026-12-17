# MySQL LEFT() Function

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-string-functions/mysql-left-function/ |
| **Category** | MySQL String Functions |
| **Sample database** | classicmodels (`products`) |
| **MySQL version notes** | None stated in source |

## Overview
`LEFT()` extracts the leftmost characters of a string.

## Introduction to MySQL LEFT function

```sql
LEFT(str,length);
```

- `str`: the string to extract from.
- `length`: a positive integer, the number of characters to return.
- Returns `NULL` if either argument is `NULL`.
- If `length` is zero or negative, returns an empty string.
- If `length` exceeds the length of `str`, returns the whole string.
- `SUBSTRING()` / `SUBSTR()` offer the same capability.

## MySQL LEFT() function examples

*The source marks these examples "Try It Out" and shows no result grids; the results below are what the stated rules produce.*

### 1) Literal strings
```sql
SELECT LEFT('MySQL LEFT', 5);      -- 'MySQL'
SELECT LEFT('MySQL LEFT', 9999);   -- 'MySQL LEFT' (length exceeds string)
SELECT LEFT('MySQL LEFT', 0);      -- '' (empty string)
SELECT LEFT('MySQL LEFT', -2);     -- '' (empty string)
SELECT LEFT('MySQL LEFT', NULL);   -- NULL
```

### 2) Table data
Show a catalog summary using only the first 50 characters of each product description:
```sql
SELECT 
    productname, LEFT(productDescription, 50) summary
FROM
    products;
```
`LEFT()` ignores word boundaries, so words can be cut in half. To avoid that, build the query in steps:

1. Take the leftmost 50 characters:
```sql
SELECT LEFT(productdescription, 50) FROM products;
```
2. Reverse that substring with `REVERSE()`:
```sql
SELECT REVERSE(LEFT(productdescription, 50)) FROM products;
```
3. Find the first space in the reversed text with `LOCATE()`:
```sql
SELECT 
    LOCATE(' ',REVERSE(LEFT(productdescription, 50))) first_space_pos
FROM products;
```
4. Subtract 1 from that position; if there is no space keep the position at zero:
```sql
SELECT
    IFNULL(NULLIF(LOCATE(' ', REVERSE(LEFT(productDescription, 50))), 0) - 1, 0)
FROM products;
```
5. Subtract that from 50 to get `last_space_pos`:
```sql
SELECT
    productDescription,
    (50 - IFNULL(NULLIF(LOCATE(' ', REVERSE(LEFT(productDescription, 50))), 0) - 1, 0)) last_space_pos
FROM products;
```
6. Take the leftmost `last_space_pos` characters:
```sql
SELECT 
    productDescription, LEFT(productDescription, last_space_pos)
FROM
    (SELECT 
        productDescription,
            (50 - IFNULL(NULLIF(LOCATE(' ', REVERSE(LEFT(productDescription, 50))), 0) - 1, 0)) last_space_pos
    FROM
        products) AS t;
```

## Key takeaways
- `LEFT(str, length)` returns the leftmost `length` characters, an empty string for zero/negative lengths, and `NULL` for `NULL` inputs.
