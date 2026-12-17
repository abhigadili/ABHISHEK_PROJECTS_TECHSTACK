# MySQL TRUNCATE TABLE

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-basics/mysql-truncate-table/ |
| **Category** | MySQL Basics › Working with tables |
| **Sample database** | own demo table `books` |
| **MySQL version notes** | None stated in source |

## Overview
`TRUNCATE TABLE` empties a table, deleting every row in it. This tutorial covers its syntax, its behaviour compared
with `DELETE`, and a short demonstration.

## TRUNCATE TABLE syntax

```sql
TRUNCATE [TABLE] table_name;
```

- Put the name of the table to empty after the keywords.
- `TABLE` is optional, but writing it is recommended so the statement is not confused with the `TRUNCATE()` function.

## Behaviour
- The statement fails if any `FOREIGN KEY` constraint in another table references the table being truncated.
- Truncation causes an implicit commit, so you cannot roll it back.
- `DELETE` triggers on the table are not fired.
- If the table has an `AUTO_INCREMENT` column, its counter goes back to the starting value.
- The reported row count is 0, unlike `DELETE`; this number means "no information", not "nothing deleted".

Functionally it does the same as a `DELETE` without a `WHERE` clause:

```sql
DELETE FROM table_name;
```

or as dropping and recreating the table:

```sql
DROP TABLE table_name;

CREATE TABLE table_name (
  /* ... */
);
```

It is faster than `DELETE` because it drops and recreates the table rather than removing rows one at a time.

## TRUNCATE TABLE example

### Example: Emptying a table with 10,000 rows
Create a demo table `books`:

```sql
CREATE TABLE books (
    id INT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(255) NOT NULL
)  ENGINE=INNODB;
```

Create a stored procedure that inserts dummy rows:

```sql
DELIMITER $$
CREATE PROCEDURE load_book_data(IN num INT(4))
BEGIN
	DECLARE counter INT(4) DEFAULT 0;
	DECLARE book_title VARCHAR(255) DEFAULT '';

	WHILE counter < num DO
	  SET book_title = CONCAT('Book title #',counter);
	  SET counter = counter + 1;

	  INSERT INTO books(title)
	  VALUES(book_title);
	END WHILE;
END$$

DELIMITER ;
```

Load 10,000 rows (this takes some time):

```sql
CALL load_book_data(10000);
```

Look at the data:

```sql
SELECT * FROM books;
```

Delete all rows:

```sql
TRUNCATE TABLE books;
```

The source suggests comparing how long this takes against an equivalent `DELETE` statement.

## Key takeaways
- `TRUNCATE TABLE` removes all rows from a table efficiently.
- It resets the `AUTO_INCREMENT` counter.

## Additional explanation (not from source)
- Display widths such as `INT(4)` are deprecated in MySQL 8.0.17+ and produce a warning; they do not limit values.
