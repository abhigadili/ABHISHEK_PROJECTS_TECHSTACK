# MySQL BIT Data Type

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-basics/mysql-bit/ |
| **Category** | MySQL Basics › MySQL data types |
| **Sample database** | none (own demo table `working_calendars`) |
| **MySQL version notes** | None stated in source |

## Overview
The `BIT` type stores bit values, i.e. sequences of 0s and 1s. This tutorial shows how to declare `BIT` columns,
write bit literals, and display stored bit values.

## Introduction to the BIT data type

```sql
column_name BIT(n)
```

- `BIT(n)` holds values up to `n` bits long, where `n` is 1–64.
- If `n` is omitted it defaults to 1, so these are the same:

```sql
column_name BIT(1);
```

```sql
column_name BIT;
```

### BIT literals
- Write a bit literal as `b'val'` or `0bval`, where `val` contains only 0s and 1s.
- The leading `b` may be uppercase `B`. The source gives these as valid examples:

```sql
b01
B11
```

- The `0b` prefix is case-sensitive, so `0B` is not allowed. This is invalid:

```sql
0B'1000'
```

- A bit-value literal is a binary string by default:

```sql
SELECT CHARSET(B'); -- binary
```

> **Added note (not from source):** the literal in this line appears truncated in the source; a working form is
> `SELECT CHARSET(B'1');`. Likewise, the `b'...'` form needs quotes (e.g. `b'01'`, `B'11'`), while `0b01` is
> written without them.

## BIT data type examples

### Example 1: Storing working days in a week
```sql
CREATE TABLE working_calendars(
    year INT,
    week INT,
    days BIT(7),
    PRIMARY KEY(year,week)
);
```

Each bit of `days` marks a day: 1 = working day, 0 = day off. For week 1 of 2017, where Friday and Saturday are off:

```sql
INSERT INTO working_calendars(year,week,days)
VALUES(2017,1,B'1111100');
```

```sql
SELECT 
    year, week, days
FROM
    working_calendars;
```

**Output:**
```text
+------+------+------------+
| year | week | days       |
+------+------+------------+
| 2017 |    1 | 0x7C       |
+------+------+------------+
1 row in set (0.00 sec)
```

The `days` value comes back in a non-bit form (the source describes it as converted to an integer; the client
displays it as `0x7C`). Use `BIN()` to see the bits:

```sql
SELECT 
    year, week, bin(days)
FROM
    working_calendars;
```

**Output:**
```text
+------+------+-----------+
| year | week | bin(days) |
+------+------+-----------+
| 2017 |    1 | 1111100   |
+------+------+-----------+
1 row in set (0.00 sec)
```

### Example 2: Values shorter than n bits are left-padded
A value with fewer than `n` bits is padded with zeros on the left. For week 2, where the first day is off, you
could insert `01111100`, but `111100` also works because MySQL adds the leading zero:

```sql
INSERT INTO working_calendars(year,week,days)
VALUES(2017,2,B'111100');
```

```sql
SELECT 
    year, week , bin(days)
FROM
    working_calendars; 
```

**Output:**
```text
+------+------+-----------+
| year | week | bin(days) |
+------+------+-----------+
| 2017 |    1 | 1111100   |
| 2017 |    2 | 111100    |
+------+------+-----------+
2 rows in set (0.00 sec)
```

`BIN()` drops leading zeros. Pad the result back to 7 characters with `LPAD()`:

```sql
SELECT 
    year, week, lpad(bin(days),7,'0')
FROM
    working_calendars;
```

**Output:**
```text
+------+------+-----------------------+
| year | week | lpad(bin(days),7,'0') |
+------+------+-----------------------+
| 2017 |    1 | 1111100               |
| 2017 |    2 | 0111100               |
+------+------+-----------------------+
2 rows in set (0.00 sec)
```

This now shows the intended 7-bit format.

## Key takeaways
- Use `BIT(n)` (n = 1–64, default 1) to store bit data.
- Write literals as `b'...'`/`B'...'` or `0b...` (lowercase `0b` only).
- Short values are zero-padded on the left; use `BIN()` and `LPAD()` to display them as bits.

## Additional explanation (not from source)
- The source prose says "`01111100`" for a 7-bit column; the intended 7-bit pattern is `0111100`, as the final
  output shows.
