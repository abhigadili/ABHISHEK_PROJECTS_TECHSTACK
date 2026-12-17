# MySQL JSON_KEYS() Function

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-json/mysql-json_keys/ |
| **Category** | MySQL JSON › Searching in JSON documents |
| **Sample database** | none (literal JSON documents) |
| **MySQL version notes** | None stated in source |

## Overview
`JSON_KEYS()` returns the property names (keys) of a JSON object, either the top-level object or an object
located by a path.

## Syntax
```sql
JSON_KEYS(json_doc, [path])
```
- `json_doc`: the JSON object whose keys you want.
- `path` (optional): points to a nested object inside the document whose keys should be returned.

Return value:
- A JSON array of the keys of `json_doc` (or of the object found at `path`).
- `NULL` if `json_doc` is `NULL`, is not a JSON object, or if `path` does not locate an object.

An error is raised if `json_doc` is not valid JSON, or the path is invalid or uses the `*` / `**` wildcards.

## Examples

### Example 1: Basic usage
Object used:

```sql
{
    "name": "John",
    "age": 25,
    "job": "MySQL Developer"
}
```

```sql
SELECT 
  JSON_KEYS(
    '{"name":"John","age":25,"job":"MySQL Developer"}'
  ) properties;
```
**Output:**
```text
+------------------------+
| properties             |
+------------------------+
| ["age", "job", "name"] |
+------------------------+
1 row in set (0.00 sec)
```

### Example 2: Keys of a nested object via a path
Document used:

```sql
{
    "book": {
        "title": "The Great Gatsby",
        "author": {
            "name": "F. Scott Fitzgerald",
            "birth_year": 1896
        }
    }
}
```

The `author` object is located by:

```sql
'$.book.author'
```

```sql
SELECT 
  JSON_KEYS(
    '{"book": {"title": "The Great Gatsby", "author": {"name": "F. Scott Fitzgerald", "birth_year": 1896}}}', 
    '$.book.author'
  ) author;
```
**Output:**
```text
+------------------------+
| author                 |
+------------------------+
| ["name", "birth_year"] |
+------------------------+
1 row in set (0.00 sec)
```
Only the keys of the nested `author` object are returned.

## Key takeaways
- `JSON_KEYS()` retrieves the property names of a JSON object.

## Additional explanation (not from source)
- Only top-level keys of the targeted object are returned; keys of deeper nested objects are not included.
