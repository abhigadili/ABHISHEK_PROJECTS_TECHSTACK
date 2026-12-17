# MySQL Full-Text Index

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-full-text-search/mysql-full-text-index/ |
| **Category** | MySQL Full-Text Search |
| **Sample database** | none (own demo table `posts`) |
| **MySQL version notes** | InnoDB full-text indexes available from MySQL 5.6 |

## Overview
A full-text index (index type `FULLTEXT`) makes text searching efficient. This tutorial covers every way to
create one, how to remove it, and a complete end-to-end search example.

## Introduction to the MySQL full-text index
- `FULLTEXT` indexes are supported on InnoDB and MyISAM tables, for `CHAR`, `VARCHAR` and `TEXT` columns.
- **Version note:** InnoDB tables support full-text indexes only from MySQL 5.6 onwards.
- You can define one in `CREATE TABLE`, or add it later with `ALTER TABLE` or `CREATE FULLTEXT INDEX`.
- Columns in a full-text index are searched with the `MATCH()` and `AGAINST()` functions.

## Creating a full-text index in CREATE TABLE
List the columns, comma-separated, inside `FULLTEXT(...)`:

```sql
CREATE TABLE tbl_name(
   column1 constaint, 
   column2 constaint, 
   ...,
   FULLTEXT(column1, column2)
);
```
("constaint" is the source's spelling of *constraint* in this template.)

### Example 1: `posts` table with a full-text index on `title` and `body`
```sql
CREATE TABLE posts (
  id INT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  body TEXT,

  FULLTEXT KEY (title, body)
);
```

## Adding a full-text index with ALTER TABLE
```sql
ALTER TABLE tbl_name
ADD FULLTEXT(column1, column2,…);
```

- Put the table name after `ALTER TABLE`.
- Use `ADD FULLTEXT` with the column(s) to index.

### Example 2: Create the table, then add the index
If `posts` already exists from the previous example, drop it first with `DROP TABLE`.

```sql
CREATE TABLE posts (
  id INT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  body TEXT
);
```

```sql
ALTER TABLE posts
ADD FULLTEXT(title, body);
```

## Adding a full-text index with CREATE FULLTEXT INDEX
```sql
CREATE FULLTEXT INDEX index_name
ON tbl_name(column1, column2,...);
```

### Example 3: Named full-text index `idx_fts`
```sql
CREATE FULLTEXT INDEX idx_fts
ON posts(title, body);
```

## Removing a full-text index
Use `ALTER TABLE ... DROP INDEX`:

```sql
ALTER TABLE tbl_name
DROP INDEX index_name;
```

### Example 4: Drop `idx_fts`
```sql
ALTER TABLE posts
DROP INDEX idx_fts;
```

## A complete MySQL full-text index example

### Example 5: Create, load and search
Create the table with a full-text index on `body` and `title`:

```sql
CREATE TABLE posts (
  id INT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  body TEXT,
  FULLTEXT KEY (body, title)
);
```

Insert sample rows:

```sql
INSERT INTO posts (title, body) VALUES
('Introduction to MySQL', 'MySQL is an open-source relational database management system.'),
('MySQL Data Types', 'MySQL supports various data types, including INT, VARCHAR, and TEXT.'),
('MySQL Indexing', 'Proper indexing is crucial for optimizing MySQL query performance.'),
('MySQL Joins', 'Learn about different types of joins in MySQL, such as INNER JOIN and LEFT JOIN.'),
('MySQL Security Best Practices', 'Secure your MySQL database by following recommended security practices.'),
('MySQL Backup and Restore', 'Regularly backup your MySQL database to prevent data loss.'),
('MySQL Stored Procedures', 'Create reusable SQL code with MySQL stored procedures.'),
('MySQL Transactions', 'Ensure data consistency and integrity using MySQL transactions.'),
('MySQL Performance Tuning', 'Optimize the performance of your MySQL database for better efficiency.'),
('MySQL Tools and Utilities', 'Explore tools like MySQL Workbench for managing and interacting with MySQL databases.');
```

Search for posts containing the word `database`:

```sql
SELECT 
  id, 
  title, 
  body 
FROM 
  posts 
WHERE 
  MATCH (title, body) AGAINST (
    'database' IN NATURAL LANGUAGE MODE
  );
```
**Output:**
```text
+----+-------------------------------+-------------------------------------------------------------------------+
| id | title                         | body                                                                    |
+----+-------------------------------+-------------------------------------------------------------------------+
|  1 | Introduction to MySQL         | MySQL is an open-source relational database management system.          |
|  5 | MySQL Security Best Practices | Secure your MySQL database by following recommended security practices. |
|  6 | MySQL Backup and Restore      | Regularly backup your MySQL database to prevent data loss.              |
|  9 | MySQL Performance Tuning      | Optimize the performance of your MySQL database for better efficiency.  |
+----+-------------------------------+-------------------------------------------------------------------------+
4 rows in set (0.01 sec)
```
Note that row 10 ("databases") is not returned: the search matches the whole word `database`.

## Key takeaways
- Declare `FULLTEXT(...)` in `CREATE TABLE` to create a full-text index on one or more columns.
- `ALTER TABLE ... ADD FULLTEXT` adds one to an existing table.
- `CREATE FULLTEXT INDEX` also adds one to an existing table, with a chosen name.
- `ALTER TABLE ... DROP INDEX` removes a `FULLTEXT` index.

## Additional explanation (not from source)
- The column list in `MATCH()` must match the column set of a `FULLTEXT` index exactly (order aside);
  otherwise MySQL reports that it can't find a matching full-text index.
