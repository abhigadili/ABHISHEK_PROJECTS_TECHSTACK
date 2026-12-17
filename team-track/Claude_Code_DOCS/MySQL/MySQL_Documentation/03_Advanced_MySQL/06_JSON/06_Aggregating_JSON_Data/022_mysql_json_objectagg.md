# MySQL JSON_OBJECTAGG() Function

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-json/mysql-json_objectagg/ |
| **Category** | MySQL JSON › Aggregating JSON Data |
| **Sample database** | none (own demo table `properties`) |
| **MySQL version notes** | None stated in source |

## Overview
`JSON_OBJECTAGG()` is an aggregate function that builds a JSON object from key-value pairs taken from two
columns across many rows.

## Syntax
```sql
JSON_OBJECTAGG(key, value)
```
- The first argument supplies the keys, the second supplies the values.
- Returns a JSON object of the collected pairs.
- Returns `NULL` when there are no rows or when an error occurs.
- An error occurs if any key is `NULL` or the number of arguments is not exactly 2.
- Usually used together with `GROUP BY` to produce one object per group.

## Example: aggregating custom attributes
The example stores custom fields (attributes) of entities in a key-value table, then rolls them up into one
JSON object per entity.

Step 1 - create the table:

```sql
CREATE TABLE properties (
    id INT,
    attribute VARCHAR(255) NOT NULL,
    value VARCHAR(255)
);
```
- `id`: the id of a record in some other table, e.g. `products`.
- `attribute`: the attribute's name.
- `value`: the attribute's value.

Step 2 - insert sample data:

```sql
INSERT INTO properties(id, attribute, value) 
VALUES
    (1, 'color', 'red'),
    (1, 'size', 'medium'),
    (1, 'shape', 'circle'),
    (2, 'color', 'blue'),
    (2, 'size', 'large'),
    (3, 'color', 'green'),
    (3, 'shape', 'square');
```

Step 3 - view the rows:

```sql
SELECT * FROM properties;
```
**Output:**
```text
+------+-----------+--------+
| id   | attribute | value  |
+------+-----------+--------+
|    1 | color     | red    |
|    1 | size      | medium |
|    1 | shape     | circle |
|    2 | color     | blue   |
|    2 | size      | large  |
|    3 | color     | green  |
|    3 | shape     | square |
+------+-----------+--------+
7 rows in set (0.00 sec)
```

Step 4 - aggregate per `id`:

```sql
SELECT 
  id, 
  JSON_OBJECTAGG(attribute, value) AS attribute_value 
FROM 
  properties 
GROUP BY 
  id;
```
**Output:**
```text
+------+-------------------------------------------------------+
| id   | attribute_value                                       |
+------+-------------------------------------------------------+
|    1 | {"size": "medium", "color": "red", "shape": "circle"} |
|    2 | {"size": "large", "color": "blue"}                    |
|    3 | {"color": "green", "shape": "square"}                 |
+------+-------------------------------------------------------+
3 rows in set (0.00 sec)
```
Each `id` group becomes one row whose attributes are turned into a JSON object.

## Key takeaways
- `JSON_OBJECTAGG()` aggregates key-value pairs from columns into JSON objects.

## Additional explanation (not from source)
- If the same key appears twice within a group, only one value is kept (the last one processed).
