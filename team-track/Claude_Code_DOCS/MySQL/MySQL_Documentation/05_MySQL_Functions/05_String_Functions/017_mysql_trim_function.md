# MySQL TRIM() Function

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-string-functions/mysql-trim-function/ |
| **Category** | MySQL String Functions |
| **Sample database** | classicmodels (`products`) |
| **MySQL version notes** | None stated in source |

## Overview
User-entered data is often messy: wrong letter case, stray spaces or other unwanted characters at either end. Cleaning such data before (or after) it is stored is an important part of data cleansing, and `TRIM()` is MySQL's main tool for stripping unwanted characters from the start and/or end of a string.

## Introduction to the MySQL TRIM() function

```sql
TRIM([{BOTH|LEADING|TRAILING} [removed_str]] FROM str);
```

- `LEADING`, `TRAILING` or `BOTH` selects which end(s) to clean. If none is given, `BOTH` is used.
- `removed_str` is the text to strip. If you leave it out, only spaces are removed.
- `str` is the string to clean.
- The function returns the string with the unwanted characters removed.

For leading-only or trailing-only space removal there are also `LTRIM()` and `RTRIM()`.

## MySQL TRIM() function examples

### Example 1: Removing leading and trailing spaces
```sql
SELECT TRIM(' MySQL TRIM Function ');
```
**Output:** shown only as a screenshot in the source; the result is `MySQL TRIM Function` with the spaces on both sides removed.

### Example 2: Removing only leading spaces
```sql
SELECT TRIM(LEADING FROM '    MySQL TRIM Function   ');
```
**Output:** shown only as a screenshot in the source; the spaces before the text are removed while the trailing spaces remain.

This is the same as calling `LTRIM()`:

```sql
SELECT LTRIM('    MySQL TRIM Function   ');
```

### Example 3: Removing only trailing spaces
```sql
SELECT TRIM(TRAILING FROM '    MySQL TRIM Function   ');
```
**Output:** shown only as a screenshot in the source; the spaces after the text are removed while the leading spaces remain.

This is the same as calling `RTRIM()`:

```sql
SELECT RTRIM('    MySQL TRIM Function   ');
```

> **Added note (not from source):** the source page repeats the `TRIM(TRAILING FROM ...)` statement here even
> though the text says it uses `RTRIM()`; the statement above is corrected to the evident intent.

### Example 4: Removing newline characters
Strip a trailing newline from a column, depending on which newline convention the data uses:

```sql
SELECT 
    TRIM(TRAILING '\n' FROM field_name)
FROM table_name;
```

```sql
SELECT 
    TRIM(TRAILING '\r' FROM field_name)
FROM table_name;
```

```sql
SELECT 
    TRIM(TRAILING '\r\n' FROM field_name)
FROM table_name;
```

The newline sequence varies by platform: `\n` on Unix/Linux, `\r` on (classic) Mac, and `\r\n` (both) elsewhere.

### Example 5: Cleaning existing table data with UPDATE
If unclean data is already stored, use `TRIM()` inside an `UPDATE`. Using the `products` table (shown as a diagram in the source), this removes leading and trailing spaces from `productname`:

```sql
UPDATE products 
SET 
    productname = TRIM(productname);
```

`TRIM()` only affects the ends of a string. To remove unwanted characters from the middle of a string, use the `REPLACE()` function.

## MySQL LTRIM() and RTRIM() functions
When only one end needs cleaning you can also use `LTRIM()` (leading spaces) or `RTRIM()` (trailing spaces):

```sql
SELECT LTRIM('  MySQL LTRIM function');
```

```sql
SELECT RTRIM('MySQL RTRIM function   ');
```

The source shows the results as screenshots: the first returns the text without its leading spaces, the second without its trailing spaces.

## Key takeaways
- `TRIM()` removes unwanted leading and/or trailing characters (spaces by default) from a string; `BOTH` is the default mode.
- `LEADING`/`TRAILING` modes match `LTRIM()`/`RTRIM()` for spaces.
- Use `REPLACE()` for characters in the middle of a string.
