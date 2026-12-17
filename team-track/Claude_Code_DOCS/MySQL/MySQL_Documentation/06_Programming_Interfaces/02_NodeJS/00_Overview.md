# MySQL Node.js

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-nodejs/ |
| **Category** | MySQL Node.js |
| **Sample database** | own demo database `todoapp` with a `todos` table (built in the series) |
| **MySQL version notes** | None stated on this page (the series targets MySQL 8.0 and Node.js v20.6.0+) |

## Overview
Node.js has several packages for talking to MySQL; one of the most widely used is `mysql`. It lets a Node.js
program run SQL statements against MySQL easily, whether you are building an API, a server-side program or a
web application.

This series teaches the `mysql` package from the ground up, covering:
- connecting to the MySQL server
- creating a table
- inserting rows
- querying rows
- updating data
- deleting data
- calling a stored procedure

By the end you should be able to build a Node.js application with MySQL as its back-end database.

## Tutorials in this series (in order)

### Section 1. Getting Started
1. **Connecting to the MySQL Server from Node.js** (`001_connect.md`) - connect from a Node.js app with the
   `mysql` module API.
2. **Creating Tables in MySQL from Node.js** (`002_create_table.md`) - create a table with the `mysql` module.

### Section 2. CRUD
3. **Inserting Rows into a Table from Node.js** (`003_insert.md`) - insert one or more rows.
4. **Querying Data in MySQL Database from Node.js** (`004_select.md`) - query table data.
5. **Updating Data in MySQL Database from Node.js** (`005_update.md`) - update data.
6. **Deleting Data in MySQL from Node.js** (`006_delete.md`) - delete data.

### Section 3. Stored Procedures
7. **Calling MySQL Stored Procedures from Node.js** (`007_call_stored_procedures.md`)

> **Coverage note:** on the source page, the Section 3 entry is labelled "Connecting to the MySQL Database Server
> from Node.js" with the connection description (an apparent copy-paste slip). The stored procedure tutorial
> listed above is the page that belongs to this section.

## Key takeaways
- The `mysql` npm package is a popular way to use MySQL from Node.js.
- The series covers connection, table creation, CRUD and stored procedure calls.
