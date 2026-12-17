# MySQL JSON Index

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-json/mysql-json-index/ |
| **Category** | MySQL JSON › Indexing JSON data |
| **Sample database** | classicmodels (`products`), plus own demo table `product_results` |
| **MySQL version notes** | Functional indexes require MySQL 8.0.13+ |

## Overview
MySQL cannot index a `JSON` column directly. This tutorial shows how to index values *inside* JSON documents
using a functional index - an index built on an expression - and how `EXPLAIN` confirms that the index is used.

**Version note:** functional indexes are available from MySQL 8.0.13.

## Setting up a sample table
JSON data is generated from the `products` table of the sample database.

Create the table:

```sql
CREATE TABLE product_results(
    id INT AUTO_INCREMENT PRIMARY KEY,
    data JSON
);
```

> **Added note (not from source):** the source's text calls this table `product_info`, but the SQL (and the
> rest of the page) uses `product_results`.

- `id`: an auto-increment primary key.
- `data`: a `JSON` column holding the documents.

Fill it with one JSON object per product:

```sql
INSERT INTO product_results(data) 
SELECT 
  JSON_OBJECT(
    'buyPrice', buyPrice, 'MSRP', msrp, 
    'quantityInStock', quantityInStock, 
    'productName', productName
  ) 
FROM
  products;
```
This inserts 110 rows.

Look at the data:

```sql
SELECT * FROM product_results;
```
**Output (partial):**
```text
+-----+--------------------------------------------------------------------------------------------------------------------------+
| id  | data                                                                                                                     |
+-----+--------------------------------------------------------------------------------------------------------------------------+
|   1 | {"MSRP": 95.70, "buyPrice": 48.81, "productName": "1969 Harley Davidson Ultimate Chopper", "quantityInStock": 7933}      |
|   2 | {"MSRP": 214.30, "buyPrice": 98.58, "productName": "1952 Alpine Renault 1300", "quantityInStock": 7305}                  |
|   3 | {"MSRP": 118.94, "buyPrice": 68.99, "productName": "1996 Moto Guzzi 1100i", "quantityInStock": 6625}                     |
...
```

Search for the product named `'P-51-D Mustang'`:

```sql
SELECT 
  data ->> '$.productName',
  data ->> '$.buyPrice'
FROM 
  product_results 
WHERE 
  data ->> '$.productName' = 'P-51-D Mustang';
```
**Output:**
```text
+--------------------------+-----------------------+
| data ->> '$.productName' | data ->> '$.buyPrice' |
+--------------------------+-----------------------+
| P-51-D Mustang           | 49.00                 |
+--------------------------+-----------------------+
1 row in set (0.00 sec)
```
The answer is correct, but MySQL has to read every row to find it. `EXPLAIN` shows this:

```sql
EXPLAIN SELECT 
  data ->> '$.productName',
  data ->> '$.buyPrice'
FROM 
  product_results 
WHERE 
  data ->> '$.productName' = 'P-51-D Mustang' \G;
```
**Output:**
```text
*************************** 1. row ***************************
           id: 1
  select_type: SIMPLE
        table: product_results
   partitions: NULL
         type: ALL
possible_keys: NULL
          key: NULL
      key_len: NULL
          ref: NULL
         rows: 110
     filtered: 100.00
        Extra: Using where
1 row in set, 1 warning (0.00 sec)
```
`type: ALL` and `key: NULL` mean a full table scan of all 110 rows with no index.

To make this faster the JSON values must be indexed. Since MySQL does not index JSON directly, a functional
index is the way to do it.

## Indexing JSON data using functional indexes
A functional index is defined on an expression instead of a plain column. A first attempt:

```sql
ALTER TABLE 
  product_results 
ADD 
  INDEX idx_product_name(
    (data ->> '$.productName')
  );
```
**Output:**
```text
ERROR 3757 (HY000): Cannot create a functional index on an expression that returns a BLOB or TEXT. Please consider using CAST.
```
This fails because `->>` returns a `TEXT` value, and `TEXT` cannot be indexed this way. As the message hints,
`CAST` the value to an indexable type (here a `VARCHAR`):

```sql
ALTER TABLE 
  product_results 
ADD 
  INDEX idx_product_name (
    (
      CAST(
        data ->> '$.productName' AS CHAR(255)
      ) COLLATE utf8mb4_bin
    )
  );
```
This time the index is created. Casting to `CHAR(n)` makes MySQL use a `VARCHAR` type for the index.

Run the same search again:

```sql
SELECT 
  data ->> '$.productName',
  data ->> '$.buyPrice'
FROM 
  product_results 
WHERE 
  data ->> '$.productName' = 'P-51-D Mustang';
```
It returns the same row as before, but now uses `idx_product_name`:

```sql
EXPLAIN SELECT 
  data ->> '$.productName',
  data ->> '$.buyPrice'
FROM 
  product_results 
WHERE 
  data ->> '$.productName' = 'P-51-D Mustang' \G;
```
**Output:**
```text
*************************** 1. row ***************************
           id: 1
  select_type: SIMPLE
        table: product_results
   partitions: NULL
         type: ref
possible_keys: idx_product_name
          key: idx_product_name
      key_len: 1023
          ref: const
         rows: 1
     filtered: 100.00
        Extra: NULL
1 row in set, 1 warning (0.00 sec)
```
`type: ref`, `key: idx_product_name` and `rows: 1` show that the index is used and only one row is examined.

> **Added note (not from source):** the source introduces this query as searching "by the buy price", but the
> `WHERE` clause actually filters on the product name.

## Key takeaways
- Use functional indexes on JSON expressions to speed up queries that filter on JSON values.

## Additional explanation (not from source)
- The index is only used when the query's expression matches the indexed expression (including collation).
  Here `utf8mb4_bin` was chosen to match the collation of the `->>` result so the optimizer can use the index.
- An alternative is a generated column (`... AS (data ->> '$.productName')`) with a regular index on it.
