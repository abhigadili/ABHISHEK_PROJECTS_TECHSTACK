# MySQL BIT_AND() Function

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-aggregate-functions/mysql-bit_and/ |
| **Category** | MySQL Aggregate Functions |
| **Sample database** | none – own demo table `user_permissions` |
| **MySQL version notes** | None stated in source |

## Overview
`BIT_AND()` is an aggregate function that combines all values of a column with a **bitwise AND**.

## Introduction to MySQL BIT_AND() function
A bitwise AND lines up two bit strings of equal length and ANDs each pair of matching bits: the result bit is
1 only if both input bits are 1, otherwise 0.

Example: 0101 (5) AND 0011 (3) gives 0001 (1):
```text
0101 (decimal 5)
0011 (decimal 3)
----
0001 (decimal 1)
```

Basic syntax:
```sql
SELECT 
  BIT_AND(column_name) 
FROM 
  table_name;
```
Typical use: data stored as bit flags. In an access-control scheme, each bit may stand for one permission
(read, write, execute, ...), and `BIT_AND()` lets you work with those permissions at the bit level.

## MySQL BIT_AND() function example

### Example 1: Common permissions of all users
Step 1 – create the `user_permissions` table:
```sql
CREATE TABLE user_permissions (
    user_id INT PRIMARY KEY,
    permission_mask INT
);
```
Step 2 – insert three users with their permission masks (binary shown in comments):
```sql
INSERT INTO user_permissions (user_id, permission_mask)
VALUES
    (1, 7),  -- Binary: 0111
    (2, 3),  -- Binary: 0011
    (3, 5);  -- Binary: 0101
```
Step 3 – find the permissions shared by every user:
```sql
SELECT 
  BIT_AND(permission_mask) AS common_permissions 
FROM 
  user_permissions;
```
**Output:**
```text
+--------------------+
| common_permissions |
+--------------------+
|                  1 |
+--------------------+
1 row in set (0.00 sec)
```
The result 1 is binary 0001: the only permission all three users have is the first one (rightmost bit).

## Key takeaways
- `BIT_AND()` returns the bitwise AND of all values in a column.
- It is handy for finding flags that are set in every row.
