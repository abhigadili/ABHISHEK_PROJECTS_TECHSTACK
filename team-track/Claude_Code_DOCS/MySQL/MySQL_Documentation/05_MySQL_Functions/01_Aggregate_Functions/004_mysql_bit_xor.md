# MySQL BIT_XOR() Function

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-aggregate-functions/mysql-bit_xor/ |
| **Category** | MySQL Aggregate Functions |
| **Sample database** | none – own demo table `devices` |
| **MySQL version notes** | None stated in source |

## Overview
`BIT_XOR()` is an aggregate function that combines the values of a column with a **bitwise XOR**.

## Introduction to MySQL BIT_XOR function
Syntax:
```sql
SELECT BIT_XOR(column_name)
FROM table_name;
```
- If the column has no values, `BIT_XOR` returns a value with all bits set to zero.
- The result has the same number of bits as the input values.

A bitwise XOR (exclusive OR) compares two equal-length bit strings pair by pair: the result bit is 1 when
exactly one of the two bits is 1, and 0 when both are 0 or both are 1.

Example: 0101 XOR 0011 gives 0110:
```text
0101 (decimal 5)
0011 (decimal 3)
0110 (decimal 6)
```

## MySQL BIT_XOR function example

### Example 1: XOR of device status flags
Step 1 – create a `devices` table; `device_id` identifies a device and `status_flags` stores its status as
binary flags:
```sql
CREATE TABLE devices (
    device_id INT PRIMARY KEY,
    status_flags INT
);
```
Step 2 – insert three devices:
```sql
INSERT INTO devices (device_id, status_flags)
VALUES
    (1, 6),   -- Binary: 0110
    (2, 3),   -- Binary: 0011
    (3, 5);   -- Binary: 0101
```
Step 3 – XOR the flags of the three devices:
```sql
SELECT 
  BIT_XOR(status_flags) AS exclusive_flags 
FROM 
  devices 
WHERE 
  device_id IN (1, 2, 3);
```
**Output:**
```text
+-----------------+
| exclusive_flags |
+-----------------+
|               0 |
+-----------------+
```
The source reads the zero result as meaning the devices share no common status flags, i.e. each device has
its own unique status.

> **Added note (not from source):** strictly, a bit of a `BIT_XOR` result is 1 when an *odd* number of rows
> have that bit set. Here 0110 XOR 0011 = 0101, and 0101 XOR 0101 = 0000, so every bit is set in an even
> number of rows (0 or 2). A zero result therefore means "no bit is set an odd number of times", not
> literally "no shared flags".

## Key takeaways
- `BIT_XOR()` performs a bitwise XOR over the values of a column.
