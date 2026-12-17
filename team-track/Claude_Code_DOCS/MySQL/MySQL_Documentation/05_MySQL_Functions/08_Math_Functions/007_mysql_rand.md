# MySQL RAND() Function

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-math-functions/mysql-rand/ |
| **Category** | MySQL Math Functions |
| **Sample database** | classicmodels (`employees`) |
| **MySQL version notes** | None stated in source |

## Overview
`RAND()` produces a random floating-point number. The page shows how to seed it, how to turn it into a
random integer in a range, how to pick random rows, and how to wrap the logic in a stored function.

## Introduction to MySQL RAND() function
`RAND()` returns a value `v` such that:
```sql
0 <= v < 1.0
```

Syntax:
```sql
RAND(seed)
```
`seed` is an optional integer used to seed the random generator.

### Example 1: A random number between 0 and 1
```sql
SELECT RAND();
```
**Output:**
```text
+--------------------+
| RAND()             |
+--------------------+
| 0.6090137591669464 |
+--------------------+
1 row in set (0.00 sec)
```

### Example 2: Using a constant seed
With a constant seed, `RAND()` produces the same value every time it is run:
```sql
SELECT RAND(1);
```

### Example 3: A random integer in a range
To get a random integer `R` with `i <= R < j`, combine `RAND()` with `FLOOR()`:
```sql
FLOOR(i + RAND() * (j − i))
```
For example, a random number between 1 and 10:
```sql
SELECT FLOOR(1 + RAND() * 9);
```
**Output:**
```text
+-----------------------+
| FLOOR(1 + RAND() * 9) |
+-----------------------+
|                     5 |
+-----------------------+
1 row in set (0.01 sec)
```

> **Added note (not from source):** the formula line uses a typographic minus sign (`−`) as on the source page;
> type a normal hyphen-minus `-` in real SQL. Also, `FLOOR(1 + RAND() * 9)` yields 1 to 9; use `* 10` to
> include 10.

## MySQL RAND() function with table data example
Uses the `employees` table (diagram shown as an image in the source).

### Example 4: Sorting rows randomly
For small tables, `RAND()` in `ORDER BY` shuffles the rows:
```sql
SELECT 
  firstName 
FROM 
  employees 
ORDER BY 
  RAND();
```

### Example 5: Picking a number of random rows
Add `LIMIT` to take a random sample:
```sql
SELECT 
  firstName 
FROM 
  employees 
ORDER BY 
  RAND()
LIMIT 5;
```
Each execution returns a different set of rows.

## Creating a random function that returns a random integer in a range of integers

### Example 6: The RAND_BETWEEN stored function
If you need random integers between two bounds often, a stored function helps:
```sql
DELIMITER $$

CREATE FUNCTION RAND_BETWEEN(min INT, max INT)
RETURNS INT
DETERMINISTIC
BEGIN
 RETURN FLOOR(min + (RAND() * (max-min)));
END $$

DELIMITER ;
```
`RAND_BETWEEN` takes `min` and `max` and returns a random integer where `min <= return_integer < max`.

Calling it for a value between 1 and 10:
```sql
SELECT RAND_BETWEEN(1,10);
```
**Output:**
```text
+--------------------+
| RAND_BETWEEN(1,10) |
+--------------------+
|                  4 |
+--------------------+
1 row in set (0.00 sec)
```

## Key takeaways
- `RAND()` returns a random number in the range 0 (inclusive) to 1 (exclusive).
- A constant seed makes the result repeatable.
- `FLOOR(i + RAND() * (j - i))` gives a random integer in `[i, j)`.
- `ORDER BY RAND()` (optionally with `LIMIT`) shuffles or samples rows of small tables.

## Additional explanation (not from source)
- `ORDER BY RAND()` must assign a random value to every row and sort them all, so it becomes slow on large tables.
