# MySQL JSON_REMOVE() Function

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-json/mysql-json_remove/ |
| **Category** | MySQL JSON › Modifying JSON Documents |
| **Sample database** | none (literal JSON documents) |
| **MySQL version notes** | None stated in source |

## Overview
`JSON_REMOVE()` deletes elements from a JSON document and returns what remains.

## Syntax
```sql
JSON_REMOVE(json_doc, path[, path] ...)
```
- `json_doc`: the document to remove elements from.
- `path`: one or more path expressions pointing at the data to delete.

Behaviour:
- Returns the modified document, or `NULL` if any argument is `NULL`.
- A path that matches nothing leaves the document unchanged.

## Examples

### Example 1: Removing a key from an object
```sql
SELECT 
  JSON_REMOVE(
    '{"name": "John", "age": 30}', '$.age'
  ) result;
```
**Output:**
```text
+------------------+
| result           |
+------------------+
| {"name": "John"} |
+------------------+
1 row in set (0.00 sec)
```
`$.age` points to the `age` property, so that key and its value are removed.

### Example 2: Removing an array element
Remove the second element (index 1):

```sql
SELECT 
  JSON_REMOVE(
    '["PHP","MySQL","JavaScript"]', 
    '$[1]'
  ) result;
```
**Output:**
```text
+-----------------------+
| result                |
+-----------------------+
| ["PHP", "JavaScript"] |
+-----------------------+
1 row in set (0.00 sec)
```

### Example 3: Path that does not exist
```sql
SELECT 
  JSON_REMOVE(
    '{"name": "John", "age": 28}', 
    '$.job'
  ) result;
```
**Output:**
```text
+-----------------------------+
| result                      |
+-----------------------------+
| {"age": 28, "name": "John"} |
+-----------------------------+
1 row in set (0.00 sec)
```
There is no `job` key, so the original document is returned.

## Key takeaways
- `JSON_REMOVE()` removes elements from a JSON document.

## Additional explanation (not from source)
- With several paths, removals happen left to right, so array indexes in later paths refer to the array after
  earlier removals.
