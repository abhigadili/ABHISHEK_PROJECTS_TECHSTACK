# MySQL JSON_CONTAINS_PATH() Function

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-json/mysql-json_contains_path/ |
| **Category** | MySQL JSON › Searching in JSON documents |
| **Sample database** | none (literal JSON documents) |
| **MySQL version notes** | None stated in source |

## Overview
`JSON_CONTAINS_PATH()` tells you whether one or more paths exist inside a JSON document.

## Syntax
```sql
JSON_CONTAINS_PATH(json_doc, one_or_all, path[, path] ...)
```
- `json_doc`: the JSON document to inspect.
- `one_or_all`: controls how multiple paths are evaluated:
  - `'one'` - returns 1 when at least one of the paths exists, otherwise 0.
  - `'all'` - returns 1 only when every path exists, otherwise 0.
- `path`: one or more path expressions to look for.

Use it whenever you need to test for the presence of particular paths in a document.

## Examples
All examples use the document `{"a": 1, "b": 2, "c": {"d": 4}}`.

### Example 1: Checking a single path
```sql
SELECT 
  JSON_CONTAINS_PATH(
    '{"a": 1, "b": 2, "c": {"d": 4}}', 
    'one', '$.a'
  ) result;
```
**Output:**
```text
+--------+
| result |
+--------+
|      1 |
+--------+
1 row in set (0.00 sec)
```
`$.a` exists, so the result is 1.

### Example 2: Multiple paths in 'one' mode
```sql
SELECT 
  JSON_CONTAINS_PATH(
    '{"a": 1, "b": 2, "c": {"d": 4}}', 
    'one', '$.a', '$.e'
  ) result;
```
**Output:**
```text
+--------+
| result |
+--------+
|      1 |
+--------+
1 row in set (0.00 sec)
```
`$.e` is missing, but `$.a` is present, and one hit is enough in `'one'` mode.

### Example 3: Multiple paths in 'all' mode
```sql
SELECT 
  JSON_CONTAINS_PATH(
    '{"a": 1, "b": 2, "c": {"d": 4}}', 
    'all', '$.a', '$.e'
  ) result;
```
**Output:**
```text
+--------+
| result |
+--------+
|      0 |
+--------+
1 row in set (0.00 sec)
```
In `'all'` mode every path must exist; `$.e` does not, so the result is 0.

### Example 4: Nested path
```sql
SELECT 
  JSON_CONTAINS_PATH(
    '{"a": 1, "b": 2, "c": {"d": 4}}', 
    'one', '$.c.d'
  ) result;
```
**Output:**
```text
+--------+
| result |
+--------+
|      1 |
+--------+
1 row in set (0.00 sec)
```
`$.c.d` reaches into the nested object under `c`, and it exists.

### Example 5: Non-existent path
```sql
SELECT 
  JSON_CONTAINS_PATH(
    '{"a": 1, "b": 2, "c": {"d": 4}}', 
    'one', '$.a.d'
  ) result;
```
**Output:**
```text
+--------+
| result |
+--------+
|      0 |
+--------+
1 row in set (0.00 sec)
```
`a` holds the scalar `1`, not an object, so `$.a.d` does not exist and the result is 0.

## Key takeaways
- `JSON_CONTAINS_PATH()` checks whether a JSON document contains the given paths.
