# Deleting Data in MySQL from Node.js

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-nodejs/delete/ |
| **Category** | MySQL Node.js |
| **Sample database** | own demo database `todoapp`, table `todos` |
| **MySQL version notes** | None stated in source (uses `.env` loading, Node.js 20.6.0+) |

## Overview
This tutorial deletes rows from a MySQL table in a Node.js program, continuing from the update tutorial.

Steps:
1. Connect to the MySQL database.
2. Run a `DELETE` via the `query()` method of the `Connection` object.
3. Disconnect from the server.

## Deleting data example

### Example: delete.js - delete a todo by id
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

  let sql = `DELETE FROM todos WHERE id = ?`;

  let data = [1];

  connection.query(sql, data, (error, results, fields) => {
    if (error) return console.error(error.message);
    console.log('Rows affected:', results.affectedRows);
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
2. Create the connection with parameters from environment variables (loaded from `.env`):
   ```js
   let connection = mysql.createConnection({
     host: process.env.DB_HOST,
     port: process.env.DB_PORT,
     user: process.env.DB_USER,
     password: process.env.DB_PASSWORD,
     database: process.env.DB_NAME,
   });
   ```
3. Connect and show any error:
   ```js
   connection.connect((err) => {
     if (err) return console.error(err.message);
   });
   ```
4. Define the `DELETE` with a placeholder:
   ```js
   let sql = `DELETE FROM todos WHERE id = ?`;
   ```
5. Supply the id; the `?` becomes `1`. Change the array value to delete another row:
   ```js
   let data = [1];
   ```
6. Execute and print the affected-row count:
   ```js
   connection.query(sql, data, (error, results, fields) => {
     if (error) return console.error(error.message);
     console.log('Rows affected:', results.affectedRows);
   });
   ```
7. Close the connection:
   ```js
   connection.end();
   ```

## Verifying the delete
1. Connect to MySQL:
   ```bash
   mysql -u root -p
   ```
2. Switch to `todoapp`:
   ```sql
   use todoapp;
   ```
3. Look for row 1:
   ```sql
   SELECT * FROM todos WHERE id = 1;
   ```
   **Output:**
   ```text
   Empty set (0.00 sec)
   ```
No row is returned, so the todo with id 1 was deleted.

## Key takeaways
- Run `DELETE` statements with `connection.query()` and a `?` placeholder for the key value.
- `results.affectedRows` reports how many rows were removed.
