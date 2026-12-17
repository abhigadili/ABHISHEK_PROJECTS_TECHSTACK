# MySQL JSON_SCHEMA_VALIDATION_REPORT

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-json/mysql-json_schema_validation_report/ |
| **Category** | MySQL JSON › JSON validation functions |
| **Sample database** | none (user variables only) |
| **MySQL version notes** | None stated in source |

## Overview
`JSON_SCHEMA_VALIDATION_REPORT()` validates a JSON document against a JSON schema, like
`JSON_SCHEMA_VALID()`, but instead of a bare 1/0 it returns a JSON report explaining why validation failed.

## Syntax
```sql
JSON_SCHEMA_VALIDATION_REPORT(json_schema, json_document)
```
- `json_schema`: the schema to validate against.
- `json_document`: the document to validate.

### What the report contains
- Document is valid: a JSON object with a single property, `valid`, set to `true`.
- Document is invalid: a JSON object with these properties:
  - `valid` - `false`;
  - `reason` - a description of why validation failed;
  - `schema-location` - a JSON pointer URI fragment indicating where in the schema the problem was detected;
  - `document-location` - a JSON pointer URI fragment indicating where in the document the error is;
  - `schema-failed-keyword` - the name of the schema keyword or property that was violated.

## Example
Step 1 - define the schema for employee details:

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

Step 2 - validate a correct document:

```sql
SET @valid_employee = '{
    "name": "John",
    "age": 30,
    "department": "HR"
}';

SELECT JSON_SCHEMA_VALIDATION_REPORT(@employee_schema, @valid_employee) result;
```
**Output:**
```text
+-----------------+
| result          |
+-----------------+
| {"valid": true} |
+-----------------+
1 row in set (0.00 sec)
```
The document conforms, so the report contains only `"valid": true`.

Step 3 - validate a document whose `age` is a string instead of an integer. `JSON_PRETTY()` is used to make the
report readable:

```sql
SET @invalid_employee = '{
    "name": "Alice",
    "age": "25",  
    "department": "IT"
}';

SELECT 
  JSON_PRETTY(
    JSON_SCHEMA_VALIDATION_REPORT(
      @employee_schema, @invalid_employee
    )
  ) result;
```
**Output (as in the source; the table borders are very wide and the first border line is truncated there):**
```text
-------------------------------------------------------------+
| result                                                                                                                                                                                                                                                  |
+---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------+
| {
  "valid": false,
  "reason": "The JSON document location '#/age' failed requirement 'type' at JSON Schema location '#/properties/age'",
  "schema-location": "#/properties/age",
  "document-location": "#/age",
  "schema-failed-keyword": "type"
} |
+---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------+
1 row in set (0.01 sec)
```
The `reason` explains that the value at `#/age` violates the `type` requirement defined at
`#/properties/age` in the schema - the age must be an integer, not a string.

## Key takeaways
- `JSON_SCHEMA_VALIDATION_REPORT()` validates JSON documents against a JSON schema and reports the details of
  any failure.
