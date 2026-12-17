# PHP MySQL: Call MySQL Stored Procedures

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/php-mysql/php-calling-mysql-stored-procedures/ |
| **Category** | PHP MySQL Tutorial |
| **Sample database** | own demo database `todo`, table `tasks` |
| **MySQL version notes** | None stated in source |

## Overview
This tutorial calls MySQL stored procedures from PHP with PDO: first a procedure that returns a result set,
then one that has an `IN` and an `OUT` parameter.

## Creating stored procedures

### Procedure 1: GetAllTasks() - returns every row of tasks
```sql
DELIMITER $$

CREATE PROCEDURE GetAllTasks()
BEGIN
	SELECT * FROM tasks;
END$$

DELIMITER ;
```

### Procedure 2: GetTaskStatus() - returns a task's status through an OUT parameter
```sql
DELIMITER $$

CREATE PROCEDURE GetTaskStatus(
    in  p_id int, 
    out p_completed bool
)    
BEGIN
    DECLARE task_status bool;
    
    SELECT completed INTO p_completed
    FROM tasks
    WHERE id = p_id;
END$$

DELIMITER ;
```

## Calling stored procedures that return result sets
Steps:
1. Connect to the MySQL database.
2. Run a `CALL` statement with the `query()` method.
3. Fetch the rows of the returned result set.

### Example 1: Calling GetAllTasks()
```php
<?php
require_once 'config.php';

try {
    // connect to MySQL server
    $conn = new PDO("mysql:host=$host;dbname=$dbname", $username, $password);
    
    // execute a query
    $sql = 'CALL GetAllTasks()';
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
This is the same pattern as a normal `SELECT` (see the querying tutorial), with `CALL GetAllTasks()` as the SQL;
the results are shown with the same `select.view.php` template.

## Calling stored procedures with an OUT parameter

### Example 2: Calling GetTaskStatus()
```php
<?php
require_once 'config.php';

try {
    // connect to MySQL server
    $conn = new PDO("mysql:host=$host;dbname=$dbname", $username, $password);
    
    // call the GetTaskStatus
    $sql = 'CALL GetTaskStatus(:id, @task_status)';
    $stmt = $conn->prepare($sql);

    // bind the task id
    $task_id = 1;
    $stmt->bindParam(':id', $task_id, PDO::PARAM_INT);

    // execute the query & close the cursor
    $stmt->execute();
    $stmt->closeCursor();

    // execute the second query to get the task status
    $row = $conn->query('SELECT @task_status AS task_status')->fetch(PDO::FETCH_ASSOC);
    if ($row) {
        echo $row !== false ? $row['task_status'] : null;
    }
} catch (PDOException $e) {
    die($e);
}
```
How it works:
- The first statement calls the procedure and stores its `OUT` value in the session variable `@task_status`.
  The task id is bound to `:id` with `bindParam()`; the cursor is closed after execution.
- A second query, `SELECT @task_status AS task_status`, reads the value of that variable.

The script prints the status of the task whose id is 1.

## Key takeaways
- Call a result-set procedure with `query('CALL ...')` and fetch rows as usual.
- For `OUT` parameters, pass a MySQL session variable (e.g. `@task_status`) in the `CALL`, then read it with a
  separate `SELECT`.
