# MySQL REGEXP_INSTR() Function

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-regular-expressions/mysql-regexp_instr/ |
| **Category** | MySQL Regular Expressions |
| **Sample database** | classicmodels (`products`) |
| **MySQL version notes** | None stated in source |

## Overview
`REGEXP_INSTR()` returns the position in a string where a substring matching a regular expression begins (or, optionally, the position just after it ends).

## Introduction to MySQL REGEXP_INSTR() function

```sql
REGEXP_INSTR(
   expression, 
   pattern, 
   position,
   occurrence,
   return_option,
   match_type
)
```

- `expression`: the input string to search.
- `pattern`: the regular expression.
- `position`: where in `expression` to begin searching; default 1 (the start).
- `occurrence`: which match to report; default 1 (the first).
- `return_option`: 0 (default) returns the position of the match's first character; 1 returns the position immediately after the match.
- `match_type`: a string of flags controlling how matching is done.

`match_type` may contain any combination of these characters:

| Match Type | Description |
|---|---|
| c | Case-sensitive matching |
| i | Case-insensitive matching |
| m | Multiple-line mode |
| n | By default, the "." character will match any character on a single line and stop at the end of that line. If `match_type` is n, it'll match line terminators. |
| u | The "u" flag stands for Unix-only line endings. This flag modifies how certain regular expression match operators behave, specifically the ".", "^," and "$" operators. When you use the "u" flag, these operators treat only the newline character (usually represented as "\n") as a recognized line ending. |

If `expression` or `pattern` is `NULL`, the function returns `NULL`.

## MySQL REGEXP_INSTR() function examples

### Example 1: Basic usage
Where does the first run of digits start?

```sql
SELECT 
  REGEXP_INSTR(
    '1936 Mercedes-Benz 500K Special Roadster', 
    '\\d+'
  ) position;
```
**Output:**
```text
+----------+
| position |
+----------+
|        1 |
+----------+
1 row in set (0.00 sec)
```
`\\d+` matches one or more digits; the first match, `1936`, begins at position 1.

### Example 2: The position argument
Searching normally starts at the beginning, but you can start elsewhere. Starting at position 5:

```sql
SELECT 
  REGEXP_INSTR(
    '1936 Mercedes-Benz 500K Special Roadster', 
    '\\d+', 5
  ) position;
```
**Output:**
```text
+----------+
| position |
+----------+
|       20 |
+----------+
1 row in set (0.00 sec)
```
Position 20 is where `500` begins.

### Example 3: The occurrence argument
Ask for the first and the second matches separately:

```sql
SELECT 
  REGEXP_INSTR(
    '1936 Mercedes-Benz 500K Special Roadster', 
    '\\d+', 1, 1
  ) first_match, 
  REGEXP_INSTR(
    '1936 Mercedes-Benz 500K Special Roadster', 
    '\\d+', 1, 2
  ) second_match;
```
**Output:**
```text
+-------------+--------------+
| first_match | second_match |
+-------------+--------------+
|           1 |           20 |
+-------------+--------------+
1 row in set (0.00 sec)
```

### Example 4: The return_option argument
By default the reported position is that of the match's first character (1 for `1936`). Setting `return_option` to 1 returns the position right after the match, i.e. just past the `6`:

```sql
SELECT 
  REGEXP_INSTR(
    '1936 Mercedes-Benz 500K Special Roadster', 
    '\\d+', 1, 1, 1
  ) first_match;
```
**Output:**
```text
+-------------+
| first_match |
+-------------+
|           5 |
+-------------+
1 row in set (0.00 sec)
```

### Example 5: The match_type argument
The source states that matching is case-insensitive by default. Passing `'c'` forces case-sensitive matching:

```sql
SELECT 
  REGEXP_INSTR(
    '1936 Mercedes-Benz 500K Special Roadster', 
    '\\d+k', 1, 1, 1, 'c'
  ) position;
```
**Output:**
```text
+----------+
| position |
+----------+
|        0 |
+----------+
1 row in set (0.00 sec)
```
`\\d+k` asks for digits followed by a lowercase `k`. The string has `500K` (uppercase), so with case-sensitive matching nothing is found and the result is 0.

> **Added note (not from source):** the default case sensitivity actually follows the collation of the
> arguments; with the usual case-insensitive collations (such as `utf8mb4_0900_ai_ci`) matching is
> case-insensitive unless you pass `'c'`.

### Example 6: Using REGEXP_INSTR() with table data
Using the `products` table (shown as an image in the source), find products whose name contains a 4-digit sequence (`\\d{4}`), i.e. where the match position is greater than 0:

```sql
SELECT 
  productName 
FROM 
  products 
WHERE 
  REGEXP_INSTR(productName, '\\d{4}') > 0;
```
**Output (partial):**
```text
+---------------------------------------------+
| productName                                 |
+---------------------------------------------+
| 1969 Harley Davidson Ultimate Chopper       |
| 1952 Alpine Renault 1300                    |
| 1996 Moto Guzzi 1100i                       |
| 2003 Harley-Davidson Eagle Drag Bike        |
| 1972 Alfa Romeo GTA                         |
| 1962 LanciaA Delta 16V                      |
...
```

## Key takeaways
- `REGEXP_INSTR()` returns the starting position (or the position after the end, with `return_option = 1`) of a regex match within a string, 0 when there is no match, and `NULL` for `NULL` inputs.
- Optional `position`, `occurrence`, `return_option` and `match_type` arguments control where to search, which match to report, what position to return, and how to match.
