# Python MySQL – Delete Data from a Table

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/python-mysql/python-mysql-delete-data/ |
| **Category** | Python MySQL |
| **Sample database** | pub (table `books`) |
| **MySQL version notes** | None stated in source |

## Overview

This tutorial shows how a Python program removes rows from a MySQL table with MySQL Connector/Python. It
continues from "Updating Data in a Table".

Steps for a delete:

1. Connect to the database by creating a `MySQLConnection` object.
2. Create a cursor from the connection.
3. Run the `DELETE` with the cursor's `execute()` method.
4. Save the change with the connection's `commit()` method.
5. Close the cursor and the connection with their `close()` methods.

## Deleting program

### Example 1: `delete_book()` removes a book by ID

```python
from mysql.connector import MySQLConnection, Error
from config import read_config

def delete_book(book_id):
    # read database configuration
    config = read_config()

    # prepare query and data
    query = "DELETE FROM books WHERE id = %s"

    data = (book_id, ) 

    affected_rows = 0  # Initialize the variable to store the number of affected rows

    try:
        # connect to the database
        with MySQLConnection(**config) as conn:
            # update book title
            with conn.cursor() as cursor:
                cursor.execute(query, data)

                # get the number of affected rows
                affected_rows = cursor.rowcount

            # accept the changes
            conn.commit()

    except Error as error:
        print(error)

    return affected_rows  # Return the number of affected rows

if __name__ == '__main__':
    affected_rows = delete_book(37)
    print(f'Number of affected rows: {affected_rows}')
```

How it works:

1. Import `MySQLConnection` and `Error` from `mysql.connector` and `read_config` from the project's `config`
   module:

   ```python
   from mysql.connector import MySQLConnection, Error
   from config import read_config
   ```

2. Define `delete_book(book_id)`. It loads the settings and prepares the `DELETE` statement and its one-element
   data tuple (note the trailing comma in `(book_id, )`):

   ```python
   def delete_book(book_id):
       # read database configuration
       config = read_config()

       # prepare query and data
       query = "DELETE FROM books WHERE id = %s"

       data = (book_id, ) 
   ```

3. Open the connection and cursor with nested `with` statements, run the delete, keep `cursor.rowcount` as
   the number of affected rows, and commit:

   ```python
   affected_rows = 0  # Initialize the variable to store the number of affected rows

       try:
           # connect to the database
           with MySQLConnection(**config) as conn:
               # update book title
               with conn.cursor() as cursor:
                   cursor.execute(query, data)

                   # get the number of affected rows
                   affected_rows = cursor.rowcount

               # accept the changes
               conn.commit()
   ```

   (The `# update book title` comment is carried over from the update tutorial; the code performs a delete.)
4. Print any error raised during the delete:

   ```python
       except Error as error:
           print(error)
   ```

5. Return the affected-row count:

   ```python
   return affected_rows  # Return the number of affected rows
   ```

6. Call the function to delete book 37:

   ```python
   if __name__ == '__main__':
       affected_rows = delete_book(37)
       print(f'Number of affected rows: {affected_rows}')
   ```

The source does not show the program's output.

## Key takeaways

- Run a `DELETE` with a cursor's `execute()` method, then call the connection's `commit()` so the removal is
  saved.

## Additional explanation (not from source)

- If the ID does not exist, nothing is deleted and `rowcount` is 0, which the function returns.
