# MySQL INT Data Type

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-basics/mysql-int/ |
| **Category** | MySQL Basics › MySQL data types |
| **Sample database** | none (own demo tables `items`, `classes`) |
| **MySQL version notes** | Display width and `ZEROFILL` are deprecated (no specific version given in source) |

## Overview
`INT` holds integers: whole numbers with no fractional part, such as 1, 100, 4 or -10 (but not 1.2 or 5/3).
Integers may be zero, positive or negative.

## Introduction to INT
MySQL supports the standard SQL integer types `INTEGER`/`INT` and `SMALLINT`, and adds `TINYINT`, `MEDIUMINT` and
`BIGINT` as extensions. Each type can be signed or unsigned.

| Type | Storage (Bytes) | Minimum Value (Signed / Unsigned) | Maximum Value (Signed / Unsigned) |
|---|---|---|---|
| TINYINT | 1 | -128 / 0 | 127 / 255 |
| SMALLINT | 2 | -32768 / 0 | 32767 / 65535 |
| MEDIUMINT | 3 | -8388608 / 0 | 8388607 / 16777215 |
| INT | 4 | -2147483648 / 0 | 2147483647 / 4294967295 |
| BIGINT | 8 | -9223372036854775808 / 0 | 9223372036854775807 / 18446744073709551615 |

## INT examples

### Example 1: INT column with AUTO_INCREMENT
Integers are exact, so they are commonly used for primary keys, often with `AUTO_INCREMENT`:

- Inserting `NULL` or 0 into an `INT AUTO_INCREMENT` column stores the next sequence value (the sequence begins at 1).
- Inserting any other value stores that value, and the sequence continues from the value after it.

```sql
CREATE TABLE items (
    item_id INT AUTO_INCREMENT PRIMARY KEY,
    item_text VARCHAR(255)
);
```

`INT` and `INTEGER` are interchangeable here. Each new row increases `item_id` by 1.

```sql
INSERT INTO 
    items(item_text)
VALUES
    ('laptop'), 
    ('mouse'),
    ('headphone');
```

```sql
SELECT * FROM items;
```

**Output:**
```text
+---------+-----------+
| item_id | item_text |
+---------+-----------+
|       1 | laptop    |
|       2 | mouse     |
|       3 | headphone |
+---------+-----------+
3 rows in set (0.00 sec)
```

Insert a row with an explicit id:

```sql
INSERT INTO items(item_id,item_text)
VALUES(10,'Server');
```

The column's current maximum is now 10, so the next generated value is 11:

```sql
INSERT INTO items(item_text)
VALUES('Router');
```

```sql
SELECT * FROM items;
```

**Output:**
```text
+---------+-----------+
| item_id | item_text |
+---------+-----------+
|       1 | laptop    |
|       2 | mouse     |
|       3 | headphone |
|      10 | Server    |
|      11 | Router    |
+---------+-----------+
5 rows in set (0.00 sec)
```

### Example 2: INT UNSIGNED
```sql
CREATE TABLE classes (
    class_id INT AUTO_INCREMENT,
    name VARCHAR(255) NOT NULL,
    total_member INT UNSIGNED,
    PRIMARY KEY (class_id)
);
```

A positive value is accepted:

```sql
INSERT INTO classes(name, total_member)
VALUES('Weekend',100);
```

A negative one is not:

```sql
INSERT INTO classes(name, total_member)
VALUES('Fly',-50);
```

**Output (error):**
```text
Error Code: 1264. Out of range value for column 'total_member' at row 1
```

## Display width and ZEROFILL
**Version note:** integer display width (e.g. `INT(11)`) is deprecated, and so is the `ZEROFILL` attribute. For
zero-padded numbers, use `LPAD()` or store the formatted value in a `CHAR` column instead.

## Key takeaways
- `INT` is MySQL's integer type.
- Variants with different ranges are `TINYINT`, `SMALLINT`, `MEDIUMINT` and `BIGINT`, each signed or unsigned.

## Additional explanation (not from source)
- The deprecation of display width and `ZEROFILL` dates from MySQL 8.0.17.
