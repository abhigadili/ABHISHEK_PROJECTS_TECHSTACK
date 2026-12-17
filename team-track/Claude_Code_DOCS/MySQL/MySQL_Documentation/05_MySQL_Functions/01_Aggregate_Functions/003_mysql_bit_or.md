# MySQL BIT_OR() Function

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-aggregate-functions/mysql-bit_or/ |
| **Category** | MySQL Aggregate Functions |
| **Sample database** | none – own demo table `permissions` |
| **MySQL version notes** | None stated in source |

## Overview
`BIT_OR()` is an aggregate function that combines the values of a column with a **bitwise OR**.

## Introduction to MySQL BIT_OR() function
A bitwise (inclusive) OR compares two equal-length bit patterns pair by pair: the result bit is 0 only when
both bits are 0; in every other case it is 1.

Example: 0101 (5) OR 0011 (3) gives 0111 (7):
```text
0101 (decimal 5)
0011 (decimal 3)
----
0111 (decimal 7)
```

Basic syntax:
```sql
SELECT BIT_OR(column_name)
FROM table_name;
```
In practice `BIT_OR` is used for bit-level data such as permission systems.

## MySQL BIT_OR() function example

### Example 1: Collective permissions of users 1 and 2
Step 1 – create the `permissions` table; `user_id` identifies a user and `permission_flags` holds the user's
flags as a binary value:
```sql
CREATE TABLE permissions (
    user_id INT PRIMARY KEY,
    permission_flags INT
);
```
Step 2 – add some rows:
```sql
INSERT INTO permissions (user_id, permission_flags)
VALUES
    (1, 6),   -- Binary: 0110
    (2, 3),   -- Binary: 0011
    (3, 5);   -- Binary: 0101
```
Step 3 – merge the flags of users 1 and 2:
```sql
SELECT 
  BIT_OR(permission_flags) AS collective_permissions 
FROM 
  permissions 
WHERE 
  user_id IN (1, 2);
```
**Output:**
```text
+------------------------+
| collective_permissions |
+------------------------+
|                      7 |
+------------------------+
1 row in set (0.00 sec)
```
0110 OR 0011 = 0111, i.e. 7. Together, users 1 and 2 hold every flag that either of them has (e.g. read,
write, and possibly more, depending on what each bit means in your scheme).

## Key takeaways
- `BIT_OR()` performs a bitwise OR across the values of a column, giving the union of set bits.
