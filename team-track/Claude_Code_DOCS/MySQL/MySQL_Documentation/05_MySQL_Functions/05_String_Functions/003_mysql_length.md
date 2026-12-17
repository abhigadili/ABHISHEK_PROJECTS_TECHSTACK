# MySQL LENGTH() Function

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-string-functions/mysql-string-length/ |
| **Category** | MySQL String Functions |
| **Sample database** | none |
| **MySQL version notes** | None stated in source (example uses a latin1 default; `utf8mb3` is shown) |

## Overview
`LENGTH()` returns the size of a string in **bytes**, so the result depends on the character set of the string.

## Introduction to MySQL LENGTH() function

```sql
LENGTH(string)
```

- Returns the length of `string` in bytes.
- To count **characters** instead of bytes, use `CHAR_LENGTH()`.

### Understanding character sets
- A character set defines how characters are stored. Single-byte sets use one byte per character, so bytes = characters.
- Multi-byte sets (such as UTF-8) use several bytes for some characters, so bytes can exceed characters.
- List the available character sets (the `Maxlen` column is the maximum bytes per character):

```sql
SHOW CHARACTER SET;
```
**Output (partial):**
```text
+----------+---------------------------------+---------------------+--------+
| Charset  | Description                     | Default collation   | Maxlen |
+----------+---------------------------------+---------------------+--------+
| armscii8 | ARMSCII-8 Armenian              | armscii8_general_ci |      1 |
| ascii    | US ASCII                        | ascii_general_ci    |      1 |
| big5     | Big5 Traditional Chinese        | big5_chinese_ci     |      2 |
| binary   | Binary pseudo charset           | binary              |      1 |
...
```
- Find the database's character set:

```sql
SELECT @@character_set_database;
```
**Output:**
```text
+--------------------------+
| @@character_set_database |
+--------------------------+
| latin1                   |
+--------------------------+
1 row in set (0.00 sec)
```
The rest of the tutorial assumes `latin1` as the default.

## MySQL LENGTH function examples

### 1) Single-byte character set
```sql
SELECT LENGTH('Hello') as length;
```
**Output:**
```text
+--------+
| length |
+--------+
|      5 |
+--------+
1 row in set (0.00 sec)
```
Five characters, one byte each in `latin1`.

### 2) Multi-byte character set
Compare `Café` in `latin1` and `utf8mb3`:
```sql
SELECT 
  LENGTH('Café') length_latin1,
  LENGTH(
    CONVERT('Café' USING utf8mb3)
  ) length_utf8;
```
**Output:**
```text
+---------------+-------------+
| length_latin1 | length_utf8 |
+---------------+-------------+
|             4 |           5 |
+---------------+-------------+
1 row in set, 1 warning (0.00 sec)
```
- In `latin1` every character is 1 byte, giving 4.
- In `utf8mb3`, `c`, `a`, `f` take 1 byte each and `é` takes 2, giving 5.

## Key takeaways
- `LENGTH()` measures bytes; use [`CHAR_LENGTH()`](004_mysql_char_length.md) for characters.
