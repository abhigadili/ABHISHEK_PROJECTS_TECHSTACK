# PHP MySQL: Connecting to MySQL Database

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/php-mysql/php-connecting-to-mysql-database/ |
| **Category** | PHP MySQL Tutorial |
| **Sample database** | own demo database `todo` |
| **MySQL version notes** | None stated in source |

## Overview
This tutorial shows how to open a connection from PHP to a MySQL server by creating a `PDO` object.

To connect you need:
- **DSN (data source name)** - the server address, as an IP or host name such as `127.0.0.1` or `localhost`.
- **Database name** - the database to connect to.
- **Username and password** - credentials of a MySQL user that has enough privileges on that database.

The tutorial uses a local server (`localhost`), the `todo` database and the `root` account with a password.

## Creating a sample database
1. Open a Command Prompt (Windows) or Terminal (Unix-like) and log in with the mysql client:
   ```bash
   mysql -u root -p
   ```
2. Create the `todo` database:
   ```sql
   CREATE DATABASE todo;
   ```
3. Leave the mysql client:
   ```sql
   exit
   ```

## Connecting to a MySQL server

### Example 1: config.php - connection parameters
```php
<?php

$host = 'localhost';
$dbname = 'todo';
$username = '<user>';
$password = '<password>';
```
Replace the placeholder username and password with real ones.

### Example 2: connect.php - opening the connection
```php
<?php
require_once 'config.php';

try {
    $conn = new PDO("mysql:host=$host;dbname=$dbname", $username, $password);
    echo "Connected to $dbname at $host successfully.";
} catch (PDOException $pe) {
    die("Could not connect to the database $dbname :" . $pe->getMessage());
}
```

How it works:
- `require_once` pulls in the variables from `config.php`:
  ```php
  require_once 'config.php';
  ```
- A new `PDO` object is created with those settings, which opens the connection:
  ```php
  $conn = new PDO("mysql:host=$host;dbname=$dbname", $username, $password);
  ```
- On success, a confirmation message is printed:
  ```php
   echo "Connected to $dbname at $host successfully.";
  ```
- On failure, the message from the `PDOException` is shown and the script stops:
  ```php
  die("Could not connect to the database $dbname :" . $pe->getMessage());
  ```
- The `try...catch` block catches and handles any exception raised during the connection.

### Running the script
Open `connect.php` in a browser, for example:
```text
http://localhost/phppdo/connect.php
```
**Output:**
```text
Connected to todo at localhost successfully.
```

### Closing the connection
PHP closes the connection automatically when the script finishes. To close it explicitly, set the PDO object
to `null`:
```php
$conn = null;
```

## Key takeaways
- Create a `PDO` instance with a DSN, username and password to connect to MySQL from PHP.
- Wrap the connection in `try...catch` to handle `PDOException`.
- Set the PDO variable to `null` to close the connection early.
