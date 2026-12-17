# MySQL IS NULL

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-basics/mysql-is-null/ |
| **Category** | MySQL Basics › Filtering data |
| **Sample database** | classicmodels (`customers`) |
| **MySQL version notes** | None stated in source |

## Overview
This tutorial shows how to test whether a value is `NULL` with `IS NULL`, and the opposite test with `IS NOT NULL`.

## Introduction to the MySQL IS NULL operator
```sql
value IS NULL
```

- Returns true if `value` is `NULL`, false otherwise.
- MySQL has no native `BOOLEAN` type; Booleans are stored as `TINYINT(1)`, with `1` = true and `0` = false.
- `IS NULL` is a comparison operator, so it can be used wherever an operator is allowed, e.g. in the `SELECT` list or
  the `WHERE` clause.

### Example 1: IS NULL on literals
```sql
SELECT 1 IS NULL, 
       0 IS NULL, 
       NULL IS NULL; 
```
**Output** (as shown in the source):
```text
 1 IS NULL | 0 IS NULL | NULL IS NULL
-----------+-----------+--------------
         0 |         0 |            1
(1 row)
```

### IS NOT NULL
```sql
value IS NOT NULL
```
Returns true (`1`) if the value is not `NULL`, otherwise false (`0`).

### Example 2: IS NOT NULL on literals
```sql
SELECT 1 IS NOT NULL, 
       0 IS NOT NULL, 
       NULL IS NOT NULL; 
```
**Output:**
```text
 1 IS NOT NULL | 0 IS NOT NULL | NULL IS NOT NULL
---------------+---------------+------------------
             1 |             1 |                0
(1 row)
```

## MySQL IS NULL examples
These use the `customers` table (diagram in source).

### Example 3: Customers without a sales representative
```sql
SELECT
  customerName,
  country,
  salesrepemployeenumber
FROM
  customers
WHERE
  salesrepemployeenumber IS NULL
ORDER BY
  customerName;
```
**Output:**
```text
+--------------------------------+--------------+------------------------+
| customerName                   | country      | salesrepemployeenumber |
+--------------------------------+--------------+------------------------+
| ANG Resellers                  | Spain        |                   NULL |
| Anton Designs, Ltd.            | Spain        |                   NULL |
| Asian Shopping Network, Co     | Singapore    |                   NULL |
| Asian Treasures, Inc.          | Ireland      |                   NULL |
...
```

### Example 4: Customers with a sales representative
```sql
SELECT 
    customerName, 
    country, 
    salesrepemployeenumber
FROM
    customers
WHERE
    salesrepemployeenumber IS NOT NULL
ORDER BY 
   customerName;
```
**Output:**
```text
+------------------------------------+-------------+------------------------+
| customerName                       | country     | salesrepemployeenumber |
+------------------------------------+-------------+------------------------+
| Alpha Cognac                       | France      |                   1370 |
| American Souvenirs Inc             | USA         |                   1286 |
| Amica Models & Co.                 | Italy       |                   1401 |
| Anna's Decorations, Ltd            | Australia   |                   1611 |
...
```

## Key takeaways
- Use `IS NULL` to test whether a value is `NULL`; `IS NOT NULL` gives the opposite result.
- `value IS NULL` is true when the value is `NULL` and false otherwise.
- `value IS NOT NULL` is true when the value is not `NULL` and false when it is.

## Additional explanation (not from source)
- Comparing with `= NULL` does not work: it yields `NULL` (unknown), never true, so such a `WHERE` clause matches no
  rows. MySQL also offers the NULL-safe equality operator `<=>`.
