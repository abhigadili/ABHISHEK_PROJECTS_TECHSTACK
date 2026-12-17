# Updating Data in MySQL Database from Node.js

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-nodejs/update/ |
| **Category** | MySQL Node.js |
| **Sample database** | own demo database `todoapp`, table `todos` |
| **MySQL version notes** | None stated in source (uses `node --env-file`, Node.js 20.6.0+) |

## Overview
This tutorial updates rows in a MySQL table from Node.js, continuing from the querying tutorial.

## Updating data
Steps:
1. Connect to the MySQL server.
2. Run an `UPDATE` via the `query()` method of the `Connection` object.
3. Close the connection.

### Example: update.js - set completed = false for id 1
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

  let sql = `UPDATE todos
           SET completed = ?
           WHERE id = ?`;

  let data = [false, 1];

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
2. Create the connection; the host, port, user, password and database come from environment variables loaded
   from `.env`:
   ```js
   let connection = mysql.createConnection({
     host: process.env.DB_HOST,
     port: process.env.DB_PORT,
     user: process.env.DB_USER,
     password: process.env.DB_PASSWORD,
     database: process.env.DB_NAME,
   });
   ```
3. Connect and log any connection error:
   ```js
   connection.connect((err) => {
     if (err) return console.error(err.message);
   });
   ```
4. Define the `UPDATE` with two placeholders:
   ```js
   let sql = `UPDATE todos
              SET completed = ?
              WHERE id = ?`;
   ```
5. Provide the values; the first `?` becomes `false` and the second becomes `1`:
   ```js
   let data = [false, 1];
   ```
6. Execute and print how many rows changed:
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

## Verify the update
1. Check row 1 before the update:
   ```sql
   SELECT * FROM todos WHERE id = 1;
   ```
   **Output:**
   ```text
   +----+-------------------------------+-----------+
   | id | title                         | completed |
   +----+-------------------------------+-----------+
   |  1 | Learn how to insert a new row |         1 |
   +----+-------------------------------+-----------+
   1 row in set (0.00 sec)
   ```
2. Run the program:
   ```bash
   node --env-file .env update.js
   ```
   It reports that 1 row was updated.
3. Query again:
   ```sql
   select * from todos where id=1;
   ```
   **Output:**
   ```text
   +----+-------------------------------+-----------+
   | id | title                         | completed |
   +----+-------------------------------+-----------+
   |  1 | Learn how to insert a new row |         0 |
   +----+-------------------------------+-----------+
   1 row in set (0.00 sec)
   ```
   `completed` is now 0.

## Key takeaways
- Run `UPDATE` statements with `connection.query(sql, values, callback)` and `?` placeholders.
- `results.affectedRows` tells you how many rows were changed.
