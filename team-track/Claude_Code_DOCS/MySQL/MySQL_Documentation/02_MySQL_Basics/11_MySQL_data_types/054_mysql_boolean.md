# MySQL BOOLEAN Data Type

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-basics/mysql-boolean/ |
| **Category** | MySQL Basics › MySQL data types |
| **Sample database** | none (own demo table `tasks`) |
| **MySQL version notes** | None stated in source |

## Overview
MySQL has no separate Boolean type. It represents Boolean values with `TINYINT(1)`, and accepts `BOOLEAN` and `BOOL`
as convenient synonyms for it.

## Introduction to BOOLEAN
Instead of writing:

```sql
column_name TINYINT(1)
```

you can write:

```sql
column_name BOOL
```

- By convention, 0 means false and any non-zero value means true.
- The literals `true` and `false` are case-insensitive and equal 1 and 0:

```sql
SELECT true, false, TRUE, FALSE, True, False;
```

**Output:**
```text
1 0 1 0 1 0
```

## BOOLEAN example

### Step 1: Create a table with a BOOLEAN column
```sql
CREATE TABLE tasks (
    id INT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    completed BOOLEAN
);
```

`completed` is declared `BOOLEAN`, but since that's a synonym, `DESCRIBE` reports `tinyint(1)`:

```sql
DESCRIBE tasks;
```

**Output:**
```text
+-----------+--------------+------+-----+---------+----------------+
| Field     | Type         | Null | Key | Default | Extra          |
+-----------+--------------+------+-----+---------+----------------+
| id        | int          | NO   | PRI | NULL    | auto_increment |
| title     | varchar(255) | NO   |     | NULL    |                |
| completed | tinyint(1)   | YES  |     | NULL    |                |
+-----------+--------------+------+-----+---------+----------------+
3 rows in set (0.00 sec)
```

### Step 2–3: Insert true/false and read them back
```sql
INSERT INTO tasks(title, completed) 
VALUES 
  ('Master MySQL Boolean type', true), 
  ('Design database table', false);
```

MySQL stores these as 1 and 0.

```sql
SELECT 
  id, 
  title, 
  completed 
FROM 
  tasks;
```

**Output:**
```text
+----+---------------------------+-----------+
| id | title                     | completed |
+----+---------------------------+-----------+
|  1 | Master MySQL Boolean type |         1 |
|  2 | Design database table     |         0 |
+----+---------------------------+-----------+
2 rows in set (0.00 sec)
```

### Step 4–5: Values other than 0 and 1
Because the column is really `TINYINT(1)`, it accepts other integers:

```sql
INSERT INTO tasks(title, completed) 
VALUES 
  ('Test Boolean with a number', 2);
```

**Output:**
```text
Query OK, 1 row affected (0.01 sec)
```

```sql
SELECT * FROM tasks;
```

**Output:**
```text
+----+----------------------------+-----------+
| id | title                      | completed |
+----+----------------------------+-----------+
|  1 | Master MySQL Boolean type  |         1 |
|  2 | Design database table      |         0 |
|  3 | Test Boolean with a number |         2 |
+----+----------------------------+-----------+
3 rows in set (0.00 sec)
```

To display `true`/`false` text, use `IF()`:

```sql
SELECT 
  id, 
  title, 
  IF(completed, 'true', 'false') completed 
FROM 
  tasks;
```

**Output:**
```text
+----+----------------------------+-----------+
| id | title                      | completed |
+----+----------------------------+-----------+
|  1 | Master MySQL Boolean type  | true      |
|  2 | Design database table      | false     |
|  3 | Test Boolean with a number | true      |
+----+----------------------------+-----------+
3 rows in set (0.00 sec)
```

### Step 6–7: Storing NULL
```sql
INSERT INTO tasks(title, completed) 
VALUES 
  ('Test Boolean with NULL', NULL);
```

```sql
SELECT * FROM tasks;
```

**Output:**
```text
+----+----------------------------+-----------+
| id | title                      | completed |
+----+----------------------------+-----------+
|  1 | Master MySQL Boolean type  |         1 |
|  2 | Design database table      |         0 |
|  3 | Test Boolean with a number |         2 |
|  4 | Test Boolean with NULL     |      NULL |
+----+----------------------------+-----------+
4 rows in set (0.00 sec)
```

## BOOLEAN operators
A first attempt at finding completed tasks:

```sql
SELECT 
    id, title, completed
FROM
    tasks
WHERE
    completed = TRUE;
```

**Output:**
```text
+----+---------------------------+-----------+
| id | title                     | completed |
+----+---------------------------+-----------+
|  1 | Master MySQL Boolean type |         1 |
+----+---------------------------+-----------+
1 row in set (0.00 sec)
```

Task 3 (value 2) is missing, because `TRUE` equals 1, and 2 ≠ 1. Use the `IS` operator instead, which tests truth
rather than equality:

```sql
SELECT 
  id, 
  title, 
  completed 
FROM 
  tasks 
WHERE 
  completed IS TRUE;
```

**Output:**
```text
+----+----------------------------+-----------+
| id | title                      | completed |
+----+----------------------------+-----------+
|  1 | Master MySQL Boolean type  |         1 |
|  3 | Test Boolean with a number |         2 |
+----+----------------------------+-----------+
2 rows in set (0.00 sec)
```

For pending tasks, use `IS FALSE` or `IS NOT TRUE`:

```sql
SELECT 
  id, 
  title, 
  completed 
FROM 
  tasks 
WHERE 
  completed IS NOT TRUE;
```

**Output:**
```text
+----+------------------------+-----------+
| id | title                  | completed |
+----+------------------------+-----------+
|  2 | Design database table  |         0 |
|  4 | Test Boolean with NULL |      NULL |
+----+------------------------+-----------+
2 rows in set (0.00 sec)
```

## Key takeaways
- MySQL has no dedicated Boolean type; it uses `TINYINT(1)`.
- `BOOLEAN` (and `BOOL`) are synonyms for `TINYINT(1)`.
- Zero is false; non-zero is true. Prefer `IS TRUE` / `IS NOT TRUE` over `= TRUE` when testing.

## Additional explanation (not from source)
- `IS FALSE` would return only task 2; `IS NOT TRUE` also includes the `NULL` row, as the output shows.
