# Python MySQL – Connect to a MySQL Database in Python

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/python-mysql/python-connecting-mysql-databases/ |
| **Category** | Python MySQL |
| **Sample database** | pub (tables `authors`, `book_author`, `books`) |
| **MySQL version notes** | None stated in source |

## Overview

This tutorial explains how to open a connection to MySQL from Python with the MySQL Connector/Python API,
first with hard-coded settings and then with settings read from a configuration file. It continues from
"Getting Started with MySQL Python Connector".

## Setting up a sample database

1. Download the `pub` sample database (the page offers a "Download the Pub Sample Database" link), unzip it and
   place the script somewhere such as `C:\temp\pub.sql`.
2. Open Command Prompt or a terminal and log in with the mysql client:

   ```bash
   mysql -u root -p
   ```

   Type the `root` password when asked:

   ```text
   Enter password: ********
   ```

3. Run the script with the `SOURCE` command; it creates the `pub` database and its tables:

   ```sql
   SOURCE c:\temp\pub.sql
   ```

4. Make `pub` the current database:

   ```sql
   USE pub;
   ```

5. List its tables:

   ```sql
   SHOW TABLES;
   ```

   **Output:**
   ```text
   +---------------+
   | Tables_in_pub |
   +---------------+
   | authors       |
   | book_author   |
   | books         |
   +---------------+
   3 rows in set (0.01 sec)
   ```

6. Leave the mysql client:

   ```sql
   exit
   ```

## Connecting to the MySQL database

### Example 1: `connect.py` with inline connection settings

Create `connect.py` in the project directory:

```python
import mysql.connector

# Initialize a variable to hold the database connection
conn = None

try:
    # Attempt to establish a connection to the MySQL database
    conn = mysql.connector.connect(host='localhost', 
                                   port=3306,
                                   database='pub',
                                   user='<user>',
                                   password='<password>')
    
    # Check if the connection is successfully established
    if conn.is_connected():
        print('Connected to MySQL database')

except mysql.connector.Error as e:
    # Print an error message if a connection error occurs
    print(e)

finally:
    # Close the database connection in the 'finally' block to ensure it happens
    if conn is not None and conn.is_connected():
        conn.close()
```

Walk-through:

1. Import the connector module:

   ```python
   import mysql.connector
   ```

2. Start with `conn` set to `None`:

   ```python
   conn = None
   ```

3. Call `connect()` with the server details:

   ```python
   conn = mysql.connector.connect(host='localhost', 
                                   port=3306,
                                   database='pub',
                                   user='<root>',
                                   password='<password>')
   ```

   `connect()` takes the host, port, database name, user and password. Substitute your own connection
   details, in particular a real user name and password.
4. Confirm the connection and print a message when it succeeded:

   ```python
   if conn.is_connected():
       print('Connected to MySQL database')
   ```

5. If connecting raises an error, the `except` block prints it:

   ```python
   print(e)
   ```

6. In the `finally` block, close the connection if it is open:

   ```python
   if conn is not None and conn.is_connected():
           conn.close()
   ```

### Executing the connect.py module

1. Open Command Prompt or a terminal.
2. Change to the project directory:

   ```bash
   cd pub
   ```

3. Activate the virtual environment:

   ```bash
   /venv/scripts/activate 
   ```

4. Run the module:

   ```bash
   python connect.py
   ```

**Output:**
```text
Connected to MySQL database
```

The message confirms the connection to the MySQL server worked.

Placing connection settings, and especially the password, directly in source code is poor practice. The next
section moves them into a separate configuration file.

## Using a configuration file

### Example 2: the `app.ini` file

Create `app.ini` in the project directory with a `[mysql]` section:

```ini
[mysql]
host = localhost
port = 3306
database = pub
user = <user>
password = <password>
```

### Example 3: `config.py` that reads the settings

This module parses `app.ini` and returns the chosen section as a dictionary:

```python
from configparser import ConfigParser

def read_config(filename='app.ini', section='mysql'):    
    # Create a ConfigParser object to handle INI file parsing
    config = ConfigParser()
    
    # Read the specified INI configuration file
    config.read(filename)

    # Initialize an empty dictionary to store configuration data
    data = {}

    # Check if the specified section exists in the INI file
    if config.has_section(section):
        # Retrieve all key-value pairs within the specified section
        items = config.items(section)

        # Populate the data dictionary with the key-value pairs
        for item in items:
            data[item[0]] = item[1]
    else:
        # Raise an exception if the specified section is not found
        raise Exception(f'{section} section not found in the {filename} file')

    # Return the populated data dictionary
    return data

if __name__ == '__main__':
    # Read the configuration from the default section ('mysql') in the 'app.ini' file
    config = read_config()

    # Display the obtained configuration
    print(config)
```

- `ConfigParser` loads the INI file.
- If the requested section exists, each key/value pair is copied into `data`; if not, an exception names the
  missing section and file.
- Run directly, the module prints the resulting dictionary.

### Example 4: `connect.py` rewritten to use `config.py`

```python
from mysql.connector import MySQLConnection, Error
from config import read_config


def connect(config):
    """ Connect to MySQL database """
    conn = None
    try:
        print('Connecting to MySQL database...')
        conn = MySQLConnection(**config)

        if conn.is_connected():
            print('Connection is established.')
        else:
            print('Connection is failed.')
    except Error as error:
        print(error)
    finally:
        if conn is not None and conn.is_connected():
            conn.close()
            print('Connection is closed.')


if __name__ == '__main__':
    config = read_config()
    connect(config)
```

- The configuration dictionary is unpacked into the `MySQLConnection` constructor with `**config`.
- Status messages are printed on connecting, on success or failure, and on closing.

Run it (with the virtual environment activated first):

```bash
python connect.py
```

The source does not show the output of this version.

## Key takeaways

- Connect to MySQL with either the `mysql.connector.connect()` function or the `MySQLConnection` class.
- Keep credentials out of code by reading them from a configuration file such as `app.ini`.

## Additional explanation (not from source)

- Based on the `print()` calls, a successful run of Example 4 would print `Connecting to MySQL database...`,
  `Connection is established.` and `Connection is closed.`
- `ConfigParser` returns every value as a string, so `port` arrives as `'3306'`; Connector/Python accepts this.
