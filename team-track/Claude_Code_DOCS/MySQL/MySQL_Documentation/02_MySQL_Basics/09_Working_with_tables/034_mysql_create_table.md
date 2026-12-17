# MySQL CREATE TABLE

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-basics/mysql-create-table/ |
| **Category** | MySQL Basics › Working with tables |
| **Sample database** | none - own database `test` with tables `tasks`, `checklists` |
| **MySQL version notes** | InnoDB is the default storage engine since MySQL 5.5 (MyISAM before that) |

## Overview
`CREATE TABLE` defines a new table in a database: its columns, data types, constraints and storage engine.

## Introduction to CREATE TABLE

```sql
CREATE TABLE [IF NOT EXISTS] table_name(
   column1 datatype constraints,
   column2 datatype constraints,
   ...
) ENGINE=storage_engine;
```

- `table_name` - name of the new table.
- `column1`, `column2`, ... - column names.
- `datatype` - the data type of each column, e.g. `INT`, `VARCHAR`, `DATE`.
- `constraints` - optional rules such as `NOT NULL`, `UNIQUE`, `PRIMARY KEY` and `FOREIGN KEY`.
- Creating a table whose name already exists gives an error; `IF NOT EXISTS` prevents that.
- Each MySQL table uses a storage engine (e.g. InnoDB, MyISAM), set with the `ENGINE` clause. Without it,
  the default engine, InnoDB, is used.

**Version note:** InnoDB has been the default storage engine since MySQL 5.5; earlier versions defaulted
to MyISAM. InnoDB brings RDBMS features such as ACID transactions, referential integrity and crash recovery.

## CREATE TABLE examples

### Example 1: Basic CREATE TABLE

Create a table named `tasks`:

```sql
CREATE TABLE tasks (
    id INT PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    start_date DATE,
    due_date DATE
);
```

The four columns:
- `id` - `INT`, the primary key.
- `title` - `VARCHAR`, must not be `NULL`.
- `start_date` and `due_date` - `DATE`, may be `NULL`.

> **Added note (not from source):** the source text calls the last column `end_date`, but the SQL defines
> it as `due_date`.

Running it from the terminal:

First, log in with an account that has the `CREATE` privilege:

```bash
mysql -u root -p
```

Enter the password at the prompt:

```text
Enter password: ********
```

Next, create a database named `test`:

```sql
CREATE DATABASE test;
```

If it already exists, you can drop it before running the statement above:

```sql
DROP DATABASE test;
```

Then switch to it:

```sql
USE test;
```

After that, run the `CREATE TABLE` statement:

```sql
CREATE TABLE tasks (
    id INT PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    start_date DATE,
    due_date DATE
);
```

Finally, list the tables in `test`:

```sql
SHOW TABLES;
```

**Output:**
```text
+----------------+
| Tables_in_test |
+----------------+
| tasks          |
+----------------+
1 row in set (0.00 sec)
```

The new `tasks` table is listed.

### Example 2: CREATE TABLE with a foreign key

Each task may have a checklist, stored in a `checklists` table:

```sql
CREATE TABLE checklists(
  id INT, 
  task_id INT, 
  title VARCHAR(255) NOT NULL, 
  is_completed BOOLEAN NOT NULL DEFAULT FALSE, 
  PRIMARY KEY (id, task_id), 
  FOREIGN KEY (task_id) 
      REFERENCES tasks (id) 
      ON UPDATE RESTRICT 
      ON DELETE CASCADE
);
```

The primary key spans two columns, so it is declared as a table-level constraint:

```sql
PRIMARY KEY (id, task_id)
```

`task_id` references `id` in `tasks`; a foreign key constraint defines that relationship:

```sql
FOREIGN KEY (task_id) 
    REFERENCES tasks (id) 
    ON UPDATE RESTRICT 
    ON DELETE CASCADE
```

(The source points to a separate foreign key tutorial for details.)

## Key takeaways
- `CREATE TABLE` creates a new table.

## Additional explanation (not from source)
- `ON DELETE CASCADE` removes a task's checklist rows when the task is deleted; `ON UPDATE RESTRICT` blocks
  changing a task `id` that checklist rows still reference.
