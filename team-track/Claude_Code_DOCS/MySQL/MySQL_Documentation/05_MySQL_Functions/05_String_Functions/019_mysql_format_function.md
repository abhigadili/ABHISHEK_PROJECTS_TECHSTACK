# MySQL FORMAT() Function

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-string-functions/mysql-format-function/ |
| **Category** | MySQL String Functions |
| **Sample database** | classicmodels (`products`) |
| **MySQL version notes** | None stated in source |

## Overview
Calculations such as inventory turnover, average net price or average invoice value (often computed with aggregates like `AVG`) tend to produce decimals with many digits. `FORMAT()` turns such a number into a readable string with grouping separators and a fixed number of decimal places, optionally using the conventions of a specific locale.

## Introduction to the MySQL FORMAT() function

```sql
FORMAT(N,D,locale);
```

The number `N` is rendered in a pattern like `'#,###,###.##'` and rounded to `D` decimal places. The result is a **string**.

- `N`: the number to format.
- `D`: the number of decimal places to round to.
- `locale`: optional; controls the thousands separator and the grouping. If omitted, `en_US` is used. (The source links to MySQL's list of supported locale names.)

## MySQL FORMAT function examples

### Example 1: Two decimal places
```sql
SELECT FORMAT(12500.2015, 2);
```
**Output:** shown only as a screenshot in the source: the number with a comma thousands separator, rounded to two decimals.

### Example 2: Zero decimal places
With `D = 0` the result has no decimal part:

```sql
SELECT FORMAT(12500.2015, 0);
```
**Output:** shown only as a screenshot in the source.

### Example 3: Using the de_DE locale
```sql
SELECT FORMAT(12500.2015, 2,'de_DE');
```
**Output:** shown only as a screenshot in the source. With `de_DE`, a dot (`.`) groups thousands and a comma (`,`) marks the decimals.

> **Added note (not from source):** for reference, these three calls return `12,500.20`, `12,500` and
> `12.500,20` respectively.

### Example 4: Formatting stock values from the products table
The stock value of each product in `products` (shown as a diagram in the source) is quantity times buy price:

```sql
SELECT 
    productname, quantityInStock * buyPrice stock_value
FROM
    products;
```
**Output:** shown only as a screenshot in the source; the `stock_value` column has many decimal places and is hard to read.

Combining `FORMAT()` (round to 2 decimals, add separators) with `CONCAT()` (prefix a `$` sign) gives a cleaner result:

```sql
SELECT 
    productname,
    CONCAT('$',
            FORMAT(quantityInStock * buyPrice, 2)) stock_value
FROM
    products;
```
**Output:** shown only as a screenshot in the source; values appear like dollar amounts with two decimals.

### Example 5: Sorting formatted values
Because `FORMAT()` returns a string, ordering by its result sorts alphabetically rather than numerically:

```sql
SELECT 
    productname,
    CONCAT('$',
            FORMAT(quantityInStock * buyPrice, 2)) stock_value
FROM
    products
ORDER BY stock_value;
```
**Output:** shown only as a screenshot in the source; the rows are in string order, not by amount.

To sort by the actual number, put the numeric expression in `ORDER BY`:

```sql
SELECT 
    productname,
    CONCAT('$',
            FORMAT(quantityInStock * buyPrice, 2)) stock_value
FROM
    products
ORDER BY quantityInStock * buyPrice;
```
**Output:** shown only as a screenshot in the source; rows are now ordered by numeric stock value.

## Key takeaways
- `FORMAT(N, D[, locale])` formats a number with grouping separators, rounded to `D` decimals, in the given locale (default `en_US`).
- The result is a string, so sort by the underlying numeric expression, not by the formatted column.
