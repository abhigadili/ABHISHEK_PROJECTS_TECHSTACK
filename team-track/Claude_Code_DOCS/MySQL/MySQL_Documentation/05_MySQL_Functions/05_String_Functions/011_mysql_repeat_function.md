# MySQL REPEAT() Function

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-string-functions/mysql-repeat-function/ |
| **Category** | MySQL String Functions |
| **Sample database** | classicmodels (`products`) |
| **MySQL version notes** | None stated in source |

## Overview
`REPEAT()` builds a string by concatenating a given string with itself a chosen number of times.

## Introduction to MySQL REPEAT() function

```sql
REPEAT(string,count)
```

- `string`: the text to repeat.
- `count`: how many copies to put in the result.

Return value rules:
- A `count` below 1 gives an empty string.
- If `string` or `count` is `NULL`, the result is `NULL`.

The function is handy for formatting data for display.

## MySQL REPEAT() function examples

### Example 1: Simple REPEAT() call
Repeat the letter `w` three times:

```sql
SELECT REPEAT('w',3);
```
**Output:**
```text
+---------------+
| REPEAT('w',3) |
+---------------+
| www           |
+---------------+
1 row in set (0.00 sec)
```

### Example 2: Drawing a text bar chart of stock levels
Using the `products` table (shown as an image in the source), draw a bar of asterisks for each product proportional to its stock:

```sql
SELECT
    p.productName,
	REPEAT('*', 
		CAST(p.quantityInStock * 100 / maxQty as SIGNED) / 10
	) qtyInStock
FROM products p
JOIN (
    SELECT MAX(quantityInStock) AS maxQty
    FROM products
) AS stocks;
```
**Output:**
```text
+---------------------------------------------+------------+
| productName                                 | qtyInStock |
+---------------------------------------------+------------+
| 1969 Harley Davidson Ultimate Chopper       | ********   |
| 1952 Alpine Renault 1300                    | *******    |
| 1996 Moto Guzzi 1100i                       | *******    |
| 2003 Harley-Davidson Eagle Drag Bike        | ******     |
| 1972 Alfa Romeo GTA                         | ***        |
| 1962 LanciaA Delta 16V                      | *******    |
...
```

How it works:

1. A derived table, aliased `stocks`, holds the largest stock quantity found in `products`, computed with `MAX()`:

   ```sql
   SELECT 
     MAX(quantityInStock) AS maxQty 
   FROM 
     products;
   ```

2. `products` is joined to `stocks`. For each product, the stock is expressed as a percentage of the maximum, cast to a signed integer, and divided by 10; that number determines how many asterisks are repeated:

   ```sql
   REPEAT(
     '*', 
     CAST(
       p.quantityInStock * 100 / maxQty as SIGNED
     ) / 10
   ) qtyInStock
   ```

## Key takeaways
- `REPEAT(string, count)` returns `string` repeated `count` times; counts under 1 yield an empty string and `NULL` arguments yield `NULL`.
