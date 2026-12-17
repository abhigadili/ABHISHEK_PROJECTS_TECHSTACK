# PHP MySQL: Delete Data

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/php-mysql/php-mysql-delete/ |
| **Category** | PHP MySQL Tutorial |
| **Sample database** | own demo database `todo`, table `tasks` |
| **MySQL version notes** | None stated in source |

## Overview
This tutorial removes rows from a MySQL table using PHP PDO. Steps:
1. Connect to the database.
2. Prepare a `DELETE` statement.
3. Execute it.

## Deleting a row from a table

### Example 1: Delete the task with id 3
```php
<?php
require_once 'config.php';

try {
    $conn = new PDO("mysql:host=$host;dbname=$dbname", $username, $password);
    $sql = 'delete from tasks where id =:id';
    $stmt = $conn->prepare($sql);
    $stmt->execute([':id' => 3]);
} catch (PDOException $e) {
    die($e);
}
```

### Verify the delete
```sql
select * from tasks;
```
**Output:**
```text
+----+-------------------------+-----------+
| id | title                   | completed |
+----+-------------------------+-----------+
|  1 | Learn PHP MySQL         |         0 |
|  2 | Build a Web Application |         0 |
+----+-------------------------+-----------+
2 rows in set (0.00 sec)
```

## Deleting all rows from a table
You can empty a table in two ways:
- run `DELETE` without a `WHERE` clause, or
- run `TRUNCATE TABLE`.

Either statement can be run with the PDO object's `exec()` method.

### Example 2: Delete all rows with DELETE
```php
<?php
require_once 'config.php';

try {
    $conn = new PDO("mysql:host=$host;dbname=$dbname", $username, $password);
    $sql = 'delete from tasks';
    $stmt = $conn->exec($sql);
} catch (PDOException $e) {
    die($e);
}
```

### Example 3: Delete all rows with TRUNCATE TABLE
```php
<?php
require_once 'config.php';

try {
    $conn = new PDO("mysql:host=$host;dbname=$dbname", $username, $password);
    $sql = 'truncate table tasks';
    $stmt = $conn->exec($sql);
} catch (PDOException $e) {
    die($e);
}
```
> **Typo fix:** the source code has `'trunate table tasks'`; it has been corrected to `'truncate table tasks'`
> here, since the misspelled version would raise a SQL syntax error.

## Key takeaways
- Use a prepared statement (or `exec()`) to run `DELETE` and remove one or more rows.
- Use `exec()` with `TRUNCATE TABLE` to remove all rows from a table.
