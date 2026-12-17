# MySQL JSON_QUOTE() Function

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-json/mysql-json_quote/ |
| **Category** | MySQL JSON › JSON utility functions |
| **Sample database** | none (literal strings) |
| **MySQL version notes** | None stated in source |

## Overview
`JSON_QUOTE()` turns an SQL string into a JSON string value: it wraps the text in double quotes and escapes
quotes and other special characters inside it.

## Syntax
```sql
JSON_QUOTE(string)
```
- `string`: the text to turn into a JSON string value.
- Returns a valid JSON value for the input, or `NULL` if the input is `NULL`.
- Typically used to produce a correct JSON string literal to embed in a JSON document.

> **Added note (not from source):** the source writes "`NUL`" for the NULL return value; this is a typo for `NULL`.

## Examples

### Example 1: A simple string
```sql
SELECT JSON_QUOTE('hello');
```
**Output:**
```text
+---------------------+
| JSON_QUOTE('hello') |
+---------------------+
| "hello"             |
+---------------------+
1 row in set (0.01 sec)
```

### Example 2: A string that looks like an array
```sql
SELECT JSON_QUOTE('[1,2,3]');
```
**Output:**
```text
+-----------------------+
| JSON_QUOTE('[1,2,3]') |
+-----------------------+
| "[1,2,3]"             |
+-----------------------+
1 row in set (0.00 sec)
```
The input is treated as plain text, so the result is a JSON *string* containing `[1,2,3]`, not a JSON array.

## Key takeaways
- `JSON_QUOTE()` quotes a string as a JSON value.

## Additional explanation (not from source)
- Interior double quotes are escaped: `JSON_QUOTE('say "hi"')` returns `"say \"hi\""`.
