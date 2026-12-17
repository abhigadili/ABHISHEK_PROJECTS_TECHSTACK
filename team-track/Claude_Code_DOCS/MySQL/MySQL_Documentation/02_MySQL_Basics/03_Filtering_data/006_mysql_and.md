# MySQL AND Operator

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-basics/mysql-and/ |
| **Category** | MySQL Basics › Filtering data |
| **Sample database** | classicmodels (`customers`) |
| **MySQL version notes** | None stated in source |

## Overview
This tutorial explains the logical `AND` operator: how it evaluates with zero, non-zero and `NULL` operands, its
short-circuit behaviour, and how to use it to combine conditions when filtering data.

## Introduction to the MySQL AND operator
- MySQL has no true built-in Boolean type: `0` means FALSE and any non-zero value means TRUE.
- `AND` combines two or more Boolean expressions and returns `1`, `0` or `NULL`:

```sql
A AND B
```

- `A` and `B` are the **operands**; they may be literals or expressions.
- Result rules:
  - `1` when both operands are non-zero and not `NULL`;
  - `0` when at least one operand is zero;
  - `NULL` in the remaining cases (a `NULL` operand with no zero operand).

### Example 1: Both operands non-zero -> 1
```sql
SELECT 1 AND 1;
```
**Output:**
```text
+---------+
| 1 AND 1 |
+---------+
|       1 |
+---------+
1 row in set (0.00 sec)
```

### Example 2: Any zero operand -> 0
A zero on either side (or both) gives `0`, even when the other side is `NULL`:

```sql
SELECT 1 AND 0, 0 AND 1, 0 AND 0, 0 AND NULL;
```
**Output:**
```text
+---------+---------+---------+------------+
| 1 AND 0 | 0 AND 1 | 0 AND 0 | 0 AND NULL |
+---------+---------+---------+------------+
|       0 |       0 |       0 |          0 |
+---------+---------+---------+------------+
1 row in set (0.00 sec)
```

### Example 3: NULL with a non-zero operand, or both NULL -> NULL
```sql
SELECT 1 AND NULL, NULL AND NULL;
```
**Output:**
```text
+------------+---------------+
| 1 AND NULL | NULL AND NULL |
+------------+---------------+
|       NULL |          NULL |
+------------+---------------+
1 row in set (0.00 sec)
```

### AND truth table
|  | TRUE | FALSE | NULL |
|---|---|---|---|
| TRUE | TRUE | FALSE | NULL |
| FALSE | FALSE | FALSE | FALSE |
| NULL | NULL | FALSE | NULL |

### Where AND is used
In practice `AND` builds conditions in the `WHERE` clause of `SELECT`, `UPDATE` and `DELETE` statements, and in the
join conditions of `INNER JOIN` and `LEFT JOIN`.

### Short-circuit evaluation
MySQL stops evaluating an `AND` expression as soon as the result is known. This is called **short-circuit
evaluation**.

### Example 4: Short-circuit avoids division by zero
```sql
SELECT 1 = 0 AND 1 / 0 ;
```
**Output:**
```text
+-----------------+
| 1 = 0 AND 1 / 0 |
+-----------------+
|               0 |
+-----------------+
1 row in set (0.01 sec)
```
Only `1 = 0` is evaluated. It yields `0`, which already fixes the result of the whole expression as `0`, so MySQL
never evaluates `1 / 0` - which would otherwise produce a division-by-zero error.

## MySQL AND operator examples
These use the `customers` table (diagram in source).

### Example 5: Two conditions - customers in California, USA
```sql
SELECT 
    customername, 
    country, 
    state
FROM
    customers
WHERE
    country = 'USA' AND 
    state = 'CA';
```
**Output:**
```text
+------------------------------+---------+-------+
| customername                 | country | state |
+------------------------------+---------+-------+
| Mini Gifts Distributors Ltd. | USA     | CA    |
| Mini Wheels Co.              | USA     | CA    |
| Technics Stores Inc.         | USA     | CA    |
| Toys4GrownUps.com            | USA     | CA    |
| Boards & Toys Co.            | USA     | CA    |
| Collectable Mini Designs Co. | USA     | CA    |
| Corporate Gift Ideas Co.     | USA     | CA    |
| Men 'R' US Retailers, Ltd.   | USA     | CA    |
| The Sharp Gifts Warehouse    | USA     | CA    |
| West Coast Collectables Co.  | USA     | CA    |
| Signal Collectibles Ltd.     | USA     | CA    |
+------------------------------+---------+-------+
11 rows in set (0.00 sec)
```

### Example 6: Three conditions - California customers with credit limit over 100K
`AND` can chain more than two expressions:

```sql
SELECT 
    customername, 
    country, 
    state, 
    creditlimit
FROM
    customers
WHERE
    country = 'USA' AND 
    state = 'CA' AND 
    creditlimit > 100000;
```
**Output:**
```text
+------------------------------+---------+-------+-------------+
| customername                 | country | state | creditlimit |
+------------------------------+---------+-------+-------------+
| Mini Gifts Distributors Ltd. | USA     | CA    |   210500.00 |
| Collectable Mini Designs Co. | USA     | CA    |   105000.00 |
| Corporate Gift Ideas Co.     | USA     | CA    |   105000.00 |
+------------------------------+---------+-------+-------------+
3 rows in set (0.00 sec)
```

## Key takeaways
- `AND` combines Boolean expressions and is true only when both sides are true; otherwise it is false (or `NULL`
  per the truth table).
- Use `AND` to build conditions in the `WHERE` clause of `SELECT` statements.
- `AND` short-circuits once the result is determined.
