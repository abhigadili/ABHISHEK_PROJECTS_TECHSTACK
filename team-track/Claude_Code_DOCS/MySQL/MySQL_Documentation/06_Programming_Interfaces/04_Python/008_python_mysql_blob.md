# Python MySQL – Read & Update BLOB in MySQL Database

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/python-mysql/python-mysql-blob/ |
| **Category** | Python MySQL |
| **Sample database** | pub (table `authors`, BLOB column `photo`) |
| **MySQL version notes** | None stated in source |

## Overview

This tutorial demonstrates writing an image file into a MySQL `BLOB` column and reading it back out to a file
with MySQL Connector/Python. It continues from "Calling Stored Procedures in Python".

The `pub` database's `authors` table has a `photo` column of type `BLOB`; the example loads an image into it.

## Updating BLOB data in Python

### Example 1: storing an image in `authors.photo`

The full program reads a file and writes its bytes into the database:

```python
from mysql.connector import MySQLConnection, Error
from config import read_config


def read_file(filename):
    with open(filename, 'rb') as f:
        photo = f.read()
        return photo


def update_blob(author_id, filename):
    # Read file data
    data = read_file(filename)

    # Prepare update query and data
    query = "UPDATE authors " \
            "SET photo = %s " \
            "WHERE id  = %s"

    args = (data, author_id)

    config = read_config()

    try:
        # Establish a connection to the MySQL database
        with MySQLConnection(**config) as conn:
            # Create a cursor to execute SQL queries
            with conn.cursor() as cursor:
                # Execute the update query with the provided arguments
                cursor.execute(query, args)
                # Commit the changes to the database
                conn.commit()

    except Error as e:
        print(e)

if __name__ == '__main__':
    try:
        author_id = 3  
        filename = 'images/francis_tugwell.png' 
        update_blob(author_id, filename)
    except Error as e:
        print(e)
```

How it works (the source repeats each function separately; the code is identical to the listing above):

1. `read_file()` opens the file in binary read mode (`'rb'`) and returns its contents:

   ```python
   def read_file(filename):
       with open(filename, 'rb') as f:
           photo = f.read()
           return photo
   ```

2. `update_blob()` sets the photo of the author identified by `author_id`:
   - It calls `read_file()` to get the binary data.
   - It builds an `UPDATE` statement for the `photo` column; `args` is a tuple of the file data and
     `author_id`, passed to `execute()` together with `query`.
   - In the `try...except` block it connects, creates a cursor, executes the statement with `args`, and calls the
     connection's `commit()` so the change is permanent.
   - The source says the cursor and connection are closed in a `finally` block; in this code the `with`
     statements perform that cleanup.
3. The `__main__` block loads `images/francis_tugwell.png` from the project's `images` folder into author 3's
   photo:

   ```python
   if __name__ == '__main__':
       try:
           author_id = 3  
           filename = 'images/francis_tugwell.png' 
           update_blob(author_id, filename)
       except Error as e:
           print(e)
   ```

The source page offers the `francis_tugwell.png` image (shown as a picture) for download into the `images`
directory.

## Reading BLOB data in Python

### Example 2: writing `authors.photo` to a file

```python
from mysql.connector import MySQLConnection, Error
from config import read_config

def write_file(data, filename):
    with open(filename, 'wb') as f:
        f.write(data)

def read_blob(author_id, filename):
    # Select the 'photo' column of a specific author
    query = "SELECT photo FROM authors WHERE id = %s"

    # Read database configuration
    config = read_config()

    try:
        # Establish a connection to the MySQL database
        with MySQLConnection(**config) as conn:
            # Create a cursor to execute SQL queries
            with conn.cursor() as cursor:
                # Execute the query to retrieve the blob data
                cursor.execute(query, (author_id,))
                
                # Fetch the blob data from the result set
                photo = cursor.fetchone()[0]

                # Write the blob data into a file
                write_file(photo, filename)

    except Error as e:
        print(e)        

if __name__ == '__main__':
    try:
        author_id = 3
        filename = 'images/3.png'
        read_blob(author_id, filename)
    except Error as e:
        print(e)        
```

How it works (again, the source's separate snippets match the listing above):

1. `write_file()` opens the target file in binary write mode (`'wb'`) and writes the bytes:

   ```python
   def write_file(data, filename):
       with open(filename, 'wb') as f:
           f.write(data)
   ```

2. `read_blob()` selects the `photo` value for the author, takes the first column of the single fetched row
   (`cursor.fetchone()[0]`) and passes it to `write_file()` with the requested file name.
3. The `__main__` block reads author 3's photo and saves it as `images/3.png`.

If a picture appears in the project's `images` directory after running the program, the BLOB was read from the
database successfully.

## Key takeaways

- Write BLOB data by reading a file in binary mode and passing the bytes as a parameter to an `UPDATE`, then
  committing.
- Read BLOB data by selecting the column, fetching the value and writing it to a file in binary mode.

## Additional explanation (not from source)

- A plain `BLOB` holds at most 64 KB; larger images need `MEDIUMBLOB` or `LONGBLOB`.
- If the author ID does not exist, `fetchone()` returns `None` and `[0]` raises a `TypeError`, which the
  `except Error` handler does not catch.
