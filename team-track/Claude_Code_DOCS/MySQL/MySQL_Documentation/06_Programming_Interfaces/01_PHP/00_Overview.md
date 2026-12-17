# PHP MySQL Tutorial

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/php-mysql/ |
| **Category** | PHP MySQL Tutorial |
| **Sample database** | `todo` database with a `tasks` table (built in the series) |
| **MySQL version notes** | None stated in source |

## Overview
This series explains how to use MySQL from PHP through PHP Data Objects (PDO). PDO is a data-access abstraction
layer: a PHP extension that offers one lightweight, consistent API for working with many databases, MySQL
included. Basic PHP knowledge is assumed (the site points to a separate PHP tutorial for beginners).

## Tutorials in this series (in order)

### Section 1. Connecting to MySQL
1. **PHP MySQL: Connecting to MySQL Database** (`001_php_connecting_to_mysql_database.md`) - connect to a MySQL
   server by creating a PDO object.

### Section 2. Creating Tables
2. **PHP MySQL: Create A New Table** (`002_php_mysql_create_table.md`) - step-by-step creation of a table with PDO.

### Section 3. Basic Operations: CRUD
3. **PHP MySQL: Querying Data from Database** (`003_php_querying_data_from_mysql_database.md`) - select data with
   PDO, including prepared statements.
4. **PHP MySQL: Insert Data Into a Table** (`004_php_insert_data_into_mysql_table.md`) - insert rows from PHP.
5. **PHP MySQL: Update Data** (`005_php_mysql_update_data.md`) - update rows with a PDO prepared statement.
6. **PHP MySQL: Delete Data** (`006_php_mysql_delete.md`) - delete rows with PDO.

### Section 4. Calling Stored Procedures
7. **PHP MySQL: Call MySQL Stored Procedures** (`007_php_calling_mysql_stored_procedures.md`) - call procedures
   that return result sets and procedures with input/output parameters.

### Section 5. Managing Transactions
8. **PHP MySQL Transaction** (`008_php_mysql_transaction.md`) - handle transactions in PHP to keep data consistent.

### Section 6. Working with BLOB
9. **PHP MySQL BLOB** (`009_php_mysql_blob.md`) - insert, update and select BLOB data with PDO.

## Key takeaways
- PDO is the recommended, database-neutral way to access MySQL from PHP.
- The series progresses from connecting, through CRUD, to stored procedures, transactions and BLOBs.
