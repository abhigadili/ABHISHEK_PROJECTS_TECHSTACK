# MySQL MOD Function

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-math-functions/mysql-mod/ |
| **Category** | MySQL Math Functions |
| **Sample database** | classicmodels (`orderdetails`) |
| **MySQL version notes** | None stated in source |

## Overview
`MOD()` returns the remainder left over when one number is divided by another.

## Introduction to MySQL MOD() function
Syntax:
```sql
MOD(dividend,divisor)
```
- `dividend`: the number (literal or numeric expression) being divided.
- `divisor`: the number (literal or numeric expression) you divide by.
- The result is the remainder of `dividend / divisor`.
- If either argument is `NULL`, the result is `NULL`. Dividing by zero, `MOD(dividend, 0)`, also returns `NULL`.

The modulo operator `%` is a synonym and gives a shorter form:
```sql
dividend % divisor
```

## MySQL MOD() function examples

### Example 1: Simple MOD() calls
Remainder of 11 divided by 3:
```sql
SELECT MOD(11, 3);
```
**Output:** shown as a screenshot; the text states the result is `2`.

The same thing with the `%` operator:
```sql
SELECT 11 % 3
```
**Output:** shown as a screenshot (also 2).

`MOD()` works with fractional values too:
```sql
SELECT MOD(10.5, 3);
```
**Output:** shown only as a screenshot in the source.

> **Added note (not from source):** 10.5 = 3 x 3 + 1.5, so this returns `1.5`.

### Example 2: MOD() with table data
Uses the `orderdetails` table (shown as a screenshot in the source). Decide whether each order's total ordered
quantity is odd or even:
```sql
SELECT 
    orderNumber,
    SUM(quantityOrdered) Qty,
    IF(MOD(SUM(quantityOrdered),2),
        'Odd',
        'Even') oddOrEven
FROM
    orderdetails
GROUP BY 
    orderNumber
ORDER BY
    orderNumber;    
```
- `SUM()` totals the quantity per order.
- `MOD(..., 2)` gives 0 for an even total and 1 for an odd one.
- `IF()` turns that 1/0 into the strings `Odd` / `Even`.

**Output:** shown only as a screenshot (order number, total quantity and `Odd`/`Even` label per order).

## Key takeaways
- `MOD()` returns the remainder of dividing one number by another.
- `%` is MySQL's synonym operator for `MOD()`.
- `NULL` arguments or a zero divisor give `NULL`.
