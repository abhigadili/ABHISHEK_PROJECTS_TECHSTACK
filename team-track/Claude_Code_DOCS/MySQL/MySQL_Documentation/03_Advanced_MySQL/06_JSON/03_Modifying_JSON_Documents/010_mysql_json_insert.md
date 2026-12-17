# MySQL JSON_INSERT() Function

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-json/mysql-json_insert/ |
| **Category** | MySQL JSON › Modifying JSON Documents |
| **Sample database** | none (literal JSON documents) |
| **MySQL version notes** | None stated in source |

## Overview
`JSON_INSERT()` adds one or more new elements to a JSON document. It never overwrites values that already
exist.

## Syntax
```sql
JSON_INSERT(json_doc, path, value[, path, value] ...)
```
- `json_doc`: the document to insert into.
- `path`: where in `json_doc` the new value should go.
- `value`: the value to insert.

Several path/value pairs can be passed in one call.

### How it behaves
- Pairs are processed left to right; each pair is applied to the document produced by the previous pair.
- If the path **already exists**, the pair is ignored and the existing value is kept.
- If the path **does not exist**:
  - a missing member of an existing object is added as a new key/value;
  - a position past the end of an existing array extends the array with the new value; if the existing value
    at that place is not an array, it is first wrapped in an array and then extended;
  - any other non-existent path is ignored.
- The result is the modified document.
- `NULL` is returned if any argument is `NULL`.
- An error is raised if `json_doc` is not valid JSON, a path is not a valid path expression, or a path contains
  the `*` or `**` wildcard.

## Examples

### Example 1: Adding a key to an existing object
```sql
SELECT 
  JSON_INSERT(
    '{"name": "John", "age": 30}', '$.job', 
    'MySQL Expert'
  ) AS updated_json;
```
**Output:**
```text
+----------------------------------------------------+
| updated_json                                       |
+----------------------------------------------------+
| {"age": 30, "job": "MySQL Expert", "name": "John"} |
+----------------------------------------------------+
1 row in set (0.02 sec)
```
`job` did not exist, so it is added with the value `"MySQL Expert"`.

### Example 2: Inserting into a nested object
```sql
SELECT 
  JSON_INSERT(
    '{"person": {"name": "Alice", "address": {"city": "Los Angeles"}}}', 
    '$.person.address.zip', '90001'
  ) AS updated_json;
```
The document has a `person` object containing an `address` object; the call adds the key `zip` with value
`90001` to `address`.

> **Coverage note:** the source page shows no output for this example.

### Example 3: Inserting into an array
```sql
SELECT 
  JSON_INSERT(
    '{"skills":["MySQL","PHP","JavaScript"]}', 
    '$.skills[3]', 
     'React'
  ) AS updated_json;
```
**Output:**
```text
+-----------------------------------------------------+
| updated_json                                        |
+-----------------------------------------------------+
| {"skills": ["MySQL", "PHP", "JavaScript", "React"]} |
+-----------------------------------------------------+
1 row in set (0.00 sec)
```
The array has elements 0-2 only, so `$.skills[3]` does not exist and the value is appended.

If the path points at an existing element, nothing happens:

```sql
SELECT 
  JSON_INSERT(
    '{"skills":["MySQL","PHP","JavaScript"]}', 
    '$.skills[1]', 
     'React'
  ) AS result;
```
**Output:**
```text
+--------------------------------------------+
| result                                     |
+--------------------------------------------+
| {"skills": ["MySQL", "PHP", "JavaScript"]} |
+--------------------------------------------+
1 row in set (0.00 sec)
```
The document is returned unchanged.

### Example 4: Inserting multiple values
```sql
SELECT 
  JSON_INSERT(
    '{"name": "John", "age": 25}', '$.city', 
    'San Jose', '$.country', 'USA'
  ) result;
```
**Output:**
```text
+-------------------------------------------------------------------+
| result                                                            |
+-------------------------------------------------------------------+
| {"age": 25, "city": "San Jose", "name": "John", "country": "USA"} |
+-------------------------------------------------------------------+
1 row in set (0.00 sec)
```
Two new keys, `city` and `country`, are added in one call.

## Key takeaways
- `JSON_INSERT()` inserts one or more values into a JSON document at the given paths, leaving existing values
  untouched.

## Additional explanation (not from source)
- Compare: `JSON_INSERT()` only adds, `JSON_REPLACE()` only overwrites, and `JSON_SET()` does both.
