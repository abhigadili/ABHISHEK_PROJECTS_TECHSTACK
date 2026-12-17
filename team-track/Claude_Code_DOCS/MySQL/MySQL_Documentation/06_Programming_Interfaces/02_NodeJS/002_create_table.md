# Creating Tables in MySQL from Node.js

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-nodejs/create-table/ |
| **Category** | MySQL Node.js |
| **Sample database** | own demo database `todoapp`, table `todos` |
| **MySQL version notes** | None stated in source (uses `node --env-file`, Node.js 20.6.0+) |

## Overview
This tutorial creates a MySQL table from a Node.js program. It continues from the connection tutorial.

Steps:
1. Connect to the MySQL server.
2. Run a `CREATE TABLE` statement with the connection's `query()` method.
3. Close the connection.

## Creating tables

### Example: create_table.js
```js
let mysql = require('mysql');

let connection = mysql.createConnection({
  host: process.env.DB_HOST,
  port: process.env.DB_PORT,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
});

// connect to the MySQL server
connection.connect((err) => {
  if (err) return console.error(err.message);

  const createTodosTable = `create table if not exists todos(
                          id int primary key auto_increment,
                          title varchar(255) not null,
                          completed bool not null default false
                      )`;

  connection.query(createTodosTable, (err, results, fields) => {
    if (err) return console.log(err.message);
  });

  // close the connection
  connection.end((err) => {
    if (err) return console.log(err.message);
  });
});
```

How it works:
1. Load the `mysql` module:
   ```js
   let mysql = require('mysql');
   ```
2. Create the connection using settings from `.env`:
   ```js
   let connection = mysql.createConnection({
     host: process.env.DB_HOST,
     port: process.env.DB_PORT,
     user: process.env.DB_USER,
     password: process.env.DB_PASSWORD,
     database: process.env.DB_NAME,
   });
   ```
   The `.env` file:
   ```ini
   DB_HOST=localhost
   DB_PORT=3306
   DB_USER=user
   DB_PASSWORD=password
   DB_NAME=todoapp
   ```
3. Connect to the server; if connecting fails, print the error. (The source's snippet for this step shows the
   `end()` call instead of `connect()`; it is reproduced as-is below. The actual connect step is the
   `connection.connect((err) => {...})` block in the full program above.)
   ```js
   connection.end((err) => {
     if (err) return console.log(err.message);
   });
   ```
4. Define the `CREATE TABLE` statement for `todos`:
   - `id`: auto-increment primary key.
   - `title`: the to-do title, up to 255 characters.
   - `completed`: boolean status, default `false`.
   ```js
   const createTodosTable = `create table if not exists todos(
                             id int primary key auto_increment,
                             title varchar(255)not null,
                             completed bool not null default false
                         )`;
   ```
5. Run it with `query()`:
   ```js
   connection.query(createTodosTable, function (err, results, fields) {
     if (err) return console.log(err.message);
   });
   ```
   `query()` takes the SQL and a callback with three arguments:
   - `error` - details of any error during execution;
   - `results` - the query results;
   - `fields` - information about result fields, if any.
6. Close the connection:
   ```js
   // close the connection
   connection.end(function (err) {
     if (err) return console.log(err.message);
   });
   ```

Run the program with the `.env` file:
```bash
node --env-file .env create_table.js
```

## Verifying the table creation
1. Connect with the mysql client:
   ```bash
   mysql -h host -u root -p todoapp;
   ```
2. List the tables:
   ```sql
   show tables;
   ```
**Output:**
```text
+-------------------+
| Tables_in_todoapp |
+-------------------+
| todos             |
+-------------------+
1 row in set (0.00 sec)
```

## Key takeaways
- Run DDL such as `CREATE TABLE` from Node.js with `connection.query(sql, callback)`.
- The callback gets `(err, results, fields)`.
- Close the connection with `end()` when finished.
