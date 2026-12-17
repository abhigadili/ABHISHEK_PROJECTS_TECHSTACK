# Python MySQL – Call Stored Procedures in Python

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/python-mysql/calling-mysql-stored-procedures-python/ |
| **Category** | Python MySQL |
| **Sample database** | pub (tables `books`, `book_author`, `authors`) |
| **MySQL version notes** | None stated in source |

## Overview

This tutorial covers running MySQL stored procedures from Python using the MySQL Connector/Python API,
both a procedure that returns a result set and one with IN/OUT parameters. It continues from "Deleting Data
from a Table".

## Before we start

Readers new to stored procedures are pointed to the site's MySQL stored procedures tutorial. Two procedures are
created for the demonstration:

- `find_all()` – lists every book together with its authors.
- `find_book_by_isbn()` – gives the title of the book with a given ISBN. (In the SQL below the procedure is
  actually named `find_by_isbn`.)

### 1) The find_all() stored procedure

Create the procedure in the `pub` database:

```sql
USE pub;

DELIMITER $$

CREATE PROCEDURE find_all()
BEGIN
	SELECT 
		title, 
		isbn, 
        CONCAT(first_name,' ',last_name) AS author
	FROM books
	INNER JOIN book_author 
		ON book_author.book_id =  books.id
	INNER JOIN authors
		ON book_author.author_id = authors.id
	ORDER BY title;
END$$

DELIMITER ;
```

Its `SELECT` joins `books`, `book_author` and `authors` with `INNER JOIN` to return each title, ISBN and the
author's full name, sorted by title.

Call it:

```sql
CALL find_all();
```

The source shows the result only as a screenshot: a list of book titles with their ISBNs and author names.

### 2) The find_by_isbn() stored procedure

This procedure looks up a book by ISBN:

```sql
DELIMITER $$

CREATE PROCEDURE find_by_isbn(
	IN p_isbn VARCHAR(13),
    OUT p_title VARCHAR(255)
)
BEGIN
	SELECT title 
    INTO p_title 
    FROM books
	WHERE isbn = p_isbn;
END$$

DELIMITER ;
```

Parameters:

- `p_isbn` – the ISBN, an IN parameter.
- `p_title` – the title, an OUT parameter.

Passing an ISBN fills the OUT parameter with the book's title:

```sql
CALL find_by_isbn('1235927658929',@title);
SELECT @title;
```

**Output:**
```text
+-------------------------------------------------+
| @title                                          |
+-------------------------------------------------+
| Debatable Land Between This World and the Next  |
+-------------------------------------------------+
1 row in set (0.00 sec)
```

## Calling stored procedures in Python

General steps:

1. Connect by creating a `MySQLConnection` object.
2. Get a cursor with the connection's `cursor()` method.
3. Run the procedure with the cursor's `callproc()` method.
4. Close the cursor and connection as usual.

### Example 1: calling `find_all()`

```python
from mysql.connector import MySQLConnection, Error
from config import read_config

def find_all_books():
    try:
        # Read database configuration from the config file
        config = read_config()

        # Establish a connection to the MySQL database
        with MySQLConnection(**config) as conn:
            # Create a cursor to execute SQL queries
            with conn.cursor() as cursor:
                # Call the stored procedure 'find_all'
                cursor.callproc('find_all')

                # Process the results of the stored procedure
                results = []
                for result in cursor.stored_results():
                    results.append(result.fetchall())

                return results

    except Error as e:
        raise e

if __name__ == '__main__':
    try:
        result = find_all_books()
        print(result)
    except Error as e:
        print(e)
```

How it works:

1. Import `MySQLConnection` and `Error` from `mysql.connector` and `read_config` from the `config` module:

   ```python
   from mysql.connector import MySQLConnection, Error
   from config import read_config
   ```

2. Define `find_all_books()`, the function that runs `find_all()`:

   ```python
   def find_all_books():
      # ...
   ```

   Inside it, `callproc('find_all')` executes the procedure. The function then loops over
   `cursor.stored_results()`, calls `fetchall()` on each result set and appends the rows to the `results` list,
   which it returns. Errors are re-raised to the caller.
3. Call the function and print what it returns:

   ```python
   if __name__ == '__main__':
       try:
           result = find_all_books()
           print(result)
       except Error as e:
           print(e)
   ```

The source does not show this program's output.

### Example 2: calling `find_by_isbn()` with arguments

```python
from mysql.connector import MySQLConnection, Error
from config import read_config

def find_book_by_isbn(isbn):
    args = (isbn, 0)
    try:
        # Read database configuration from the config file
        config = read_config()

        # Establish a connection to the MySQL database
        with MySQLConnection(**config) as conn:
            # Create a cursor to execute SQL queries
            with conn.cursor() as cursor:
                # Call the stored procedure 'find_by_isbn'
                result_args = cursor.callproc('find_by_isbn', args)
                book_title = result_args[1]
                return book_title

    except Error as e:
        print(e)
        raise e


if __name__ == '__main__':
    try:
        result = find_book_by_isbn('1236400967773')
        print(result)
    except Error as e:
        print(e)
```

**Output:**
```text
The Giant on the Hill 
```

- `callproc()` is again used, this time with an argument sequence: the ISBN plus a placeholder value (`0`) for
  the OUT parameter.
- `callproc()` hands back the arguments after the call: the first element is the ISBN and the second is the
  book title filled in by the procedure (the source describes this as "a list of tuples").
- `find_book_by_isbn()` returns that title.

## Key takeaways

- Call MySQL stored procedures from Python with the cursor's `callproc()` method.
- Read result sets produced by a procedure through `cursor.stored_results()`.
- OUT parameter values come back in the sequence returned by `callproc()`.

## Additional explanation (not from source)

- In Connector/Python, `callproc()` returns a modified copy of the input arguments as a tuple, so
  `result_args[1]` is the OUT value.
