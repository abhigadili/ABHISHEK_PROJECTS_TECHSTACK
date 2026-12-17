# MySQL Basics

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-basics/ |
| **Category** | MySQL Basics |
| **Sample database** | classicmodels (used by the linked tutorials) |
| **MySQL version notes** | None stated in source |

## Overview
The MySQL Basics section teaches how to use SQL statements to work with data in MySQL. It is organised into 18
numbered sections that go from simple queries through filtering, joins, grouping, subqueries, set operators, database
and table management, constraints, data types, data modification, CTEs, locking, globalisation, variables, CSV
import/export and a collection of advanced techniques. Each item below is a separate tutorial; the description is a
short paraphrase of what the hub page says it covers.

## Section 1. Querying data
1. **SELECT FROM** - a basic `SELECT ... FROM` query against a single table.
2. **SELECT** - using `SELECT` without referring to any table.

## Section 2. Sorting data
3. **ORDER BY** - sorting the result set with `ORDER BY`, including custom sort orders using the `FIELD` function.

## Section 3. Filtering data
4. **WHERE** - filtering rows by conditions.
5. **SELECT DISTINCT** - removing duplicate rows from a result set with `DISTINCT`.
6. **AND** - combining Boolean expressions into a compound filter.
7. **OR** - the `OR` operator, and how it combines with `AND`.
8. **IN** - checking whether a value matches any value in a set.
9. **NOT IN** - negating `IN` to check that a value matches none of a set.
10. **BETWEEN** - filtering on a range.
11. **LIKE** - pattern matching with the `%` and `_` wildcards.
12. **LIMIT** - capping the number of rows a `SELECT` returns.
13. **IS NULL** - testing whether a value is `NULL`.

## Section 4. Joining tables
14. **Table & Column Aliases** - giving tables and columns aliases.
15. **Joins** - an overview of MySQL joins: inner, left and right.
16. **INNER JOIN** - rows from one table that have matching rows in another.
17. **LEFT JOIN** - every row from the left table plus matching right-table rows, or `NULL` where there is no match.
18. **RIGHT JOIN** - every row from the right table plus matching left-table rows, or `NULL` where there is no match.
19. **Self-join** - joining a table to itself using aliases, with `INNER JOIN` and `LEFT JOIN`.
20. **CROSS JOIN** - the Cartesian product of rows from several tables.

## Section 5. Grouping data
- **GROUP BY** - grouping rows by columns or expressions.
- **HAVING** - filtering groups by a condition.
- **HAVING COUNT** - using `HAVING` with `COUNT` to filter groups by how many items they contain.
- **ROLLUP** - producing multiple grouping sets based on a hierarchy of the `GROUP BY` columns.

## Section 6. Subqueries
- **Subquery** - nesting an inner query inside an outer query and using its result.
- **Derived table** - what a derived table is and how it simplifies complex queries.
- **EXISTS** - testing whether rows exist.

## Section 7. Set operators
- **UNION** - merging the result sets of several queries into one.
- **EXCEPT** - the set difference between two result sets.
- **INTERSECT** - rows common to two or more queries.

## Section 8. Managing databases
- **Selecting a database** - setting the current database with `USE`.
- **CREATE DATABASE** - creating a new database step by step.
- **DROP DATABASE** - deleting a database from the server.

## Section 9. Working with tables
Covers the most important database objects, including databases and tables.
- **MySQL storage engines** - the features of each engine, so you can choose well for performance.
- **CREATE TABLE** - creating tables.
- **MySQL data types** - an overview of data types for table design.
- **AUTO_INCREMENT** - generating unique primary-key numbers automatically.
- **ALTER TABLE** - changing a table's structure.
- **Renaming tables** - using `RENAME TABLE`.
- **Removing a column from a table** - `ALTER TABLE ... DROP COLUMN` for one or more columns.
- **Adding a new column to a table** - `ALTER TABLE ... ADD COLUMN` for one or more columns.
- **DROP TABLE** - removing tables.
- **Temporary tables** - what temporary tables are and how to manage them.
- **TRUNCATE TABLE** - deleting all rows quickly and efficiently.
- **Generated columns** - columns whose values are computed from an expression or other columns.

## Section 10. MySQL constraints
- **Primary key** - defining a table's primary key.
- **Foreign key** - what foreign keys are, and creating and dropping them.
- **Disable foreign key checks** - turning foreign key checks off.
- **NOT NULL** - declaring `NOT NULL` columns or adding the constraint to an existing column.
- **UNIQUE constraint** - enforcing unique values in a column or column group.
- **CHECK constraint** - creating `CHECK` constraints for data integrity.
- **DEFAULT** - giving a column a default value.

