# MySQL ROW_NUMBER Function

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-window-functions/mysql-row_number-function/ |
| **Category** | MySQL Window Functions |
| **Sample database** | classicmodels (`products`); own demo table `t` |
| **MySQL version notes** | `ROW_NUMBER()` available from MySQL 8.0 |

## Overview
`ROW_NUMBER()` is a window (analytic) function that gives each row of a result set a sequential number,
starting at 1. This tutorial shows its syntax and four practical uses.

**Version note:** `ROW_NUMBER()` was introduced in MySQL 8.0. On older versions you can only emulate parts of its
behaviour with other techniques (see the ROW_NUMBER emulation tutorial).

## Introduction to MySQL ROW_NUMBER() function
Syntax:
```sql
ROW_NUMBER() OVER (<partition_definition> <order_definition>)
```

### partition_definition
```sql
PARTITION BY <expression>,[{,<expression>}...]
```
- `PARTITION BY` divides the rows into smaller groups. Each expression may be anything you could put in a
  `GROUP BY` clause; several expressions are separated by commas.
- The clause is optional. Without it, the whole result set is one partition. With it, each partition acts as
  a window.

### order_definition
```sql
ORDER BY <expression> [ASC|DESC],[{,<expression>}...]
```
- This `ORDER BY` sets the order in which rows are numbered. It is separate from (and independent of) the
  query's own `ORDER BY` clause.

## MySQL ROW_NUMBER() function examples
The examples use the `products` table from the sample database (the source shows its structure as a screenshot).

### Example 1: Assigning sequential numbers to rows
```sql
SELECT 
  ROW_NUMBER() OVER (
    ORDER BY productName
  ) row_num, 
  productName, 
  msrp 
FROM 
  products 
ORDER BY 
  productName;
```
**Output:** shown only as a screenshot in the source; it lists products alphabetically by name with a
`row_num` column counting 1, 2, 3, ...

### Example 2: Finding the top N rows of every group
`ROW_NUMBER()` is handy for "top N per group" questions, such as the top three sales employees per channel or
the top five products per category. This query returns the three products with the highest stock in each
product line:
```sql
WITH inventory AS (
  SELECT 
    productLine, 
    productName, 
    quantityInStock, 
    ROW_NUMBER() OVER (
      PARTITION BY productLine 
      ORDER BY 
        quantityInStock DESC
    ) row_num 
  FROM 
    products
) 
SELECT 
  productLine, 
  productName, 
  quantityInStock 
FROM 
  inventory 
WHERE 
  row_num <= 3;
```
- The CTE numbers products within each product line, ordered by `quantityInStock` from high to low; the
  numbering restarts for each product line.
- The outer query keeps rows whose number is 3 or less.

**Output:** shown only as a screenshot in the source (up to three products per product line).

### Example 3: Removing duplicate rows
`ROW_NUMBER()` can make otherwise identical rows distinguishable so the extras can be deleted.

Step 1 - create a table containing duplicates:
```sql
CREATE TABLE t (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(10) NOT NULL
);

INSERT INTO t(name) 
VALUES('A'),
      ('B'),
      ('B'),
      ('C'),
      ('C'),
      ('C'),
      ('D');
SELECT * FROM t;
```
**Output:**
```text
+----+------+
| id | name |
+----+------+
|  1 | A    |
|  2 | B    |
|  3 | B    |
|  4 | C    |
|  5 | C    |
|  6 | C    |
|  7 | D    |
+----+------+
7 rows in set (0.00 sec)
```

Step 2 - number rows within groups of the same value; numbering restarts for each distinct name:
```sql
SELECT 
  id, 
  name, 
  ROW_NUMBER() OVER (
    PARTITION BY name
    ORDER BY id
  ) AS row_num 
FROM 
  t;
```
**Output:**
```text
+----+------+---------+
| id | name | row_num |
+----+------+---------+
|  1 | A    |       1 |
|  2 | B    |       1 |
|  3 | B    |       2 |
|  4 | C    |       1 |
|  5 | C    |       2 |
|  6 | C    |       3 |
|  7 | D    |       1 |
+----+------+---------+
7 rows in set (0.00 sec)
```
Rows with `row_num` = 1 are the ones to keep; everything above 1 is a duplicate.

Step 3 - delete the duplicates using a CTE joined to the table:
```sql
WITH dups AS (
  SELECT 
    id, 
    name, 
    ROW_NUMBER() OVER(
      PARTITION BY name 
      ORDER BY id
    ) AS row_num 
  FROM 
    t
) 
DELETE FROM 
  t USING t 
  INNER JOIN dups ON t.id = dups.id 
WHERE 
  dups.row_num > 1;
```
MySQL cannot delete directly from a CTE, so the workaround is to join the base table with the CTE and delete
from the base table.

Step 4 - verify:
```sql
 select * from t;
```
**Output:**
```text
+----+------+
| id | name |
+----+------+
|  1 | A    |
|  2 | B    |
|  4 | C    |
|  7 | D    |
+----+------+
4 rows in set (0.00 sec)
```

### Example 4: Pagination using the ROW_NUMBER() function
Since every row gets a unique number, you can select a page by number range. With 10 products per page, the
second page is rows 11 to 20:
```sql
SELECT 
  * 
FROM 
  (
    SELECT 
      productName, 
      msrp, 
      row_number() OVER (
        order by 
          msrp
      ) AS row_num 
    FROM 
      products
  ) t 
WHERE 
  row_num BETWEEN 11 AND 20;
```
**Output:**
```text
+------------------------------------------+-------+---------+
| productName                              | msrp  | row_num |
+------------------------------------------+-------+---------+
| 1936 Mercedes-Benz 500K Special Roadster | 53.91 |      11 |
| 1954 Greyhound Scenicruiser              | 54.11 |      12 |
| Pont Yacht                               | 54.60 |      13 |
| 1970 Dodge Coronet                       | 57.80 |      14 |
| 1962 City of Detroit Streetcar           | 58.58 |      15 |
| 1911 Ford Town Car                       | 60.54 |      16 |
| 1936 Harley Davidson El Knucklehead      | 60.57 |      17 |
| 1926 Ford Fire Engine                    | 60.77 |      18 |
| 1971 Alpine Renault 1600s                | 61.23 |      19 |
| 1950's Chicago Surface Lines Streetcar   | 62.14 |      20 |
+------------------------------------------+-------+---------+
10 rows in set (0.01 sec)
```

## Key takeaways
- `ROW_NUMBER()` generates a sequential number for each row in a result set (or per partition).
- Common uses: plain numbering, top-N per group, finding/removing duplicates, and pagination.

## Additional explanation (not from source)
- Unlike `RANK()`, `ROW_NUMBER()` never repeats a number within a partition, even for ties; which tied row
  gets the lower number depends on the `ORDER BY` inside `OVER()`.
