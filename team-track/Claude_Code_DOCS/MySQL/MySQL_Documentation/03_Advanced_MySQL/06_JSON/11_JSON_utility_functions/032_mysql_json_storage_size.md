# MySQL JSON_STORAGE_SIZE() Function

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-json/mysql-json_storage_size/ |
| **Category** | MySQL JSON › JSON utility functions |
| **Sample database** | classicmodels (`employees`), plus own demo table `employee_results` |
| **MySQL version notes** | None stated in source |

## Overview
`JSON_STORAGE_SIZE()` returns the number of bytes needed to store a JSON document. It helps estimate how much
space JSON data will take.

## Syntax
```sql
JSON_STORAGE_SIZE(json_val)
```
- `json_val`: a JSON value, or a string that can be parsed as valid JSON.
- Returns an integer number of bytes.
- Returns `NULL` if `json_val` is `NULL`.
- Raises an error if `json_val` is not `NULL` and cannot be parsed as JSON.

## Examples

### Example 1: A JSON object
```sql
SELECT 
  JSON_STORAGE_SIZE(
    '{"name":"John","age":30,"city":"New York"}'
  ) size;
```
**Output:**
```text
+------+
| size |
+------+
|   51 |
+------+
1 row in set (0.00 sec)
```
Storing this object takes 51 bytes.

### Example 2: A JSON array
```sql
SELECT 
  JSON_STORAGE_SIZE('[1, 2, 3]') size;
```
**Output:**
```text
+------+
| size |
+------+
|   14 |
+------+
1 row in set (0.00 sec)
```

### Example 3: JSON data stored in a table
Uses the `employees` table of the sample database (shown as a diagram in the source).

Create a table for the results:

```sql
CREATE TABLE employee_results(
    id INT PRIMARY KEY,
    data JSON
);
```

Fill it with a JSON object (first name and email) per employee:

```sql
INSERT INTO employee_results(id, data) 
SELECT 
  employeeNumber, 
  JSON_OBJECT(
    'firstName', firstName, 'email', email
  ) 
FROM 
  employees;
```

Measure each stored document:

```sql
SELECT 
  id, 
  data, 
  JSON_STORAGE_SIZE(data) size 
FROM 
  employee_results;
```
**Output (partial, as in the source):**
```text
+------+----------------------------------------------------------------------+------+
| id   | data                                                                 | size |
+------+----------------------------------------------------------------------+------+
| 1002 | {"email": "[email protected]", "firstName": "Diane"}      |   68 |
| 1056 | {"email": "[email protected]", "firstName": "Mary"}     |   69 |
| 1076 | {"email": "[email protected]", "firstName": "Jeff"}     |   69 |
...
```

> **Added note (not from source):** `[email protected]` is the website's e-mail obfuscation; the real data
> contains the actual addresses, whose lengths explain the different sizes.

## Key takeaways
- `JSON_STORAGE_SIZE()` returns the storage size, in bytes, of a JSON document.

## Additional explanation (not from source)
- The size reflects MySQL's internal binary JSON format, so it is not the same as the length of the JSON text.
