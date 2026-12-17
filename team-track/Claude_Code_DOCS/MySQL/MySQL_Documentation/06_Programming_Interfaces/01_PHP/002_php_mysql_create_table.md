# PHP MySQL: Create A New Table

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/php-mysql/php-mysql-create-table/ |
| **Category** | PHP MySQL Tutorial |
| **Sample database** | own demo database `todo`, table `tasks` |
| **MySQL version notes** | None stated in source |

## Overview
This tutorial creates a table in MySQL from PHP with the PDO API. The procedure is:
1. Connect to the MySQL server.
2. Run a `CREATE TABLE` statement.

## Creating a table
The target table is `tasks` in the `todo` database:
```sql
CREATE TABLE IF NOT EXISTS tasks (
    id INT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    completed BOOL DEFAULT false
);
```

### Example: create-table.php
```php
<?php
require_once 'config.php';

$sql = 'CREATE TABLE IF NOT EXISTS tasks (
            id INT AUTO_INCREMENT PRIMARY KEY,
            title VARCHAR(255) NOT NULL,
            completed bool default false
        )';

try {
    $conn = new PDO("mysql:host=$host;dbname=$dbname", $username, $password);
    $conn->exec($sql);
} catch (PDOException $e) {
    die($e);
}
```

How it works:
1. Load the database settings:
   ```php
   require_once 'config.php';
   ```
2. Store the `CREATE TABLE` statement in a variable:
   ```php
   $sql = 'CREATE TABLE IF NOT EXISTS tasks (
               id INT AUTO_INCREMENT PRIMARY KEY,
               title VARCHAR(255) NOT NULL,
               completed bool default false
           )';
   ```
3. Connect to the `todo` database:
   ```php
   $conn = new PDO("mysql:host=$host;dbname=$dbname", $username, $password);
   ```
4. Run the statement:
   ```php
   $conn->exec($sql);
   ```
Any exception is reported in the `catch` block. Running the script from a browser or the terminal creates the
`tasks` table.

## Verify the table creation
1. Connect to `todo` with the mysql client:
   ```bash
   mysql -u root -p -D todo
   ```
2. List the tables:
   ```sql
   SHOW TABLES;
   ```
**Output:**
```text
+----------------+
| Tables_in_todo |
+----------------+
| tasks          |
+----------------+
1 row in set (0.00 sec)
```
The `tasks` table exists, so the script worked.

## Key takeaways
- Use the PDO object's `exec()` method to run a `CREATE TABLE` statement from PHP.
