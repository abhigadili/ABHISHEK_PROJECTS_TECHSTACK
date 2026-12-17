# Inserting Rows into a Table from Node.js

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-nodejs/insert/ |
| **Category** | MySQL Node.js |
| **Sample database** | own demo database `todoapp`, table `todos` |
| **MySQL version notes** | None stated in source (uses `node --env-file`, Node.js 20.6.0+) |

## Overview
This tutorial inserts one or several rows into a MySQL table from Node.js, continuing from the connection
tutorial. Steps:
1. Connect to the database.
2. Run an `INSERT` via the connection's `query()` method.
3. Close the connection.

## Insert one row into a table

### Example 1: insert.js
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

  // insert statment
  let sql = `INSERT INTO todos(title,completed)
           VALUES('Learn how to insert a new row',true)`;

  // execute the insert statment
  connection.query(sql);

  // close the database connection
  connection.end();
});
```

How it works:
1. Load the `mysql` module:
   ```js
   let mysql = require('mysql');
   ```
2. Create the connection object from the `.env` settings:
   ```js
   let connection = mysql.createConnection({
     host: process.env.DB_HOST,
     port: process.env.DB_PORT,
     user: process.env.DB_USER,
     password: process.env.DB_PASSWORD,
     database: process.env.DB_NAME,
   });
   ```
   The `.env` file (replace user/password with your own):
   ```ini
   DB_HOST=localhost
   DB_PORT=3306
   DB_USER=user
   DB_PASSWORD=password
   DB_NAME=todoapp
   ```
3. Connect with `connect()`:
   ```js
   connection.connect((err) => {
     if (err) return console.error(err.message);

     // ...

   });
   ```
4. Build the `INSERT` statement:
   ```js
   let sql = `INSERT INTO todos(title,completed)
              VALUES('Learn how to insert a new row',true)`;
   ```
5. Execute it:
   ```js
   connection.query(sql);
   ```
6. Close the connection:
   ```js
   connection.end();
   ```

Run it:
```bash
node --env-file .env insert.js
```

### Verify the insert
```bash
mysql -u root -p
```
```sql
select * from todos;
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
The row was inserted.

## Inserting a row and returning the inserted id

### Example 2: insert_return.js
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

  // insert statment
  let sql = `INSERT INTO todos(title,completed)
             VALUES(?,?)`;

  let todo = ['Insert a new row with placeholders', false];

  // execute the insert statment
  connection.query(sql, todo, (err, results, fields) => {
    if (err) return console.error(err.message);

    console.log('Todo Id:' + results.insertId);
  });

  // close the database connection
  connection.end();
});
```
How it works:
- The statement uses `?` placeholders for values:
  ```js
  let sql = `INSERT INTO todos(title,completed)
             VALUES(?,?)`;
  ```
- The values array is passed to `query()`; on success, the callback prints `results.insertId`:
  ```js
  connection.query(sql, todo, (err, results, fields) => {
    if (err) return console.error(err.message);

    console.log('Todo Id:' + results.insertId);
  });
  ```
Run it:
```bash
node --env-file .env insert_return.js
```
**Output:**
```text
Todo Id:2
```

## Insert multiple rows

### Example 3: insert_multiple.js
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

  // insert statment
  let sql = 'INSERT INTO todos(title, completed) VALUES ?';

  let todos = [
    ['Master Node.js MySQL', false],
    ['Build Node.js / MySQL App', true],
  ];

  // execute the insert statment
  connection.query(sql, [todos], (err, results, fields) => {
    if (err) return console.error(err.message);

    console.log(`Inserted Rows: ${results.affectedRows}`);
  });

  // close the database connection
  connection.end();
});
```
How it works:
1. The `INSERT` has a single `?`, which stands for a whole list of rows supplied as an array:
   ```js
   let sql = `INSERT INTO todos(title, completed) VALUES ?`;
   ```
2. Prepare the rows as an array of arrays:
   ```js
   let todos = [
       ['Master Node.js MySQL', false],
       ['Build Node.js / MySQL App', true],
   ];
   ```
3. Execute with the array wrapped in another array (`[todos]`):
   ```js
   connection.query(sql, [todos], (err, results, fields) => {
     if (err) return console.error(err.message);

     console.log('Row inserted:' + results.affectedRows);
   });
   ```
   `results.affectedRows` holds the number of inserted rows.

Run it:
```bash
node --env-file .env insert_multiple.js
```
**Output:**
```text
Inserted Rows: 2
```
Two rows were inserted.

## Key takeaways
- Run `INSERT` statements with `connection.query()`.
- Use `?` placeholders and pass values as an array; read `results.insertId` for the new id.
- For bulk inserts, use `VALUES ?` and pass `[arrayOfRows]`; `results.affectedRows` gives the count.
