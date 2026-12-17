# PHP MySQL: Querying Data from Database

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/php-mysql/php-querying-data-from-mysql-database/ |
| **Category** | PHP MySQL Tutorial |
| **Sample database** | own demo database `todo`, table `tasks` |
| **MySQL version notes** | None stated in source |

## Overview
This tutorial reads rows from a MySQL table using PHP PDO. The general flow is:
1. Connect to the database.
2. Create a (prepared) statement.
3. Execute it.
4. Process the result set.

## Querying all rows from a table

### Example 1: select.php
```php
<?php
require_once 'config.php';

try {
    // connect to MySQL server
    $conn = new PDO("mysql:host=$host;dbname=$dbname", $username, $password);
    
    // execute a query
    $sql = 'select * from tasks';
    $stmt = $conn->query($sql);
    $stmt->setFetchMode(PDO::FETCH_ASSOC);

    // process the results
    $tasks = [];
    while ($row = $stmt->fetch()) {
        $tasks[] = [
            'title' => $row['title'], 
            'completed' => $row['completed'] == 0 ? false : true
        ];
    }
    
    // display the task list
    require 'select.view.php';
} catch (PDOException $e) {
    die($e);
}
```

Step by step:
1. Load the database configuration:
   ```php
   require_once 'config.php';
   ```
2. Build the `SELECT` statement:
   ```php
   $sql = 'select * from tasks';
   ```
3. Run it with the PDO object's `query()` method:
   ```php
   $stmt = $conn->query($sql);
   ```
4. Set the fetch mode so each row comes back as an associative array (the source's prose writes
   `PDO::FETCH_ASSO`, the code correctly uses `PDO::FETCH_ASSOC`):
   ```php
    $stmt->setFetchMode(PDO::FETCH_ASSOC);
   ```
5. Loop through the rows and collect them in `$tasks`, converting `completed` to a boolean:
   ```php
   $tasks = [];
   while ($row = $stmt->fetch()) {
       $tasks[] = [
           'title' => $row['title'],
           'completed' => $row['completed'] == 0 ? false : true
       ];
   }
   ```
6. Include `select.view.php` to render the list.

### Example 2: select.view.php - displaying the tasks
The view loops over `$tasks` and prints each task in an HTML table, with a check mark for completed tasks
and an empty box otherwise:
```php
<!DOCTYPE html>
<html lang="en">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Todo</title>
    </head>
    <body>
        <table>
            <h1>My Todo</h1>
            <thead>
                <tr>
                    <th>Title</th>
                    <th>Completed</th>
                </tr>
            </thead>
            <tbody>
                <?php foreach ($tasks as $task): ?>
                <tr>
                    <td><?= $task['title'] ?></td>
                    <td><?= $task['completed'] ?  '✅' : '⬜' ?></td>
                </tr>
                <?php endforeach ?>
            </tbody>
        </table>
    </body>

</html>
```

## Key takeaways
- Call the PDO `query()` method to run a `SELECT` and get a statement object back.
- Use `setFetchMode(PDO::FETCH_ASSOC)` and `fetch()` to read rows as associative arrays.

## Additional explanation (not from source)
- Although the intro mentions prepared statements, this example uses `query()` because it has no user input.
  When a query includes values from users, use `prepare()` plus `execute()` with placeholders instead.
