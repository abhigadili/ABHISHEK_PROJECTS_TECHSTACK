# MySQL JSON_DEPTH() Function

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-json/mysql-json_depth/ |
| **Category** | MySQL JSON › Getting attributes of JSON values |
| **Sample database** | none (literal JSON documents) |
| **MySQL version notes** | None stated in source |

## Overview
`JSON_DEPTH()` reports the maximum nesting depth of a JSON document, i.e. how deeply objects and arrays are
nested inside one another. It is useful for analysing the structure of complex documents.

## Syntax
```sql
JSON_DEPTH(json_doc)
```
- `json_doc`: the document to measure.
- Returns an integer with the maximum depth.
- Returns `NULL` if `json_doc` is `NULL`; raises an error if it is not valid JSON.

Depth rules:
- an empty array, an empty object or a scalar has depth 1;
- a non-empty array whose elements all have depth 1, or a non-empty object whose member values all have depth
  1, has depth 2;
- anything else has a depth greater than 2.

## Examples

### Example 1: Empty object
```sql
SELECT 
  JSON_DEPTH('{}') AS depth;
```
**Output:**
```text
+-------+
| depth |
+-------+
|     1 |
+-------+
1 row in set (0.00 sec)
```

### Example 2: Non-empty array of scalars
```sql
SELECT 
  JSON_DEPTH('[1, "apple", true]') AS depth;
```
**Output:**
```text
+-------+
| depth |
+-------+
|     2 |
+-------+
1 row in set (0.00 sec)
```
All elements are scalars (depth 1), so the array has depth 2.

### Example 3: Object with nested object and array
```sql
SELECT 
  JSON_DEPTH(
    '{"name": "John", "address": {"street": "123 Main St", "city": "New York"}, "hobbies": ["reading", "swimming"]}'
  ) AS depth;
```
**Output:**
```text
+-------+
| depth |
+-------+
|     3 |
+-------+
1 row in set (0.00 sec)
```
`address` and `hobbies` each have depth 2, which makes the outer object depth 3.

## Key takeaways
- `JSON_DEPTH()` returns the maximum depth of a JSON document.
