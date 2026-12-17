# MySQL JSON_STORAGE_FREE() Function

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-json/mysql-json_storage_free/ |
| **Category** | MySQL JSON › JSON utility functions |
| **Sample database** | classicmodels (`employees`), plus own demo table `employee_results` |
| **MySQL version notes** | None stated in source |

## Overview
`JSON_STORAGE_FREE()` reports how many bytes were freed inside a JSON column's binary representation after it
was updated in place by `JSON_SET()`, `JSON_REPLACE()` or `JSON_REMOVE()`.

## Syntax
```sql
JSON_STORAGE_FREE(json_val)
```
- `json_val`: a valid JSON document, or a string that forms a valid JSON document.

Return value:
- A positive, non-zero number when the updated JSON column now uses less space than before the update.
- 0 when it uses the same amount of space or more.
- `NULL` when `json_val` is `NULL`.

## Example
Uses the `employees` table of the sample database (shown as a diagram in the source).

Step 1 - (re)create a table for the JSON data:

```sql
DROP TABLE IF EXISTS employee_results;

CREATE TABLE employee_results(
    id INT PRIMARY KEY,
    data JSON
);
```
- `id`: primary key.
- `data`: JSON column for the documents.

Step 2 - copy data from `employees` with `INSERT INTO ... SELECT`:

```sql
INSERT INTO employee_results(id, data) 
SELECT 
  employeeNumber, 
  JSON_OBJECT(
    'firstName', firstName, 'lastName', lastName, 'email', email
  ) 
FROM 
  employees;
```

Step 3 - look at the data:

```sql
SELECT * FROM employee_results;
```
**Output (partial):**
```text
+------+-----------------------------------------------------------------------------------------------+
| id   | data                                                                                          |
+------+-----------------------------------------------------------------------------------------------+
| 1002 | {"email": "[email protected]", "lastName": "Murphy", "firstName": "Diane"}         |
| 1056 | {"email": "[email protected]", "lastName": "Patterson", "firstName": "Mary"}     |
| 1076 | {"email": "[email protected]", "lastName": "Firrelli", "firstName": "Jeff"}      |
...
```

> **Added note (not from source):** `[email protected]` is the website's e-mail obfuscation of the real
> addresses.

Step 4 - change employee 1056's last name from `Patterson` to `Doe`:

```sql
UPDATE 
  employee_results 
SET 
  data = JSON_SET(data, '$.lastName', 'Doe') 
WHERE 
  id = 1056;
```

Step 5 - check how much space the update freed:

```sql
SELECT 
  JSON_STORAGE_FREE(data) 
FROM 
  employee_results 
WHERE 
  id = 1056;
```
**Output:**
```text
+-------------------------+
| JSON_STORAGE_FREE(data) |
+-------------------------+
|                       6 |
+-------------------------+
1 row in set (0.01 sec)
```
Replacing `Patterson` (9 characters) with `Doe` (3 characters) freed 6 bytes.

## Key takeaways
- `JSON_STORAGE_FREE()` shows how much space in a JSON column was freed by an in-place update.
