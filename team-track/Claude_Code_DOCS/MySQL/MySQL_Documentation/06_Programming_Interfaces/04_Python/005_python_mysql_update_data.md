# Python MySQL – Update Data in a Table

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/python-mysql/python-mysql-update-data/ |
| **Category** | Python MySQL |
| **Sample database** | pub (table `books`) |
| **MySQL version notes** | None stated in source |

## Overview

This tutorial explains how to change existing rows in a MySQL table from Python with MySQL Connector/Python.
It continues from "Inserting Data Into a Table".

Steps for an update:

1. Connect to the server by creating a `MySQLConnection` object.
2. Create a `MySQLCursor` from the connection.
3. Run the statement with the cursor's `execute()` method.
4. Call `commit()` on the connection afterwards so the change is saved.
5. Close the cursor and the connection.

## Example 1: the `update_book()` program (`update.py`)

The function changes the `title` of the book with a given `book_id`:

```python
from mysql.connector import MySQLConnection, Error
from config import read_config

def update_book(book_id, title):
    # read database configuration
    config = read_config()

    # prepare query and data
    query = """ UPDATE books
                SET title = %s
                WHERE id = %s """

    data = (title, book_id)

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
    affected_rows = update_book(37, 'The Giant on the Hill *** TEST ***')
    print(f'Number of affected rows: {affected_rows}')
```

How it works:

1. Import the `MySQLConnection` and `Error` classes from `mysql.connector` and the `read_config` function from the
   project's own `config` module:

   ```python
   from mysql.connector import MySQLConnection, Error
   from config import read_config
   ```

2. Define `update_book(book_id, title)`. It loads the database settings and prepares a parameterised `UPDATE`
   plus the data tuple:

   ```python
   def update_book(book_id, title):
       # read database configuration
       config = read_config()

       # prepare query and data
       query = """ UPDATE books
                   SET title = %s
                   WHERE id = %s """

       data = (title, book_id)
   ```

3. Open the connection and cursor with nested `with` statements, execute the update, record
   `cursor.rowcount` as the number of affected rows, and commit:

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

4. Print any error raised during the update:

   ```python
       except Error as error:
           print(error)
   ```

5. Return the affected-row count:

   ```python
   return affected_rows  # Return the number of affected rows
   ```

6. Call the function to retitle book 37:

   ```python
   if __name__ == '__main__':
       affected_rows = update_book(37, 'The Giant on the Hill *** TEST ***')
       print(f'Number of affected rows: {affected_rows}')
   ```

## Running the update

1. In Command Prompt or a terminal, log in with the mysql client:

   ```bash
   mysql -u root -p
   ```

2. Select the `pub` database:

   ```sql
   USE pub;
   ```

3. Look at book 37 before the change:

   ```sql
   SELECT * FROM books
   WHERE id = 37;
   ```

   **Output:**
   ```text
   +----+------------------------+---------------+
   | id | title                  | isbn          |
   +----+------------------------+---------------+
   | 37 | The Giant on the Hill  | 1235644620578 |
   +----+------------------------+---------------+
   1 row in set (0.01 sec)
   ```

4. In a second terminal (with the virtual environment activated if you use one), run the program:

   ```bash
   python update.py
   ```

   **Output:**
   ```text
   Number of affected rows: 1
   ```

5. Back in the mysql session, query book 37 again:

   ```sql
   SELECT * FROM books
   WHERE id = 37;
   ```

   **Output:**
   ```text
   +----+------------------------------------+---------------+
   | id | title                              | isbn          |
   +----+------------------------------------+---------------+
   | 37 | The Giant on the Hill *** TEST *** | 1235644620578 |
   +----+------------------------------------+---------------+
   1 row in set (0.00 sec)
   ```

The new title confirms that `update.py` changed book 37.

## Key takeaways

- Run an `UPDATE` with the cursor's `execute()` method, then call the connection's `commit()` to save the change.
- `cursor.rowcount` tells you how many rows the update affected.

## Additional explanation (not from source)

- If the new value equals the old one, MySQL reports 0 affected rows by default, because nothing actually changed.
