# MySQL NOT IN

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-basics/mysql-not-in/ |
| **Category** | MySQL Basics › Filtering data |
| **Sample database** | classicmodels (`offices`) |
| **MySQL version notes** | None stated in source |

## Overview
This tutorial explains `NOT IN`, which checks that a value does **not** match any value in a list.

## Introduction to the MySQL NOT IN operator
`NOT` placed before `IN` negates it:

```sql
value NOT IN (value1, value2, value3)
```
> **Added note (not from source):** the source writes the list as `(value1, value2, value2)`; the repeated
> `value2` is a typo corrected here to `value3`.

- Returns `1` when the value equals none of the list items, otherwise `0`.

### Example 1: Value is in the list -> 0
```sql
SELECT 1 NOT IN (1,2,3);
```
**Output:**
```text
+------------------+
| 1 NOT IN (1,2,3) |
+------------------+
|                0 |
+------------------+
1 row in set (0.00 sec)
```
`1` is in the list, so the claim "1 is not in the list" is false and the result is `0`.

### Example 2: Value is not in the list -> 1
```sql
SELECT 0 NOT IN (1,2,3);
```
**Output:**
```text
+------------------+
| 0 NOT IN (1,2,3) |
+------------------+
|                1 |
+------------------+
1 row in set (0.00 sec)
```

### Example 3: NULL on the left -> NULL
```sql
SELECT NULL NOT IN (1,2,3);
```
**Output:**
```text
+---------------------+
| NULL NOT IN (1,2,3) |
+---------------------+
|                NULL |
+---------------------+
1 row in set (0.00 sec)
```

### Equivalent forms
`NOT IN` is technically the same as:

```sql
NOT (value = value1 OR value = value2 OR value = value3)
```

or:

```sql
value <> value1 AND value <> value2 AND value <> value3
```
> **Added note (not from source):** the source's first form has the typo `valu3`, corrected here to `value3`.

## MySQL NOT IN operator example
Uses the `offices` table (image in source).

### Example 4: Offices outside France and the USA
```sql
SELECT
  officeCode,
  city,
  phone
FROM
  offices
WHERE
  country NOT IN ('USA', 'France')
ORDER BY
  city;
```
**Output:**
```text
+------------+--------+------------------+
| officeCode | city   | phone            |
+------------+--------+------------------+
| 7          | London | +44 20 7877 2041 |
| 6          | Sydney | +61 2 9264 2451  |
| 5          | Tokyo  | +81 33 224 5000  |
+------------+--------+------------------+
3 rows in set (0.02 sec)
```

## Key takeaways
- Use `NOT IN` to check that a value matches none of the values in a list.

## Additional explanation (not from source)
- If the list (or a subquery feeding `NOT IN`) contains a `NULL`, a non-matching value yields `NULL` rather than `1`,
  so such rows are filtered out of a `WHERE` clause. Be careful with `NOT IN (subquery)` when the subquery column
  can be `NULL`.
