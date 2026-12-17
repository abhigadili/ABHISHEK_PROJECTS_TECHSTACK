# Getting Started with MySQL Connector/Python

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/python-mysql/getting-started-mysql-python-connector/ |
| **Category** | Python MySQL |
| **Sample database** | none |
| **MySQL version notes** | See the compatibility table (Connector/Python 8.x Innovation, 8.0, 2.x, 1.2) |

## Overview

This tutorial introduces MySQL Connector/Python, the driver that lets Python code talk to MySQL, and walks
through installing it in a virtual environment.

## Introduction to MySQL Connector/Python

- Python needs a database driver to work with MySQL. MySQL Connector/Python is the official, standardized
  driver supplied by MySQL. (The page shows a "Python MySQL" illustration here.)
- It covers nearly every MySQL feature and converts values between Python and MySQL types, for example a
  Python `datetime` and a MySQL `DATETIME`.
- It is built specifically for MySQL and understands MySQL-specific extensions such as the `LIMIT` clause.
- It can compress the data exchanged with the server (protocol compression) and connects over TCP/IP sockets,
  including SSL-secured TCP/IP connections.
- It is written purely in Python, so no MySQL client library or extra Python module beyond the standard library
  is required.

## MySQL Connector/Python versions

Python, MySQL and Connector/Python versions must match up. The source's compatibility table:

| Connector/Python Version | MySQL Server Versions | Python Versions | Connector Status |
|---|---|---|---|
| 8.x Innovation | 8.1, 8.0, 5.7, 5.6 | 3.12 (8.2.0), 3.11, 3.10, 3.9, 3.8 | General Availability |
| 8.0 | 8.0, 5.7, 5.6, 5.5 | 3.11, 3.10, 3.9, 3.8, 3.7, (3.6 before 8.0.29), (2.7 and 3.5 before 8.0.24) | General Availability |
| 2.2 (continues as 8.0) | 5.7, 5.6, 5.5 | 3.5, 3.4, 2.7 | Developer Milestone, No releases |
| 2.1 | 5.7, 5.6, 5.5 | 3.5, 3.4, 2.7, 2.6 | General Availability |
| 2.0 | 5.7, 5.6, 5.5 | 3.5, 3.4, 2.7, 2.6 | GA, final release on 2016-10-26 |
| 1.2 | 5.7, 5.6, 5.5 (5.1, 5.0, 4.1) | 3.4, 3.3, 3.2, 3.1, 2.7, 2.6 | GA, final release on 2014-08-22 |

**Version note:** Python 3.6 is supported by Connector/Python 8.0 only before 8.0.29, and Python 2.7 / 3.5 only
before 8.0.24. Python 3.12 support arrived with 8.2.0.

## Installing MySQL Connector/Python

### Prerequisites

- Root or Administrator rights for the installation.
- Python 3.x installed.
- Python must be on the system `PATH`; otherwise the installation fails.

### Installation

The package is published on pypi.org, so `pip` can install it.

1. Open Command Prompt (Windows) or a terminal (Unix-like systems).
2. Make a project directory, for example `pub`:

   ```bash
   mkdir pub
   ```

3. Move into it:

   ```bash
   cd pub
   ```

4. Create a virtual environment:

   ```bash
   python -m venv venv
   ```

5. Activate it:

   ```bash
   venv\scripts\activate
   ```

6. Install the `mysql-connector-python` package:

   ```bash
   pip install mysql-connector-python
   ```

7. Start the interactive Python interpreter:

   ```bash
   python
   ```

8. Import the connector:

   ```python
   import mysql.connector
   ```

9. Show the package help:

   ```python
   help(mysql.connector)
   ```

If output like the following appears, the package is installed correctly:

```text
Help on package mysql.connector in mysql:

NAME
    mysql.connector - MySQL Connector/Python - MySQL driver written in Python.
...
```

Leave Python by pressing Ctrl+C twice (as the source describes).

## Key takeaways

- MySQL Connector/Python is the driver to use for working with MySQL databases from Python.
- Install it with `pip install mysql-connector-python`, ideally inside a virtual environment.

## Additional explanation (not from source)

- `venv\scripts\activate` is the Windows form. On Linux/macOS the equivalent is `source venv/bin/activate`.
- In the interactive interpreter, `exit()` or Ctrl+D (Ctrl+Z then Enter on Windows) also quits Python.
