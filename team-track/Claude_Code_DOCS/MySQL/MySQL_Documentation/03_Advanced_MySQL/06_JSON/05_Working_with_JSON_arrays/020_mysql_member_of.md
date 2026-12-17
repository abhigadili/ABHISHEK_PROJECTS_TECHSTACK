# MySQL MEMBER OF

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-json/mysql-member-of/ |
| **Category** | MySQL JSON › Working with JSON arrays |
| **Sample database** | none (literal JSON documents) |
| **MySQL version notes** | None stated in source |

## Overview
The `MEMBER OF` operator tests whether a value is one of the elements of a JSON array. It returns 1 (true) if
it is and 0 (false) if not.

## Syntax
```sql
value MEMBER OF (json_array)
```
- `value`: a scalar or a JSON document to look for.
- `json_array`: the JSON array to check.
- The result is `NULL` if `value` or `json_array` is `NULL`.

## Examples

### Example 1: Basic checks
Is 1 an element of `[1,2,3]`?

```sql
SELECT 
  1 MEMBER OF('[1,2,3]') result;
```
**Output:**
```text
+--------+
| result |
+--------+
|      1 |
+--------+
1 row in set (0.01 sec)
```

Is 4 an element of `[1,2,3]`?

```sql
SELECT 
  4 MEMBER OF('[1,2,3]') result;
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

### Example 2: No automatic type conversion
```sql
SELECT 
  '1' MEMBER OF('[1,2,3]') result;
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
The string `'1'` is not the same as the number `1`, and `MEMBER OF` does not convert types, so the result is 0.

Convert the string explicitly with `CAST` to get a match:

```sql
SELECT 
  CAST('1' AS UNSIGNED) MEMBER OF('[1,2,3]') result;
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

### Example 3: Checking for a JSON object
```sql
SELECT 
  '{"name": "John"}' MEMBER OF (
    '[{ "name" : "John" }, { "name" : "Joe" }]'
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
The left operand is treated as a plain string, not as a JSON object, so no match is found.

Casting the string to `JSON` first fixes this:

```sql
SELECT 
  CAST('{"name": "John"}' AS JSON) MEMBER OF (
    '[{ "name" : "John" }, { "name" : "Joe" }]'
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

## Key takeaways
- `MEMBER OF` tells you whether a value is an element of a JSON array.

## Additional explanation (not from source)
- `MEMBER OF` was introduced in MySQL 8.0.17 (per the MySQL reference manual) and can use multi-valued indexes.
