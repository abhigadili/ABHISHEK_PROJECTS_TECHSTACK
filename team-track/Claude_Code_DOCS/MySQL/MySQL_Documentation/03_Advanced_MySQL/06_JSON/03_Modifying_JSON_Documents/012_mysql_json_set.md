# MySQL JSON_SET() Function

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-json/mysql-json_set/ |
| **Category** | MySQL JSON › Modifying JSON Documents |
| **Sample database** | none (literal JSON documents) |
| **MySQL version notes** | None stated in source |

## Overview
`JSON_SET()` both replaces values that exist and adds values that do not, in one function.

## Syntax
```sql
JSON_SET(json_doc, path, value[, path, val] ...)
```
> **Added note (not from source):** the source's syntax block reads `JSON_REPLACE(json_doc, path, value[, path, val] ...)`,
> an obvious copy-paste typo; the function described is `JSON_SET()`, so the name was corrected above.

- `json_doc`: the document to modify.
- `path`: the location(s) to replace or add.
- `value`: the value to write there.

Behaviour:
- Returns the updated document, or `NULL` if any argument is `NULL`.
- Multiple path/value pairs are applied left to right, each working on the document produced by the previous
  one.

## Examples

### Example 1: Replacing an existing value
```sql
SELECT 
  JSON_SET(
    '{"name": "Jane Doe", "age": 22}', 
    '$.name', 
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
`$.name` refers to the `name` property, which already exists, so its value is overwritten.

### Example 2: Replacing a value in a nested object
```sql
SELECT 
  JSON_SET(
    '{"person": {"name": "John", "address": {"city": "New York"}}}', 
    '$.person.address.city', 
     'Los Angeles'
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
`$.person.address.city` walks from `person` to `address` to its `city` property.

### Example 3: Adding a value that does not exist
```sql
SELECT 
  JSON_SET(
    '{"name": "John", "age": 22}', '$.city', 
    'London'
  ) result;
```
**Output:**
```text
+-----------------------------------------------+
| result                                        |
+-----------------------------------------------+
| {"age": 22, "city": "London", "name": "John"} |
+-----------------------------------------------+
1 row in set (0.00 sec)
```
Unlike `JSON_REPLACE()`, a missing path is created.

### Example 4: Replacing and adding in one call
```sql
SELECT 
  JSON_SET(
    '{"name": "Jane Doe", "age": 25, "city": "New York"}', 
    '$.name', 'Jane Smith', 
    '$.job', 'MySQL Specialist'
  ) result;
```
**Output:**
```text
+----------------------------------------------------------------------------------+
| result                                                                           |
+----------------------------------------------------------------------------------+
| {"age": 25, "job": "MySQL Specialist", "city": "New York", "name": "Jane Smith"} |
+----------------------------------------------------------------------------------+
1 row in set (0.00 sec)
```
- `$.name` exists, so `"Jane Doe"` is replaced by `"Jane Smith"`.
- `$.job` does not exist, so a new `job` property with value `"MySQL Specialist"` is inserted.

## Key takeaways
- `JSON_SET()` replaces existing values and adds missing ones in a JSON document.

> **Added note (not from source):** the source's summary line mentions `JSON_REPLACE()`, which is a typo
> carried over from the previous tutorial; the takeaway above refers to `JSON_SET()`.
