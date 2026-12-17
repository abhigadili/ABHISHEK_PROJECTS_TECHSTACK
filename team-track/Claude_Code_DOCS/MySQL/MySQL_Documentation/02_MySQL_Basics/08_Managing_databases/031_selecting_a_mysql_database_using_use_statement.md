# Selecting a MySQL Database Using USE Statement

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-basics/selecting-a-mysql-database-using-use-statement/ |
| **Category** | MySQL Basics › Managing databases |
| **Sample database** | classicmodels |
| **MySQL version notes** | None stated in source |

## Overview
How to choose the current (default) database with the `USE` statement in the `mysql` command-line client,
at login time with `-D`, and in MySQL Workbench.

## Selecting a database in the mysql client

If you connect with `mysql` without naming a database, the server sets the current database to `NULL`.

Step 1 - log in as `root`:

```bash
mysql -u root -p
```

You are asked for the password:

```text
Enter password: 
```

Enter the `root` password and press `Enter`. Check the current database:

```sql
SELECT database();
```

**Output:**
```text
+------------+
| database() |
+------------+
| NULL       |
+------------+
1 row in set (0.00 sec)
```

No database is selected yet, so statements that refer to tables fail. For example:

```sql
SELECT * FROM t;
```

**Error:**
```text
ERROR 1046 (3D000): No database selected
```

Choose a database with `USE`:

```sql
USE database_name;
```

For example, make `classicmodels` the current database:

```sql
USE classicmodels;
```

This message confirms the switch:

```text
Database changed
```

Verify with `database()`:

```sql
SELECT database();
```

**Output:**
```text
+---------------+
| database()    |
+---------------+
| classicmodels |
+---------------+
1 row in set (0.00 sec)
```

If `classicmodels` does not exist, `USE` fails with:

```text
ERROR 1049 (42000): Unknown database 'classicmodels'
```

In that case list the databases on the server:

```sql
SHOW DATABASES;
```

The output may look like this:

```text
+--------------------+
| Database           |
+--------------------+
| information_schema |
| mysql              |
| performance_schema |
| sys                |
+--------------------+
4 rows in set (0.02 sec)
```

## Selecting a database at login

If you already know which database you need, pass it with the `-D` option. Connect as `root` directly to
`classicmodels`:

```bash
mysql -u root -D classicmodels -p
```

The database name follows `-D`. After entering the password, check the current database:

```sql
SELECT database();
```

**Output:**
```text
+---------------+
| database()    |
+---------------+
| classicmodels |
+---------------+
1 row in set (0.00 sec)
```

## Selecting a database in MySQL Workbench

- When creating a connection in MySQL Workbench, you can pick the default database (schema) in the
  connection settings (shown in the source as a screenshot).
- After connecting, switch databases either with a `USE` statement or with Workbench's
  `Set As Default Schema` feature (also shown as a screenshot).

## Key takeaways
- With no database selected, `database()` returns `NULL` and table queries fail with `ERROR 1046`.
- `USE database_name;` sets the current database; `SELECT database();` shows it.
- `mysql -u root -D dbname -p` selects the database at login.
- In Workbench, choose the schema in the connection or use `Set As Default Schema`.
