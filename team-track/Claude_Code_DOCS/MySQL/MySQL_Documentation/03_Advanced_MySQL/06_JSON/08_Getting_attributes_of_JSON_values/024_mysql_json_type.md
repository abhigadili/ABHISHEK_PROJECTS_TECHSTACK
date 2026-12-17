# MySQL JSON_TYPE() Function

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-json/mysql-json_type/ |
| **Category** | MySQL JSON › Getting attributes of JSON values |
| **Sample database** | none (literal JSON values) |
| **MySQL version notes** | None stated in source |

## Overview
`JSON_TYPE()` tells you what kind of JSON value you have - object, array, string, number, boolean or null.

## Syntax
```sql
JSON_TYPE(value)
```
- `value`: the JSON value to inspect; it may be an object, an array or a scalar (integer, boolean, null, ...).
- Returns a string naming the JSON type.
- Returns `NULL` when `value` is `NULL`; raises an error when `value` is not valid JSON.

## Examples
The source gives one query per type; each returns a single row.

### Example 1: Object
```sql
SELECT 
  JSON_TYPE('{"name": "John"}') type;
```
**Output:**
```text
+--------+
| type   |
+--------+
| OBJECT |
+--------+
1 row in set (0.01 sec)
```

### Example 2: Array
```sql
SELECT 
  JSON_TYPE('[1,2,3]') type;
```
**Output:**
```text
+-------+
| type  |
+-------+
| ARRAY |
+-------+
1 row in set (0.00 sec)
```

### Example 3: String
A JSON string literal must include its double quotes inside the SQL string:

```sql
SELECT 
  JSON_TYPE('"Hello"') type;
```
**Output:**
```text
+--------+
| type   |
+--------+
| STRING |
+--------+
1 row in set (0.00 sec)
```

### Example 4: Number
```sql
SELECT 
  JSON_TYPE('1.0') type;
```
**Output:**
```text
+--------+
| type   |
+--------+
| DOUBLE |
+--------+
1 row in set (0.00 sec)
```

### Example 5: Boolean
```sql
SELECT 
  JSON_TYPE('true') type;
```
**Output:**
```text
+---------+
| type    |
+---------+
| BOOLEAN |
+---------+
1 row in set (0.00 sec)
```

### Example 6: Null
```sql
SELECT 
  JSON_TYPE('null') type;
```
**Output:**
```text
+------+
| type |
+------+
| NULL |
+------+
1 row in set (0.00 sec)
```
Here `NULL` is the string naming the JSON null type, not an SQL `NULL`.

## Key takeaways
- `JSON_TYPE()` returns the type of a JSON value.

## Additional explanation (not from source)
- An integer such as `'1'` reports `INTEGER`, while `'1.0'` reports `DOUBLE`.
