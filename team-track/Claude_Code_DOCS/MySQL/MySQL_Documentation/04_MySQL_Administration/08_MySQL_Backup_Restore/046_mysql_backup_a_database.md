# How to Back Up and Restore a Database in MySQL

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-administration/mysql-backup-a-database/ |
| **Category** | MySQL Administration › MySQL Backup & Restore |
| **Sample database** | own demo database `hr` with table `employees` |
| **MySQL version notes** | None stated in source |

## Overview
Back up a single database with `mysqldump` (included with the MySQL client installation) and restore it with the
`mysql` command-line client. The walkthrough creates a sample database, backs it up, "accidentally" deletes a row,
and restores the backup.

> **Coverage note:** the e-mail addresses in the source were obfuscated by the website and appear as
> `[email protected]`; they are reproduced as they appear in the extracted text.

## Creating a sample database

Connect with the `mysql` client:

```bash
mysql -u root -p
```

Create the `hr` database:

```sql
CREATE DATABASE IF NOT EXISTS hr;
```

Make it current:

```sql
USE hr;
```

Create the `employees` table:

```sql
CREATE TABLE IF NOT EXISTS employees (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE
);
```

Insert some rows:

```sql
INSERT INTO employees (name, email) 
VALUES
    ('John Doe', '[email protected]'),
    ('Jane Smith', '[email protected]'),
    ('Bob Johnson', '[email protected]'),
    ('Alice Jones', '[email protected]'),
    ('Charlie Brown', '[email protected]');
```

Leave the client:

```sql
exit
```

## Backing up a database

From Command Prompt (Windows) or a terminal (Unix-like systems), run:

```bash
mysqldump -h localhost -u root -p hr > D:\backup\hr.sql
```

What each part does:
- `mysqldump` – the MySQL utility that writes a database's contents to a file.
- `-h localhost` – host where the MySQL server runs; `localhost` means the same machine. Use the remote host name
  to back up a database on another server.
- `-u root` – the MySQL account used to connect (`root` is the usual superuser).
- `-p` – ask for that account's password.
- `hr` – the database to back up; substitute your own database name.
- `> D:\backup\hr.sql` – shell output redirection that writes the dump to `D:\backup\hr.sql`.

Once the correct password is entered, the dump of `hr` is written to `hr.sql` in `D:\backup`.

## Accidentally deleting some rows from a table

Connect again:

```bash
mysql -u root -p
```

Switch to `hr`:

```sql
USE hr;
```

Delete employee 3:

```sql
delete from employees where id = 3;
```

Assume the deletion was a mistake and the data must be recovered from the backup.

## Restoring a database

From Command Prompt or a terminal, feed the dump file to the `mysql` client:

```bash
mysql -u root -p hr < D:\backup\hr.sql
```

What each part does:
- `mysql` – the MySQL command-line client.
- `-u root` – account used for the connection.
- `-p` – prompt for the password.
- `hr` – the database to restore into; substitute your own name.
- `< D:\backup\hr.sql` – shell input redirection that sends the file's contents to `mysql` as input.

Verify: connect, switch to `hr`, and query the table:

```bash
mysql -u root -p
```

```sql
USE hr;
```

```sql
SELECT * FROM employees;
```

**Output:**
```text
+----+---------------+---------------------------+
| id | name          | email                     |
+----+---------------+---------------------------+
|  1 | John Doe      | [email protected]      |
|  2 | Jane Smith    | [email protected]    |
|  3 | Bob Johnson   | [email protected]   |
|  4 | Alice Jones   | [email protected]   |
|  5 | Charlie Brown | [email protected] |
+----+---------------+---------------------------+
5 rows in set (0.00 sec)
```

Row 3 is back, so the `hr` database has been fully restored.

## Key takeaways
- `mysqldump` backs up a database to an SQL file.
- `mysql dbname < file.sql` restores a database from a file produced by `mysqldump`.

## Additional explanation (not from source)
- A single-database dump made this way does not include `CREATE DATABASE`, so the target database (`hr`) must
  exist before you restore into it.
