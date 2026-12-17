# How to Use the MySQL Generated Columns

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-basics/mysql-generated-columns/ |
| **Category** | MySQL Basics › Working with tables |
| **Sample database** | classicmodels (`products`) plus own demo table `contacts` |
| **MySQL version notes** | Generated columns were introduced in MySQL 5.7 |

## Overview
Normally you change column values directly with `INSERT`, `UPDATE` and `DELETE`. A generated column is different:
its value is computed from a predefined expression, which can use other columns of the same row.

**Version note:** generated columns are available from MySQL 5.7.

## Introduction to generated columns

### Example 1: A `contacts` table without a generated column

```sql
DROP TABLE IF EXISTS contacts;

CREATE TABLE contacts (
    id INT AUTO_INCREMENT PRIMARY KEY,
    first_name VARCHAR(50) NOT NULL,
    last_name VARCHAR(50) NOT NULL,
    email VARCHAR(100) NOT NULL
);
```

To get a full name, every query has to call `CONCAT()`:

```sql
SELECT 
    id, 
    CONCAT(first_name, ' ', last_name), 
    email
FROM
    contacts;
```

The tutorial calls this query not very elegant.

### Example 2: Recreating `contacts` with a generated `fullname` column

```sql
DROP TABLE IF EXISTS contacts;

CREATE TABLE contacts (
    id INT AUTO_INCREMENT PRIMARY KEY,
    first_name VARCHAR(50) NOT NULL,
    last_name VARCHAR(50) NOT NULL,
    fullname varchar(101) GENERATED ALWAYS AS (CONCAT(first_name,' ',last_name)),
    email VARCHAR(100) NOT NULL
);
```

`GENERATED ALWAYS AS (expression)` is what makes a column generated. Insert a test row:

```sql
INSERT INTO contacts(first_name,last_name, email)
VALUES('john','doe','[email protected]');
```

> **Added note (not from source):** `[email protected]` is an artefact of the website's email obfuscation;
> the original value was an ordinary email address string.

Query the table:

```sql
SELECT 
    *
FROM
    contacts;
```

The source showed the result as a screenshot: the inserted row, with `fullname` filled in as `john doe`.

The `fullname` value is calculated when the data is read.

### Virtual vs. stored generated columns
- **Virtual**: computed on the fly every time the row is read; nothing extra is stored.
- **Stored**: computed when the row is inserted or updated, and saved physically.

The `fullname` column above is a virtual column.

## Generated column syntax

```sql
column_name data_type [GENERATED ALWAYS] AS (expression)
   [VIRTUAL | STORED] [UNIQUE [KEY]]
```

- Give the column name and data type.
- `GENERATED ALWAYS` marks the column as generated.
- Choose `VIRTUAL` or `STORED`; if you omit it, MySQL uses `VIRTUAL`.
- Put the expression in parentheses after `AS`. It may contain literals, built-in functions without parameters,
  operators, and references to any column of the same table. Any function used must be scalar and deterministic.
- For a stored generated column you can also define a unique constraint.

## Stored column example

### Example 3: Adding a `stockValue` column to `products`
The `products` table in the sample database has `quantityInStock` and `buyPrice` columns (the source showed the
table structure as a diagram). The stock value of each SKU is:

```sql
quantityInStock * buyPrice
```

Add it as a stored generated column:

```sql
ALTER TABLE products
ADD COLUMN stockValue DEC(10,2)
GENERATED ALWAYS AS (buyprice*quantityinstock) STORED;
```

An `ALTER TABLE` like this usually rebuilds the whole table, which is slow for large tables. Adding a virtual
column does not require that.

Query the stock value directly:

```sql
SELECT 
    productName, 
    ROUND(stockValue, 2) stock_value
FROM
    products;
```

The source showed the result as a screenshot: each product name with its computed stock value.

## Key takeaways
- A generated column stores (or computes) data derived from an expression or other columns.
- Generated columns are `VIRTUAL` by default; `STORED` columns are saved physically and can have a unique key.
- The expression must be scalar and deterministic.
