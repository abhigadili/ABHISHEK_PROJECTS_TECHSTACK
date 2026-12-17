# MySQL INSERT

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-basics/mysql-insert/ |
| **Category** | MySQL Basics › Modifying data in MySQL |
| **Sample database** | none (own demo tables `tasks`, `t`) |
| **MySQL version notes** | None stated in source |

## Overview
This tutorial shows how the `INSERT` statement adds one or several rows to a table, how default values and the `DEFAULT` keyword work, how to insert dates and expressions, and how to insert into a table that has only an auto-increment column.

## Introduction to the MySQL INSERT statement
Basic syntax:

```sql
INSERT INTO table_name(column1, column2,...) 
VALUES (value1, value2,...);
```

- After `INSERT INTO`, give the table name and, in parentheses, a comma-separated list of columns.
- After `VALUES`, give a parenthesised, comma-separated list of values for those columns.
- The number of values must equal the number of columns, and each value must sit in the same position as the column it belongs to.

To add several rows in one statement, list multiple value tuples separated by commas:

```sql
INSERT INTO table(column1, column2,...) 
VALUES 
  (value1, value2,...), 
  (value1, value2,...), 
  ...
  (value1, value2,...);
```

## MySQL INSERT statement examples
Practice table:

```sql
DROP TABLE IF EXISTS tasks;

CREATE TABLE tasks (
  task_id INT AUTO_INCREMENT PRIMARY KEY, 
  title VARCHAR(255) NOT NULL, 
  start_date DATE, 
  due_date DATE, 
  priority TINYINT NOT NULL DEFAULT 3, 
  description TEXT
);
```

### Example 1: Basic INSERT
```sql
INSERT INTO tasks(title, priority) 
VALUES('Learn MySQL INSERT Statement', 1);
```

**Output:**
```text
1 row(s) affected
```

- One row was added. Only `title` and `priority` were given; every other column got its default.
- `task_id` is `AUTO_INCREMENT`, so MySQL assigns the next sequential integer.
- `start_date`, `due_date` and `description` default to `NULL`, so they receive `NULL`.

```sql
SELECT * FROM tasks;
```

**Output:**
```text
+---------+------------------------------+------------+----------+----------+-------------+
| task_id | title                        | start_date | due_date | priority | description |
+---------+------------------------------+------------+----------+----------+-------------+
|       1 | Learn MySQL INSERT Statement | NULL       | NULL     |        1 | NULL        |
+---------+------------------------------+------------+----------+----------+-------------+
1 row in set (0.00 sec)
```

### Example 2: Inserting default values
There are two ways to put a column's default value into a row:
- Leave both the column and its value out of the statement.
- Name the column and write the `DEFAULT` keyword as its value.

The second approach:

```sql
INSERT INTO tasks(title, priority) 
VALUES('Understanding DEFAULT keyword', DEFAULT);
```

The table definition declares the default for `priority` as 3, so 3 is stored:

```sql
priority TINYINT NOT NULL DEFAULT 3
```

```sql
SELECT * FROM tasks;
```

**Output:**
```text
+---------+-------------------------------+------------+----------+----------+-------------+
| task_id | title                         | start_date | due_date | priority | description |
+---------+-------------------------------+------------+----------+----------+-------------+
|       1 | Learn MySQL INSERT Statement  | NULL       | NULL     |        1 | NULL        |
|       2 | Understanding DEFAULT keyword | NULL       | NULL     |        3 | NULL        |
+---------+-------------------------------+------------+----------+----------+-------------+
2 rows in set (0.00 sec)
```

### Example 3: Inserting dates
A date literal uses this format:

```sql
'YYYY-MM-DD'
```

- `YYYY`: four-digit year, e.g. 2018.
- `MM`: two-digit month, e.g. 01, 02, 12.
- `DD`: two-digit day, e.g. 01, 02, 30.

