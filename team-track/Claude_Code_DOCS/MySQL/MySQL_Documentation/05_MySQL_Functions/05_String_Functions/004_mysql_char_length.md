# MySQL CHAR_LENGTH() Function

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-string-functions/mysql-char_length/ |
| **Category** | MySQL String Functions |
| **Sample database** | classicmodels (`products`) |
| **MySQL version notes** | None stated in source |

## Overview
`CHAR_LENGTH()` returns the number of characters in a string, independent of the character set.

## Introduction to the MySQL CHAR_LENGTH function

```sql
CHAR_LENGTH(string)
```

- `string` is the input to measure.
- Returns `NULL` if `string` is `NULL`.
- Unlike [`LENGTH()`](003_mysql_length.md) (bytes), it counts characters, which makes it the right choice for multibyte sets such as UTF-8.

## MySQL CHAR_LENGTH function examples

### 1) Single-byte character set string
Each byte is one character, so the result equals `LENGTH()`:
```sql
SELECT 
  CHAR_LENGTH('Hello') AS character_count;
```
**Output:**
```text
+-----------------+
| character_count |
+-----------------+
|               5 |
+-----------------+
1 row in set (0.00 sec)
```

### 2) Multibyte character set string
```sql
SELECT 
  CHAR_LENGTH('Café') AS character_count;
```
**Output:**
```text
+-----------------+
| character_count |
+-----------------+
|               4 |
+-----------------+
1 row in set (0.00 sec)
```
`Café` has four characters; even though `é` takes two bytes in UTF-8, it counts once.

### 3) Using CHAR_LENGTH with table data
Uses the `products` table of the sample database:
```sql
SELECT 
  productName, 
  CHAR_LENGTH(productDescription) descriptionLength 
FROM 
  products 
ORDER BY 
  descriptionLength;
```
**Output (partial, as shown in the source):**
```text
+---------------------------------------------+-------------------+
| productName                                 | descriptionLength |
+---------------------------------------------+-------------------+
| 1928 British Royal Navy Airplane            |                28 |
| P-51-D Mustang                              |                45 |
| 1903 Ford Model A                           |                48 |
| 1904 Buick Runabout                         |                48 |
| 1930 Buick Marquette Phaeton                |                48 |
| 1999 Indy 500 Monte Carlo SS                |                54 |
| 1970 Triumph Spitfire                       |                57 |
| 1957 Chevy Pickup                           |                60 |
| F/A 18 Hornet 1/72                          |                60 |
| Boeing X-32A JSF                            |                60 |
| 1957 Vespa GS150                            |                64 |
| 1982 Ducati 996 R                           |                64 |
...
```

## Key takeaways
- Use `CHAR_LENGTH()` to count characters regardless of the character set in use.
