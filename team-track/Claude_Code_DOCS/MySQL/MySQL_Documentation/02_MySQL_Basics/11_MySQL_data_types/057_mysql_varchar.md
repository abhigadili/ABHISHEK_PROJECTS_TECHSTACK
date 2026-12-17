# MySQL VARCHAR Data Type

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-basics/mysql-varchar/ |
| **Category** | MySQL Basics › MySQL data types |
| **Sample database** | none (own demo tables `varchar_test`, `varchar_test_2`, `items`) |
| **MySQL version notes** | None stated in source |

## Overview
`VARCHAR` is a variable-length string type whose length can go up to 65,535. This tutorial explains how it is
stored, how the row-size limit constrains it, and how it treats trailing spaces.

## Introduction to VARCHAR
- A `VARCHAR` value is stored as a length prefix (1 or 2 bytes) followed by the data.
- The prefix records the number of bytes in the value: 1 byte if the column needs fewer than 255 bytes, 2 bytes if
  it needs more.
- The practical maximum depends on the maximum row size (65,535 bytes, shared by all columns) and on the character
  set.

### Example 1: Hitting the maximum row size
Two columns of 32765 and 32766 characters (each plus a 2-byte prefix) in `latin1` add up exactly to the limit:
32765 + 2 + 32766 + 2 = 65535.

```sql
CREATE TABLE IF NOT EXISTS varchar_test (
    s1 VARCHAR(32765) NOT NULL,
    s2 VARCHAR(32766) NOT NULL
)  CHARACTER SET 'latin1' COLLATE LATIN1_DANISH_CI;
```

This succeeds. Making `s1` one character longer:

```sql
CREATE TABLE IF NOT EXISTS varchar_test_2 (
    s1 VARCHAR(32766) NOT NULL, -- error
    s2 VARCHAR(32766) NOT NULL
)  CHARACTER SET 'latin1' COLLATE LATIN1_DANISH_CI;
```

**Output (error):**
```text
Error Code: 1118. Row size too large. The maximum row size for the used table type, not counting BLOBs, is 65535. This includes storage overhead, check the manual. You have to change some columns to TEXT or BLOBs 0.000 sec
```

The row is too big, so the statement fails.

### Example 2: Inserting a string that is too long
```sql
CREATE TABLE items (
    id INT PRIMARY KEY AUTO_INCREMENT,
    title VARCHAR(3)
);

INSERT INTO items(title)
VALUES('ABCD');
```

**Output (error):**
```text
Error Code: 1406. Data too long for column 'title' at row 1 0.000 sec
```

MySQL rejects the value and inserts nothing.

## VARCHAR and spaces
MySQL does not pad `VARCHAR` values with spaces, and it keeps any trailing spaces both when storing and retrieving.

### Example 3: Trailing space is kept
```sql
INSERT INTO items(title)
VALUES('AB ');
```

```sql
SELECT 
    id, title, length(title)
FROM
    items;
```

**Output:**
```text
+----+-------+---------------+
| id | title | length(title) |
+----+-------+---------------+
|  1 | AB    |             3 |
+----+-------+---------------+
1 row in set (0.00 sec)
```

The length is 3, so the trailing space is stored.

### Example 4: Trailing spaces that overflow are truncated with a warning
If only the trailing spaces push a value past the column length, MySQL cuts them off and issues a warning instead
of an error:

```sql
INSERT INTO items(title)
VALUES('ABC ');
```

**Output:**
```text
Query OK, 1 row affected, 1 warning (0.01 sec)
```

The 4-character string is inserted with its trailing space removed. View the warning:

```sql
SHOW WARNINGS
```

**Output:**
```text
1 row(s) affected, 1 warning(s): 1265 Data truncated for column 'title' at row 1
```

Verify:

```sql
SELECT 
    title, LENGTH(title)
FROM
    items;
```

**Output:**
```text
+-------+---------------+
| title | LENGTH(title) |
+-------+---------------+
| AB    |             3 |
| ABC   |             3 |
+-------+---------------+
2 rows in set (0.00 sec)
```

## Key takeaways
- `VARCHAR` stores variable-length strings with a 1- or 2-byte length prefix.
- All columns of a row share the 65,535-byte maximum row size.
- Too-long values are rejected; trailing spaces are kept, except that excess trailing spaces are truncated with a
  warning.
