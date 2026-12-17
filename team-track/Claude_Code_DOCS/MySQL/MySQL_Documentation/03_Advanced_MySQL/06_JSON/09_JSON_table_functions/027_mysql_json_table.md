# MySQL JSON_TABLE() Function

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-json/mysql-json_table/ |
| **Category** | MySQL JSON › JSON table functions |
| **Sample database** | none (literal JSON document) |
| **MySQL version notes** | None stated in source |

## Overview
`JSON_TABLE()` turns JSON data into rows and columns, so that a JSON document can be queried like a table in
the `FROM` clause.

## Syntax
```sql
JSON_TABLE(json_doc, path COLUMNS (column_list) [AS] alias);
```
- `json_doc`: the JSON document to read.
- `path`: a JSON path pointing at the data in `json_doc` to convert.
- `COLUMNS(column_list)`: defines the columns of the resulting table.
- `AS alias`: a table alias is mandatory; the `AS` keyword itself is optional.

## Example: building the call step by step
Starting document - an object with the keys `name` and `age`:

```sql
{ "name" : "John", 
"age" : 22}
```

Step 1 - pass the document as the first argument:

```sql
JSON_TABLE('{"name":"John","age":22}',...)
```

Step 2 - give the path to the data. The whole document is converted, so the path is `'$'`:

```sql
JSON_TABLE('{"name":"John","age":22}', '$' )
```

Step 3 - add the `COLUMNS` clause:

```sql
JSON_TABLE(
  '{"name":"John","age":22}', 
  '$' COLUMNS(...)
)
```

The result table should have a `name` and an `age` column filled from the matching properties. Each column
definition lists the column name, its data type, and a `PATH` expression telling where its value comes from:

```sql
JSON_TABLE(
  '{"name":"John","age":22}', 
  '$' COLUMNS(
    name VARCHAR(255) PATH '$.name', 
    age INT PATH '$.age'
  )
)
```

Step 4 - add the table alias:

```sql
JSON_TABLE(
  '{"name":"John","age":22}', 
  '$' COLUMNS(
    name VARCHAR(255) PATH '$.name', 
    age INT PATH '$.age'
  )
) person;
```

Step 5 - select from it:

```sql
SELECT 
  * 
FROM 
  JSON_TABLE(
    '{"name":"John","age":22}', 
    '$' COLUMNS(
      name VARCHAR(255) PATH '$.name', 
      age INT PATH '$.age'
    )
  ) as person;
```
**Output:**
```text
+------+------+
| name | age  |
+------+------+
| John |   22 |
+------+------+
1 row in set (0.00 sec)
```

## Key takeaways
- `JSON_TABLE()` converts JSON documents into tabular data.

## Additional explanation (not from source)
- If the row path matches an array (for example `'$[*]'` on a JSON array of objects), `JSON_TABLE()` produces
  one row per array element.
- `JSON_TABLE()` was introduced in MySQL 8.0.4 (per the MySQL reference manual).
