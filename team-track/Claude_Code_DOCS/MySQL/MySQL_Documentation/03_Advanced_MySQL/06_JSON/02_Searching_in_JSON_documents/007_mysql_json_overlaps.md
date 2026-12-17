# MySQL JSON_OVERLAPS() Function

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-json/mysql-json_overlaps/ |
| **Category** | MySQL JSON › Searching in JSON documents |
| **Sample database** | none (literal JSON documents) |
| **MySQL version notes** | None stated in source |

## Overview
`JSON_OVERLAPS()` compares two JSON documents and reports whether they have anything in common: it returns
true (1) when they share at least one key-value pair or array element, and false (0) otherwise.

## Syntax
```sql
JSON_OVERLAPS(json_doc1, json_doc2)
```
- `json_doc1`, `json_doc2`: the two JSON documents to compare.
- When both arguments are scalars, the function just tests them for equality.
- When either argument is `NULL`, the result is `NULL`.

### Relationship to JSON_CONTAINS()
- `JSON_CONTAINS()` requires *all* of the searched elements to be present in the target - it behaves like an
  AND across the search keys.
- `JSON_OVERLAPS()` is satisfied by *any* shared element - it behaves like an OR. The two functions
  complement each other.

## Examples

### Example 1: Arrays
Two arrays that share an element:

```sql
SELECT 
  JSON_OVERLAPS("[1,2,3]", "[3,4,5]") result;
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
The value 3 occurs in both arrays, so the result is true.

Two arrays without any common element:

```sql
SELECT 
  JSON_OVERLAPS("[1,2,3]", "[4,5]") result;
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

No type conversion happens before comparison:

```sql
SELECT 
  JSON_OVERLAPS('["1","2"]', '[2,3]') result;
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
The first array holds strings (`"1"`, `"2"`) and the second holds numbers, so string `"2"` does not match
number `2` and the result is false.

### Example 2: Objects
```sql
SELECT 
  JSON_OVERLAPS(
    '{"name": "John"}', '{"name": "John", "age": 21}'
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
Both objects contain the pair `"name": "John"`, so the result is true.

## Key takeaways
- `JSON_OVERLAPS()` returns true when two JSON documents share any key-value pair or array element, and false
  otherwise.

## Additional explanation (not from source)
- `JSON_OVERLAPS()` was added in MySQL 8.0.17 (per the MySQL reference manual).
