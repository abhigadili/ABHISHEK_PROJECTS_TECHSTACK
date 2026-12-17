# Connecting to the MySQL Server from Node.js

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-nodejs/connect/ |
| **Category** | MySQL Node.js |
| **Sample database** | own demo database `todoapp` |
| **MySQL version notes** | Targets MySQL 8.0 and Node.js v20.6.0+; MySQL 8.0 auth plugin issue covered below |

## Overview
This tutorial connects a Node.js application to a MySQL server using the `mysql` package, reading the connection
settings from a `.env` file.

**Version note:** written for MySQL 8.0 and Node.js v20.6.0 or later. From v20.6.0, Node.js can load `.env`
configuration files natively.

## Installing Node.js driver for MySQL
1. Open a Command Prompt (Windows) or Terminal (Unix-like).
2. Create a folder for the app and generate `package.json`:
   ```bash
   npm init --yes
   ```
3. Install the MySQL package:
   ```bash
   npm install mysql
   ```

## Creating a sample database
1. Log in to MySQL:
   ```bash
   mysql -h localhost -u root -p
   ```
2. Create the `todoapp` database:
   ```sql
   CREATE DATABASE todoapp;
   ```

## Creating configuration file .env
Create a `.env` file in the project folder with the connection settings:
```ini
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=
DB_NAME=todoapp
```
Substitute your own host, port, user, database name and password.

## Connecting to MySQL Server from Node.js
1. Create `connect.js` in the project folder.
2. Import the `mysql` module:
   ```js
   let mysql = require('mysql');
   ```
3. Build a connection object with `createConnection()`:
   ```js
   let connection = mysql.createConnection({
     host: process.env.DB_HOST,
     port: process.env.DB_PORT,
     user: process.env.DB_USER,
     password: process.env.DB_PASSWORD,
     database: process.env.DB_NAME,
   });
   ```
   The values come from `.env` through `process.env`, which works natively since Node.js v20.6.0.
4. Call `connect()` to open the connection:
   ```js
   connection.connect((err) => {
     if (err) return console.error(err.message);

     console.log('Connected to the MySQL server.');
   });
   ```
   The callback receives an `err` argument describing any error.

### Example 1: Complete connect.js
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

  console.log('Connected to the MySQL server.');
});
```
Run it, loading parameters from `.env`:
```bash
 node --env-file .env connect.js
```
**Output:**
```text
Connected to the MySQL server.
```

### Running via npm start
For convenience, set the `start` script in `package.json`:
```json
...
  "scripts": {
    "start": " node --env-file .env connect.js"
  },
...
```
Then run:
```bash
npm start
```
The output confirms a successful connection.

## Troubleshooting
With MySQL 8.0 or later you may see:
```text
error: ER_NOT_SUPPORTED_AUTH_MODE: Client does not support authentication protocol requested by server; consider upgrading MySQL client
```
**Version note:** MySQL 8.0 uses `caching_sha2_password` as its default authentication plugin, whereas MySQL 5.7
used `mysql_native_password`, which most clients support. To work around the incompatibility, switch the user
to `mysql_native_password`:
```sql
ALTER USER 'user' 
IDENTIFIED WITH mysql_native_password BY 'password';
```
Use your actual user name and password.

## Closing database connection
- `end()` closes the connection gracefully, after any pending queries have run:
  ```js
  connection.end((err) => {
    if (err) return console.error(err.message);

    console.log('Close the database connection.');
  });
  ```
- `destroy()` closes it immediately and guarantees no further callbacks or events fire for that connection. It
  takes no callback:
  ```js
  connection.destroy();
  ```

### Example 2: connect.js with connection close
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

  console.log('Connected to the MySQL server.');
});

connection.end((err) => {
  if (err) return console.error(err.message);

  console.log('Close the database connection.');
});
```

## Key takeaways
- Install `mysql` with npm, keep credentials in `.env`, and connect with `createConnection()` + `connect()`.
- Run with `node --env-file .env ...` (Node.js 20.6.0+).
- Close with `end()` (graceful) or `destroy()` (immediate).
- On MySQL 8.0, `ER_NOT_SUPPORTED_AUTH_MODE` is solved by using `mysql_native_password` for the user.

## Additional explanation (not from source)
- The `mysql2` npm package supports `caching_sha2_password` natively and has a promise API, which avoids the
  authentication workaround.
