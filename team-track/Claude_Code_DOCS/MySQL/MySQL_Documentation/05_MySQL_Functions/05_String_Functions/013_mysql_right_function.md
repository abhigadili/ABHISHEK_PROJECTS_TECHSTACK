# MySQL RIGHT() Function

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-string-functions/mysql-right-function/ |
| **Category** | MySQL String Functions |
| **Sample database** | classicmodels (`products`) |
| **MySQL version notes** | None stated in source |

## Overview
`RIGHT()` returns a chosen number of characters taken from the right-hand end of a string.

## MySQL RIGHT() function overview

```sql
RIGHT(str,length)
```

- `str`: the source string.
- `length`: how many characters to take from the right end of `str`.
- If either argument is `NULL`, the function returns `NULL`.

## MySQL RIGHT() function examples

### Example 1: Simple RIGHT() call
Take the last 3 characters of `MySQL`:

```sql
SELECT RIGHT('MySQL', 3);
```
**Output:**
```text
+-------------------+
| RIGHT('MySQL', 3) |
+-------------------+
| SQL               |
+-------------------+
1 row in set (0.00 sec)
```

### Example 2: Splitting a date string into parts
`RIGHT()`, `LEFT()` and `SUBSTRING()` together pull the year, month and day out of a `MM/DD/YYYY` string:

```sql
SET @str = '12/31/2019';
SELECT 
    RIGHT(@str, 4) year,
    LEFT(@str, 2) month,
    SUBSTRING(@str, 4, 2) day;
```
**Output:**
```text
+------+-------+------+
| year | month | day  |
+------+-------+------+
| 2019 | 12    | 31   |
+------+-------+------+
1 row in set (0.00 sec)
```

### Example 3: Using RIGHT() with table data
Using the `products` table (shown as a diagram in the source), extract the numeric part that follows the `_` in each product code:

```sql
SELECT 
    productCode,
    RIGHT(productCode,
        LENGTH(productCode) - INSTR(productCode, '_')) productNo
FROM
    products;
```
How it works:
- `INSTR()` finds where the underscore occurs (each product code contains exactly one `_`).
- `LENGTH()` gives the total length of the code; subtracting the underscore's position yields the length of the numeric part.
- `RIGHT()` then returns that many characters from the end.

**Output (partial, as shown in the source):**
```text
+-------------+-----------+
| productCode | productNo |
+-------------+-----------+
| S10_1949    | 1949      |
| S10_4757    | 4757      |
| S10_4962    | 4962      |
| S12_1099    | 1099      |
...
```

## Key takeaways
- `RIGHT(str, length)` returns the rightmost `length` characters of `str`, or `NULL` if an argument is `NULL`.
