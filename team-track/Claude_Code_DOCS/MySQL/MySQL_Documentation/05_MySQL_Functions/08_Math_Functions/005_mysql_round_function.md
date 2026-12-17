# MySQL ROUND Function

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-math-functions/mysql-round-function/ |
| **Category** | MySQL Math Functions |
| **Sample database** | classicmodels (`orderdetails`) |
| **MySQL version notes** | None stated in source |

## Overview
`ROUND()` rounds a number to a chosen number of decimal places. This page covers its syntax, the rounding
rules for exact and approximate numbers, and a practical query.

## Introduction to MySQL ROUND() function
Syntax:
```sql
ROUND(n,[d])
```
- `n`: the number to round.
- `d`: how many decimal places to keep. It is optional and defaults to 0.

These two statements are therefore the same:
```sql
SELECT ROUND(20.5);
-- 21

SELECT ROUND(20.5, 0);
-- 21
```

`d` may be negative. In that case, `d` digits to the left of the decimal point are turned into zeros:
```sql
SELECT ROUND(121.55,-2)
-- 100
```

The result has the same data type as `n`.

### Rounding exact-value number rules
For exact-value numbers, `ROUND()` applies "round toward nearest": a fractional part of `.5` or more moves a
positive number up to the next integer and a negative number down to the next integer (away from zero):
```sql
SELECT ROUND(10.5); 
-- 11
SELECT ROUND(10.6); 
-- 11

SELECT ROUND(-10.5); 
-- -11
SELECT ROUND(-10.6);
-- -11
```

A fractional part below `.5` moves a positive number down and a negative number up (toward zero):
```sql
SELECT ROUND(10.4);
-- 10
SELECT ROUND(-10.4);
-- -10
```

### Rounding approximate-value number rules
For approximate-value (floating-point) numbers, the behaviour depends on the underlying C library. Usually it
uses "round to nearest even": a value exactly halfway between two integers is rounded to whichever of them is even.

## MySQL ROUND() function examples
Uses the `orderDetails` table (shown as a screenshot in the source).

### Example 1: Average line item value per product, without rounding
```sql
SELECT 
    productCode,
    AVG(quantityOrdered * priceEach) avg_order_item_value
FROM
    orderDetails
GROUP BY 
    productCode;    
```
**Output:** shown only as a screenshot; the averages have many digits after the decimal point, which makes them
hard to read.

### Example 2: Same query, rounded to zero decimal places
Since the decimals are not important for these averages, `ROUND()` is applied:
```sql
SELECT 
    productCode,
    ROUND(AVG(quantityOrdered * priceEach)) avg_order_item_value
FROM
    orderDetails
GROUP BY 
    productCode;    
```
**Output:** shown only as a screenshot; the averages appear as whole numbers.

## Key takeaways
- `ROUND(n, d)` rounds `n` to `d` decimal places; `d` defaults to 0 and may be negative.
- Exact values round half away from zero; approximate values typically round half to even.
