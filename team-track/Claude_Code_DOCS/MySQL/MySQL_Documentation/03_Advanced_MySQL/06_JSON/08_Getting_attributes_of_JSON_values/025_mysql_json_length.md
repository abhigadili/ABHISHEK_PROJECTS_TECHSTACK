# MySQL JSON_LENGTH() Function

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-json/mysql-json_length/ |
| **Category** | MySQL JSON › Getting attributes of JSON values |
| **Sample database** | none (literal JSON documents) |
| **MySQL version notes** | None stated in source |

## Overview
`JSON_LENGTH()` returns the length of a JSON document, or of a value inside it selected by a path.

## Syntax
```sql
JSON_LENGTH(json_doc[, path])
```
- `json_doc`: the document to measure.
- `path` (optional): if given, the length of the value at that path is returned instead.

Behaviour:
- `NULL` if any argument is `NULL` or the path matches nothing.
- An error if `json_doc` is not valid JSON or `path` is not a valid path expression.

How length is counted:
- a scalar counts as 1;
- an array's length is its number of elements;
- an object's length is its number of members;
- nested arrays and objects are **not** counted into the length.

## Examples

### Example 1: A scalar
```sql
SELECT 
  JSON_LENGTH('"Hello"') length;
```
**Output:**
```text
+--------+
| length |
+--------+
|      1 |
+--------+
1 row in set (0.01 sec)
```

### Example 2: An array
```sql
SELECT 
  JSON_LENGTH('[1, 2, 3]') length;
```
**Output:**
```text
+--------+
| length |
+--------+
|      3 |
+--------+
1 row in set (0.00 sec)
```

### Example 3: An object
```sql
SELECT 
  JSON_LENGTH('{"name": "John", "age": 22}') length;
```
**Output:**
```text
+--------+
| length |
+--------+
|      2 |
+--------+
1 row in set (0.00 sec)
```

### Example 4: An object with a nested array
```sql
SELECT 
  JSON_LENGTH(
    '{"name": "John", "age": 22, "skills":["PHP","MySQL","JavaScript"]}'
  ) length;
```
**Output:**
```text
+--------+
| length |
+--------+
|      3 |
+--------+
1 row in set (0.00 sec)
```
The object has three members; the three elements inside `skills` are not added.

### Example 5: The value at a path
```sql
SELECT 
  JSON_LENGTH(
    '{"name": "John", "age": 22, "skills":["PHP","MySQL"]}',
    '$.skills'
  ) length;
```
**Output:**
```text
+--------+
| length |
+--------+
|      2 |
+--------+
1 row in set (0.00 sec)
```
The path selects the `skills` array, which has two elements.

## Key takeaways
- `JSON_LENGTH()` gives the length of a JSON document: the number of elements of an array or the number of
  key-value pairs of an object.
