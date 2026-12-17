# MySQL CHAR Data Type

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-basics/mysql-char-data-type/ |
| **Category** | MySQL Basics › MySQL data types |
| **Sample database** | none (own demo table `mysql_char_test`) |
| **MySQL version notes** | None stated in source |

## Overview
`CHAR` is MySQL's fixed-length character type. This tutorial covers how `CHAR` values are stored, retrieved and
compared, and how trailing spaces interact with unique indexes.

## Introduction to CHAR
- Declared with a length giving the maximum number of characters, e.g. `CHAR(20)` holds up to 20 characters.
- Best for data of fixed size; in that case it performs better than `VARCHAR`.
- Length can be 0–255.
- On storage, MySQL pads the value with spaces up to the declared length.
- On retrieval, MySQL strips the trailing spaces — unless the `PAD_CHAR_TO_FULL_LENGTH` SQL mode is enabled.

### Example 1: Storing and measuring CHAR values
```sql
CREATE TABLE mysql_char_test (
    status CHAR(3)
);
```

`status` holds up to 3 characters.

```sql
INSERT INTO mysql_char_test(status)
VALUES('Yes'),('No');
```

```sql
SELECT 
    status, 
    LENGTH(status)
FROM
    mysql_char_test;
```

The source showed the result as a screenshot: `Yes` has length 3 and `No` has length 2 (padding is removed on read).

Insert a value with leading and trailing spaces:

```sql
INSERT INTO mysql_char_test(status)
VALUES(' Y ');
```

```sql
SELECT 
    status, 
    LENGTH(status)
FROM
    mysql_char_test;
```

The source showed a screenshot: the new value comes back as `' Y'` with length 2 — the trailing space was removed,
the leading space kept.

## Comparing CHAR values
- Storage and comparison use the column's character set and collation.
- Comparison operators (`=`, `<>`, `>`, `<`, etc.) ignore trailing spaces in `CHAR` values.
- `LIKE` pattern matching does take trailing spaces into account.

### Example 2: Matching the value stored with spaces
```sql
SELECT * 
FROM mysql_char_test
WHERE status = 'Y';
```

This returns no rows: the stored value has a leading space. To find it, compare against the value without its
trailing space:

```sql
SELECT *
FROM mysql_char_test
WHERE status = ' Y';
```

The source showed a screenshot with the matching row `' Y'` returned.

## CHAR and UNIQUE indexes
With a `UNIQUE` index on a `CHAR` column, two values that differ only in the number of trailing spaces count as
duplicates.

### Example 3: Duplicate key from trailing spaces
```sql
CREATE UNIQUE INDEX uidx_status 
ON mysql_char_test(status);
```

```sql
INSERT INTO mysql_char_test(status)
VALUES('N');
```

```sql
INSERT INTO mysql_char_test(status)
VALUES('N ');
```

**Output (error):**
```text
Error Code: 1062. Duplicate entry 'N' for key 'uidx_status'
```

## Key takeaways
- `CHAR` is a fixed-length character type (0–255 characters).
- Use it for fixed-length character data.
- Trailing spaces are padded on store, stripped on read, and ignored in comparisons and unique checks.
