# Querying Data in MySQL Database from Node.js

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-nodejs/select/ |
| **Category** | MySQL Node.js |
| **Sample database** | own demo database `todoapp`, table `todos` |
| **MySQL version notes** | None stated in source (uses `node --env-file`, Node.js 20.6.0+) |

## Overview
This tutorial reads data from a MySQL table in a Node.js program, shows how to pass values into a query and
explains how to avoid SQL injection. It continues from the insert tutorial.

Steps:
1. Connect to the MySQL server.
2. Run a `SELECT` and process the result set.
3. Close the connection.

## Executing a simple query

### Example 1: select.js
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

  let sql = `SELECT * FROM todos`;

  connection.query(sql, [true], (error, results, fields) => {
    if (error) return console.error(error.message);
    console.log(results);
  });

  // close the database connection
  connection.end();
});
```

How it works:
1. Import the `mysql` module:
   ```js
   let mysql = require('mysql');
   ```
2. Create the connection with `createConnection()`, passing host, port, user, password and database:
   ```js
   let connection = mysql.createConnection({
     host: process.env.DB_HOST,
     port: process.env.DB_PORT,
     user: process.env.DB_USER,
     password: process.env.DB_PASSWORD,
     database: process.env.DB_NAME,
   });
   ```
   These values live in `.env`:
   ```ini
   DB_HOST=localhost
   DB_PORT=3306
   DB_USER=user
   DB_PASSWORD=password
   DB_NAME=todoapp
   ```
3. Connect; log the message if connecting fails:
   ```js
   connection.connect((err) => {
     if (err) return console.error(err.message);
     // Connection successful, proceed with queries
     // ...
   });
   ```
4. Run the `SELECT` with `query()`; log an error if one occurs, otherwise print the rows:
   ```js
   let sql = `SELECT * FROM todos`;

   connection.query(sql, [true], (error, results, fields) => {
     if (error) return console.error(error.message);
     console.log(results);
   });
   ```
5. Close the connection:
   ```js
   connection.end();
   ```

Run it:
```bash
node --env-file .env select.js
```
**Output** (exactly as shown in the source, including its slightly malformed second line):
```text
[
  RowDataPacket { id: 1, title: 'Learn how to insert a new row', completed: 1},
  RowDataPacket { id: 2, title: 'Insert a new row with placeholders', completed: 0
  RowDataPacket { id: 3, title: 'Master Node.js MySQL', completed: 0 },
  RowDataPacket { id: 4, title: 'Build Node.js / MySQL App', completed: 1 }
]
```
Four rows come back, each as a `RowDataPacket` object.

## Passing data to the query

### Example 2: select_completed.js - only completed todos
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

  let sql = `SELECT * FROM todos WHERE completed=?`;

  connection.query(sql, [true], (error, results, fields) => {
    if (error) return console.error(error.message);
    console.log(results);
  });

  // close the database connection
  connection.end();
});
```
**Output:**
```text
[
  RowDataPacket { id: 1, title: 'Learn how to insert a new row', completed: 1 },
  RowDataPacket { id: 4, title: 'Build Node.js / MySQL App', completed: 1}
]
```
The statement contains a `?` placeholder:
```js
let sql = `SELECT * FROM todos WHERE completed=?`;
```
and the value is supplied in the `query()` call:
```js
connection.query(sql, [true], (error, results, fields) => {
  if (error) return console.error(error.message);
  console.log(results);
});
```
At execution time, the `?` is replaced by the `true` value from the array.

## Preventing SQL injection

### Example 3: select_by_id.js - an unsafe version
A first attempt at looking up a todo by an id from the command line might be:
```js
let mysql = require('mysql');

let connection = mysql.createConnection({
  host: process.env.DB_HOST,
  port: process.env.DB_PORT,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
});

let id = process.argv[2]; // pass argument to query

connection.connect((err) => {
  if (err) return console.error(err.message);

  let sql = `SELECT * FROM todos WHERE id=` + id;

  connection.query(sql, [true], (error, results, fields) => {
    if (error) return console.error(error.message);
    console.log(results);
  });

  // close the database connection
  connection.end();
});
```
Selecting id 1:
```bash
 node --env-file .env select_by_id.js 1
```
**Output:**
```text
[ RowDataPacket { id: 1, title: 'Learn how to insert a new row', completed: 1 } ]
```
The result is correct, but the code is open to **SQL injection**: because the argument is pasted straight into the
SQL text, an attacker can pass SQL code instead of an id and read or change data they should not reach. For
example, this returns every row of `todos`:
```bash
node --env-file .env select_by_id.js '1 OR 1 = 1;' 
```
Here `'1 OR 1 = 1;'` is SQL, not a todo id.

### Fixes
Either use a `?` placeholder and bind the value:
```js
let sql = `SELECT * FROM todos WHERE completed=?`;
```
or escape the value with the `escape()` method of the `mysql` (or `connection`) object:
```js
let sql = `SELECT * FROM todos WHERE id = ` + mysql.escape(id);
```

> **Added note (not from source):** for the id lookup, the placeholder version would be
> `` `SELECT * FROM todos WHERE id = ?` `` with `[id]` passed to `query()`; the source's placeholder snippet
> reuses the `completed=?` query from Example 2.

## Key takeaways
- Run `SELECT` statements with `connection.query()`; rows arrive as an array of `RowDataPacket` objects.
- Pass values through `?` placeholders and a values array.
- Never concatenate user input into SQL; use placeholders or `mysql.escape()` to prevent SQL injection.
