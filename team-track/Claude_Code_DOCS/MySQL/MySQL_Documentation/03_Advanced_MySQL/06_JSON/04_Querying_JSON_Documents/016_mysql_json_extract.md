# MySQL JSON_EXTRACT() Function

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-json/mysql-json_extract/ |
| **Category** | MySQL JSON › Querying JSON Documents |
| **Sample database** | classicmodels (`products`), plus own demo table `product_prices` |
| **MySQL version notes** | None stated in source |

## Overview
`JSON_EXTRACT()` pulls values out of a JSON document using one or more JSON paths. The tutorial also covers the
shorthand operators `->` and `->>`.

## Syntax
```sql
JSON_EXTRACT(json_doc, path[, path] …)
```
- `json_doc`: the document to read from.
- `path`: a path expression pointing at the data to extract.

Return value:
- The value(s) matched by the path(s). When more than one value matches, they are returned wrapped in a JSON
  array.
- `NULL` if no element is found at the path, or if any argument is `NULL`.

## Examples

### Example 1: A single value
```sql
SELECT 
  JSON_EXTRACT(
    '{"name": "John", "age": 25}', 
    '$.name'
  ) name;
```
**Output:**
```text
+--------+
| name   |
+--------+
| "John" |
+--------+
1 row in set (0.00 sec)
```

### Example 2: An array element
```sql
SELECT 
  JSON_EXTRACT('[10, 20, 30]', '$[1]') result;
```
`$[1]` is index 1, i.e. the second element, so the result is 20:

**Output (as shown in the source):**
```text
+--------------------------------------+
| JSON_EXTRACT('[10, 20, 30]', '$[1]') |
+--------------------------------------+
| 20                                   |
+--------------------------------------+
1 row in set (0.00 sec)
```

> **Added note (not from source):** the column heading in the source's output shows the full expression even
> though the query uses the alias `result`; with the alias, the heading would be `result`.

### Example 3: A nested value
Several levels of keys are chained in the path:

```sql
SELECT 
  JSON_EXTRACT(
    '{"person": {"name": "Jane", "age": 25}}', 
    '$.person.name'
  ) name;
```
**Output:**
```text
+---------+
| name    |
+---------+
| "Jane"  |
+---------+
1 row in set (0.00 sec)
```

### Example 4: A path that does not exist
```sql
SELECT 
  JSON_EXTRACT(
    '{"name": "John", "age": 28}', '$.address.city'
  ) result;
```
**Output:**
```text
+--------+
| result |
+--------+
| NULL   |
+--------+
1 row in set (0.00 sec)
```

### Example 5: Using JSON_EXTRACT() with table data
This example uses the `products` table of the sample database (shown as a diagram in the source).

Step 1 - create a table to hold JSON documents:

```sql
CREATE TABLE product_prices(
    id INT AUTO_INCREMENT PRIMARY KEY,
    data JSON
);
```

Step 2 - build a JSON object for every product and insert it:

```sql
INSERT INTO product_prices(data)
SELECT 
  JSON_OBJECT(
    'productName', productName, 
    'buyPrice', buyPrice, 
    'msrp', msrp
   )
FROM products;
```

Step 3 - look at the data:

```sql
SELECT * FROM product_prices;
```
**Output (partial):**
```text
+-----+--------------------------------------------------------------------------------------------------+
| id  | data                                                                                             |
+-----+--------------------------------------------------------------------------------------------------+
|   1 | {"msrp": 95.70, "buyPrice": 48.81, "productName": "1969 Harley Davidson Ultimate Chopper"}       |
|   2 | {"msrp": 214.30, "buyPrice": 98.58, "productName": "1952 Alpine Renault 1300"}                   |
|   3 | {"msrp": 118.94, "buyPrice": 68.99, "productName": "1996 Moto Guzzi 1100i"}                      |
...
```

Step 4 - extract the product name, buy price and MSRP:

```sql
SELECT 
  JSON_EXTRACT(
    data, 
    '$.productName', 
    '$.buyPrice', 
    '$.msrp'
  ) data 
FROM 
  product_prices;
```
**Output:**
```text
+---------------------------------------------------------------+
| data                                                          |
+---------------------------------------------------------------+
| ["1969 Harley Davidson Ultimate Chopper", 48.81, 95.70]       |
| ["1952 Alpine Renault 1300", 98.58, 214.30]                   |
| ["1996 Moto Guzzi 1100i", 68.99, 118.94]                      |
...
```
Because three paths were given, the matching values are returned inside an array.

## The `->` operator
`->` is shorthand for a two-argument `JSON_EXTRACT()` call, with a column on the left and a path on the right:

```sql
column_name -> path
```

```sql
SELECT 
  data -> '$.productName'
FROM 
  product_prices;
```
**Output:**
```text
+-----------------------------------------------+
| data -> '$.productName'                       |
+-----------------------------------------------+
| "1969 Harley Davidson Ultimate Chopper"       |
| "1952 Alpine Renault 1300"                    |
| "1996 Moto Guzzi 1100i"                       |
...
```

The results are JSON strings, so they keep their double quotes. `JSON_UNQUOTE()` strips them:

```sql
SELECT 
  JSON_UNQUOTE(data -> '$.productName') productName 
FROM 
  product_prices;
```
**Output:**
```text
+---------------------------------------------+
| productName                                 |
+---------------------------------------------+
| 1969 Harley Davidson Ultimate Chopper       |
| 1952 Alpine Renault 1300                    |
| 1996 Moto Guzzi 1100i                       |
...
```

## The `->>` operator
`->>` extracts and unquotes in one step. It is the same as either of these:

```sql
JSON_UNQUOTE(column->path)
JSON_UNQUOTE(JSON_EXTRACT(column, path))
```

```sql
SELECT 
  data ->> '$.productName' productName 
FROM 
  product_prices;
```
**Output:**
```text
+---------------------------------------------+
| productName                                 |
+---------------------------------------------+
| 1969 Harley Davidson Ultimate Chopper       |
| 1952 Alpine Renault 1300                    |
| 1996 Moto Guzzi 1100i                       |
...
```

## Key takeaways
- `JSON_EXTRACT()` returns the values in a JSON document that match the given paths.
- `column -> path` is shorthand for `JSON_EXTRACT()` with two arguments.
- `column ->> path` extracts and also unquotes the value.
