# MySQL OR Operator

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-basics/mysql-or/ |
| **Category** | MySQL Basics › Filtering data |
| **Sample database** | classicmodels (`customers`) |
| **MySQL version notes** | None stated in source |

## Overview
This tutorial covers the logical `OR` operator: its results for zero, non-zero and `NULL` operands, short-circuit
evaluation, precedence relative to `AND`, and how to use it (with parentheses) in `WHERE` clauses.

## Introduction to the MySQL OR operator
`OR` combines two Boolean expressions:

```sql
A OR B
```

### Example 1: Non-NULL operands, at least one non-zero -> 1
When neither operand is `NULL`, `OR` returns `1` (true) if either operand is non-zero:

```sql
SELECT 1 OR 1, 1 OR 0, 0 OR 1;
```
**Output:**
```text
+--------+--------+--------+
| 1 OR 1 | 1 OR 0 | 0 OR 1 |
+--------+--------+--------+
|      1 |      1 |      1 |
+--------+--------+--------+
1 row in set (0.00 sec)
```

### Example 2: Both operands zero -> 0
```sql
SELECT 0 OR 0;
```
**Output:**
```text
+--------+
| 0 OR 0 |
+--------+
|      0 |
+--------+
1 row in set (0.00 sec)
```

### Example 3: NULL operands
If one or both operands are `NULL`, `OR` returns `1` when the other operand is non-zero; otherwise it returns `NULL`:

```sql
SELECT 1 OR NULL, 0 OR NULL, NULL or NULL;
```
**Output:**
```text
+-----------+-----------+--------------+
| 1 OR NULL | 0 OR NULL | NULL or NULL |
+-----------+-----------+--------------+
|         1 |      NULL |         NULL |
+-----------+-----------+--------------+
1 row in set (0.00 sec)
```

### OR truth table
|  | TRUE | FALSE | NULL |
|---|---|---|---|
| TRUE | TRUE | TRUE | TRUE |
| FALSE | TRUE | FALSE | NULL |
| NULL | TRUE | NULL | NULL |

## OR and short-circuit evaluation
Like `AND`, `OR` short-circuits: MySQL stops evaluating as soon as it knows the result.

### Example 4: Short-circuit skips a division by zero
```sql
SELECT 1 = 1 OR 1 / 0;
```
**Output:**
```text
+----------------+
| 1 = 1 OR 1 / 0 |
+----------------+
|              1 |
+----------------+
1 row in set (0.00 sec)
```
`1 = 1` is always `1`, so the overall result is already `1` and `1 / 0` is never evaluated (evaluating it would
raise an error).

## Operator precedence
When an expression mixes `AND` and `OR`, MySQL evaluates higher-precedence operators first. `AND` has higher
precedence than `OR`, so `AND` is applied first.

### Example 5: AND evaluated before OR
```sql
SELECT 1 OR 0 AND 0;
```
**Output:**
```text
+--------------+
| 1 OR 0 AND 0 |
+--------------+
|            1 |
+--------------+
1 row in set (0.00 sec)
```
Evaluation steps:

```text
1 OR 0 AND 0 = 1 OR 0 = 1
```

### Example 6: Parentheses change the order
```sql
SELECT (1 OR 0) AND 0;
```
**Output:**
```text
+----------------+
| (1 OR 0) AND 0 |
+----------------+
|              0 |
+----------------+
1 row in set (0.00 sec)
```
Evaluation steps:

```text
(1 OR 0) AND 0 = 1 AND 0 = 0
```

## MySQL OR operator examples
These use the `customers` table (diagram in source).

### Example 7: Customers in the USA or France
```sql
SELECT    
	customername, 
	country
FROM    
	customers
WHERE country = 'USA' OR 
      country = 'France';
```
**Output:**
```text
+------------------------------+---------+
| customername                 | country |
+------------------------------+---------+
| Atelier graphique            | France  |
| Signal Gift Stores           | USA     |
| La Rochelle Gifts            | France  |
| Mini Gifts Distributors Ltd. | USA     |
| Mini Wheels Co.              | USA     |
| Land of Toys Inc.            | USA     |
| Saveley & Henriot, Co.       | France  |
| Muscle Machine Inc           | USA     |
| Diecast Classics Inc.        | USA     |
...
```

### Example 8: USA or France, with credit limit over 100,000 (with parentheses)
```sql
SELECT   
	customername, 
	country, 
	creditLimit
FROM   
	customers
WHERE(country = 'USA'
		OR country = 'France')
	  AND creditlimit > 100000;
```
**Output:**
```text
+------------------------------+---------+-------------+
| customername                 | country | creditLimit |
+------------------------------+---------+-------------+
| La Rochelle Gifts            | France  |   118200.00 |
| Mini Gifts Distributors Ltd. | USA     |   210500.00 |
| Land of Toys Inc.            | USA     |   114900.00 |
| Saveley & Henriot, Co.       | France  |   123900.00 |
| Muscle Machine Inc           | USA     |   138500.00 |
| Diecast Classics Inc.        | USA     |   100600.00 |
| Collectable Mini Designs Co. | USA     |   105000.00 |
| Marta's Replicas Co.         | USA     |   123700.00 |
| Mini Classics                | USA     |   102700.00 |
| Corporate Gift Ideas Co.     | USA     |   105000.00 |
| Online Diecast Creations Co. | USA     |   114200.00 |
+------------------------------+---------+-------------+
11 rows in set (0.00 sec)
```

### Example 9: The same conditions without parentheses
Without parentheses, `AND` binds first, so the query returns **all** USA customers plus French customers whose
credit limit exceeds 100,000 - note the USA rows with low or zero credit limits:

```sql
SELECT    
    customername, 
    country, 
    creditLimit
FROM    
    customers
WHERE 
    country = 'USA'
    OR country = 'France'
    AND creditlimit > 100000;
```
**Output:**
```text
+------------------------------+---------+-------------+
| customername                 | country | creditLimit |
+------------------------------+---------+-------------+
| Signal Gift Stores           | USA     |    71800.00 |
| La Rochelle Gifts            | France  |   118200.00 |
| Mini Gifts Distributors Ltd. | USA     |   210500.00 |
| Mini Wheels Co.              | USA     |    64600.00 |
| Land of Toys Inc.            | USA     |   114900.00 |
| Saveley & Henriot, Co.       | France  |   123900.00 |
| Muscle Machine Inc           | USA     |   138500.00 |
| Diecast Classics Inc.        | USA     |   100600.00 |
| Technics Stores Inc.         | USA     |    84600.00 |
| American Souvenirs Inc       | USA     |        0.00 |
...
```

## Key takeaways
- `OR` combines two Boolean expressions and is true when either is true; otherwise false (or `NULL` per the truth
  table).
- In an expression with both operators, `AND` is evaluated before `OR`.
- Use parentheses to control the evaluation order.
