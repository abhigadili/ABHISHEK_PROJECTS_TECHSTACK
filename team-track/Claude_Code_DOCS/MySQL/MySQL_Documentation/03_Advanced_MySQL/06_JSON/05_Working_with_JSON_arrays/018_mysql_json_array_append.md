# MySQL JSON_ARRAY_APPEND() Function

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-json/mysql-json_array_append/ |
| **Category** | MySQL JSON › Working with JSON arrays |
| **Sample database** | none (own demo table `decorations`) |
| **MySQL version notes** | None stated in source |

## Overview
`JSON_ARRAY_APPEND()` adds values to the end of a JSON array located inside a JSON document. It is particularly
useful for updating JSON data already stored in a table.

## Syntax
```sql
JSON_ARRAY_APPEND(json_doc, path, value1, value2, ...)
```
- `json_doc`: the document that contains the array.
- `path`: the location of the array inside the document.
- `value1, value2, ...`: the values to append.

## Examples

### Example 1: Appending to a top-level array
```sql
SELECT JSON_ARRAY_APPEND('["red","green"]', '$', 'blue');
```
**Output:**
```text
+---------------------------------------------------+
| JSON_ARRAY_APPEND('["red","green"]', '$', 'blue') |
+---------------------------------------------------+
| ["red", "green", "blue"]                          |
+---------------------------------------------------+
1 row in set (0.00 sec)
```
The path `$` is the array itself, so `'blue'` is added to the end of `["red", "green"]`.

### Example 2: Appending to a nested array
```sql
SELECT 
  JSON_ARRAY_APPEND(
    '{ "colors": ["red", "green"], "fonts": ["serif"] }', 
    '$.colors', 'blue'
  );
```
**Output (as shown in the source):**
```text
+---------------------------------------------------------+
| json_doc                                                |
+---------------------------------------------------------+
| {"fonts": ["serif"], "colors": ["red", "green", "blue"]}|
+---------------------------------------------------------+
1 row in set (0.00 sec)
```
The document holds two arrays, `colors` and `fonts`; the path `'$.colors'` selects `colors`, and `'blue'` is
appended to it.

> **Added note (not from source):** the query has no alias, so a real result header would show the full
> function call rather than `json_doc`.

### Example 3: Appending to an array stored in a table
Create a table:

```sql
CREATE TABLE decorations(
   id INT AUTO_INCREMENT PRIMARY KEY,
   data JSON
);
```

Insert a document:

```sql
INSERT INTO decorations(data)
VALUES('{ "colors": ["red", "green"], "fonts": ["serif"] }');
```

Check the row:

```sql
SELECT * FROM decorations
WHERE id = 1;
```
**Output:**
```text
+----+--------------------------------------------------+
| id | data                                             |
+----+--------------------------------------------------+
|  1 | {"fonts": ["serif"], "colors": ["red", "green"]} |
+----+--------------------------------------------------+
1 row in set (0.01 sec)
```

Append `'georgia'` to the `fonts` array with an `UPDATE`:

```sql
UPDATE decorations
SET data = JSON_ARRAY_APPEND(data, '$.fonts', 'georgia')
WHERE id = 1
```

Query the row again:

```sql
SELECT * FROM decorations
WHERE id = 1;
```
**Output:**
```text
+----+-------------------------------------------------------------+
| id | data                                                        |
+----+-------------------------------------------------------------+
|  1 | {"fonts": ["serif", "georgia"], "colors": ["red", "green"]} |
+----+-------------------------------------------------------------+
1 row in set (0.00 sec)
```

## Key takeaways
- `JSON_ARRAY_APPEND()` appends an element to a JSON array inside a JSON document.

## Additional explanation (not from source)
- If the path points to a scalar or object instead of an array, MySQL wraps that value in an array and then
  appends, e.g. `JSON_ARRAY_APPEND('{"a": 1}', '$.a', 2)` gives `{"a": [1, 2]}`.
