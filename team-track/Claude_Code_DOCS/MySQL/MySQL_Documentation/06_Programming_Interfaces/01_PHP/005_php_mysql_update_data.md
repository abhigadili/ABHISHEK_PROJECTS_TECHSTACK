# PHP MySQL: Update Data

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/php-mysql/php-mysql-update-data/ |
| **Category** | PHP MySQL Tutorial |
| **Sample database** | own demo database `todo`, table `tasks` |
| **MySQL version notes** | None stated in source |

## Overview
This tutorial updates rows of a MySQL table from PHP. Steps:
1. Connect to the MySQL server.
2. Prepare an `UPDATE` statement.
3. Execute it.

## Updating data

### Example: update.php
Marks the task with id 1 as completed:
```php
<?php
require_once 'config.php';

try {
    $conn = new PDO("mysql:host=$host;dbname=$dbname", $username, $password);
    
    $sql = 'update tasks 
            set completed=:completed 
            where id=:id';
    
    $stmt = $conn->prepare($sql);
    
    $stmt->execute([':completed' => true, ':id' => 1]);
} catch (PDOException $e) {
    die($e);
}
```

How it works:
1. Load the configuration:
   ```php
   require_once 'config.php';
   ```
2. Connect to the `todo` database:
   ```php
   $conn = new PDO("mysql:host=$host;dbname=$dbname", $username, $password);
   ```
3. Write the `UPDATE` with two named placeholders:
   ```php
   $sql = 'update tasks 
           set completed=:completed 
           where id=:id';
   ```
4. Prepare it:
   ```php
    $stmt = $conn->prepare($sql);
   ```
5. Execute it, supplying values for both placeholders:
   ```php
    $stmt->execute([':completed' => true, ':id' => 1]);
   ```
On error, the script prints the exception and stops:
```php
die($e);
```

## Key takeaways
- Use a PDO prepared statement with placeholders to update data in MySQL from PHP.
