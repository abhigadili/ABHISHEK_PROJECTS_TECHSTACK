# MySQL JSON_SCHEMA_VALID() Function

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-json/mysql-json_schema_valid/ |
| **Category** | MySQL JSON › JSON validation functions |
| **Sample database** | none (own demo table `employees` with columns `id`, `details`) |
| **MySQL version notes** | None stated in source |

## Overview
A **JSON schema** is itself a JSON document that describes what valid data should look like: the data types,
constraints and how the parts of a document relate. It acts as a blueprint against which documents are checked.

`JSON_SCHEMA_VALID()` checks a JSON document against such a schema and returns 1 (true) if the document
conforms, or 0 (false) if it does not.

## Syntax
```sql
JSON_SCHEMA_VALID(json_schema, json_document)
```
- `json_schema`: the schema to validate against.
- `json_document`: the document to validate.

## Example: validating employee details
Step 1 - create a table with a JSON column:

```sql
CREATE TABLE employees (
    id INT PRIMARY KEY AUTO_INCREMENT,
    details JSON
);
```

> **Added note (not from source):** this demo table has the same name as the `classicmodels.employees` table;
> create it in a different (scratch) database to avoid a name clash.

Step 2 - insert two rows:

```sql
INSERT INTO employees (details) 
VALUES ('{"name": "John", "age": 30, "department": "HR"}'),
       ('{"name": "Alice", "age": 25, "department": "IT"}');
```

Step 3 - define the schema in a user variable:

```sql
SET @employee_schema = '{
    "type": "object",
    "properties": {
        "name": {"type": "string"},
        "age": {"type": "integer"},
        "department": {"type": "string"}
    },
    "required": ["name", "age", "department"]
}';
```
The schema describes an object with three mandatory properties: `name` (string), `age` (integer) and
`department` (string).

Step 4 - validate every stored document:

```sql
SELECT 
  id, 
  JSON_SCHEMA_VALID(@employee_schema, details) AS is_valid 
FROM 
  employees;
```
**Output:**
```text
+----+----------+
| id | is_valid |
+----+----------+
|  1 |        1 |
|  2 |        1 |
+----+----------+
2 rows in set (0.01 sec)
```
Each row shows the employee id and whether its `details` satisfy the schema; both are valid.

Step 5 - insert an employee without an `age`:

```sql
INSERT INTO employees (details) 
VALUES ('{"name": "Bob", "department": "Finance"}');
```

Run the validation query again:

```sql
SELECT 
  id, 
  JSON_SCHEMA_VALID(@employee_schema, details) AS is_valid 
FROM 
  employees;
```
**Output:**
```text
+----+----------+
| id | is_valid |
+----+----------+
|  1 |        1 |
|  2 |        1 |
|  3 |        0 |
+----+----------+
3 rows in set (0.00 sec)
```
Row 3 lacks the required `age` property, so it is reported as invalid.

## Key takeaways
- `JSON_SCHEMA_VALID()` validates JSON documents against a given JSON schema.

## Additional explanation (not from source)
- `JSON_SCHEMA_VALID()` can be used in a `CHECK` constraint so that invalid documents are rejected at insert
  time, e.g. `CHECK (JSON_SCHEMA_VALID('<schema>', details))`.
- The function was added in MySQL 8.0.17 (per the MySQL reference manual).
