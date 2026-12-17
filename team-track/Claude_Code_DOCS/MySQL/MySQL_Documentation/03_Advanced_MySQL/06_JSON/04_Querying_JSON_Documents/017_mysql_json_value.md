# MySQL JSON_VALUE() Function

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-json/mysql-json_value/ |
| **Category** | MySQL JSON › Querying JSON Documents |
| **Sample database** | none (literal JSON documents) |
| **MySQL version notes** | `JSON_VALUE()` is available from MySQL 8.0.21 |

## Overview
`JSON_VALUE()` reads a single value at a path in a JSON document and can convert it to a chosen SQL data type.

**Version note:** `JSON_VALUE()` exists since MySQL 8.0.21.

## Syntax
```sql
JSON_VALUE(json_doc, path [RETURNING type] [on_empty] [on_error])
```

### json_doc
The JSON document to read from.

### path
A JSON path expression pointing at the value to extract.

### RETURNING type
Converts the extracted value to a target type. Supported types include `FLOAT`, `DOUBLE`, `DECIMAL`, `SIGNED`,
`UNSIGNED`, `DATE`, `DATETIME`, `YEAR`, `CHAR` and `JSON`. Without this clause, the result is a `VARCHAR(512)`.

### on_empty
Decides what happens when the path finds nothing:
- `NULL ON EMPTY` - return `NULL`.
- `DEFAULT value ON EMPTY` - return the given `value`.
- `ERROR ON EMPTY` - raise an error.

### on_error
Decides what happens when an error occurs:
- `NULL ON ERROR` - return `NULL`.
- `DEFAULT value ON ERROR` - return the given `value`.
- `ERROR ON ERROR` - raise an error.

## Examples
All examples use the document `{"name": "John Doe","age": 22, "date_of_birth":"1990-12-15"}`.

### Example 1: Extracting a string
```sql
SELECT 
  JSON_VALUE(
    '{"name": "John Doe","age": 22, "date_of_birth":"1990-12-15"}', 
    "$.name"
  ) name;
```
**Output:**
```text
+----------+
| name     |
+----------+
| John Doe |
+----------+
1 row in set (0.01 sec)
```
Note that the result has no surrounding JSON quotes, unlike `JSON_EXTRACT()`.

### Example 2: Extracting a number as UNSIGNED
```sql
SELECT 
  JSON_VALUE(
    '{"name": "John Doe","age": 22, "date_of_birth":"1990-12-15"}', 
    "$.age" RETURNING UNSIGNED
  ) age;
```
**Output:**
```text
+------+
| age  |
+------+
|   22 |
+------+
1 row in set (0.01 sec)
```

### Example 3: Extracting a DATE
```sql
SELECT 
  JSON_VALUE(
    '{"name": "John Doe","age": 22, "date_of_birth":"1990-12-15"}', 
    "$.date_of_birth" RETURNING DATE
  ) date_of_birth;
```
**Output:**
```text
+---------------+
| date_of_birth |
+---------------+
| 1990-12-15    |
+---------------+
1 row in set (0.00 sec)
```

## Key takeaways
- `JSON_VALUE()` extracts a value from a JSON document and can convert it to a specific type.

## Additional explanation (not from source)
- Example of the empty-handling clause:
  `JSON_VALUE('{"a": 1}', '$.b' DEFAULT 0 ON EMPTY)` returns `0` instead of `NULL` because `$.b` is missing.
