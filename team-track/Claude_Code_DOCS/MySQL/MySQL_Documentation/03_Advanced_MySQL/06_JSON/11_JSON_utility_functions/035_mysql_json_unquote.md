# MySQL JSON_UNQUOTE() Function

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-json/mysql-json_unquote/ |
| **Category** | MySQL JSON › JSON utility functions |
| **Sample database** | none (own demo table `persons`) |
| **MySQL version notes** | None stated in source |

## Overview
`JSON_UNQUOTE()` strips the surrounding double quotes from a JSON string and returns the raw value.

## Syntax
```sql
JSON_UNQUOTE(json_val)
```
- `json_val`: the JSON string to unquote.
- Returns the value without its surrounding quotes, or `NULL` if `json_val` is `NULL`.
- Raises an error if `json_val` begins and ends with double quotes but is not a valid JSON string literal.

> **Added note (not from source):** the source says "The `JSON_QUOTE()` function returns a raw value" in this
> paragraph; it means `JSON_UNQUOTE()`.

## Example
Step 1 - create a table:

```sql
CREATE TABLE persons (
    id INT PRIMARY KEY,
    info JSON
);
```

Step 2 - insert two rows:

```sql
INSERT INTO persons (id, info) 
VALUES
(1, '{"name": "John", "age": 25, "city": "New York"}'),
(2, '{"name": "Alice", "age": 30, "city": "San Francisco"}');
```

Step 3 - get each person's city with `->`:

```sql
SELECT 
  info -> "$.city" city 
FROM 
  persons;
```
**Output:**
```text
+-----------------+
| city            |
+-----------------+
| "New York"      |
| "San Francisco" |
+-----------------+
2 rows in set (0.00 sec)
```
The values still carry their JSON double quotes.

Step 4 - remove the quotes with `JSON_UNQUOTE()`:

```sql
SELECT 
  JSON_UNQUOTE(info -> "$.city") city 
FROM 
  persons;
```
**Output:**
```text
+---------------+
| city          |
+---------------+
| New York      |
| San Francisco |
+---------------+
2 rows in set (0.01 sec)
```

A shorter alternative is the `->>` operator, which extracts and unquotes in one go:

```sql
SELECT 
  info ->> "$.city" city 
FROM 
  persons;
```
**Output:**
```text
+---------------+
| city          |
+---------------+
| New York      |
| San Francisco |
+---------------+
2 rows in set (0.00 sec)
```

## Key takeaways
- `JSON_UNQUOTE()` removes the quotes from a JSON string.
- `column ->> path` is a compact equivalent of `JSON_UNQUOTE(column -> path)`.
