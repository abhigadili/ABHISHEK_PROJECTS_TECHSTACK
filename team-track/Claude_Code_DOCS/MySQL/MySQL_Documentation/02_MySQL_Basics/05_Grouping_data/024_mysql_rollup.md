# MySQL ROLLUP

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-basics/mysql-rollup/ |
| **Category** | MySQL Basics › Grouping data |
| **Sample database** | classicmodels (`orderdetails`, `orders`, `products`) used to build a demo table `sales` |
| **MySQL version notes** | `GROUPING()` may be used in `ORDER BY` as of MySQL 8.0.12 |

## Overview
`ROLLUP` is an extension of `GROUP BY` that adds subtotal rows and a grand-total row to a grouped result,
following the hierarchy of the grouping columns. The `GROUPING()` function tells those summary rows apart.

## Setting up a sample table

Build a `sales` table holding order value summarised by product line and year, using data from `products`,
`orders` and `orderdetails`:

```sql
CREATE TABLE sales
SELECT
    productLine,
    YEAR(orderDate) orderYear,
    SUM(quantityOrdered * priceEach) orderValue
FROM
    orderdetails
        INNER JOIN
    orders USING (orderNumber)
        INNER JOIN
    products USING (productCode)
GROUP BY
    productLine ,
    YEAR(orderDate);
```

Look at its contents:

```sql
SELECT * FROM sales;
```

**Output:**
```text
+------------------+-----------+------------+
| productLine      | orderYear | orderValue |
+------------------+-----------+------------+
| Classic Cars     |      2003 | 1374832.22 |
| Classic Cars     |      2004 | 1763136.73 |
| Classic Cars     |      2005 |  715953.54 |
| Motorcycles      |      2003 |  348909.24 |
| Motorcycles      |      2004 |  527243.84 |
| Motorcycles      |      2005 |  245273.04 |
| Planes           |      2003 |  309784.20 |
| Planes           |      2004 |  471971.46 |
| Planes           |      2005 |  172881.88 |
| Ships            |      2003 |  222182.08 |
| Ships            |      2004 |  337326.10 |
| Ships            |      2005 |  104490.16 |
| Trains           |      2003 |   65822.05 |
| Trains           |      2004 |   96285.53 |
| Trains           |      2005 |   26425.34 |
| Trucks and Buses |      2003 |  376657.12 |
| Trucks and Buses |      2004 |  465390.00 |
| Trucks and Buses |      2005 |  182066.45 |
| Vintage Cars     |      2003 |  619161.48 |
| Vintage Cars     |      2004 |  854551.85 |
| Vintage Cars     |      2005 |  323846.30 |
+------------------+-----------+------------+
21 rows in set (0.00 sec)
```

## ROLLUP overview

### Grouping sets
A *grouping set* is the set of columns you group on. This query uses the grouping set `(productline)`:

```sql
SELECT 
    productline, 
    SUM(orderValue) totalOrderValue
FROM
    sales
GROUP BY 
    productline;
```

**Output:**
```text
+------------------+-----------------+
| productline      | totalOrderValue |
+------------------+-----------------+
| Classic Cars     |      3853922.49 |
| Motorcycles      |      1121426.12 |
| Planes           |       954637.54 |
| Ships            |       663998.34 |
| Trains           |       188532.92 |
| Trucks and Buses |      1024113.57 |
| Vintage Cars     |      1797559.63 |
+------------------+-----------------+
7 rows in set (0.00 sec)
```

This one uses the empty grouping set `()` - the whole table is one group:

```sql
SELECT 
    SUM(orderValue) totalOrderValue
FROM
    sales;
```

**Output:**
```text
+-----------------+
| totalOrderValue |
+-----------------+
|      9604190.61 |
+-----------------+
1 row in set (0.00 sec)
```

### Combining grouping sets with UNION ALL
To get several grouping sets in a single result, you could glue queries together with `UNION ALL`:

```sql
SELECT 
    productline, 
    SUM(orderValue) totalOrderValue
FROM
    sales
GROUP BY 
    productline 
UNION ALL
SELECT 
    NULL, 
    SUM(orderValue) totalOrderValue
FROM
    sales;
```

