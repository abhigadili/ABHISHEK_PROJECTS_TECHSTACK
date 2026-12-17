# Python MySQL

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/python-mysql/ |
| **Category** | Python MySQL |
| **Sample database** | none on this page (the tutorials use the `pub` database) |
| **MySQL version notes** | None stated in source; all tutorials target Python 3 |

## Overview

This is the landing page of a tutorial series on accessing MySQL from Python programs with MySQL
Connector/Python.

## What you will learn

- How a Python program connects to a MySQL server.
- How to select, insert, update and delete rows from Python.
- How to run MySQL stored procedures from Python.
- How to write BLOB data to, and read it from, a MySQL database.

## Prerequisites

- Knowledge of Python programming.
- Basic MySQL.
- MySQL stored procedures.

The page shows a "Python MySQL" banner image. Every tutorial in the series is written for Python 3; the source
points readers who need a Python refresher to its separate Python tutorial.

## Tutorials in this section (in order)

### Section 1. Getting Started with MySQL Connector/Python

1. **Getting Started with MySQL Python Connector** – what the connector offers and how to install it.
   (`001_getting_started_mysql_python_connector.md`)
2. **Connecting to a MySQL Database in Python** – using `connect()` and the `MySQLConnection` object to open
   a connection. (`002_python_connecting_mysql_databases.md`)

### Section 2. Performing Basic Operations (CRUD)

Covers querying, inserting, updating and deleting data.

3. **Querying Data from a Table in Python** – reading rows with `fetchone`, `fetchmany` and `fetchall`.
   (`003_python_mysql_query.md`)
4. **Inserting Data Into a Table** – inserting rows with the Connector/Python API. (`004_python_mysql_insert_data.md`)
5. **Updating Data in a Table** – the steps to update rows. (`005_python_mysql_update_data.md`)
6. **Deleting Data from a Table** – removing rows from Python. (`006_python_mysql_delete_data.md`)

### Section 3. Stored Procedures

7. **Calling Stored Procedures in Python** – running MySQL stored procedures through the Connector/Python API.
   (`007_calling_mysql_stored_procedures_python.md`)

### Section 4. Working with BLOB

Storing large binary objects in MySQL, retrieving them and saving them back as files.

8. **Retrieving & Updating BLOB in MySQL Database** – examples of updating and reading BLOB data.
   (`008_python_mysql_blob.md`)

## Key takeaways

- The series uses MySQL Connector/Python with Python 3.
- It progresses from connecting, through CRUD operations, to stored procedures and BLOB handling.
