# MySQL VARBINARY Data Type

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-basics/mysql-varbinary/ |
| **Category** | MySQL Basics › MySQL data types |
| **Sample database** | none (own demo table `varbinary_demo`) |
| **MySQL version notes** | None stated in source |

## Overview
`VARBINARY` stores variable-length binary data. It is the variable-length counterpart of `BINARY`.

## Introduction to VARBINARY

```sql
column_name VARBINARY(max_length)
```

- The column holds up to `max_length` bytes; the largest allowed `max_length` is 65,535 bytes (64 KB).
- Typical uses: small images, audio clips and other non-text data of varying size.
- Unlike `BINARY`, MySQL does not pad shorter values with `0x00`, and it does not strip any bytes on retrieval.
- In sorting and `DISTINCT` (e.g. `ORDER BY`), zero bytes (`0x00`) and spaces are treated differently; zero bytes sort
  before spaces.
- If data is longer than `max_length`, MySQL discards the extra bytes with a warning when strict SQL mode is off, and
  raises an error when strict mode is on.

## VARBINARY example

### Example: Storing a string as binary data
```sql
CREATE TABLE varbinary_demo(
   id INT AUTO_INCREMENT PRIMARY KEY,
   data VARBINARY(256)
);
```

- `id`: auto-incremented primary key.
- `data`: the `VARBINARY` column.

```sql
INSERT INTO varbinary_demo(data) 
VALUES('Hello');
```

```sql
SELECT * FROM varbinary_demo;
```

**Output:**
```text
+----+--------------+
| id | data         |
+----+--------------+
|  1 | 0x48656C6C6F |
+----+--------------+
1 row in set (0.00 sec)
```

The client displays the stored bytes as hexadecimal: `48 65 6C 6C 6F` are the bytes of `Hello`.

## Key takeaways
- Use `VARBINARY` for columns holding variable-length binary data (up to 65,535 bytes).
- No padding is added and no bytes are stripped.
