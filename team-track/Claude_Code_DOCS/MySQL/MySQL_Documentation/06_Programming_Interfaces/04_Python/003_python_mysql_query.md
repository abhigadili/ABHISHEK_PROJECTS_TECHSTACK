# Python MySQL – Query Data from a Table in Python

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/python-mysql/python-mysql-query/ |
| **Category** | Python MySQL |
| **Sample database** | pub (table `books`) |
| **MySQL version notes** | None stated in source |

## Overview

This tutorial shows how to read rows from MySQL in Python with the MySQL Connector/Python cursor methods
`fetchone()`, `fetchmany()` and `fetchall()`. It continues from "Connecting to a MySQL Database in Python" and
reuses the `read_config()` function from that tutorial's `config.py`.

General procedure for a query:

1. Connect to the database, which gives you a `MySQLConnection` object.
2. Obtain a `MySQLCursor` from that connection.
3. Run the query with the cursor's `execute()` method.
4. Pull rows from the result set with `fetchone()`, `fetchmany()` or `fetchall()`.
5. Call `close()` on the cursor and on the connection.

## Querying data with fetchone() method

`fetchone()` gives back the next row of the result set, or `None` once no rows remain.

### Example 1: reading rows one at a time

```python
from mysql.connector import MySQLConnection, Error
from config import read_config

def query_with_fetchone(config):
    # Initialize variables for cursor and connection
    cursor = None
    conn = None

    try:
        # Establish a connection to the MySQL database using the provided configuration
        conn = MySQLConnection(**config)
        
        # Create a cursor to interact with the database
        cursor = conn.cursor()
        
        # Execute a SELECT query to retrieve all rows from the 'books' table
        cursor.execute("SELECT * FROM books")

        # Fetch the first row
        row = cursor.fetchone()

        # Loop through all rows and print them
        while row is not None:
            print(row)
            row = cursor.fetchone()

    except Error as e:
        # Print an error message if an error occurs during the execution of the query
        print(e)

    finally:
        # Close the cursor and connection in the 'finally' block to ensure it happens
        if cursor:
            cursor.close()
        if conn:
            conn.close()

if __name__ == '__main__':
    # Read the database configuration from the 'config' module
    config = read_config()
    
    # Call the function with the obtained configuration to execute the query
    query_with_fetchone(config)
```

How it works:

- A `MySQLConnection` is created from the configuration dictionary.
- A `MySQLCursor` is created from the connection.
- The cursor runs a query selecting every row of `books`.
- `fetchone()` gets the first row; the `while` loop prints the current row and fetches the next until
  `None` is returned.
- The `finally` block closes the cursor and the connection.

The source does not show the program's output.

## Querying data with fetchall() method

When the table holds a fairly small number of rows, `fetchall()` can load them all at once.

### Example 2: reading all rows at once

```python
from mysql.connector import MySQLConnection, Error
from config import read_config

def query_with_fetchall(config):
    try:
        # Establish a connection to the MySQL database using the provided configuration
        conn = MySQLConnection(**config)
        
        # Create a cursor to interact with the database
        cursor = conn.cursor()
        
        # Execute a SELECT query to retrieve all rows from the 'books' table
        cursor.execute("SELECT * FROM books")
        
        # Fetch all rows from the result set
        rows = cursor.fetchall()

        # Print the total number of rows returned by the query
        print('Total Row(s):', cursor.rowcount)
        
        # Loop through all rows and print them
        for row in rows:
            print(row)

    except Error as e:
        # Print an error message if an error occurs during the execution of the query
        print(e)

    finally:
        # Close the cursor and connection in the 'finally' block to ensure it happens
        cursor.close()
        conn.close()

if __name__ == '__main__':
    # Read the database configuration from the 'config' module
    config = read_config()
    
    # Call the function with the obtained configuration to execute the query
    query_with_fetchall(config)
```

- The structure matches Example 1; only the fetching step differs.
- Since every row is now in memory, the cursor's `rowcount` property reports how many rows were returned.

## Querying data with fetchmany() method

- For big tables, fetching the entire result set takes a long time, and `fetchall()` needs enough memory to
  hold all of it.
- `fetchmany()` returns the next *n* rows of the result set, letting you trade off retrieval time against memory.

### Example 3: reading rows in batches of 10

The complete program:

```python
from mysql.connector import MySQLConnection, Error
from config import read_config

def iter_row(cursor, size=10):
    # Infinite loop to fetch rows in chunks of 'size' from the result set
    while True:
        rows = cursor.fetchmany(size)
        # Break the loop if there are no more rows to fetch
        if not rows:
            break

        # Yield each row in the fetched chunk
        for row in rows:
            yield row

def query_with_fetchmany(config):
    # Initialize variables for connection and cursor
    conn = None
    cursor = None

    try:
        # Establish a connection to the MySQL database using the provided configuration
        conn = MySQLConnection(**config)
        
        # Create a cursor to interact with the database
        cursor = conn.cursor()

        # Execute a SELECT query to retrieve all rows from the 'books' table
        cursor.execute("SELECT * FROM books")

        # Iterate over rows using the custom iterator function 'iter_row'
        for row in iter_row(cursor, 10):
            print(row)

    except Error as e:
        # Print an error message if an error occurs during the execution of the query
        print(e)

    finally:
        # Close the cursor and connection in the 'finally' block to ensure it happens
        if cursor:
            cursor.close()
        
        if conn:
            conn.close()

if __name__ =='__main__' :
    # Read the database configuration from the 'config' module
    config = read_config()
    
    # Call the function with the obtained configuration to execute the query
    query_with_fetchmany(config)
```

The source then repeats the program in three pieces; the pieces are identical to the code above, so they are
summarised here instead of repeated:

1. `iter_row()` is a generator that splits the work into successive `fetchmany(size)` calls, stops when an
   empty batch comes back, and yields the rows of each batch one by one.
2. `query_with_fetchmany()` runs `SELECT * FROM books` and loops over `iter_row(cursor, 10)`, so rows are
   retrieved ten at a time, then closes the cursor and connection in `finally`.
3. The `if __name__ =='__main__':` block reads the configuration and calls `query_with_fetchmany(config)`.

## Key takeaways

- `fetchone()` returns a single row from the result set.
- `fetchmany()` returns a chosen number of rows from the result set.
- `fetchall()` returns every remaining row of the result set.

## Additional explanation (not from source)

- In Example 2, if `MySQLConnection(**config)` itself fails, `cursor` and `conn` are never assigned and the
  `finally` block raises a `NameError`; initialising both to `None` and checking them first (as in Examples 1
  and 3) avoids this.
- Each row is returned as a tuple by default; `conn.cursor(dictionary=True)` returns rows as dictionaries.
