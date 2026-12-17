# Introducing to JDBC

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-jdbc-tutorial/jdbc-overview/ |
| **Category** | MySQL JDBC |
| **Sample database** | none |
| **MySQL version notes** | None stated in source |

## Overview
This tutorial introduces JDBC and its main building blocks for working with MySQL from Java. The JDBC API is a
standard interface for talking to any relational database management system (RDBMS).

Its main components are:
- JDBC Driver
- Connection
- Statement
- ResultSet

## JDBC Driver
- A JDBC driver is a collection of Java classes implementing the JDBC interfaces for one particular database.
- Nearly every database vendor (MySQL, Oracle, Microsoft SQL Server, ...) ships one. MySQL's is
  **MySQL Connector/J**, which lets you use MySQL through the standard JDBC API.
- The source lists three driver types:
  - JDBC-native API Driver
  - JDBC-net Driver
  - JDBC Driver
- This series uses the (pure) JDBC Driver type. It is written entirely in Java, turns JDBC calls into
  MySQL-specific calls and sends them straight to the database. (The page links elsewhere for details on the other
  types.)
- To use it, add the driver's JAR file to your application. MySQL Connector/J is this kind of driver.

## Connection
- The `Connection` object is the first and most important JDBC component.
- A Java program loads a JDBC driver and then opens a connection to the database.
- Through the connection you interact with the database, for example by creating a `Statement` to run SQL.
- Several connections to a database can be open at the same time.

## Statement
- A `Statement` object runs SQL such as `SELECT`, `INSERT`, `UPDATE` and `DELETE`.
- It is created from the `Connection` object.
- JDBC has specialised statement types too, e.g. `PreparedStatement` and `CallableStatement`.

## ResultSet
- A query returns a `ResultSet` object, which offers methods for moving through and reading the query results.

## Put it all together
Typical JDBC workflow:
1. Load the JDBC driver and open a connection to the database.
2. Create a `Statement` and run the query to get a `ResultSet`.
3. Iterate through and process the `ResultSet`.
4. Close the `ResultSet`, the `Statement` and the `Connection`.

The source illustrates this flow with a diagram (image).

## Key takeaways
- JDBC provides universal database access from Java.
- Use MySQL Connector/J as the driver for connecting Java to MySQL.

## Additional explanation (not from source)
- Officially, JDBC defines four driver types (Type 1 JDBC-ODBC bridge, Type 2 native-API, Type 3 network
  protocol, Type 4 pure Java). Connector/J is a Type 4 driver.