## Section 11. MySQL data types
- **BIT** - storing bit values.
- **INT** - integer types.
- **BOOLEAN** - how MySQL represents Booleans internally as `TINYINT(1)`.
- **DECIMAL** - exact decimal values.
- **CHAR** - fixed-length strings.
- **VARCHAR** - variable-length strings.
- **TEXT** - text data.
- **DATETIME** - the `DATETIME` type and helpful functions for it.
- **TIMESTAMP** - `TIMESTAMP`, including automatic initialisation and automatic update of columns.
- **DATE** - the `DATE` type and date functions.
- **TIME** - the `TIME` type and temporal functions.
- **BINARY** - fixed-length byte data.
- **VARBINARY** - variable-length byte data.
- **BLOB** - large binary data such as images and video.
- **ENUM** - storing enumeration values correctly.
- **JSON** - storing JSON documents.
- **MySQL UUID Smackdown: UUID vs. INT for Primary Key** - using UUIDs as primary keys and the pros and cons
  compared with `INT`.

## Section 12. Modifying data in MySQL
Inserting, updating and deleting table data.
- **INSERT** - the various forms of `INSERT`.
- **INSERT Multiple Rows** - inserting several rows at once.
- **INSERT INTO SELECT** - inserting the result of a query.
- **INSERT IGNORE** - inserting rows while skipping those that cause errors.
- **Insert datetime values** - inserting into a `DATETIME` column.
- **Insert date values** - inserting into a `DATE` column.
- **UPDATE** - updating table data.
- **UPDATE JOIN** - cross-table updates using `INNER JOIN` and `LEFT JOIN`.
- **DELETE** - deleting rows from one or more tables.
- **ON DELETE CASCADE** - a foreign-key action that removes child rows automatically when a parent row is deleted.
- **DELETE JOIN** - deleting from multiple tables.
- **REPLACE** - insert-or-update depending on whether the row already exists.

## Section 13. Common Table Expressions
- **Common Table Expression** - the CTE concept and querying with CTEs.
- **Recursive CTE** - traversing hierarchical data with recursive CTEs.

## Section 14. MySQL Locking
- **Table locking** - coordinating table access between sessions using locks.

## Section 15. MySQL globalization
- **Character Set** - character sets and common operations on them.
- **Collation** - collations, and setting character sets/collations at server, database, table and column level.

## Section 16. User-defined variables
- **Import CSV File Into MySQL Table** - importing CSV files with `LOAD DATA INFILE`.
- **Export MySQL Table to CSV** - techniques for exporting a table to CSV.

## Section 17. MySQL import & export CSV
- **User-defined Variables** - using user-defined variables in SQL statements.
- **SELECT INTO Variable** - storing query results in one or more variables with `SELECT INTO`.

> **Added note (not from source):** on the source page the headings of Sections 16 and 17 appear swapped relative
> to their contents (the CSV tutorials sit under "User-defined variables" and vice versa). The list above keeps the
> source's ordering.

## Section 18. Advanced techniques
- **Natural sorting** - natural sorting techniques with `ORDER BY`.
- **Get Row Count in MySQL** - several ways to get row counts.
- **Compare Two Tables** - finding unmatched records between two tables.
- **Find Duplicate Values** - finding duplicates in one or more columns.
- **Delete Duplicate Rows** - removing duplicates with `DELETE JOIN` or an intermediate table.
- **Copy Tables** - copying tables within or across databases using `CREATE TABLE LIKE` and `SELECT`.
- **Compare Successive Rows within the same table** - comparing consecutive rows of a table.
- **Select Random Records** - techniques for picking random rows.
- **Select The nth Highest Record** - finding the nth highest record.
- **Reset Auto Increment Values** - resetting `AUTO_INCREMENT` counters.
- **MySQL Comments** - documenting SQL with comments.
- **MySQL NULL** - working with `NULL` and helpful `NULL`-handling functions.
- **Map NULL to Meaningful Values** - replacing `NULL` with more readable values.
- **Managing Hierarchical Data in MySQL Using the Adjacency List Model** - the adjacency list model for hierarchies.
- **MySQL Interval** - date/time arithmetic with `INTERVAL`.
- **MySQL commands** - the most commonly used commands of the `mysql` client.

## Key takeaways
- The Basics section is a progressive curriculum: query, sort, filter, join, group, nest, combine, then manage
  databases, tables, constraints, types and data, finishing with CTEs, locking, globalisation and practical techniques.
