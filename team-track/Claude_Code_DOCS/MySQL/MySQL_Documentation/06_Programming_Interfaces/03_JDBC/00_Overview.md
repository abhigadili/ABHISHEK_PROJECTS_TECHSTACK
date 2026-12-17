# MySQL JDBC

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-jdbc-tutorial/ |
| **Category** | MySQL JDBC |
| **Sample database** | `mysqljdbc` sample database (introduced in the setup tutorial) |
| **MySQL version notes** | None stated in source |

## Overview
JDBC (Java Database Connectivity) is Java's standard interface for working with any relational database. This
series teaches how to connect Java programs to MySQL with the MySQL JDBC driver (Connector/J).

### What the series covers
- An overview of JDBC
- Setting up a MySQL JDBC environment
- Everyday operations: selecting, inserting, updating and deleting data
- Transactions
- Calling stored procedures
- Working with BLOB data

### Prerequisites
- Basic MySQL knowledge
- Fundamental Java programming skills

## Tutorials in this series (in order)

### Section 1. Getting Started
1. **Introducing to JDBC** (`001_jdbc_overview.md`) - what JDBC is and how it is used with MySQL.
2. **Setting Up MySQL JDBC Development Environment** (`002_setting_up_mysql_jdbc_development_environment.md`) -
   prepare the tools for MySQL + JDBC work.
3. **Connecting to MySQL Using JDBC Driver** (`003_connecting_to_mysql_using_jdbc_driver.md`) - connect with a
   JDBC `Connection` object.

### Section 2. CRUD
4. **Querying Data From MySQL Using JDBC** (`004_querying_data_from_mysql_using_jdbc.md`) - query with
   `Statement` and `ResultSet`.
5. **Updating Data in MySQL Using JDBC PreparedStatement**
   (`005_update_data_in_mysql_using_jdbc_preparedstatement.md`) - update with `PreparedStatement`.
6. **Inserting Data into Table using JDBC PreparedStatement** (`006_mysql_jdbc_insert.md`) - insert with
   `PreparedStatement` and retrieve the generated id.

### Section 3. Transaction
7. **MySQL JDBC Transaction** - control transactions with the `Connection` methods `commit()` and `rollback()`.

### Section 4. Calling MySQL Stored Procedures
8. **Calling MySQL Stored Procedures from JDBC** - call procedures through a `CallableStatement`.

### Section 5. Working with BLOB
9. **Writing and Reading MySQL BLOB Using JDBC** - write and read BLOB data with the JDBC API.

(Items 7-9 are listed on the source page; their files are outside this batch.)

## Key takeaways
- JDBC gives Java a single, standard API for relational databases; for MySQL the driver is Connector/J.
- The series moves from setup and connection to CRUD, transactions, stored procedures and BLOBs.
