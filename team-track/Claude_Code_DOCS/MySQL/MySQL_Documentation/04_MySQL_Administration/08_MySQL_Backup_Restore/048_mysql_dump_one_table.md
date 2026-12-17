# Backing Up MySQL Tables: A Step-by-Step Guide

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-administration/mysql-dump-one-table/ |
| **Category** | MySQL Administration › MySQL Backup & Restore |
| **Sample database** | own demo database `sales` (`products`, `customers`, `orders`, `order_details`) |
| **MySQL version notes** | None stated in source |

## Overview
`mysqldump` can back up just one table, or a chosen set of tables, instead of a whole database: list the table
names after the database name.

> **Coverage note:** e-mail addresses in the source were obfuscated by the website and appear as
> `[email protected]`; they are reproduced as extracted.

## Syntax

One table:

```bash
mysqldump -h hostname -u username -p dbname tblname > table.sql
```

Several tables (space-separated after the database name):

```bash
mysqldump -h hostname -u username -p dbname tblname1 tblname2 > table.sql
```

## Creating a sample database

Connect from Command Prompt (Windows) or a terminal (Unix-like systems):

```bash
mysql -u root -p
```

Create and select the `sales` database:

```sql
CREATE DATABASE sales;
```

```sql
USE sales;
```

Create four tables:

```sql
CREATE TABLE products (
    product_id INT AUTO_INCREMENT PRIMARY KEY,
    product_name VARCHAR(255),
    unit_price DECIMAL(10, 2)
);

CREATE TABLE customers (
    customer_id INT AUTO_INCREMENT PRIMARY KEY,
    customer_name VARCHAR(255),
    email VARCHAR(255)
);

CREATE TABLE orders (
    order_id INT AUTO_INCREMENT PRIMARY KEY,
    customer_id INT,
    order_date DATE,
    FOREIGN KEY (customer_id) REFERENCES customers(customer_id)
);

CREATE TABLE order_details (
    order_detail_id INT AUTO_INCREMENT PRIMARY KEY,
    order_id INT,
    product_id INT,
    quantity INT,
    total_price DECIMAL(10, 2),
    FOREIGN KEY (order_id) REFERENCES orders(order_id),
    FOREIGN KEY (product_id) REFERENCES products(product_id)
);
```

Insert sample data:

```sql
-- Inserting into Products Table
INSERT INTO products (product_name, unit_price)
VALUES
    ('Desktop Computer', 800.00),
    ('Tablet', 300.00),
    ('Printer', 150.00);

-- Inserting into Customers Table
INSERT INTO customers (customer_name, email)
VALUES
    ('Alice Johnson', '[email protected]'),
    ('Charlie Brown', '[email protected]'),
    ('Eva Davis', '[email protected]');

-- Inserting into Orders Table
INSERT INTO orders (customer_id, order_date)
VALUES
    (1, '2023-02-01'),
    (2, '2023-02-02'),
    (3, '2023-02-03');

-- Inserting into Order_Details Table
INSERT INTO order_details (order_id, product_id, quantity, total_price)
VALUES
    -- Order 1 details
    (1, 1, 2, 1600.00),
    (1, 2, 3, 900.00),

    -- Order 2 details
    (2, 2, 2, 600.00),
    (2, 3, 1, 150.00),

    -- Order 3 details
    (3, 1, 3, 2400.00),
    (3, 3, 2, 300.00);
```

List the tables:

```sql
SHOW TABLES;
```

**Output:**
```text
+-----------------+
| Tables_in_sales |
+-----------------+
| customers       |
| order_details   |
| orders          |
| products        |
+-----------------+
4 rows in set (0.00 sec)
```

Exit:

```sql
exit
```

## Backing up one table

From Command Prompt or a terminal, dump only `order_details`:

```bash
mysqldump -u root -p sales order_details > D:\backup\order_details.sql
```

What each part does:
- `mysqldump` – the backup utility.
- `-u root` – the connecting account (usually a superuser).
- `-p` – prompt for the password interactively.
- `sales` – the database that holds the table.
- `order_details` – the table to back up; only this table is included in the dump.
- `> D:\backup\order_details.sql` – write the output to `order_details.sql` in `D:\backup\`.

## Making a backup of some tables

Dump `orders` and `order_details` together into one file:

```bash
mysqldump -u root -p sales orders order_details > D:\backup\some_tables.sql
```

## Key takeaways
- Use `mysqldump` with a database name followed by one or more table names to back up just those tables.

## Additional explanation (not from source)
- Restore such a file into an existing database with `mysql -u root -p sales < D:\backup\order_details.sql`.
- The dump includes the table's structure (`DROP TABLE`/`CREATE TABLE`) as well as its data by default.
