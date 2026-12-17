# MySQL JSON_CONTAINS() Function

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-json/mysql-json_contains/ |
| **Category** | MySQL JSON › Searching in JSON documents |
| **Sample database** | none (literal JSON documents) |
| **MySQL version notes** | None stated in source |

## Overview
`JSON_CONTAINS()` tests whether one JSON document (the *candidate*) is contained in another (the *target*),
optionally at a given path inside the target.

## Syntax
```sql
JSON_CONTAINS(target, candidate[, path])
```
- `target`: the JSON document to search in.
- `candidate`: the JSON document you are looking for inside `target`.
- `path` (optional): the location within `target` where the candidate should be found.

Return value:
- 1 when the target contains the candidate, 0 when it does not.
- `NULL` if any argument is `NULL`, or if `path` does not point at any part of the target.

The function raises an error when:
- `target` or `candidate` is not valid JSON;
- `path` is not a valid path expression;
- `path` contains the `*` or `**` wildcard.

## Examples

### Example 1: Checking for a scalar value
Is the scalar `1` found at `$.a`?

```sql
SELECT 
  JSON_CONTAINS(
    '{"a": 1, "b": 2, "c": {"d": 4}}', 
    '1', '$.a'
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
The value at `$.a` is `1`, so the candidate is contained and the result is 1.

### Example 2: Checking for an object
Is the object `{"d": 4}` found at `$.c`?

```sql
SELECT 
  JSON_CONTAINS(
    '{"a": 1, "b": 2, "c": {"d": 4}}', 
    '{"d": 4}', '$.c'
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
The object stored under `c` contains the candidate object, so the result is 1.

### Example 3: Checking for array elements
Does the array at `$.numbers` contain the elements `[1, 2, 3]`?

```sql
SELECT 
  JSON_CONTAINS(
    '{"numbers": [1, 2, 3, 4, 5], "fruits": ["apple", "banana", "cherry"]}', 
    '[1, 2, 3]', '$.numbers'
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
All elements of the candidate array appear in `$.numbers`, so the result is 1.

## Key takeaways
- `JSON_CONTAINS()` checks whether a JSON document contains another JSON document, optionally at a given path.

## Additional explanation (not from source)
- For arrays, containment means every element of the candidate array is present somewhere in the target
  array; order does not matter. For objects, every key of the candidate must exist in the target with a
  contained value.