**Output:**
```text
+------------------+-----------------+
| productline      | totalOrderValue |
+------------------+-----------------+
| Classic Cars     |      3853922.49 |
| Motorcycles      |      1121426.12 |
| Planes           |       954637.54 |
| Ships            |       663998.34 |
| Trains           |       188532.92 |
| Trucks and Buses |      1024113.57 |
| Vintage Cars     |      1797559.63 |
| NULL             |      9604190.61 |
+------------------+-----------------+
8 rows in set (0.00 sec)
```

- `UNION ALL` needs the same number of columns in every query, so the second query selects `NULL` as a
  placeholder for the product line.
- That `NULL` in `productLine` marks the grand-total (super-aggregate) row.

Drawbacks of this approach:
- The statement is long.
- It may perform poorly, because the engine runs two separate queries internally and merges their results.

`ROLLUP` addresses both problems.

### ROLLUP syntax
`ROLLUP` is written as part of `GROUP BY`:

```sql
SELECT 
    select_list
FROM 
    table_name
GROUP BY
    c1, c2, c3 WITH ROLLUP;
```

It produces multiple grouping sets from the columns/expressions listed in `GROUP BY`:

```sql
SELECT 
    productLine, 
    SUM(orderValue) totalOrderValue
FROM
    sales
GROUP BY 
    productline WITH ROLLUP;
```

**Output:**
```text
+------------------+-----------------+
| productLine      | totalOrderValue |
+------------------+-----------------+
| Classic Cars     |      3853922.49 |
| Motorcycles      |      1121426.12 |
| Planes           |       954637.54 |
| Ships            |       663998.34 |
| Trains           |       188532.92 |
| Trucks and Buses |      1024113.57 |
| Vintage Cars     |      1797559.63 |
| NULL             |      9604190.61 |
+------------------+-----------------+
8 rows in set (0.00 sec)
```

The result contains the per-product-line subtotals plus a grand total (the `NULL` row).

### Hierarchy with multiple columns
With more than one `GROUP BY` column, `ROLLUP` treats the columns as a hierarchy, in the order listed. For

```sql
GROUP BY c1, c2, c3 WITH ROLLUP
```

the assumed hierarchy is

```sql
c1 > c2 > c3
```

and the grouping sets generated are:

```sql
(c1, c2, c3)
(c1, c2)
(c1)
()
```

With two columns,

```sql
GROUP BY c1, c2 WITH ROLLUP
```

the grouping sets are:

```sql
(c1, c2)
(c1)
()
```

### Example: product line, then year

```sql
SELECT 
    productLine, 
    orderYear,
    SUM(orderValue) totalOrderValue
FROM
    sales
GROUP BY 
    productline, 
    orderYear 
WITH ROLLUP;
```

**Output:**
```text
+------------------+-----------+-----------------+
| productLine      | orderYear | totalOrderValue |
+------------------+-----------+-----------------+
| Classic Cars     |      2003 |      1374832.22 |
| Classic Cars     |      2004 |      1763136.73 |
| Classic Cars     |      2005 |       715953.54 |
| Classic Cars     |      NULL |      3853922.49 |
| Motorcycles      |      2003 |       348909.24 |
| Motorcycles      |      2004 |       527243.84 |
| Motorcycles      |      2005 |       245273.04 |
| Motorcycles      |      NULL |      1121426.12 |
| Planes           |      2003 |       309784.20 |
| Planes           |      2004 |       471971.46 |
| Planes           |      2005 |       172881.88 |
| Planes           |      NULL |       954637.54 |
| Ships            |      2003 |       222182.08 |
| Ships            |      2004 |       337326.10 |
| Ships            |      2005 |       104490.16 |
| Ships            |      NULL |       663998.34 |
| Trains           |      2003 |        65822.05 |
| Trains           |      2004 |        96285.53 |
| Trains           |      2005 |        26425.34 |
| Trains           |      NULL |       188532.92 |
| Trucks and Buses |      2003 |       376657.12 |
| Trucks and Buses |      2004 |       465390.00 |
| Trucks and Buses |      2005 |       182066.45 |
| Trucks and Buses |      NULL |      1024113.57 |
| Vintage Cars     |      2003 |       619161.48 |
| Vintage Cars     |      2004 |       854551.85 |
| Vintage Cars     |      2005 |       323846.30 |
| Vintage Cars     |      NULL |      1797559.63 |
| NULL             |      NULL |      9604190.61 |
+------------------+-----------+-----------------+
29 rows in set (0.00 sec)
```

