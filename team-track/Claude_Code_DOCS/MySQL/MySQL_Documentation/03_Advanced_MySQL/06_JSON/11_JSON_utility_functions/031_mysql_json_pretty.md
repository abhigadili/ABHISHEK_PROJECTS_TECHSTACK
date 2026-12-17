# MySQL JSON_PRETTY() Function

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-json/mysql-json_pretty/ |
| **Category** | MySQL JSON › JSON utility functions |
| **Sample database** | none (literal JSON values) |
| **MySQL version notes** | None stated in source |

## Overview
`JSON_PRETTY()` formats JSON for humans: it adds line breaks and indentation so nested data is easy to read.

## Syntax
```sql
JSON_PRETTY(json_val)
```
- `json_val`: the JSON value to format - a JSON value or a string that represents one.
- Returns `NULL` if `json_val` is `NULL`; raises an error if it is not valid JSON.

## Formatting rules
- Each array element and object member goes on its own line, one indentation level deeper than its parent.
- Each indentation level is two spaces.
- The comma separating elements/members comes before the line break.
- Keys and values of object members are separated by a colon and a space (`': '`).
- An empty object or array stays on one line with nothing between its brackets.
- Special characters in strings and key names are escaped the same way `JSON_QUOTE()` escapes them.

## Examples

### Example 1: A scalar
```sql
SELECT JSON_PRETTY('1');
```
**Output:**
```text
+------------------+
| JSON_PRETTY('1') |
+------------------+
| 1                |
+------------------+
1 row in set (0.00 sec)
```
A scalar has nothing to indent, so it is returned as-is.

### Example 2: An array
```sql
SELECT 
  JSON_PRETTY('["apple","orange","banana"]') result;
```
**Output:**
```text
+---------------------------------------+
| result                                |
+---------------------------------------+
| [
  "apple",
  "orange",
  "banana"
] |
+---------------------------------------+
1 row in set (0.00 sec)
```

### Example 3: An object
```sql
SELECT 
  JSON_PRETTY('{"name": "John", "age": 22, "job": "MySQL DBA"}') result
```
**Output:**
```text
+---------------------------------------------------------+
| result                                                  |
+---------------------------------------------------------+
| {
  "age": 22,
  "job": "MySQL DBA",
  "name": "John"
} |
+---------------------------------------------------------+
1 row in set (0.00 sec)
```

### Example 4: An object containing an array
```sql
SELECT 
  JSON_PRETTY(
    '{"name": "John", "age": 22, "job": "MySQL DBA", "skills": ["Linux","SQL"]}'
  ) result;
```
**Output:**
```text
+---------------------------------------------------------------------------------------------------+
| result                                                                                            |
+---------------------------------------------------------------------------------------------------+
| {
  "age": 22,
  "job": "MySQL DBA",
  "name": "John",
  "skills": [
    "Linux",
    "SQL"
  ]
} |
+---------------------------------------------------------------------------------------------------+
1 row in set (0.00 sec)
```
The nested `skills` array is indented one level further than the object's members.

## Key takeaways
- `JSON_PRETTY()` formats JSON data for better readability.

## Additional explanation (not from source)
- In the `mysql` client, ending a query with `\G` instead of `;` displays multi-line pretty JSON more cleanly
  than the boxed table format.
