# MySQL JSON_VALID() Function

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-json/mysql-json_valid/ |
| **Category** | MySQL JSON › JSON validation functions |
| **Sample database** | none (literal strings) |
| **MySQL version notes** | None stated in source |

## Overview
`JSON_VALID()` checks whether a value is a well-formed JSON document. It returns 1 for valid JSON and 0
otherwise. (MySQL represents booleans as `TINYINT(1)`, so 1 means true and 0 means false.)

## Syntax
```sql
JSON_VALID(value)
```
- Returns `NULL` if `value` is `NULL`.
- A typical use is validating a JSON document before inserting it into the database.

## Examples

### Example 1: A valid document
```sql
SELECT JSON_VALID('{"name":"John Doe"}');
```
**Output:**
```text
+-----------------------------------+
| JSON_VALID('{"name":"John Doe"}') |
+-----------------------------------+
|                                 1 |
+-----------------------------------+
1 row in set (0.01 sec)
```

### Example 2: An invalid document
```sql
SELECT JSON_VALID("{'name':'John Doe'}");
```
**Output:**
```text
+-----------------------------------+
| JSON_VALID("{'name':'John Doe'}") |
+-----------------------------------+
|                                 0 |
+-----------------------------------+
1 row in set (0.00 sec)
```
JSON requires double quotes around keys and string values; this string uses single quotes, so it is not valid
JSON.

## Key takeaways
- `JSON_VALID()` checks whether a value is a valid JSON document.
