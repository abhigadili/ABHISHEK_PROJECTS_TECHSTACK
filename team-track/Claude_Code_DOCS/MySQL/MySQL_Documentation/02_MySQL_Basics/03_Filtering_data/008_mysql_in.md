# MySQL IN

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-basics/mysql-in/ |
| **Category** | MySQL Basics › Filtering data |
| **Sample database** | classicmodels (`offices`) |
| **MySQL version notes** | None stated in source |

## Overview
This tutorial shows how the `IN` operator tests whether a value matches any value in a list, how it behaves with
`NULL`, and how to use it in a `WHERE` clause as a shorter alternative to multiple `OR` conditions.

## Introduction to the MySQL IN operator
```sql
value IN (value1, value2, value3,...)
```

- Returns `1` (true) if `value` equals any item in the list, otherwise `0`.
- On the left, put the value to test - a column or an expression.
- In the parentheses, put a comma-separated list of candidate values.
- `IN` is functionally the same as a chain of `OR` comparisons:

```sql
value = value1 OR value = value2 OR value = value3 OR ...
```

### Example 1: Value in the list -> 1
```sql
SELECT 1 IN (1,2,3);
```
**Output:**
```text
+--------------+
| 1 IN (1,2,3) |
+--------------+
|            1 |
+--------------+
1 row in set (0.00 sec)
```

### Example 2: Value not in the list -> 0
```sql
SELECT 4 IN (1,2,3);
```
**Output:**
```text
+--------------+
| 4 IN (1,2,3) |
+--------------+
|            0 |
+--------------+
1 row in set (0.00 sec)
```

Typical uses: conditions in the `WHERE` clause of `SELECT`, `DELETE` and `UPDATE`, and queries that use a subquery.

## MySQL IN operator and NULL
`IN` generally returns `NULL` in two situations:
- the left-hand value is `NULL`; or
- the value matches nothing in the list **and** the list contains a `NULL`.

### Example 3: NULL on the left -> NULL
```sql
SELECT NULL IN (1,2,3);
```
**Output:**
```text
+-----------------+
| NULL IN (1,2,3) |
+-----------------+
|            NULL |
+-----------------+
1 row in set (0.00 sec)
```

### Example 4: No match and the list contains NULL -> NULL
```sql
SELECT 0 IN (1 , 2, 3, NULL);
```
**Output:**
```text
+-----------------------+
| 0 IN (1 , 2, 3, NULL) |
+-----------------------+
|                  NULL |
+-----------------------+
1 row in set (0.00 sec)
```

### Example 5: NULL on the left and NULL in the list -> NULL
`NULL` matches nothing in the list - not even the `NULL` item, because `NULL` is never equal to `NULL`:

```sql
SELECT NULL IN (1 , 2, 3, NULL);
```
**Output** (as shown in the source):
```text
 NULL IN (1 , 2, 3, NULL)
--------------------------
 NULL
(1 row)
```
> **Added note (not from source):** this output is printed in a different client's table style than the other
> examples; in the `mysql` client the result is likewise a single `NULL` value.

## MySQL IN operator examples
These use the `offices` table (shown as an image in the source).

### Example 6: Offices in the USA and France
```sql
SELECT 
    officeCode, 
    city, 
    phone, 
    country
FROM
    offices
WHERE
    country IN ('USA' , 'France');
```
**Output:**
```text
+------------+---------------+-----------------+---------+
| officeCode | city          | phone           | country |
+------------+---------------+-----------------+---------+
| 1          | San Francisco | +1 650 219 4782 | USA     |
| 2          | Boston        | +1 215 837 0825 | USA     |
| 3          | NYC           | +1 212 555 3000 | USA     |
| 4          | Paris         | +33 14 723 4404 | France  |
+------------+---------------+-----------------+---------+
4 rows in set (0.01 sec)
```

### Example 7: The equivalent query using OR
```sql
SELECT 
    officeCode, 
    city, 
    phone
FROM
    offices
WHERE
    country = 'USA' OR country = 'France';
```
This gives the same offices (the source shows no separate output). With a long list of values, the `OR` form gets
very long; `IN` keeps the query shorter and easier to read.

## Key takeaways
- `IN` checks whether a value belongs to a set of values.
- Use `IN` to build conditions in the `WHERE` clause.
