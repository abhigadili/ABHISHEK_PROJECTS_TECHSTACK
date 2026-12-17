# MySQL BINARY Data Type

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-basics/mysql-binary/ |
| **Category** | MySQL Basics › MySQL data types |
| **Sample database** | none (own demo table `binary_demo`) |
| **MySQL version notes** | None stated in source |

## Overview
`BINARY` stores fixed-length binary data. It suits values that always have the same length, such as hashes and
checksums (e.g. SHA-256).

## Introduction to BINARY

```sql
column_name BINARY(size);
```

`size` is the number of bytes the column holds.

### Right-padding with 0x00
A value shorter than `size` is padded on the right with zero bytes (`0x00`) until it reaches `size` bytes.

### Trailing bytes are kept on retrieval
MySQL does not strip trailing zero bytes when you read a `BINARY` value, so any padding added at insert time is
returned with the data.

### Every byte counts in comparisons
In `WHERE`, `ORDER BY` and `DISTINCT`, MySQL compares all bytes, trailing zero bytes included. Two `BINARY` values
are equal only if every byte matches.

### 0x00 and space are different
The zero byte (`0x00`) and the space character (`0x20`) are not treated as equal in comparisons. When sorting (e.g.
`ORDER BY`), zero bytes come before spaces.

## BINARY example

### Example: Storing a SHA-256 hash
Create a table with a 32-byte `BINARY` column (SHA-256 produces 32 bytes):

```sql
CREATE TABLE binary_demo(
    id INT AUTO_INCREMENT PRIMARY KEY,
    data BINARY(32) -- 32 bytes for SHA-256
);
```

- `id`: auto-incremented primary key.
- `data`: fixed 32-byte `BINARY` column for the hash.

Insert the hash of `'Hello'`:

```sql
INSERT INTO binary_demo(data) 
VALUES (UNHEX(SHA2('Hello', 256)));
```

`SHA2('Hello', 256)` computes the SHA-256 hash as a hexadecimal string, and `UNHEX()` turns that hex string into
raw bytes for the `BINARY` column.

Read it back as hexadecimal with `HEX()`:

```sql
SELECT HEX(data) 
FROM binary_demo WHERE id = 1;
```

**Output (as shown in source):**
```text
+----+--------------------------------------------------------------------+
| id | data                                                               |
+----+--------------------------------------------------------------------+
|  1 | 0x185F8DB32271FE25F561A6FC938B2E264306EC304EDA518007D1764826381969 |
+----+--------------------------------------------------------------------+
1 row in set (0.00 sec)
```

> **Added note (not from source):** this output table does not match the query — it looks like the result of
> `SELECT * FROM binary_demo;` in a client that displays binary data as hex. `SELECT HEX(data) ...` would return a
> single `HEX(data)` column containing `185F8DB3...` without the `0x` prefix.

## Key takeaways
- Use `BINARY` for fixed-length binary data such as hashes or UUIDs.
- Short values are right-padded with `0x00`, padding is not removed on read, and all bytes matter in comparisons.
