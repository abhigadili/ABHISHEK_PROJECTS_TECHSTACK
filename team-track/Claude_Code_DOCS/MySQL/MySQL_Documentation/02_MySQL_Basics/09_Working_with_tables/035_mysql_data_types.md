# MySQL Data Types

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-basics/mysql-data-types/ |
| **Category** | MySQL Basics › Working with tables |
| **Sample database** | none |
| **MySQL version notes** | Native `JSON` type available since MySQL 5.7.8 |

## Overview
An overview of the data type families MySQL offers - numeric, Boolean, string, date/time, spatial and JSON -
to help you pick column types when designing tables.

## Introduction to MySQL data types
Every column in a table has a data type. Beyond numbers and strings, MySQL has many more types. A data type
is characterised by:

- what kind of values it holds;
- how much storage it uses, and whether values are fixed-length or variable-length;
- whether its values can be indexed;
- how MySQL compares values of that type.

(The source includes an overview image of the MySQL data types and offers it as a download.)

## Numeric data types
- MySQL includes all the SQL-standard numeric types: exact types and approximate types, covering integers,
  fixed-point and floating-point numbers.
- It also has a `BIT` type for bit values.
- All numeric types except `BIT` can be signed or unsigned.

| Numeric Types | Description |
|---|---|
| `TINYINT` | Very small integer |
| `SMALLINT` | Small integer |
| `MEDIUMINT` | Medium-sized integer |
| `INT` | Standard integer |
| `BIGINT` | Large integer |
| `DECIMAL` | Fixed-point number |
| `FLOAT` | Single-precision floating-point number |
| `DOUBLE` | Double-precision floating-point number |
| `BIT` | Bit field |

## Boolean data type
MySQL has no separate built-in Boolean type. `BOOLEAN` and `BOOL` are just aliases for `TINYINT(1)`, the
smallest integer type.

## String data types
- A string column can store anything from plain text to binary data such as images or files.
- Strings can be compared and searched with `LIKE` pattern matching, regular expressions and full-text search.

| String Types | Description |
|---|---|
| `CHAR` | Fixed-length non-binary (character) string |
| `VARCHAR` | Variable-length non-binary string |
| `BINARY` | Fixed-length binary string |
| `VARBINARY` | Variable-length binary string |
| `TINYBLOB` | Very small BLOB (binary large object) |
| `BLOB` | Small BLOB |
| `MEDIUMBLOB` | Medium-sized BLOB |
| `LONGBLOB` | Large BLOB |
| `TINYTEXT` | Very small non-binary string |
| `TEXT` | Small non-binary string |
| `MEDIUMTEXT` | Medium-sized non-binary string |
| `LONGTEXT` | Large non-binary string |
| `ENUM` | Enumeration - each value is one member of the enumeration list |
| `SET` | Set - each value may contain zero or more of the `SET` members |

## Date and time data types
- Types exist for a date, a time, and a combined date-and-time.
- `TIMESTAMP` can be used to track changes to a row.
- `YEAR` stores just a year, without month and day.

| Date and Time Types | Description |
|---|---|
| `DATE` | Date in `CCYY-MM-DD` format |
| `TIME` | Time in `hh:mm:ss` format |
| `DATETIME` | Date and time in `CCYY-MM-DD hh:mm:ss` format |
| `TIMESTAMP` | Timestamp in `CCYY-MM-DD hh:mm:ss` format |
| `YEAR` | Year in `CCYY` or `YY` format |

## Spatial data types
MySQL offers several types for geometric and geographic values:

| Spatial Data Types | Description |
|---|---|
| `GEOMETRY` | Spatial value of any type |
| `POINT` | A point (pair of X-Y coordinates) |
| `LINESTRING` | A curve (one or more `POINT` values) |
| `POLYGON` | A polygon |
| `GEOMETRYCOLLECTION` | Collection of `GEOMETRY` values |
| `MULTILINESTRING` | Collection of `LINESTRING` values |
| `MULTIPOINT` | Collection of `POINT` values |
| `MULTIPOLYGON` | Collection of `POLYGON` values |

## JSON data type
**Version note:** a native `JSON` data type has existed since MySQL 5.7.8.

It stores and manages JSON documents efficiently, validating documents automatically and keeping them in an
optimised storage format.

## Key takeaways
- Knowing the type families (numeric, Boolean alias, string, date/time, spatial, JSON) helps you choose the
  right type for each column when creating tables.

## Additional explanation (not from source)
- In MySQL 8.0.19+ the display width in `TINYINT(1)` and similar integer types is deprecated, but `BOOLEAN`
  still maps to `TINYINT(1)`.
