# MySQL JSON_MERGE_PATCH() Function

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-json/mysql-json_merge_patch/ |
| **Category** | MySQL JSON › Modifying JSON Documents |
| **Sample database** | none (literal JSON documents) |
| **MySQL version notes** | None stated in source |

## Overview
`JSON_MERGE_PATCH()` combines two or more JSON documents into one. When a key appears more than once, the later
value wins (duplicates are discarded). The merge follows the RFC 7396 (JSON Merge Patch) standard.

## Syntax
```sql
JSON_MERGE_PATCH(json_doc, json_doc[, json_doc] ...)
```
- `json_doc`: a JSON document to merge; at least two are required.
- Returns the merged document, with duplicate keys discarded.
- Raises an error if any of the documents is not valid JSON.

## Merge rules
1. If the first argument is **not an object**, the result is what you would get by merging an empty object with
   the second argument.
2. If the second argument is **not an object**, the result is simply the second argument.
3. If **both are objects**, the result object contains:
   - every member of the first object whose key does not appear in the second;
   - every member of the second object whose key does not appear in the first, except those whose value is JSON
     `null`;
   - for keys present in both objects where the second value is not JSON `null`: the value obtained by
     recursively merging the two values.

## Examples

### Example 1: First argument is not an object
```sql
SELECT 
  JSON_MERGE_PATCH('[1,2]', '{"name": "John Doe"}');
```
**Output:**
```text
+--------------------------------------------------+
| JSON_MERGE_PATCH('[1,2]','{"name": "John Doe"}') |
+--------------------------------------------------+
| {"name": "John Doe"}                             |
+--------------------------------------------------+
1 row in set (0.01 sec)
```
The array is treated as an empty object, so only the second object remains (rule 1).

### Example 2: Second argument is not an object
```sql
SELECT 
  JSON_MERGE_PATCH('{"name": "John Doe"}', '[1,2]');
```
**Output:**
```text
+---------------------------------------------------+
| JSON_MERGE_PATCH('{"name": "John Doe"}', '[1,2]') |
+---------------------------------------------------+
| [1, 2]                                            |
+---------------------------------------------------+
1 row in set (0.01 sec)
```
The result is the array itself (rule 2).

### Example 3: Two objects with different keys
```sql
SELECT 
  JSON_MERGE_PATCH('{"name": "John Doe"}', '{"age": 22}');
```
**Output:**
```text
+---------------------------------------------------------+
| JSON_MERGE_PATCH('{"name": "John Doe"}', '{"age": 22}') |
+---------------------------------------------------------+
| {"age": 22, "name": "John Doe"}                         |
+---------------------------------------------------------+
1 row in set (0.00 sec)
```
All keys of both objects end up in the result.

### Example 4: Same key, null in the first object
```sql
SELECT 
  JSON_MERGE_PATCH(
    '{"name": "John Doe", "age": null}', 
    '{"age": 22}'
  ) result;
```
**Output:**
```text
+---------------------------------+
| result                          |
+---------------------------------+
| {"age": 22, "name": "John Doe"} |
+---------------------------------+
1 row in set (0.00 sec)
```
`age` is `null` in the first object but `22` in the second; the second, non-null value is used.

### Example 5: Removing a member
Setting a key to `null` in the second document deletes it from the first:

```sql
SELECT 
  JSON_MERGE_PATCH(
    '{"name": "John Doe", "age": 22}', 
    '{"age": null }'
  ) result;
```
**Output:**
```text
+----------------------+
| result               |
+----------------------+
| {"name": "John Doe"} |
+----------------------+
1 row in set (0.00 sec)
```

### Example 6: Recursive merging
```sql
SELECT 
  JSON_MERGE_PATCH(
    '{"person" : {"name": "John Doe"}}', 
    '{"person" : {"age": 22} }'
  ) result;
```
**Output:**
```text
+---------------------------------------------+
| result                                      |
+---------------------------------------------+
| {"person": {"age": 22, "name": "John Doe"}} |
+---------------------------------------------+
1 row in set (0.00 sec)
```
Both documents have a `person` object, so the two nested objects are merged with the same rules.

## Key takeaways
- `JSON_MERGE_PATCH()` performs an RFC 7396 merge of two or more JSON documents and discards duplicate keys
  (the last value wins).
