# MySQL Character Sets

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-basics/mysql-character-set/ |
| **Category** | MySQL Basics › MySQL globalization |
| **Sample database** | none |
| **MySQL version notes** | None stated explicitly; the defaults mentioned (`utf8mb4`, `utf8mb4_0900_ai_ci`) are those of MySQL 8.0 |

## Overview
Character sets and collations decide how MySQL stores and orders text. Knowing them matters when a database must handle different languages and text needs. This tutorial focuses on character sets: what they are, how to list them, how to convert between them, and how to set the character set for a client connection.

## Introduction to MySQL Character Sets
- A character set is a collection of characters, each with its own encoding. It determines which characters (letters, digits, symbols, special characters) a text column can hold.
- MySQL supports many character sets, such as `utf8`, `utf8mb4`, `latin1` and `utf16`; the choice controls the range of characters that can be stored.

List every character set on the server:

```sql
SHOW CHARACTER SET;
```

**Output (partial, as in source):**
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

- `Maxlen` is the maximum number of bytes one character of that set needs.
- Some sets are single-byte (e.g. `latin1`, `latin2`, `cp850`); others use multi-byte characters.
- The source states the defaults are `utf8mb4` and `utf8mb4_0900_ai_ci`, and that they can be changed.

> **Added note (not from source):** strictly, `utf8mb4` is the default character set and `utf8mb4_0900_ai_ci` is its default collation (MySQL 8.0).

## Converting between different character sets
MySQL offers two functions for converting strings to another character set: `CONVERT` and `CAST`.

`CONVERT` syntax:

```sql
CONVERT(expression USING character_set_name)
```

`CAST` works similarly:

```sql
CAST(string AS character_type CHARACTER SET character_set_name)
```

### Example 1: CAST to another character set
```sql
SELECT CAST(_latin1'MySQL character set' AS CHAR CHARACTER SET utf8);
```

Here a `latin1` string literal (marked with the `_latin1` introducer) is converted to `utf8`. The source does not show the output.

## Setting character sets for client connections
There are three ways to set the character set of a client connection.

### 1) The SET NAMES statement
After connecting, issue `SET NAMES` (the source calls it "SET NAME" in one place). For the Unicode set `utf8mb4`:

```sql
SET NAMES 'utf8mb4';
```

### 2) The --default-character-set option
If the application supports `--default-character-set`, use it. The `mysql` client supports it, and you can put it in the configuration file:

```ini
[mysql]
default-character-set=utf8mb4
```

### 3) Charset in the connection string
Some connectors let you specify the character set when connecting. With PHP PDO it goes in the DSN:

```php
$dsn ="mysql:host=$host;dbname=$db;charset=utf8mb4";
```

Whatever method you use, the application's character set must match the character set of the data stored on the server.

## Key takeaways
- Character sets control how MySQL stores text in columns.
- `SHOW CHARACTER SET` lists the available character sets.
- `CONVERT()` and `CAST()` convert strings between character sets.

## Additional explanation (not from source)
- In MySQL 8.0, `utf8` is an alias for `utf8mb3` (up to 3 bytes per character, no emoji). Prefer `utf8mb4` for full Unicode support.