A subtotal row appears whenever the product line changes, and a grand total is added at the end. The
hierarchy here is:

```sql
productLine > orderYear
```

### Example: reversed hierarchy - year, then product line

```sql
SELECT 
    orderYear,
    productLine, 
    SUM(orderValue) totalOrderValue
FROM
    sales
GROUP BY 
    orderYear,
    productline
WITH ROLLUP;
```

**Output:**
```text
+-----------+------------------+-----------------+
| orderYear | productLine      | totalOrderValue |
+-----------+------------------+-----------------+
|      2003 | Classic Cars     |      1374832.22 |
|      2003 | Motorcycles      |       348909.24 |
|      2003 | Planes           |       309784.20 |
|      2003 | Ships            |       222182.08 |
|      2003 | Trains           |        65822.05 |
|      2003 | Trucks and Buses |       376657.12 |
|      2003 | Vintage Cars     |       619161.48 |
|      2003 | NULL             |      3317348.39 |
|      2004 | Classic Cars     |      1763136.73 |
|      2004 | Motorcycles      |       527243.84 |
|      2004 | Planes           |       471971.46 |
|      2004 | Ships            |       337326.10 |
|      2004 | Trains           |        96285.53 |
|      2004 | Trucks and Buses |       465390.00 |
|      2004 | Vintage Cars     |       854551.85 |
|      2004 | NULL             |      4515905.51 |
|      2005 | Classic Cars     |       715953.54 |
|      2005 | Motorcycles      |       245273.04 |
|      2005 | Planes           |       172881.88 |
|      2005 | Ships            |       104490.16 |
|      2005 | Trains           |        26425.34 |
|      2005 | Trucks and Buses |       182066.45 |
|      2005 | Vintage Cars     |       323846.30 |
|      2005 | NULL             |      1770936.71 |
|      NULL | NULL             |      9604190.61 |
+-----------+------------------+-----------------+
25 rows in set (0.00 sec)
```

Now a subtotal row appears each time the year changes, again followed by the grand total. The hierarchy is:

```sql
orderYear > productLine
```

## The GROUPING() function

`GROUPING()` tells you whether a `NULL` in the result is a real value or a placeholder in a subtotal/total row:

- It returns 1 when the `NULL` belongs to a super-aggregate row, and 0 otherwise.
- It can be used in the select list, in `HAVING`, and in `ORDER BY`.

**Version note:** `GROUPING()` is allowed in `ORDER BY` as of MySQL 8.0.12.

### Example: showing GROUPING() values

```sql
SELECT 
    orderYear,
    productLine, 
    SUM(orderValue) totalOrderValue,
    GROUPING(orderYear),
    GROUPING(productLine)
FROM
    sales
GROUP BY 
    orderYear,
    productline
WITH ROLLUP;
```

