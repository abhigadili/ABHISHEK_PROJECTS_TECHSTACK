# MySQL DECIMAL Data Type

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-basics/mysql-decimal/ |
| **Category** | MySQL Basics › MySQL data types |
| **Sample database** | none (own demo table `materials`) |
| **MySQL version notes** | None stated in source |

## Overview
`DECIMAL` stores exact numeric values. It is the usual choice for columns where precision must be preserved
exactly, such as money in financial systems.

## Introduction to DECIMAL

```sql
column_name DECIMAL(P,D);
```

- `P` (precision) is the number of significant digits, from 1 to 65.
- `D` (scale) is the number of digits after the decimal point, from 0 to 30, and must be ≤ `P`.
- `DECIMAL(P,D)` stores up to `P` digits, `D` of them after the point; the actual range follows from `P` and `D`.
- `DEC`, `FIXED` and `NUMERIC` are synonyms for `DECIMAL`.

Example definition:

```sql
amount DECIMAL(6,2);
```

`amount` holds 6 digits with 2 after the point, i.e. values from -9999.99 to 9999.99.

Omitting the scale:

```sql
column_name DECIMAL(P);
```

is the same as:

```sql
column_name DECIMAL(P,0);
```

so the column has no fractional part. Omitting both:

```sql
column_name DECIMAL;
```

uses the defaults `P` = 10 and `D` = 0:

```sql
column_name DECIMAL(10,0);
```

## DECIMAL storage
MySQL stores the integer part and the fractional part separately, in a binary format that packs 9 digits into
4 bytes. Each full group of 9 digits takes 4 bytes; the leftover digits need:

| Leftover Digits | Bytes |
|---|---|
| 0 | 0 |
| 1–2 | 1 |
| 3–4 | 2 |
| 5–6 | 3 |
| 7–9 | 4 |

Worked example: `DECIMAL(19,9)` has 9 fractional digits (4 bytes) and 19 − 9 = 10 integer digits (4 bytes for
the first 9 plus 1 byte for the leftover digit). Total: 9 bytes.

## DECIMAL and monetary data
For prices, salaries, balances and similar amounts, this is usually adequate:

```sql
amount DECIMAL(19,2);
```

To comply with Generally Accepted Accounting Principles (GAAP), monetary columns need at least 4 decimal places so
that rounding never exceeds $0.01:

```sql
amount DECIMAL(19,4);
```

## DECIMAL example

### Example: Storing material costs
```sql
CREATE TABLE materials (
    id INT AUTO_INCREMENT PRIMARY KEY,
    description VARCHAR(255) NOT NULL,
    cost DECIMAL(19,4) NOT NULL
);
```

- `id`: auto-increment `INT` primary key.
- `description`: `VARCHAR` text describing the material.
- `cost`: `DECIMAL(19,4)` — up to 19 digits, 4 after the point.

```sql
INSERT INTO materials(description, cost) 
VALUES 
  ('Bicycle', 500.34), 
  ('Seat', 10.23), 
  ('Break', 5.21);
```

```sql
SELECT 
    *
FROM
    materials;
```

**Output:**
```text
+----+-------------+----------+
| id | description | cost     |
+----+-------------+----------+
|  1 | Bicycle     | 500.3400 |
|  2 | Seat        |  10.2300 |
|  3 | Break       |   5.2100 |
+----+-------------+----------+
3 rows in set (0.00 sec)
```

Values are shown padded to 4 decimal places.

## Key takeaways
- Use `DECIMAL` for exact numbers such as financial data.
- `DECIMAL(P,D)` allows up to `P` digits with `D` decimals.
- `DECIMAL(P)` equals `DECIMAL(P,0)`, and plain `DECIMAL` equals `DECIMAL(10,0)`.
