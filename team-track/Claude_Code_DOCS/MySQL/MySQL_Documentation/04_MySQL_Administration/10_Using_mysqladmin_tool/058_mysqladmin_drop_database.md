# mysqladmin Drop Database

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-administration/mysqladmin-drop-database/ |
| **Category** | MySQL Administration › Using mysqladmin tool |
| **Sample database** | none (demo databases `mydb`, `test`, `mydbx`) |
| **MySQL version notes** | None stated in source |

## Overview
The `drop` command of the `mysqladmin` client removes a database from a MySQL server.

## Syntax

```bash
mysqladmin [options] drop db_name;
```

- `mysqladmin` – runs the program (located in MySQL's `bin` directory).
- `[options]` – connection parameters: host, user, password.
- `drop` – tells `mysqladmin` to drop a database.
- `db_name` – the database to remove.

## Example 1: Drop a database with confirmation

Open Command Prompt (Windows) or a terminal (Unix-like systems) and drop `mydb`:

```bash
 mysqladmin -u root -p drop mydb;
```

After you enter root's password, you are asked to confirm:

```text
Dropping the database is potentially a very bad thing to do.
Any data stored in the database will be destroyed.

Do you really want to drop the 'mydb' database [y/N] Y
```

Answer `Y`; the database is deleted and you see:

```text
Database "mydb" dropped
```

`mysqladmin` executes a `DROP DATABASE` statement under the hood.

## Example 2: Drop without confirmation (--force / -f)

To skip the confirmation prompt, add `--force` (or `-f`). This drops `test` immediately once the password is accepted:

```bash
mysqladmin -u root -p -f drop test;
```

**Output:**
```text
Database "test" dropped
```

## Example 3: Dropping a database that does not exist

The command fails with an error. For example, for a non-existent `mydbx`:

```text
mysqladmin: DROP DATABASE mydbx failed;
error: 'Can't drop database 'mydbx'; database doesn't exist'
```

## Key takeaways
- `mysqladmin -u root -p drop db_name` drops a database after asking for confirmation.
- `--force` / `-f` drops it without asking.
- Dropping a missing database produces an error.