**Output:**
```text
+-----------+------------------+-----------------+---------------------+-----------------------+
| orderYear | productLine      | totalOrderValue | GROUPING(orderYear) | GROUPING(productLine) |
+-----------+------------------+-----------------+---------------------+-----------------------+
|      2003 | Classic Cars     |      1374832.22 |                   0 |                     0 |
|      2003 | Motorcycles      |       348909.24 |                   0 |                     0 |
|      2003 | Planes           |       309784.20 |                   0 |                     0 |
|      2003 | Ships            |       222182.08 |                   0 |                     0 |
|      2003 | Trains           |        65822.05 |                   0 |                     0 |
|      2003 | Trucks and Buses |       376657.12 |                   0 |                     0 |
|      2003 | Vintage Cars     |       619161.48 |                   0 |                     0 |
|      2003 | NULL             |      3317348.39 |                   0 |                     1 |
|      2004 | Classic Cars     |      1763136.73 |                   0 |                     0 |
|      2004 | Motorcycles      |       527243.84 |                   0 |                     0 |
|      2004 | Planes           |       471971.46 |                   0 |                     0 |
|      2004 | Ships            |       337326.10 |                   0 |                     0 |
|      2004 | Trains           |        96285.53 |                   0 |                     0 |
|      2004 | Trucks and Buses |       465390.00 |                   0 |                     0 |
|      2004 | Vintage Cars     |       854551.85 |                   0 |                     0 |
|      2004 | NULL             |      4515905.51 |                   0 |                     1 |
|      2005 | Classic Cars     |       715953.54 |                   0 |                     0 |
|      2005 | Motorcycles      |       245273.04 |                   0 |                     0 |
|      2005 | Planes           |       172881.88 |                   0 |                     0 |
|      2005 | Ships            |       104490.16 |                   0 |                     0 |
|      2005 | Trains           |        26425.34 |                   0 |                     0 |
|      2005 | Trucks and Buses |       182066.45 |                   0 |                     0 |
|      2005 | Vintage Cars     |       323846.30 |                   0 |                     0 |
|      2005 | NULL             |      1770936.71 |                   0 |                     1 |
|      NULL | NULL             |      9604190.61 |                   1 |                     1 |
+-----------+------------------+-----------------+---------------------+-----------------------+
25 rows in set (0.00 sec)
```

- `GROUPING(orderYear)` is 1 only where the `NULL` in `orderYear` comes from a super-aggregate row.
- `GROUPING(productLine)` is 1 only where the `NULL` in `productLine` comes from a super-aggregate row.

### Example: replacing super-aggregate NULLs with labels

A common use of `GROUPING()` is to swap those `NULL`s for readable labels. Here `IF()` is combined with
`GROUPING()`:

```sql
SELECT 
    IF(GROUPING(orderYear),
        'All Years',
        orderYear) orderYear,
    IF(GROUPING(productLine),
        'All Product Lines',
        productLine) productLine,
    SUM(orderValue) totalOrderValue
FROM
    sales
GROUP BY 
    orderYear , 
    productline 
WITH ROLLUP;
```

**Output:**
```text
+-----------+-------------------+-----------------+
| orderYear | productLine       | totalOrderValue |
+-----------+-------------------+-----------------+
| 2003      | Classic Cars      |      1374832.22 |
| 2003      | Motorcycles       |       348909.24 |
| 2003      | Planes            |       309784.20 |
| 2003      | Ships             |       222182.08 |
| 2003      | Trains            |        65822.05 |
| 2003      | Trucks and Buses  |       376657.12 |
| 2003      | Vintage Cars      |       619161.48 |
| 2003      | All Product Lines |      3317348.39 |
| 2004      | Classic Cars      |      1763136.73 |
| 2004      | Motorcycles       |       527243.84 |
| 2004      | Planes            |       471971.46 |
| 2004      | Ships             |       337326.10 |
| 2004      | Trains            |        96285.53 |
| 2004      | Trucks and Buses  |       465390.00 |
| 2004      | Vintage Cars      |       854551.85 |
| 2004      | All Product Lines |      4515905.51 |
| 2005      | Classic Cars      |       715953.54 |
| 2005      | Motorcycles       |       245273.04 |
| 2005      | Planes            |       172881.88 |
| 2005      | Ships             |       104490.16 |
| 2005      | Trains            |        26425.34 |
| 2005      | Trucks and Buses  |       182066.45 |
| 2005      | Vintage Cars      |       323846.30 |
| 2005      | All Product Lines |      1770936.71 |
| All Years | All Product Lines |      9604190.61 |
+-----------+-------------------+-----------------+
```

## Key takeaways
- `ROLLUP` (written `WITH ROLLUP` after the `GROUP BY` list) generates several grouping sets at once,
  treating the `GROUP BY` columns as a hierarchy - giving subtotals and a grand total.
- It replaces longer, slower `UNION ALL` constructions.
- `GROUPING()` identifies super-aggregate `NULL`s so you can label them.

## Additional explanation (not from source)
- If a grouping column itself contains real `NULL` values, `GROUPING()` is the only reliable way to tell
  them apart from the `NULL`s that `ROLLUP` adds.
