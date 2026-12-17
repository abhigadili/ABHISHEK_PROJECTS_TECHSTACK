# MySQL BETWEEN

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-basics/mysql-between/ |
| **Category** | MySQL Basics › Filtering data |
| **Sample database** | classicmodels (`products`, `orders`) |
| **MySQL version notes** | None stated in source |

## Overview
This tutorial explains the `BETWEEN` operator, which checks whether a value lies within a range, along with its
negation `NOT BETWEEN`, and shows it with numbers and dates.

## Introduction to the MySQL BETWEEN operator
```sql
value BETWEEN low AND high;
```

`BETWEEN` returns `1` when the following holds, and `0` otherwise (both ends of the range are included):

```sql
value >= low AND value <= high
```

If any of `value`, `low` or `high` is `NULL`, the result is `NULL`.

### Example 1: 15 is between 10 and 20 -> 1
```sql
SELECT 15 BETWEEN 10 AND 20;
```

### Example 2: 15 is not between 20 and 30 -> 0
```sql
SELECT 15 BETWEEN 20 AND 30;
```
(The source states the results in text, without showing result tables.) Remember that MySQL uses `1` for true and
`0` for false.

### NOT BETWEEN
Put `NOT` in front to negate the test:

```sql
value NOT BETWEEN low AND high
```

`NOT BETWEEN` returns `1` when the following holds, otherwise `0`:

```sql
value < low OR value > high
```

### Example 3: NOT BETWEEN -> 0
```sql
SELECT 15 NOT BETWEEN 10 AND 20;
```
The result is `0`, because 15 *is* between 10 and 20, so "not between" is false.

In practice, `BETWEEN` is used in the `WHERE` clause of `SELECT`, `UPDATE` and `DELETE` statements.

## MySQL BETWEEN operator examples

### Example 4: BETWEEN with numbers
Uses the `products` table (diagram in source). Products with a buy price from 90 to 100:

```sql
SELECT 
    productCode, 
    productName, 
    buyPrice
FROM
    products
WHERE
    buyPrice BETWEEN 90 AND 100;
```
**Output:** shown in the source only as a screenshot - a list of products (code, name, buy price) whose `buyPrice`
falls in the 90-100 range.

### Example 5: The same filter with >= and <=
```sql
SELECT 
    productCode, 
    productName, 
    buyPrice
FROM
    products
WHERE
    buyPrice >= 90 AND buyPrice <= 100;
```
Returns the same rows as Example 4.

### Example 6: NOT BETWEEN with numbers
Products whose buy price is **not** between $20 and $100:

```sql
SELECT 
    productCode, 
    productName, 
    buyPrice
FROM
    products
WHERE
    buyPrice NOT BETWEEN 20 AND 100;
```
**Output:** shown in the source only as a screenshot - the products with a buy price below 20 or above 100.

### Example 7: The same filter with < and >
```sql
SELECT 
    productCode, 
    productName, 
    buyPrice
FROM
    products
WHERE
    buyPrice < 20 OR buyPrice > 100;
```
> **Added note (not from source):** the source text says this rewrite uses the logical operator `AND`, but the query
> (correctly) uses `OR`.

### Example 8: BETWEEN with dates
Uses the `orders` table (diagram in source). When testing a value against a date range, explicitly cast the bounds
to the `DATE` type. Orders whose required date is between 01/01/2003 and 01/31/2003:

```sql
SELECT 
   orderNumber,
   requiredDate,
   status
FROM 
   orders
WHERE 
   requireddate BETWEEN 
     CAST('2003-01-01' AS DATE) AND 
     CAST('2003-01-31' AS DATE);
```
**Output:** shown in the source only as a screenshot - orders (number, required date, status) with required dates
in January 2003.

`CAST()` converts the string literal `'2003-01-01'` to a `DATE` value:

```sql
CAST('2003-01-01' AS DATE)
```

## Key takeaways
- Use `BETWEEN` to test whether a value falls within a range (inclusive of both ends).
- `NOT BETWEEN` tests for values outside the range.
- For date ranges, cast the boundary literals to `DATE`.
