# MySQL BIN() Function

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-string-functions/mysql-bin-function/ |
| **Category** | MySQL String Functions |
| **Sample database** | own demo table `permissions` |
| **MySQL version notes** | None stated in source |

## Overview
`BIN()` converts a number into a string containing its binary (base-2) representation.

## Introduction to the MySQL BIN() function

```sql
BIN(n)
```

- `n` is a `BIGINT` value.
- `NULL` input returns `NULL`.
- `BIN(n)` gives the same result as `CONV(n, 10, 2)` (convert from base 10 to base 2).

## MySQL BIN() function examples

### Example 1: Simple BIN() call
```sql
SELECT BIN(3);
```
**Output:**
```text
+--------+
| BIN(3) |
+--------+
| 11     |
+--------+
1 row in set (0.00 sec)
```

### Example 2: Using BIN() with table data
Step 1, create a `permissions` table with an `id` and an integer `flags` column:

```sql
CREATE TABLE permissions(
    id INT AUTO_INCREMENT PRIMARY KEY,
    flags INT NOT NULL
);
```

Step 2, add some rows:

```sql
INSERT INTO permissions(flags)
VALUES
  (3),
  (5),
  (7);
```

Step 3, show each `flags` value in binary form:

```sql
SELECT 
  id, 
  flags, 
  BIN(flags) 
FROM 
  permissions;
```
**Output:**
```text
+----+-------+------------+
| id | flags | BIN(flags) |
+----+-------+------------+
|  1 |     3 | 11         |
|  2 |     5 | 101        |
|  3 |     7 | 111        |
+----+-------+------------+
3 rows in set (0.00 sec)
```
Seeing the bits makes it easy to tell which permission flags are set in each value.

## Key takeaways
- `BIN()` returns the binary representation of a number as a string.
