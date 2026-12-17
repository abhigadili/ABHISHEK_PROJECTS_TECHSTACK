# MySQL Architecture

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-administration/mysql-architecture/ |
| **Category** | MySQL Administration › Exploring MySQL Server |
| **Sample database** | none |
| **MySQL version notes** | None stated in source |

## Overview
A conceptual tutorial describing how MySQL is organised: a client-server model, the server's internal
components, pluggable storage engines and the file system layer. There is no SQL on this page.

## Introduction to MySQL Architecture
The source opens with a diagram (shown only as an image) of the client-server architecture. MySQL splits the
system into two parts, the client and the server.

### Client
- Any application that talks to the MySQL server: a standalone program, a web app, or anything else needing a database.
- It sends SQL statements to the server to be processed.

### Server
- The database management system that stores, manages and processes the data.
- It accepts SQL, executes it and sends back result sets.
- It looks after storage, security and concurrent access for many clients at once.

Clients and server talk over the network using the MySQL protocol. Keeping the two sides separate means many
clients can work with one server at the same time.

Applications reach the server through **MySQL connectors**, available for languages such as Java, PHP, Python,
Perl and JavaScript (Node.js). MySQL also ships its own client tools:
- MySQL Workbench (graphical).
- The `mysql` client (terminal).
- MySQL Shell.

The server is made up of several internal components (the source calls them daemon processes):
- **NoSQL** – handles schema-less storage for unstructured or semi-structured data.
- **SQL Interface** – the standard interface through which applications send SQL to the relational database.
- **Query Parser** – checks a query's syntax and breaks it into parts for later processing.
- **Query Optimizer** – compares possible execution plans and picks the most efficient.
- **Caches & Buffers** – keep frequently used data or results in memory to avoid repeated trips to storage.

### Storage engines
A storage engine is the component responsible for storing, retrieving and managing data. MySQL's storage engine
architecture is *pluggable*: you can choose engines such as InnoDB or MyISAM per need. This gives room to meet
particular performance and scalability goals while the SQL interface and general behaviour stay the same.

### File systems
The file system layer holds the various files MySQL uses, including data and index files. Log files keep
transactions consistent and support recovery; the typical ones are the binary logs and redo logs.

## Key takeaways
- MySQL uses a client-server model: clients send SQL, the server processes it and returns results.
- Its pluggable storage engine design lets different engines, with different features and performance, manage data.
