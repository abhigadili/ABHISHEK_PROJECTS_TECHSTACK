# MySQL SUBSTRING() Function

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-string-functions/mysql-substring/ |
| **Category** | MySQL String Functions |
| **Sample database** | none (string literals only) |
| **MySQL version notes** | None stated in source |

## Overview
`SUBSTRING()` returns part of a string. MySQL accepts several forms of the function: with just a start position, or with a start position plus a length, each in both a comma-separated (MySQL) style and a SQL-standard `FROM ... FOR` style. `SUBSTR()` is a synonym.

## Form 1: SUBSTRING() with a position argument

```sql
SUBSTRING(string, position);
SUBSTRING(string FROM position);
```

- `string`: the string to extract from.
- `position`: integer giving the first character of the result. It may be positive or negative.

### Positive position
A positive value counts from the beginning of the string (the source illustrates the character positions with an image). In `'MYSQL SUBSTRING'`, the word `SUBSTRING` starts at position 7:

```sql
SELECT SUBSTRING('MYSQL SUBSTRING', 7); -- SUBSTRING
```

### Negative position
A negative value counts backwards from the end of the string (also illustrated with an image in the source). `SUBSTRING` begins 10 characters from the end, so pass `-10`:

```sql
SELECT SUBSTRING('MySQL SUBSTRING',-10); --  SUBSTRING
```

### Zero position
A position of 0 produces an empty string:

```sql
SELECT SUBSTRING('MYSQL SUBSTRING', 0); -- ''
```

### SQL-standard FROM syntax
The same extraction can be written with the standard `FROM` keyword:

```sql
SELECT SUBSTRING('MySQL SUBSTRING' FROM -10);
```

## Form 2: SUBSTRING() with position and length arguments

MySQL-style:

```sql
SUBSTRING(string, position, length);
```

SQL-standard style (more verbose, but reads more clearly):

```sql
SUBSTRING(string FROM position FOR length);
```

- `length`: a positive integer giving how many characters to return.
- If `position` plus `length` goes past the end of the string, the result simply runs from `position` to the end.

### Getting `MySQL` with a positive position
```sql
SELECT SUBSTRING('MySQL SUBSTRING',1,5); -- MySQL
```
or

```sql
SELECT SUBSTRING('MySQL SUBSTRING' FROM 1 FOR 5); -- MySQL
```

### Getting `MySQL` with a negative position
`'MySQL SUBSTRING'` is 15 characters long, so position `-15` is the first character:

```sql
SELECT SUBSTRING('MySQL SUBSTRING',-15,5); -- MySQL
```
or with `FROM ... FOR`:

```sql
SELECT SUBSTRING('MySQL SUBSTRING' FROM -15 FOR 5); -- MySQL
```

The expected results are given in the trailing comments of each statement, as in the source (no result tables are shown).

## SUBSTR() synonym
`SUBSTR()` behaves exactly like `SUBSTRING()`, so the two names are interchangeable.

## Key takeaways
- `SUBSTRING()` extracts a substring from a string, starting at a positive (from the start) or negative (from the end) position, with an optional length.
- Position 0 returns an empty string.
- Both `SUBSTRING(s, p, l)` and `SUBSTRING(s FROM p FOR l)` syntaxes work; `SUBSTR()` is a synonym.
