# MySQL JSON

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-json/ |
| **Category** | MySQL JSON |
| **Sample database** | none (hub page) |
| **MySQL version notes** | None stated in source |

## Overview
This hub page introduces a series on MySQL's `JSON` data type and its functions. Working through it takes you
from storing and reading JSON documents to advanced searching, querying and modification. The tutorials are
grouped into eleven sections, listed below in the page's order.

## Section 1: Introduction to JSON in MySQL
The JSON data type and a quick look at some handy JSON functions.
- **JSON Data Type** – introduction to MySQL's JSON data type.
- **JSON_ARRAY()** – build a JSON array from a list of values.
- **JSON_OBJECT()** – build a JSON object from key-value pairs.

## Section 2: Searching in JSON documents
How to write JSON path expressions and use them to search JSON documents.
- **JSON Path** – writing path expressions that navigate to elements or pick out data in a document.
- **JSON_CONTAINS_PATH()** – test whether a document contains given paths.
- **JSON_CONTAINS()** – test whether a document contains another document at a given path.
- **JSON_OVERLAPS()** – compare two documents; true if they share key-value pairs or array elements.
- **JSON_SEARCH()** – return the path to a given string inside a document.
- **JSON_KEYS()** – get the keys at a path in a document.

## Section 3: Modifying JSON Documents
Inserting values, replacing existing values, and adding missing ones.
- **JSON_INSERT()** – insert values without overwriting existing ones.
- **JSON_REPLACE()** – replace only values that already exist.
- **JSON_SET()** – replace existing values and add missing ones.
- **JSON_REMOVE()** – remove elements from a document.
- **JSON_MERGE_PATCH()** – merge documents into one, discarding duplicate keys.
- **JSON_MERGE_PRESERVE()** – merge documents into one while preserving the original structure.

## Section 4: Querying JSON Documents
- **JSON_EXTRACT()** – read JSON data with `JSON_EXTRACT` and `JSON_UNQUOTE`, and with the `->` and `->>`
  operators.
- **JSON_VALUE()** – extract the value at a path, optionally converting it to a chosen type.

## Section 5. Working with JSON arrays
Functions for creating arrays, appending to them and inserting into them.
- **JSON_ARRAY_APPEND()** – append elements to the end of an array within a document.
- **JSON_ARRAY_INSERT()** – insert elements at a specific position of an array within a document.
- **MEMBER OF** – test whether a value belongs to a JSON array.

## Section 6: Aggregating JSON Data
Two aggregate functions that build JSON arrays and objects.
- **JSON_ARRAYAGG()** – aggregate values into a JSON array.
- **JSON_OBJECTAGG()** – aggregate key-value pairs from columns into a JSON object.

## Section 7: Indexing JSON data
- **Indexing JSON** – use functional indexes on JSON data to speed up retrieval.

## Section 8: Getting attributes of JSON values
- **JSON_TYPE()** – the type of a JSON value.
- **JSON_LENGTH()** – the length of a document, or of the value at a path.
- **JSON_DEPTH()** – the depth of a document.

## Section 9: JSON table functions
Turning JSON into rows and columns.
- **JSON_TABLE()** – convert JSON documents to tabular data.

## Section 10: JSON validation functions
- **JSON_VALID()** – check whether a value is valid JSON.
- **JSON_SCHEMA_VALID()** – validate a document against a JSON schema.
- **JSON_SCHEMA_VALIDATION_REPORT** – validate against a schema and report why validation failed.

## Section 11: JSON utility functions
- **JSON_PRETTY()** – pretty-print JSON for readability.
- **JSON_STORAGE_SIZE()** – storage size of JSON data in bytes.
- **JSON_STORAGE_FREE()** – space freed in a JSON column value after an update.
- **JSON_QUOTE()** – wrap a string in double quotes as a JSON value, escaping inner quotes and other
  characters.
- **JSON_UNQUOTE()** – remove the double quotes from a JSON value.
