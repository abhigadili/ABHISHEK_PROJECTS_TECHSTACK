# MySQL Primary Key

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-basics/mysql-primary-key/ |
| **Category** | MySQL Basics › MySQL constraints |
| **Sample database** | none (own demo tables `products`, `customers`, `faviorites`, `tags`) |
| **MySQL version notes** | None stated in source |

## Overview
A primary key is one column, or a combination of columns, whose value identifies each row of a table uniquely.

- Values in the primary key must be unique; for a multi-column key, the combination of values must be unique.
- Primary key columns cannot hold `NULL`.
- A table has at most one primary key (it may have none).

## Defining a primary key

### Single-column primary key
Usually you define it in `CREATE TABLE`. As a column constraint:

```sql
CREATE TABLE table_name(
   column1 datatype PRIMARY KEY,
   column2 datatype, 
   ...
);
```

Or as a table constraint placed after the column list:

```sql
CREATE TABLE table_name(
   column1 datatype,
   column2 datatype, 
   ...,
   PRIMARY KEY(column1)
);
```

### Multi-column primary key
A key with two or more columns must be written as a table constraint, with the columns comma-separated inside
the parentheses after `PRIMARY KEY`:

```sql
CREATE TABLE table_name(
   column1 datatype,
   column2 datatype,
   column3 datatype,
   ...,
   PRIMARY KEY(column1, column2)
);
```

### Adding a primary key to an existing table
For a table that lacks a primary key:

```sql
ALTER TABLE table_name
ADD PRIMARY KEY(column1, column2, ...);
```

### Removing a primary key
This is rarely done, but the statement is:

```sql
ALTER TABLE table_name
DROP PRIMARY KEY;
```

## PRIMARY KEY examples

### Example 1: Single-column primary key
```sql
CREATE TABLE products(
   id INT PRIMARY KEY,
   name VARCHAR(255) NOT NULL
);
```

When inserting, you are responsible for keeping `id` unique:

```sql
INSERT INTO products (id, name) 
VALUES 
    (1, 'Laptop'),
    (2, 'Smartphone'),
    (3, 'Wireless Headphones');
```

Inserting an `id` that already exists fails:

```sql
INSERT INTO products (id, name) 
VALUES 
  (1, 'Bluetooth Speaker');
```

**Output (error):**
```text
ERROR 1062 (23000): Duplicate entry '1' for key 'products.PRIMARY'
```

MySQL reports that value 1 already exists in the primary key of `products`. Managing key values by hand is tedious,
which is why MySQL offers `AUTO_INCREMENT` to generate a unique value for each new row.

### Example 2: Single-column primary key with AUTO_INCREMENT
Recreate the table:

```sql
DROP TABLE products; 

CREATE TABLE products(
   id INT AUTO_INCREMENT PRIMARY KEY,
   name VARCHAR(255) NOT NULL
);
```

Now you can leave out the key column on insert:

```sql
INSERT INTO products (name) 
VALUES 
    ('Laptop'),
    ('Smartphone'),
    ('Wireless Headphones');
```

MySQL assigns sequential integers to `id`:

```sql
SELECT * FROM products;
```

**Output:**
```text
+----+---------------------+
| id | name                |
+----+---------------------+
|  1 | Laptop              |
|  2 | Smartphone          |
|  3 | Wireless Headphones |
+----+---------------------+
3 rows in set (0.00 sec)
```

### Example 3: Multi-column primary key
Create a `customers` table:

```sql
CREATE TABLE customers(
    id INT AUTO_INCREMENT PRIMARY KEY,
    first_name VARCHAR(255) NOT NULL,
    last_name VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL
);
```

A customer can like many products and a product can be liked by many customers. A link table models this
many-to-many relationship:

```sql
CREATE TABLE faviorites(
    customer_id INT,
    product_id INT,
    favorite_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY(customer_id, product_id)
);
```

> **Added note (not from source):** the source code spells the table `faviorites` while the prose calls it
> `favorites`; the code is kept exactly as written.

Its primary key is the pair (`customer_id`, `product_id`). The foreign key tutorial shows how to make these columns
reference `customers.id` and `products.id`.

### Example 4: Adding a primary key to an existing table
A table created without a primary key:

```sql
CREATE TABLE tags(
    id INT,
    name VARCHAR(25) NOT NULL
);
```

Make `id` its primary key:

```sql
ALTER TABLE tags
ADD PRIMARY KEY(id);
```

### Example 5: Removing the primary key
```sql
ALTER TABLE tags
DROP PRIMARY KEY;
```

## Key takeaways
- A primary key uniquely identifies each row of a table.
- Define it with the `PRIMARY KEY` constraint (column or table level), or add/remove it later with `ALTER TABLE`.
