# MySQL Cheat Sheet

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-cheat-sheet/ |
| **Category** | MySQL Cheat Sheet |
| **Sample database** | none (generic placeholders) |
| **MySQL version notes** | None stated in source |

## Overview

A single-page quick reference of the MySQL commands and statements used most often. Square brackets `[...]`
mark optional parts; `{A | B}` means choose one. Statements are reproduced exactly as on the source page;
places where the source syntax would not run as written are flagged in added notes.

## MySQL command-line client Commands

Connect with a user name; you are asked for the password:

```bash
mysql -u [username] -p
```

Connect and open a particular database at the same time:

```bash
mysql -u [username] -p [database]
```

Leave the mysql client:

```sql
exit
```

Export (back up) a database with the `mysqldump` tool:

```bash
mysqldump -u [username] -p [database] > data_backup.sql
```

Clear the mysql console screen on Linux:

```sql
mysql> system clear;
```

The source notes that the Windows console has no equivalent command for clearing the mysql screen.

## Working with databases

Create a database, optionally only when it is not already there:

```sql
CREATE DATABASE [IF NOT EXISTS] database_name;
```

Make a database the current one:

```sql
USE database_name;
```

Permanently remove a database; all of its physical files are deleted:

```sql
DROP DATABASE [IF EXISTS] database_name;
```

List all databases on the server:

```sql
SHOW DATABASES;
```

## Working with tables

List the tables in the current database:

```sql
SHOW TABLES;
```

Create a table:

```sql
CREATE TABLE [IF NOT EXISTS] table_name(
  column_list
);
```

Add a column:

```sql
ALTER TABLE table 
ADD [COLUMN] column_name;
```

> **Added note (not from source):** a real `ADD COLUMN` also needs a data type, e.g.
> `ALTER TABLE t ADD COLUMN note VARCHAR(100);`.

Remove a column:

```sql
ALTER TABLE table_name
DROP [COLUMN] column_name;
```

Add a named index on one or more columns:

```sql
ALTER TABLE table 
ADD INDEX [name](column, ...);
```

Add a primary key:

```sql
ALTER TABLE table_name 
ADD PRIMARY KEY (column_name,...);
```

Remove the primary key:

```sql
ALTER TABLE table_name
DROP PRIMARY KEY;
```

Remove a table:

```sql
DROP TABLE [IF EXISTS] table_name;
```

Show a table's columns:

```sql
DESCRIBE table_name;
```

Show details of one column:

```sql
DESCRIBE table_name column_name;
```

## Working with indexes

Create a named index:

```sql
CREATE INDEX index_name
ON table_name (column,...);
```

Remove an index:

```sql
DROP INDEX index_name;
```

> **Added note (not from source):** MySQL requires the table name here: `DROP INDEX index_name ON table_name;`.

Create a unique index:

```sql
CREATE UNIQUE INDEX index_name 
ON table_name (column,...);
```

## Working with views

Create a view:

```sql
CREATE VIEW [IF NOT EXISTS] view_name 
AS 
  select_statement;
```

Create a view with `WITH CHECK OPTION` (rows changed through the view must still satisfy its `WHERE` condition):

```sql
CREATE VIEW [IF NOT EXISTS] view_name 
AS 
select_statement
WITH CHECK OPTION;
```

Create a view or replace an existing one:

```sql
CREATE OR REPLACE view_name 
AS 
select_statement;
```

> **Added note (not from source):** MySQL does not accept `IF NOT EXISTS` in `CREATE VIEW`, and the replace form
> needs the `VIEW` keyword: `CREATE OR REPLACE VIEW view_name AS select_statement;`.

Remove a view:

```sql
DROP VIEW [IF EXISTS] view_name;
```

Remove several views at once:

```sql
DROP VIEW [IF EXISTS] view1, view2, ...;
```

Rename a view:

```sql
RENAME TABLE view_name
TO new_view_name;
```

List the views in a database:

```sql
SHOW FULL TABLES
[{FROM | IN } database_name]
WHERE table_type = 'VIEW';
```

## Working with triggers

Create a trigger:

```sql
CREATE TRIGGER trigger_name
{BEFORE | AFTER} {INSERT | UPDATE| DELETE }
ON table_name FOR EACH ROW
trigger_body;
```

Remove a trigger:

```sql
DROP TRIGGER [IF EXISTS] trigger_name;
```

List triggers in a database:

```sql
SHOW TRIGGERS
[{FROM | IN} database_name]
[LIKE 'pattern' | WHERE search_condition];
```

