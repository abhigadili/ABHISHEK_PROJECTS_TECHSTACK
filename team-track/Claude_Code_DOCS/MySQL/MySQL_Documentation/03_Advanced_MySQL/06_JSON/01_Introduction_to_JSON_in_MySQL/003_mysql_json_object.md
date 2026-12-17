# MySQL JSON_OBJECT() Function

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-json/mysql-json_object/ |
| **Category** | MySQL JSON › Introduction to JSON in MySQL |
| **Sample database** | classicmodels (`employees`) |
| **MySQL version notes** | None stated in source |

## Overview
`JSON_OBJECT()` builds a JSON object from a list of key-value pairs. The tutorial covers simple and nested
objects, combining it with `JSON_ARRAY()`, generating objects from table columns, and the error you get with a
wrong argument count.

## Syntax
```sql
JSON_OBJECT([key1, value1, key2, value2, ...])
```
- `key1`, `key2`, …: the property names of the object.
- `value1`, `value2`, …: the value that belongs to each key.
- The result is a JSON object whose members are the given key/value pairs.
- An error is raised if a key is `NULL` or if an odd number of arguments is supplied.

## Examples

### Example 1: A simple JSON object
```sql
SELECT 
  JSON_OBJECT(
    'name', 'John', 'age', 30
  ) result;
```
**Output:**
```text
+-----------------------------+
| result                      |
+-----------------------------+
| {"age": 30, "name": "John"} |
+-----------------------------+
1 row in set (0.00 sec)
```
The object gets two members, `"age"` with value `30` and `"name"` with value `"John"`.

### Example 2: A nested JSON object
A `JSON_OBJECT()` call can be used as a value inside another one. `JSON_PRETTY()` formats the result:

```sql
SELECT 
  JSON_PRETTY(
    JSON_OBJECT(
      'name', 
      'John', 
      'age', 
      30, 
      'phones', 
      JSON_OBJECT(
        'home', '408-999-9999', 'work', '408-111-2222'
      )
    )
  ) result;
```
**Output:**
```text
+-------------------------------------------------------------------------------------------------------------+
| result                                                                                                      |
+-------------------------------------------------------------------------------------------------------------+
| {
  "age": 30,
  "name": "John",
  "phones": {
    "home": "408-999-9999",
    "work": "408-111-2222"
  }
} |
+-------------------------------------------------------------------------------------------------------------+
```

### Example 3: Combining JSON_OBJECT() with JSON_ARRAY()
Wrapping several objects in `JSON_ARRAY()` produces an array of objects:

```sql
SELECT 
  JSON_ARRAY(
    JSON_OBJECT('name', 'John', 'age', 25), 
    JSON_OBJECT('name', 'Jane', 'age', 28)
  ) result;
```
**Output:**
```text
+------------------------------------------------------------+
| result                                                     |
+------------------------------------------------------------+
| [{"age": 25, "name": "John"}, {"age": 28, "name": "Jane"}] |
+------------------------------------------------------------+
1 row in set (0.00 sec)
```

### Example 4: Building JSON objects from table columns
Using the `employees` table (shown as a diagram in the source), one object is produced per row from the
`firstName` and `email` columns:

```sql
SELECT 
  JSON_OBJECT(
    'firstName', firstName, 'email', email
  ) result 
FROM 
  employees;
```
**Output (partial, as in the source):**
```text
+----------------------------------------------------------------------+
| result                                                               |
+----------------------------------------------------------------------+
| {"email": "[email protected]", "firstName": "Diane"}      |
| {"email": "[email protected]", "firstName": "Mary"}     |
| {"email": "[email protected]", "firstName": "Jeff"}     |
...
```

> **Added note (not from source):** `[email protected]` is the website's e-mail obfuscation; real queries
> return the actual addresses.

### Example 5: Error case - odd number of arguments
Here the last key `'email'` has no value, so the argument count is odd:

```sql
SELECT 
  JSON_OBJECT(
    'firstName', firstName, 'email'
  ) result 
FROM 
  employees;
```
**Output:**
```text
ERROR 1582 (42000): Incorrect parameter count in the call to native function 'JSON_OBJECT'
```

## Key takeaways
- `JSON_OBJECT()` creates a JSON object from a list of key-value pairs.

## Additional explanation (not from source)
- MySQL stores JSON object keys in a normalized (sorted) order, which is why `"age"` is listed before `"name"`
  in the output even though `'name'` was passed first.
