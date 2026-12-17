# How to Execute an SQL File in MySQL

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-administration/execute-sql-file-in-mysql/ |
| **Category** | MySQL Administration › Other MySQL Administration Tasks |
| **Sample database** | own demo database `sales` (`products`, `customers`) |
| **MySQL version notes** | None stated in source |

## Overview
Running a file of SQL statements is a routine task for DBAs and developers. MySQL offers three ways: input
redirection to the `mysql` command-line client, the `source` command inside the client, and MySQL Workbench.

> **Coverage note:** e-mail addresses in the source were obfuscated by the website and appear as
> `[email protected]`; they are reproduced as extracted.

## Executing an SQL file with the mysql command-line client

Open Command Prompt (Windows) or a terminal (macOS/Linux) and run:

```bash
mysql -u username -p database_name < path/to/your/sqlfile.sql
```

Substitute your MySQL user name, the target database and the path of the SQL file. Enter the password when
prompted and the file is executed.

### Example 1: Running script.sql against a new sales database

Connect:

```bash
mysql -u root -p
```

Create the database:

```sql
CREATE DATABASE sales;
```

Exit:

```sql
exit
```

Save the following as `script.sql` in `c:\temp`:

```sql
CREATE TABLE products(
   id INT AUTO_INCREMENT PRIMARY KEY,
   product_name VARCHAR(255) NOT NULL,
   price DECIMAL(10,2) NOT NULL
);

INSERT INTO products (product_name, price) 
VALUES
('Smartphone XYZ', 599.99),
('Laptop ABC', 1299.99),
('Wireless Earbuds', 79.99),
('4K Ultra HD Smart TV', 899.99),
('Gaming Console XYZ', 399.99);
```

Run it:

```bash
mysql -u root -p sales < c:/temp/script.sql
```

Verify. Connect directly to `sales` (`-D` selects the database):

```bash
mysql -u root -p -D sales
```

List the tables (the source shows only the result of `SHOW TABLES` here):

**Output:**
```text
+-----------------+
| Tables_in_sales |
+-----------------+
| products        |
+-----------------+
1 row in set (0.00 sec)
```

Query the new table:

```sql
select * from products;
```

**Output:**
```text
+----+----------------------+---------+
| id | product_name         | price   |
+----+----------------------+---------+
|  1 | Smartphone XYZ       |  599.99 |
|  2 | Laptop ABC           | 1299.99 |
|  3 | Wireless Earbuds     |   79.99 |
|  4 | 4K Ultra HD Smart TV |  899.99 |
|  5 | Gaming Console XYZ   |  399.99 |
+----+----------------------+---------+
5 rows in set (0.00 sec)
```

## Executing an SQL file with the source command

Steps: connect with the `mysql` client, select the target database, then run `source`.

```bash
mysql -u root -p
```

```sql
use sales;
```

```sql
source path/to/your/sqlfile.sql
```

### Example 2: Running script2.sql with source

Create `script2.sql` in `C:\temp` (the source's text calls it `script2.sq`, a typo) containing:

```sql
-- Create the customers table
CREATE TABLE customers (
   id INT AUTO_INCREMENT PRIMARY KEY,
   customer_name VARCHAR(255) NOT NULL,
   email VARCHAR(255) NOT NULL
);

-- Insert five customers into the customers table
INSERT INTO customers (customer_name, email) VALUES
('John Doe', '[email protected]'),
('Jane Smith', '[email protected]'),
('Alice Johnson', '[email protected]'),
('Bob Williams', '[email protected]'),
('Eva Davis', '[email protected]');
```

Execute it:

```sql
source c:/temp/script2.sql
```

**Output:**
```text
Query OK, 0 rows affected (0.02 sec)

Query OK, 5 rows affected (0.00 sec)
Records: 5  Duplicates: 0  Warnings: 0
```

Confirm:

```sql
show tables;
```

**Output:**
```text
+-----------------+
| Tables_in_sales |
+-----------------+
| customers       |
| products        |
+-----------------+
2 rows in set (0.00 sec)
```

## Executing an SQL file with MySQL Workbench

1. Open MySQL Workbench and connect to your server.
2. Choose **File › Open SQL Script** and pick the SQL file.
3. Run it with the lightning-bolt icon or the shortcut Ctrl + Enter.

## Key takeaways
- `mysql -u username -p database_name < path/to/your/sqlfile.sql` runs a file from the shell.
- `source path/to/file.sql` runs a file from inside the `mysql` client.
- MySQL Workbench can open and execute an SQL script.

## Additional explanation (not from source)
- In Workbench, Ctrl + Enter runs the statement under the cursor; Ctrl + Shift + Enter (or the plain lightning
  bolt) runs the whole script.
- Forward slashes (`c:/temp/...`) work in Windows paths for both methods and avoid backslash-escaping issues with `source`.
