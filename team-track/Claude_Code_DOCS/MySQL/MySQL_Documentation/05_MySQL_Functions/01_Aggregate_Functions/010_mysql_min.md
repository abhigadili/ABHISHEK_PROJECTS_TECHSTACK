# MySQL MIN() Function

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-aggregate-functions/mysql-min/ |
| **Category** | MySQL Aggregate Functions |
| **Sample database** | classicmodels (`products`) |
| **MySQL version notes** | None stated in source |

## Overview
`MIN()` returns the smallest value in a set of values – useful for finding the smallest number, the cheapest
product, the lowest credit limit, and so on.

## Introduction to MySQL MIN() function
Basic syntax:
```sql
MIN(DISTINCT expression);
```
- The argument is a column or any valid expression involving columns.
- `DISTINCT` has no effect on `MIN()` (unlike aggregates such as `SUM()`, `AVG()` and `COUNT()`).

## MySQL MIN function examples
All examples use the `products` table (diagram in the source).

### Example 1: Minimum value in a column
Lowest buy price among all products:
```sql
SELECT 
    MIN(buyPrice)
FROM
    products;
```
**Output:** shown in the source only as a screenshot.

The query scans every `buyPrice` value and returns the lowest.

### Example 2: MIN() with a WHERE clause
Lowest buy price among motorcycles:
```sql
SELECT 
    MIN(buyPrice)
FROM
    products
WHERE
    productline = 'Motorcycles';
```
**Output:** shown in the source only as a screenshot.

- The `WHERE` clause limits rows to the `Motorcycles` product line.
- `MIN()` returns the smallest buy price among those rows.

### Example 3: MIN() in a subquery
To also get the product code and name of the cheapest product:
```sql
SELECT 
    productCode, 
    productName, 
    buyPrice
FROM
    products
WHERE
    buyPrice = (
        SELECT 
            MIN(buyPrice)
        FROM
            products);
```
**Output:** shown in the source only as a screenshot.

- The subquery returns the lowest buy price in `products`.
- The outer query picks the product(s) whose buy price equals that value.

### Example 4: MIN() with GROUP BY
Lowest buy price per product line:
```sql
SELECT 
    productline, 
    MIN(buyprice)
FROM
    products
GROUP BY productline;
```
**Output:** shown in the source only as a screenshot.

- `GROUP BY` groups products by product line.
- `MIN()` returns the lowest buy price within each group.

### Example 5: MIN() with HAVING
Product lines whose lowest buy price is below a threshold:
```sql
SELECT 
    productLine, 
    MIN(buyPrice)
FROM
    products
GROUP BY 
    productline
HAVING 
    MIN(buyPrice) < 25
ORDER BY 
    MIN(buyPrice);
```
**Output:** shown in the source only as a screenshot.

> **Added note (not from source):** the source's prose says "less than 21", but its query uses `< 25`. The
> query is reproduced exactly; the threshold actually applied is 25.

### Example 6: MIN() with a correlated subquery
Lowest-priced product in every product line:
```sql
SELECT
  productline,
  productCode,
  productName,
  buyprice
FROM
  products a
WHERE
  buyprice = (
    SELECT
      MIN(buyprice)
    FROM
      products b
    WHERE
      b.productline = a.productline
  );
```
**Output:** shown in the source only as a screenshot.

For each outer row's product line, the correlated subquery computes that line's minimum price; the outer query
keeps the rows whose price equals it, returning product line, code, name and buy price.

The same result without `MIN()` or a subquery, using a self join: join each product to cheaper products in the
same line, and keep products for which no cheaper one exists:
```sql
SELECT
  a.productline,
  a.productCode,
  a.productName,
  a.buyprice
FROM
  products a
  LEFT JOIN products b ON a.productline = b.productline
  AND b.buyprice < a.buyprice
WHERE
  b.productcode IS NULL;
```
**Output:**
```text
   productline    | productCode |                productName                | buyprice
------------------+-------------+-------------------------------------------+----------
 Trucks and Buses | S18_2432    | 1926 Ford Fire Engine                     |    24.92
 Vintage Cars     | S24_2022    | 1938 Cadillac V-16 Presidential Limousine |    20.61
 Classic Cars     | S24_2840    | 1958 Chevy Corvette Limited Edition       |    15.91
 Planes           | S24_3949    | Corsair F4U ( Bird Cage)                  |    29.34
 Motorcycles      | S32_2206    | 1982 Ducati 996 R                         |    24.14
 Trains           | S32_3207    | 1950's Chicago Surface Lines Streetcar    |    26.72
 Ships            | S72_3212    | Pont Yacht                                |    33.30
(7 rows)
```

## Key takeaways
- `MIN()` returns the smallest value in a set; `DISTINCT` has no effect on it.
- Combine it with `WHERE`, subqueries (plain or correlated), `GROUP BY` and `HAVING`.
