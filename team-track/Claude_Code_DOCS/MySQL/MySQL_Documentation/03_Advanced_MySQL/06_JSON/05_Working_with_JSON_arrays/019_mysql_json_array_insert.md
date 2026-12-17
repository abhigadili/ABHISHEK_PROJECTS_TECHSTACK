# MySQL JSON_ARRAY_INSERT() Function

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-json/mysql-json_array_insert/ |
| **Category** | MySQL JSON › Working with JSON arrays |
| **Sample database** | none (own demo table `styles`) |
| **MySQL version notes** | None stated in source |

## Overview
`JSON_ARRAY_INSERT()` inserts one or more elements at a chosen position inside a JSON array of a JSON document.
Existing elements from that position onward shift to the right.

## Syntax
```sql
JSON_ARRAY_INSERT(json_doc, path1, value1 [ path2, value2] ...)
```
- `json_doc`: the document that contains the array.
- `path`: the path to the array position where the value should be inserted.
- `value`: the value to insert.

Behaviour:
- Returns the modified document, or `NULL` if any argument is `NULL`.
- Raises an error if `json_doc` is not valid JSON or a path is not a valid path expression.
- Several path/value pairs are evaluated left to right, each one working on the result of the previous one.

## Examples

### Example 1: Inserting into a JSON array
```sql
SELECT JSON_ARRAY_INSERT('["red","green"]', '$[1]', 'blue');
```
**Output:**
```text
+------------------------------------------------------+
| JSON_ARRAY_INSERT('["red","green"]', '$[1]', 'blue') |
+------------------------------------------------------+
| ["red", "blue", "green"]                             |
+------------------------------------------------------+
1 row in set (0.00 sec)
```
`$[1]` is the second position, so `'blue'` lands there and `"green"` moves one place to the right.

### Example 2: Inserting into an array stored in a table
Create the table:

```sql
CREATE TABLE styles(
    id INT AUTO_INCREMENT PRIMARY KEY,
    data JSON
);
```

Add a row:

```sql
INSERT INTO styles(data)
VALUES('{ "colors": ["red", "green"], "fonts": ["serif"] }');
```

Check it:

```sql
SELECT * FROM styles
WHERE id = 1;
```
**Output:**
```text
+----+--------------------------------------------------+
| id | data                                             |
+----+--------------------------------------------------+
|  1 | {"fonts": ["serif"], "colors": ["red", "green"]} |
+----+--------------------------------------------------+
1 row in set (0.00 sec)
```

Insert `'blue'` as the second element of `colors`:

```sql
UPDATE styles
SET data = JSON_ARRAY_INSERT(data,'$.colors[1]', 'blue')
WHERE id = 1;
```

Reading the path `'$.colors[1]'`:
- `$` - the current JSON document;
- `colors` - the array to insert into;
- `colors[1]` - the second position of that array, where the new element goes.

Query again:

```sql
SELECT * FROM styles
WHERE id = 1;
```
**Output:**
```text
+----+----------------------------------------------------------+
| id | data                                                     |
+----+----------------------------------------------------------+
|  1 | {"fonts": ["serif"], "colors": ["red", "blue", "green"]} |
+----+----------------------------------------------------------+
1 row in set (0.00 sec)
```

## Key takeaways
- `JSON_ARRAY_INSERT()` inserts elements at a specific position of a JSON array inside a JSON document.

## Additional explanation (not from source)
- If the index is past the end of the array, the value is simply appended at the end.