## Working with stored procedures

Create a stored procedure (the delimiter is changed so the body's semicolons do not end the statement early):

```sql
DELIMITER $$

CREATE PROCEDURE procedure_name(parameter_list)
BEGIN
   body;
END $$

DELIMITER ;
```

Remove a stored procedure:

```sql
DROP PROCEDURE [IF EXISTS] procedure_name;
```

List stored procedures:

```sql
SHOW PROCEDURE STATUS 
[LIKE 'pattern' | WHERE search_condition];
```

## Working with stored functions

Create a stored function:

```sql
DELIMITER $$
 
CREATE FUNCTION function_name(parameter_list)
RETURNS datatype
[NOT] DETERMINISTIC
BEGIN
 -- statements
END $$
 
DELIMITER ;
```

Remove a stored function:

```sql
DROP FUNCTION [IF EXISTS] function_name;
```

List stored functions:

```sql
SHOW FUNCTION STATUS 
[LIKE 'pattern' | WHERE search_condition];
```

## Querying data from tables

All rows and columns:

```sql
SELECT * FROM table_name;
```

Selected columns:

```sql
SELECT 
    column1, column2, ...
FROM 
    table_name;
```

Eliminate duplicate rows from the result:

```sql
SELECT 
    DISTINCT (column)
FROM 
   table_name;
```

Filter rows with `WHERE`:

```sql
SELECT select_list
FROM table_name
WHERE condition;
```

Rename output columns with aliases:

```sql
SELECT 
    column1 AS alias_name,
    expression AS alias,
    ...
FROM 
    table_name;
```

Inner join:

```sql
SELECT select_list
FROM table1
INNER JOIN table2 ON condition;
```

Left join:

```sql
SELECT select_list
FROM table1 
LEFT JOIN table2 ON condition;
```

Right join:

```sql
SELECT select_list 
FROM table1 
RIGHT JOIN table2 ON condition;
```

Cartesian product (every row combined with every row):

```sql
SELECT select_list
FROM table1
CROSS JOIN table2;
```

Count the rows of a table:

```sql
SELECT COUNT(*)
FROM table_name;
```

Sort the result:

```sql
SELECT 
    select_list
FROM 
    table_name
ORDER BY 
    column1 ASC [DESC], 
    column2 ASC [DESC];
```

Group rows with `GROUP BY`:

```sql
SELECT select_list
FROM table_name
GROUP BY column_1, column_2, ...;
```

Filter groups with `HAVING`:

```sql
SELECT select_list
FROM table_name
GROUP BY column1
HAVING condition;
```

## Modifying data in tables

Insert one row:

```sql
INSERT INTO table_name(column_list)
VALUES(value_list);
```

Insert several rows:

```sql
INSERT INTO table_name(column_list)
VALUES(value_list1),
      (value_list2),
      (value_list3),
      ...;
```

Update every row:

```sql
UPDATE table_name
SET column1 = value1,
    ...;
```

Update only rows matching a `WHERE` condition:

```sql
UPDATE table_name
SET column_1 = value_1,
    ...
WHERE condition
```

Update using a join:

```sql
UPDATE 
    table1, 
    table2
INNER JOIN table1 ON table1.column1 = table2.column2
SET column1 = value1,
WHERE condition;
```

> **Added note (not from source):** as printed, this would not run (the table list repeats `table1`, and there is
> a comma before `WHERE`). A working pattern is
> `UPDATE table1 INNER JOIN table2 ON table1.column1 = table2.column2 SET table1.column1 = value1 WHERE condition;`.

Delete every row:

```sql
DELETE FROM table_name;
```

Delete rows matching a condition:

```sql
DELETE FROM table_name
WHERE condition;
```

Delete using a join (rows can be removed from both tables):

```sql
DELETE table1, table2
FROM table1
INNER JOIN table2
    ON table1.column1 = table2.column2
WHERE condition;
```

## Searching

Pattern search with `LIKE`:

```sql
SELECT select_list
FROM table_name
WHERE column LIKE '%pattern%';
```

Regular-expression search with `RLIKE`:

```sql
SELECT select_list
FROM table_name
WHERE column RLIKE 'regular_expression';
```

## Key takeaways

- The cheat sheet covers the mysql client, databases, tables, indexes, views, triggers, stored procedures and
  functions, querying, modifying data, and searching.
- Use it as a syntax reminder; the detailed tutorials explain each statement.
