# What is MySQL

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/getting-started-with-mysql/what-is-mysql/ |
| **Category** | Getting Started with MySQL |
| **Sample database** | none |
| **MySQL version notes** | None stated in source (mentions the SQL:2023 standard) |

## Overview
This tutorial explains what a database is, what SQL is, and what MySQL is, along with the reasons MySQL is one of
the most widely used open-source database systems.

## Introduction to databases
- We use data constantly in daily life, often without noticing:
  - a music playlist on your phone is effectively a database of songs;
  - the photos you upload to a social network such as Facebook form a gallery that is a database;
  - the shopping cart on an e-commerce site that sells shoes or clothes is backed by a database.
- **Definition:** a database is a structured collection of data.
- Data in a database is usually related. For instance, a product belongs to a product category and can be linked
  to many tags. Because of these relationships, we talk about a **relational database**.
- In a relational database, things such as products, categories and tags are modelled as **tables**. A table is
  made of columns and rows, similar to a spreadsheet.
- Tables can be connected to each other through relationships such as **one-to-one** and **one-to-many**.
- Since the volume of data is large, we need an efficient way to define databases and tables, process the data,
  and turn raw data into useful information. That is the job of SQL.

## SQL - the language of the relational database
- SQL stands for **Structured Query Language**.
- It is the standard language for working with (accessing) relational databases.
- The standard is defined by ANSI/SQL. The current version is **SQL:2023**; "the SQL standard" refers to the
  current version.
- SQL has three parts:
  - **DDL (Data Definition Language)** - statements that define the database and its objects: tables, views,
    triggers, stored procedures, and so on.
  - **DML (Data Manipulation Language)** - statements that query and modify data.
  - **DCL (Data Control Language)** - statements that grant users permission to access specific data.

## What is MySQL
(The source shows a MySQL Tutorial banner image here.)

- **The name:** co-founder Monty Widenius named it after his daughter, My. "My" + "SQL" gives MySQL.
- MySQL is a reliable database management system for relational databases.
- It is **open-source** and backed by Oracle, so it is free to use, and you can change its source code to fit
  your needs.
- Oracle also sells a **commercial license** that includes premium support, if you want it.
- Compared with Oracle Database or Microsoft SQL Server, MySQL is considered fairly easy to learn.
- It runs on many platforms (UNIX, Linux, Windows) and can be installed on a server or a desktop machine.
- It is well known for **reliability, scalability and speed**.
- **Pronunciation:** the official form is "My Ess Que Ell" rather than "My Sequel", although either is fine in
  practice.
- For web developers MySQL is a natural fit: it is the "M" in the **LAMP** stack (Linux, Apache, MySQL, PHP).

## Key takeaways
- A database is a structured collection of related data; relational databases store it in related tables.
- SQL is the standard language for relational databases and is divided into DDL, DML and DCL.
- MySQL is a free, open-source (Oracle-backed) RDBMS that is cross-platform, fast, scalable and easy to learn,
  with an optional commercial license.
