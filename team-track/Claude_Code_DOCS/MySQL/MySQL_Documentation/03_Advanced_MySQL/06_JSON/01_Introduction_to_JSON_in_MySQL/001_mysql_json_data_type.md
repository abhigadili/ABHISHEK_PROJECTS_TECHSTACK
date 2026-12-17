# MySQL JSON Data Type

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-json/mysql-json-data-type/ |
| **Category** | MySQL JSON › Introduction to JSON in MySQL |
| **Sample database** | none (own demo table `products`, not the classicmodels one) |
| **MySQL version notes** | Native JSON type from MySQL 5.7.8; JSON column defaults from MySQL 8.0.13 |

## Overview
This tutorial explains what JSON is and how to use MySQL's native `JSON` data type to store, read and
extract data from JSON documents.

## What is JSON
JSON ("JavaScript Object Notation") is a lightweight format for exchanging data. People can read and write
it easily, and programs can parse and generate it easily. It is built on two structures: **objects** and
**arrays**.

### Objects
An unordered set of key-value pairs inside curly braces `{}`. Each key is a string, followed by a colon `:`
and then its value:

```json
{
    "name": "John Doe",
    "age": 22
}  
```
Keys must be wrapped in double quotes (`"`).

### Arrays
An ordered list of values inside square brackets `[]`. Elements can be any valid JSON type, including
objects and other arrays:

```json
["John Doe", 22]
```
This array holds two values: a person's name and age.

JSON data types include:

- String: "JSON"
- Number: 10, 12.25
- Boolean: `true` and `false`
- Null: `null`

Typical uses in web development:

- Configuration files
- Exchanging data between a client and a server

## Introduction to MySQL JSON data type
**Version note:** MySQL supports a native `JSON` data type (per RFC 7159) from version 5.7.8.

Benefits of the native type:

- MySQL validates documents written to a `JSON` column and raises an error for invalid JSON.
- Documents are stored in a binary format optimised for fast lookups.

Storage needs are roughly the same as for `LONGBLOB` or `LONGTEXT` data (the source writes "LONGBLOG").

Declaring a JSON column:

```sql
column_name JSON
```

- A `JSON` column can hold `NULL`.
- **Version note:** From MySQL 8.0.13, a `JSON` column can have a default value.
- A `JSON` column cannot be indexed directly. Instead, create a functional index on values extracted from
  it. When you query the column, the optimizer looks for functional indexes that match the JSON
  expressions used.

## MySQL JSON data type example

### Example 1: Create a table with a JSON column
```sql
CREATE TABLE products(
   id INT AUTO_INCREMENT PRIMARY KEY,
   name VARCHAR(255) NOT NULL,
   price DECIMAL(10,2) NOT NULL,
   properties JSON
);
```
- `id` – auto-increment primary key identifying each product.
- `name` – product name.
- `price` – product price.
- `properties` – product attributes such as colours and sizes, stored as JSON.

### Example 2: Insert JSON data
```sql
INSERT INTO products(name, price, properties)
VALUES('T-Shirt', 25.99, '{"sizes":["S","M","L","XL"], "colors": ["white","black"]}');
```
The `properties` value is this JSON document, written as a string in single quotes (`'`):

```json
{"sizes":["S","M","L","XL"],"colors":["white","black"]}
```
On insert, MySQL first checks that the document is valid, then converts the JSON string to its binary
format and stores it.

### Example 3: Query JSON data
```sql
SELECT name, properties 
FROM products;
```
**Output:**
```text
+---------+----------------------------------------------------------------+
| name    | properties                                                     |
+---------+----------------------------------------------------------------+
| T-Shirt | {"sizes": ["S", "M", "L", "XL"], "colors": ["white", "black"]} |
+---------+----------------------------------------------------------------+
1 row in set (0.00 sec)
```

For easier reading, format the document with `JSON_PRETTY()`:

```sql
SELECT JSON_PRETTY(properties)
FROM products;
```
**Output:**
```text
+------------------------------------------------------------------------------------------------------+
| JSON_PRETTY(properties)                                                                              |
+------------------------------------------------------------------------------------------------------+
| {
  "sizes": [
    "S",
    "M",
    "L",
    "XL"
  ],
  "colors": [
    "white",
    "black"
  ]
} |
+------------------------------------------------------------------------------------------------------+
1 row in set (0.00 sec)
```

### Example 4: Get the keys of a JSON document
```sql
SELECT JSON_KEYS(properties)
FROM products;
```
**Output:**
```text
+-----------------------+
| JSON_KEYS(properties) |
+-----------------------+
| ["sizes", "colors"]   |
+-----------------------+
1 row in set (0.01 sec)
```
`JSON_KEYS()` returns a JSON array of all top-level keys in the document stored in `properties`.

### Example 5: Extract data with a path expression
A **JSON path expression** points to a location inside a document:

- `$` stands for the current document.
- A key name or array index then pinpoints the location.

The first colour of the product is at:

```sql
$.colors[0]
```

Extract it with `JSON_EXTRACT()`:

```sql
SELECT JSON_EXTRACT(properties, "$.colors[0]")
FROM products;
```
**Output:**
```text
+-----------------------------------------+
| JSON_EXTRACT(properties, "$.colors[0]") |
+-----------------------------------------+
| "white"                                 |
+-----------------------------------------+
1 row in set (0.00 sec)
```
Array indexes start at 0, so `[0]` is the first element.

## Key takeaways
- MySQL has a native `JSON` data type from version 5.7.8.
- JSON is stored in a binary format optimised for fast lookups, and validated on write.
- `JSON_PRETTY()` formats JSON documents for display.
- `JSON_KEYS()` returns a document's keys (the source summary calls it "`JSON_KEY()`").
- `JSON_EXTRACT()` pulls data out of a document using a path expression.

## Additional explanation (not from source)
- The result of `JSON_EXTRACT()` is still JSON (note the quotes around `"white"`). Use `JSON_UNQUOTE()` or
  the `->>` operator to get a plain string.
