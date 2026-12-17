# MySQL INSTR() Function

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-string-functions/mysql-instr/ |
| **Category** | MySQL String Functions |
| **Sample database** | classicmodels (`products`) |
| **MySQL version notes** | None stated in source |

## Overview
`INSTR()` finds where a substring first occurs inside a string, which also lets you test whether it exists.

## Introduction to the MySQL INSTR() function

```sql
INSTR(str,substr);
```

- `str`: the string to search in.
- `substr`: the substring to look for.
- Returns the position of the first occurrence, or `0` if `substr` is not found.
- It is **not case-sensitive** for non-binary strings. To search case-sensitively, apply the `BINARY` operator to one argument.

## The MySQL INSTR() function examples

*The source shows these as "Try It Out" with no result grids; results below follow from the stated rules.*

```sql
SELECT INSTR('MySQL INSTR', 'MySQL');         -- 1
SELECT INSTR('MySQL INSTR', 'mysql');         -- 1 (case-insensitive)
SELECT INSTR('MySQL INSTR', BINARY 'mysql');  -- 0 (BINARY forces case-sensitive match)
```

## The INSTR function vs. LIKE operator
Using the `products` table, find products whose name contains `Car`:
```sql
SELECT productName
FROM products
WHERE INSTR(productname,'Car') > 0;
```
The `LIKE` equivalent:
```sql
SELECT productname
FROM products
WHERE productname LIKE '%Car%';
```
- Both return the same rows and both perform a full table scan, so neither is faster here.

Now index the column:
```sql
CREATE INDEX idx_products_name ON products(productname);
```
A prefix search with `LIKE` can use the index:
```sql
SELECT productname FROM products WHERE productname LIKE '1900%';
EXPLAIN SELECT productname FROM products WHERE productname LIKE '1900%';
```
Compare with `INSTR()`:
```sql
EXPLAIN SELECT productname FROM products WHERE instr(productname,'1900');
```
- `INSTR()` still scans the table despite the index, because MySQL cannot infer anything about its semantics, whereas it understands what `LIKE 'prefix%'` means.
- The fastest way to test for a substring is a full-text index, at the cost of configuring and maintaining it.

## Key takeaways
- Use `INSTR()` to get the position of the first occurrence of a substring.
