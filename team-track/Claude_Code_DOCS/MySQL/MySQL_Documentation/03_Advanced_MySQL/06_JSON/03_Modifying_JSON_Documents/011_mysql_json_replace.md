# MySQL JSON_REPLACE() Function

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-json/mysql-json_replace/ |
| **Category** | MySQL JSON › Modifying JSON Documents |
| **Sample database** | none (literal JSON documents) |
| **MySQL version notes** | None stated in source |

## Overview
`JSON_REPLACE()` overwrites values that already exist in a JSON document and returns the modified document.
It does not add anything new.

## Syntax
```sql
JSON_REPLACE(json_doc, path, value[, path, val] ...)
```
- `json_doc`: the document in which values should be replaced.
- `path`: the location(s) inside `json_doc` to update.
- `value`: the new value.

Behaviour:
- Returns the updated document, or `NULL` if any argument is `NULL`.
- Multiple path/value pairs are handled left to right, each working on the result of the previous one.
- Only existing paths are overwritten; a path that does not exist has no effect.

## Examples

### Example 1: Replacing an existing value
```sql
SELECT 
  JSON_REPLACE(
    '{"name": "Jane Doe", "age": 22}', '$.name', 
    'Jane Smith'
  ) result;
```
**Output:**
```text
+-----------------------------------+
| result                            |
+-----------------------------------+
| {"age": 22, "name": "Jane Smith"} |
+-----------------------------------+
1 row in set (0.00 sec)
```

### Example 2: Updating a value in a nested object
```sql
SELECT 
  JSON_REPLACE(
    '{"person": {"name": "John", "address": {"city": "New York"}}}', 
    '$.person.address.city', 'Los Angeles'
  ) result;
```
**Output:**
```text
+------------------------------------------------------------------+
| result                                                           |
+------------------------------------------------------------------+
| {"person": {"name": "John", "address": {"city": "Los Angeles"}}} |
+------------------------------------------------------------------+
1 row in set (0.00 sec)
```
The `city` inside the nested `address` object is changed.

### Example 3: Path that does not exist
```sql
SELECT 
  JSON_REPLACE(
    '{"name": "John", "age": 22}', '$.city', 
    'London'
  ) result;
```
**Output:**
```text
+-----------------------------+
| result                      |
+-----------------------------+
| {"age": 22, "name": "John"} |
+-----------------------------+
1 row in set (0.00 sec)
```
There is no `city` key, so the document comes back unchanged.

### Example 4: Several path/value pairs
```sql
SELECT 
  JSON_REPLACE(
    '{"name": "Jane Doe", "age": 25, "city": "New York"}', 
    '$.name', 'Jane Smith', '$.age', 26, '$.city', 
    'Los Angeles'
  ) result;
```
**Output:**
```text
+----------------------------------------------------------+
| result                                                   |
+----------------------------------------------------------+
| {"age": 26, "city": "Los Angeles", "name": "Jane Smith"} |
+----------------------------------------------------------+
1 row in set (0.00 sec)
```
The name is replaced first, then the age is replaced in that updated document, and finally the city.

## Key takeaways
- `JSON_REPLACE()` replaces existing values in a JSON document.
