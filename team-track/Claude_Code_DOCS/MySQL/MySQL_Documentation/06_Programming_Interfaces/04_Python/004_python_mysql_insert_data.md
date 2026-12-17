# Python MySQL – Insert Data Into a Table

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/python-mysql/python-mysql-insert-data/ |
| **Category** | Python MySQL |
| **Sample database** | pub (table `books`) |
| **MySQL version notes** | None stated in source |

## Overview

This tutorial covers inserting rows into a MySQL table with MySQL Connector/Python, one row at a time or
several in a single call. It continues from "Querying Data from a Table in Python".

Steps for inserting:

1. Connect to the server by creating a `MySQLConnection` object.
2. Get a `MySQLCursor` from the connection.
3. Run the `INSERT` statement.
4. Close the connection.

## Insert one row into a table

### Example 1: `insert_book()`

```python
from mysql.connector import MySQLConnection, Error
from config import read_config

def insert_book(title, isbn):
    query = "INSERT INTO books(title,isbn) " \
            "VALUES(%s,%s)"

    args = (title, isbn)
    book_id = None
    try:
        config = read_config()
        with MySQLConnection(**config) as conn:
            with conn.cursor() as cursor:
                cursor.execute(query, args)
                book_id =  cursor.lastrowid
            conn.commit()
        return book_id
    except Error as error:
        print(error)

if __name__ == '__main__':
    insert_book('A Sudden Light', '9781439187036')
```

How it works:

1. Import `MySQLConnection` and `Error` from `mysql.connector`, plus `read_config` from the project's own
   `config` module:

   ```python
   from mysql.connector import MySQLConnection, Error
   from config import read_config
   ```

2. Define `insert_book()` with `title` and `isbn` parameters, and build the parameterised `INSERT` statement and
   its argument tuple:

   ```python
   def insert_book(title, isbn):
       query = "INSERT INTO books(title,isbn) " \
               "VALUES(%s,%s)"
       args = (title, isbn)
   ```

3. Open the connection and a cursor with `with` statements; `**config` passes the dictionary entries as keyword
   arguments:

   ```python
       try:
           config = read_config()
           with MySQLConnection(**config) as conn:
               with conn.cursor() as cursor:
   ```

4. Execute the statement with the arguments and read the new row's ID from `lastrowid`:

   ```python
                   cursor.execute(query, args)
                   book_id =  cursor.lastrowid
   ```

5. Make the change permanent with `commit()`:

   ```python
               conn.commit()
   ```

6. Print any error raised along the way:

   ```python
       except Error as error:
           print(error)
   ```

   The `with` statements close the cursor and connection automatically, even when an exception occurs.
7. Finally, call the function to add a book:

   ```python
   if __name__ == '__main__':
       insert_book('A Sudden Light', '9781439187036')
   ```

## Insert multiple rows into a table

In SQL, a single `INSERT` can add several rows:

```sql
INSERT INTO books(title,isbn)
VALUES('Harry Potter And The Order Of The Phoenix', '9780439358071'),
       ('Gone with the Wind', '9780446675536'),
       ('Pride and Prejudice (Modern Library Classics)', '9780679783268');
```

From Python, the cursor's `executemany()` method does the equivalent.

### Example 2: `insert_books()`

```python
from mysql.connector import MySQLConnection, Error
from config import read_config

def insert_books(books):
    query = "INSERT INTO books(title,isbn) " \
            "VALUES(%s,%s)"
    try:
        config = read_config()
        with MySQLConnection(**config) as conn:
            with conn.cursor() as cursor:
                cursor.executemany(query, books)
            conn.commit()
    except Error as error:
        print(error)

if __name__ == '__main__':
    books = [('Harry Potter And The Order Of The Phoenix', '9780439358071'),
             ('Gone with the Wind', '9780446675536'),
             ('Pride and Prejudice (Modern Library Classics)', '9780679783268')]
    insert_books(books)
```

- The flow is the same as Example 1, except `executemany()` replaces `execute()`.
- The function receives a list of tuples, each holding a title and an ISBN.
- Connector/Python rewrites the `INSERT` into a single statement carrying multiple value lists.

## Key takeaways

- `execute()` runs an `INSERT` that adds one row.
- `executemany()` runs an `INSERT` that adds many rows (the source's summary spells it `executeMany()`; the
  actual method name is `executemany()`).
- Call `commit()` on the connection so the inserted rows are saved.

## Additional explanation (not from source)

- `%s` placeholders let the driver escape values safely; never build SQL by concatenating user input.
