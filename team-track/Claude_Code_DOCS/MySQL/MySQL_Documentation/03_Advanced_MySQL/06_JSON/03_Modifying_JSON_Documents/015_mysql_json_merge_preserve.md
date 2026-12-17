# MySQL JSON_MERGE_PRESERVE() Function

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-json/mysql-json_merge_preserve/ |
| **Category** | MySQL JSON › Modifying JSON Documents |
| **Sample database** | none (literal JSON documents) |
| **MySQL version notes** | None stated in source |

## Overview
`JSON_MERGE_PRESERVE()` merges two or more JSON documents into one while keeping all the original data:
nothing is overwritten - values that collide are collected into arrays.

## Syntax
```sql
JSON_MERGE_PRESERVE(json_doc, json_doc[, json_doc] ...)
```
- `json_doc`: a document to merge; two or more are accepted.
- Returns the merged document, or `NULL` if any argument is `NULL`.
- Raises an error if any argument is not valid JSON.

## Merge rules
- Neighbouring arrays are concatenated into one array.
- Neighbouring objects are combined into one object.
- A scalar is wrapped into an array and then merged as an array.
- An array next to an object: the object is wrapped into an array, and the two arrays are concatenated.

If you instead want duplicate keys to be discarded, use `JSON_MERGE_PATCH()`.

## Examples

### Example 1: Two arrays become one
```sql
SELECT 
  JSON_MERGE_PRESERVE('[1, 2]', '[3, 4]') result;
```
**Output:**
```text
+--------------+
| result       |
+--------------+
| [1, 2, 3, 4] |
+--------------+
1 row in set (0.00 sec)
```

### Example 2: Two objects become one
```sql
SELECT 
  JSON_MERGE_PRESERVE('{"name": "John Doe"}', '{"age": 25}') result;
```
**Output:**
```text
+---------------------------------+
| result                          |
+---------------------------------+
| {"age": 25, "name": "John Doe"} |
+---------------------------------+
1 row in set (0.00 sec)
```

### Example 3: Scalars become an array
```sql
SELECT 
  JSON_MERGE_PRESERVE('1', 'true') result;
```
**Output:**
```text
+-----------+
| result    |
+-----------+
| [1, true] |
+-----------+
1 row in set (0.00 sec)
```

### Example 4: An array and an object become an array
```sql
SELECT 
  JSON_MERGE_PRESERVE(
    '["Jane", "John"]', '{"name": "Alice"}'
  ) result;
```
**Output:**
```text
+-------------------------------------+
| result                              |
+-------------------------------------+
| ["Jane", "John", {"name": "Alice"}] |
+-------------------------------------+
1 row in set (0.00 sec)
```
The object is appended as the last element of the array.

### Example 5: Objects that share keys
```sql
SELECT 
  JSON_MERGE_PRESERVE(
    '{ "name": "Jane Doe", "age": 24 }', 
    '{ "name": "Jane Smith", "age": 25 }'
  ) result;
```
**Output:**
```text
+-------------------------------------------------------+
| result                                                |
+-------------------------------------------------------+
| {"age": [24, 25], "name": ["Jane Doe", "Jane Smith"]} |
+-------------------------------------------------------+
1 row in set (0.00 sec)
```
For each shared key, the values from both objects are kept together in an array.

## Key takeaways
- `JSON_MERGE_PRESERVE()` merges two or more JSON documents while preserving all of their original content.

## Additional explanation (not from source)
- Contrast with Example 5: `JSON_MERGE_PATCH()` on the same input would return
  `{"age": 25, "name": "Jane Smith"}`, keeping only the last values.