```sql
INSERT INTO tasks(title, start_date, due_date) 
VALUES ('Insert date into table', '2018-01-09', '2018-09-15');
```

**Output (table contents):**
```text
+---------+-------------------------------+------------+------------+----------+-------------+
| task_id | title                         | start_date | due_date   | priority | description |
+---------+-------------------------------+------------+------------+----------+-------------+
|       1 | Learn MySQL INSERT Statement  | NULL       | NULL       |        1 | NULL        |
|       2 | Understanding DEFAULT keyword | NULL       | NULL       |        3 | NULL        |
|       3 | Insert date into table        | 2018-01-09 | 2018-09-15 |        3 | NULL        |
+---------+-------------------------------+------------+------------+----------+-------------+
3 rows in set (0.00 sec)
```

### Example 4: Using expressions in VALUES
Values can be expressions. Here `CURRENT_DATE()`, which returns the current system date, fills both date columns:

```sql
INSERT INTO tasks(title, start_date, due_date) 
VALUES 
  (
    'Use current date for the task', 
    CURRENT_DATE(), 
    CURRENT_DATE()
  );
```

**Output (table contents):**
```text
+---------+-------------------------------+------------+------------+----------+-------------+
| task_id | title                         | start_date | due_date   | priority | description |
+---------+-------------------------------+------------+------------+----------+-------------+
|       1 | Learn MySQL INSERT Statement  | NULL       | NULL       |        1 | NULL        |
|       2 | Understanding DEFAULT keyword | NULL       | NULL       |        3 | NULL        |
|       3 | Insert date into table        | 2018-01-09 | 2018-09-15 |        3 | NULL        |
|       4 | Use current date for the task | 2023-12-28 | 2023-12-28 |        3 | NULL        |
+---------+-------------------------------+------------+------------+----------+-------------+
4 rows in set (0.00 sec)
```

### Example 5: Inserting multiple rows
```sql
INSERT INTO tasks(title, priority)
VALUES
	('My first task', 1),
	('It is the second task',2),
	('This is the third task of the week',3);
```

Each row is its own value list in the `VALUES` clause. MySQL reports:

```text
3 row(s) affected Records: 3  Duplicates: 0  Warnings: 0
```

All three rows were inserted with no duplicates and no warnings.

```sql
SELECT * FROM tasks;
```

**Output:**
```text
+---------+------------------------------------+------------+------------+----------+-------------+
| task_id | title                              | start_date | due_date   | priority | description |
+---------+------------------------------------+------------+------------+----------+-------------+
|       1 | Learn MySQL INSERT Statement       | NULL       | NULL       |        1 | NULL        |
|       2 | Understanding DEFAULT keyword      | NULL       | NULL       |        3 | NULL        |
|       3 | Insert date into table             | 2018-01-09 | 2018-09-15 |        3 | NULL        |
|       4 | Use current date for the task      | 2023-12-28 | 2023-12-28 |        3 | NULL        |
|       5 | My first task                      | NULL       | NULL       |        1 | NULL        |
|       6 | It is the second task              | NULL       | NULL       |        2 | NULL        |
|       7 | This is the third task of the week | NULL       | NULL       |        3 | NULL        |
+---------+------------------------------------+------------+------------+----------+-------------+
7 rows in set (0.00 sec)
```

### Example 6: Table with only an auto-increment column
```sql
CREATE TABLE t(
   id INT AUTO_INCREMENT PRIMARY KEY
);
```

Insert a row that simply takes the generated value. No column list and an empty `VALUES()` are used:

```sql
INSERT INTO t VALUES();
```

```sql
SELECT * FROM t;
```

**Output:**
```text
+----+
| id |
+----+
|  1 |
+----+
1 row in set (0.00 sec)
```

## Key takeaways
- `INSERT` adds one or more rows to a table.

## Additional explanation (not from source)
- The date `2023-12-28` in Example 4 is simply the date the author ran the statement; you will see your own current date.
