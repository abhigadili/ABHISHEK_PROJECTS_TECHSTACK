# MySQL TRUNCATE Function

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-math-functions/mysql-truncate/ |
| **Category** | MySQL Math Functions |
| **Sample database** | none |
| **MySQL version notes** | None stated in source |

## Overview
`TRUNCATE()` shortens a number to a given number of decimal places by cutting off the extra digits, without
rounding.

## Introduction to MySQL TRUNCATE function
Syntax:
```sql
TRUNCATE(X,D)
```
- `X`: the number or numeric expression to truncate.
- `D`: the number of decimal places to keep.
- Both arguments are mandatory.
- If `D` is negative, digits to the left of the decimal point are cut instead, i.e. set to zero.
- Like `ROUND()`, it reduces the number of decimals, but unlike `ROUND()` it never rounds.

## MySQL TRUNCATE() function examples

### Example 1: Positive number of decimal places
```sql
SELECT TRUNCATE(1.555,1);
```
**Output:** shown as a screenshot in the source. With `D` = 1, only one decimal place is kept in the result.

> **Added note (not from source):** the result is `1.5`.

### Example 2: Negative number of decimal places
```sql
SELECT
    TRUNCATE(199.99,-2)
```
**Output:** shown as a screenshot. The text explains that with `D` = -2 the two digits left of the decimal
point (the "99") become zero, and describes the result as 100.00.
### Example 3: TRUNCATE() vs. ROUND()
```sql
SELECT 
    TRUNCATE(1.999,1), 
    ROUND(1.999,1);
```
**Output:** shown as a screenshot. It shows that `TRUNCATE()` simply drops the extra decimals, whereas
`ROUND()` rounds them.

> **Added note (not from source):** the two values are `1.9` and `2.0` respectively.

## Key takeaways
- `TRUNCATE(X, D)` keeps `D` decimal places of `X` and discards the rest without rounding.
- A negative `D` zeroes digits to the left of the decimal point.
