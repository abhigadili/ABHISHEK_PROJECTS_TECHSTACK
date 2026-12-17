# MySQL ABS Function

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-math-functions/mysql-abs-function/ |
| **Category** | MySQL Math Functions |
| **Sample database** | classicmodels (`products`) |
| **MySQL version notes** | None stated in source (Example 2 uses a window function, which needs MySQL 8.0+) |

## Overview
`ABS()` returns the absolute (non-negative) value of a number, a numeric expression or a numeric column. It
strips the sign, so the result is always positive or zero.

## MySQL ABS() function overview
Syntax:
```sql
ABS(numeric_expression)
```
- `numeric_expression` is a number literal or any expression that yields a number.
- For a negative input, `ABS()` returns its positive counterpart; for zero or a positive input it changes nothing.
- The result has the same data type as the argument.

## MySQL ABS() function examples

### Example 1: Simple ABS() calls
```sql
SELECT 
    ABS(-10), 
    ABS(0), 
    ABS(10);  
```
**Output:** shown as a screenshot in the source. Per the text, `ABS(-10)` returns 10, while `ABS(0)` and
`ABS(10)` return their inputs unchanged (0 and 10).

### Example 2: Using ABS() on table columns
Uses the `products` table (structure shown as a screenshot in the source). The query lists each product's
name, product line, MSRP and how far its MSRP is from the average MSRP of its product line:
```sql
SELECT 
    productName, 
    productLine,
    msrp,
    ABS(
        ROUND(
            msrp - AVG(msrp) OVER (
                PARTITION BY productLine
            )
        )
    ) deviation
FROM
    products
ORDER BY 
    productName;
```
**Output:** shown only as a screenshot in the source (product rows with a non-negative `deviation` column).

How it is built up:

1. The `AVG()` window function computes the average MSRP for each product line:
   ```sql
   AVG(msrp) OVER ( PARTITION BY productLine )
   ```
2. Subtracting it from the product's MSRP gives the difference:
   ```sql
   msrp - AVG(msrp) OVER (PARTITION BY productLine)
   ```
3. `ROUND()` rounds that difference to zero decimal places:
   ```sql
   ROUND(
        msrp - AVG(msrp) OVER (
           PARTITION BY productLine
          )
   )
   ```
4. `ABS()` turns the deviation into an absolute value. This matters because products priced below their line's
   average would otherwise show negative deviations.

## Key takeaways
- `ABS()` returns the absolute value of a number.
- Its return type matches the input type.
