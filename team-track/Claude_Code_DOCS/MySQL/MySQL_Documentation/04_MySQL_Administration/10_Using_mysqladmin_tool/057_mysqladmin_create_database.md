# mysqladmin Create Database

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-administration/mysqladmin-create-database/ |
| **Category** | MySQL Administration › Using mysqladmin tool |
| **Sample database** | none (demo databases `test`, `sampledb`, `test1`) |
| **MySQL version notes** | None stated in source |

## Overview
`mysqladmin` is a client program for administrative tasks; its `create` command makes a new database on a MySQL server.

## Syntax

```bash
mysqladmin [options] create db_name;
```

- `mysqladmin` – runs the program.
- `[options]` – connection details for the server: host name, user name, password.
- `create` – tells `mysqladmin` to create a database.
- `db_name` – the name of the new database.

## Example 1: Create a test database on the local server

Open Command Prompt (Windows) or a terminal (Unix-like systems) and run:

```bash
mysqladmin -u root -p create test;
```

Enter root's password when prompted; the `test` database is then created.

Internally `mysqladmin` issues a `CREATE DATABASE` statement. If `test` already exists, you get:

```text
mysqladmin: CREATE DATABASE failed; error: 'Can't create database 'test'; database exists'
```

## Example 2: Without typing connection details

If you have configured a login path with `mysql_config_editor`, you can skip the user name and password:

```bash
mysqladmin create sampledb;
```

## Example 3: Password on the command line (not recommended)

Putting the password right after `--password` is insecure:

```bash
mysqladmin -u root --password=YourPassword create test1;
```

MySQL warns:

```text
mysqladmin: [Warning] Using a password on the command line interface can be insecure.
```

## Key takeaways
- `mysqladmin [options] create db_name` creates a new database (it runs `CREATE DATABASE` behind the scenes).
- Use a login path or `-p` prompting rather than a password on the command line.
