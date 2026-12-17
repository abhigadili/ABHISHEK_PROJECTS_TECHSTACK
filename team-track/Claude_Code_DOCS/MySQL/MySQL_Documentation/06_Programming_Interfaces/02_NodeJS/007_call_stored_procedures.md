# Calling MySQL Stored Procedures from Node.js

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-nodejs/call-stored-procedures/ |
| **Category** | MySQL Node.js |
| **Sample database** | own demo database `todoapp`, table `todos` |
| **MySQL version notes** | None stated in source |

## Overview
This tutorial calls a MySQL stored procedure from a Node.js application, continuing from the delete tutorial.
Calling a procedure works just like running a query:
1. Connect to the MySQL server.
2. Execute `CALL spName`, where `spName` is the procedure's name.
3. Close the connection.

## Calling a MySQL stored procedure example

### Creating the filterTodo procedure
`filterTodo` returns rows of `todos` filtered by the `completed` column:
```sql
DELIMITER $$

CREATE PROCEDURE filterTodo(IN done BOOLEAN)
BEGIN
    SELECT * FROM todos WHERE completed = done;
END$$

DELIMITER ;
```
With `done` = true it returns completed todos; otherwise it returns the unfinished ones.

### Example 1: Calling it from the mysql client
```sql
CALL filterTodo(false);
```
**Output:**
```text
+----+------------------------------------+-----------+
| id | title                              | completed |
+----+------------------------------------+-----------+
|  2 | Insert a new row with placeholders |         0 |
|  3 | Master Node.js MySQL               |         0 |
+----+------------------------------------+-----------+
2 rows in set (0.00 sec)

Query OK, 0 rows affected (0.00 sec)
```

### Example 2: stored_procedure.js - calling it from Node.js
```js
let mysql = require('mysql');

let connection = mysql.createConnection({
  host: process.env.DB_HOST,
  port: process.env.DB_PORT,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
});

connection.connect((err) => {
  if (err) return console.error(err.message);

  let sql = `CALL filterTodo(?)`;

  connection.query(sql, [false], (error, results, fields) => {
    if (error) return console.error(error.message);

    console.log(results);
  });

  // close the database connection
  connection.end();
});
```

How it works:
1. Import the module:
   ```js
   let mysql = require('mysql');
   ```
2. Create the connection with parameters from environment variables (from `.env`):
   ```js
   let connection = mysql.createConnection({
     host: process.env.DB_HOST,
     port: process.env.DB_PORT,
     user: process.env.DB_USER,
     password: process.env.DB_PASSWORD,
     database: process.env.DB_NAME,
   });
   ```
3. Connect and report any error:
   ```js
   connection.connect((err) => {
     if (err) return console.error(err.message);
   });
   ```
4. Define the `CALL` statement with a placeholder:
   ```js
   let sql = `CALL filterTodo(?)`;
   ```
5. Provide the argument; the `?` is replaced by `false`:
   ```js
   let data = [false];
   ```
6. Execute it with `query()` and print the results (the source's prose says this shows the number of affected
   rows, but the code logs the whole `results` object):
   ```js
   connection.query(sql, [false], (error, results, fields) => {
     if (error) return console.error(error.message);

     console.log(results);
   });
   ```
7. Close the connection:
   ```js
   connection.end();
   ```

The source does not show the console output of the Node.js program.

## Key takeaways
- Call a stored procedure from Node.js by running `CALL procName(?)` through `connection.query()`.
- Pass procedure arguments through placeholders just like ordinary query parameters.

## Additional explanation (not from source)
- For a `CALL`, the `mysql` package returns an array: the first element holds the rows of the procedure's
  result set, and the last element is an OK packet with status information, so use `results[0]` to get the rows.
