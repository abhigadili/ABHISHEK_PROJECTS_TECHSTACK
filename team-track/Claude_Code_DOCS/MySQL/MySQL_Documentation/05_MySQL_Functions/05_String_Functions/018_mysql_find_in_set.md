# MySQL FIND_IN_SET Function

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-string-functions/mysql-find_in_set/ |
| **Category** | MySQL String Functions |
| **Sample database** | own demo table `divisions` |
| **MySQL version notes** | None stated in source |

## Overview
`FIND_IN_SET()` looks up a string inside a comma-separated list of strings and reports its position in that list.

## Introduction to MySQL FIND_IN_SET() function

```sql
FIND_IN_SET(needle,haystack);
```

- `needle`: the string to look for.
- `haystack`: the comma-separated list to search.

Return value:
- `NULL` when either `needle` or `haystack` is `NULL`.
- `0` when `needle` is not in the list, or when `haystack` is an empty string.
- A positive integer (the 1-based position in the list) when `needle` is found.

Caveats:
- The function does not behave correctly if `needle` itself contains a comma.
- When `needle` is a constant string and `haystack` is a `SET` column, MySQL optimizes the lookup using bit arithmetic.

## The MySQL FIND_IN_SET() examples

### Example 1: Simple calls
`y` is the second item in `'x,y,z'`, so the result is 2:

```sql
SELECT FIND_IN_SET('y','x,y,z'); -- 2
```

`a` is not in the list, so the result is 0:

```sql
SELECT FIND_IN_SET('a','x,y,z');
```

An empty list also gives 0:

```sql
SELECT FIND_IN_SET('a','');
```

A `NULL` first argument gives `NULL`:

```sql
SELECT FIND_IN_SET(NULL,'x,y,z');
```

A `NULL` second argument gives `NULL` too:

```sql
SELECT FIND_IN_SET('a',NULL);
```

### Example 2: Querying table data
Step 1, create the `divisions` table:

```sql
CREATE TABLE IF NOT EXISTS divisions (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(25) NOT NULL,
    belts VARCHAR(200) NOT NULL
);
```

Step 2, add rows; each division stores the belts it accepts as a comma-separated list:

```sql
INSERT INTO divisions(name,belts)
VALUES ('O-1','white,yellow,orange'),
	('O-2','purple,green,blue'),
	('O-3','brown,red,black'),
	('O-4','white,yellow,orange'),
	('O-5','purple,green,blue'),
	('O-6','brown,red'),
	('O-7','black'),
	('O-8','white,yellow,orange'),
	('O-9','purple,green,blue'),
	('O-10','brown,red');
```

Step 3, find divisions that accept the `red` belt:

```sql
SELECT 
    name, 
    belts
FROM
    divisions
WHERE
    FIND_IN_SET('red', belts);
```
**Output:** shown only as a screenshot in the source; it lists the divisions whose `belts` list includes `red` (per the inserted data, `O-3`, `O-6` and `O-10`).

## Negating FIND_IN_SET()
Because a "not found" result is 0, which MySQL treats as false, you can invert the test with `NOT`. This finds divisions that do not accept the black belt:

```sql
SELECT 
    name, belts
FROM
    divisions
WHERE
    NOT FIND_IN_SET('black', belts);
```
**Output:** shown only as a screenshot in the source; it lists every division whose `belts` list lacks `black`.

## MySQL FIND_IN_SET() function vs. IN operator
The `IN` operator checks whether a value equals any value in a list. Find divisions named `O-1` or `O-2`:

```sql
SELECT 
    name, belts
FROM
    divisions
WHERE
    name IN ('O-1' , 'O-2');
```

The same result (shown as a screenshot in the source) can be obtained with `FIND_IN_SET()`:

```sql
SELECT 
    name, 
    belts
FROM
    divisions
WHERE
    FIND_IN_SET(name, 'O-1,O-2');
```

So `column IN (x, y, z)` is equivalent to `FIND_IN_SET(column, 'x,y,z')`. Differences:
- `IN` accepts any number of comma-separated arguments; `FIND_IN_SET()` takes exactly two.
- Use `IN` to compare a value with a list of separate values; use `FIND_IN_SET()` when the list is a single comma-separated string.

## Key takeaways
- `FIND_IN_SET()` returns the position of a string within a comma-separated string list, 0 if absent or empty list, and `NULL` for `NULL` arguments.
- Combine it with `NOT` to find rows where the value is missing from the list.
