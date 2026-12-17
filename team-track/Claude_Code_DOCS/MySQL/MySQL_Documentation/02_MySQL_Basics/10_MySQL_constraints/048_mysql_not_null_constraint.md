# MySQL NOT NULL Constraint

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-basics/mysql-not-null-constraint/ |
| **Category** | MySQL Basics › MySQL constraints |
| **Sample database** | none (own demo table `tasks`) |
| **MySQL version notes** | None stated in source |

## Overview
A `NOT NULL` constraint guarantees that a column never holds `NULL`. This tutorial covers declaring it, adding it to
an existing column, and removing it.

## Introduction to NOT NULL constraints
Syntax:

```sql
column_name data_type NOT NULL;
```

A column carries at most one `NOT NULL` constraint. Inserting or updating a `NULL` into such a column produces an
error.

### Example 1: Creating a table with NOT NULL columns
```sql
CREATE TABLE tasks (
    id INT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    start_date DATE NOT NULL,
    end_date DATE
);
```

- `title` and `start_date` are explicitly `NOT NULL`.
- `id` is the primary key, which implies `NOT NULL`.
- `end_date` allows `NULL`, since a task's completion date may be unknown when it is created.

```sql
DESC tasks;
```

**Output:**
```text
+------------+--------------+------+-----+---------+----------------+
| Field      | Type         | Null | Key | Default | Extra          |
+------------+--------------+------+-----+---------+----------------+
| id         | int          | NO   | PRI | NULL    | auto_increment |
| title      | varchar(255) | NO   |     | NULL    |                |
| start_date | date         | NO   |     | NULL    |                |
| end_date   | date         | YES  |     | NULL    |                |
+------------+--------------+------+-----+---------+----------------+
4 rows in set (0.01 sec)
```

The tutorial recommends making every column `NOT NULL` unless there is a specific reason not to, because `NULL`s
complicate queries and force you to use functions such as `ISNULL()`, `IFNULL()` and `NULLIF()`.

## Adding a NOT NULL constraint to an existing column
Normally `NOT NULL` is set at table creation. To add it later:

1. Check the column for existing `NULL` values.
2. Replace those `NULL`s with real values.
3. Change the column definition to include `NOT NULL`.

### Example 2: Making `end_date` mandatory
Insert sample rows:

```sql
INSERT INTO tasks(title ,start_date, end_date)
VALUES('Learn MySQL NOT NULL constraint', '2017-02-01','2017-02-02'),
      ('Check and update NOT NULL constraint to your database', '2017-02-01',NULL);
```

Suppose every new task must now have an estimated end date. Find rows where `end_date` is `NULL`:

```sql
SELECT * FROM tasks 
WHERE end_date IS NULL;
```

**Output:**
```text
+----+-------------------------------------------------------+------------+----------+
| id | title                                                 | start_date | end_date |
+----+-------------------------------------------------------+------------+----------+
|  2 | Check and update NOT NULL constraint to your database | 2017-02-01 | NULL     |
+----+-------------------------------------------------------+------------+----------+
1 row in set (0.00 sec)
```

One row has a missing end date. Fill it using a rule: end date = start date plus one week:

```sql
UPDATE tasks 
SET 
    end_date = start_date + 7
WHERE
    end_date IS NULL;
```

Verify:

```sql
SELECT * FROM tasks;
```

**Output:**
```text
+----+-------------------------------------------------------+------------+------------+
| id | title                                                 | start_date | end_date   |
+----+-------------------------------------------------------+------------+------------+
|  1 | Learn MySQL NOT NULL constraint                       | 2017-02-01 | 2017-02-02 |
|  2 | Check and update NOT NULL constraint to your database | 2017-02-01 | 2017-02-08 |
+----+-------------------------------------------------------+------------+------------+
2 rows in set (0.00 sec)
```

Now add the constraint with `ALTER TABLE ... CHANGE`, whose general form is:

```sql
ALTER TABLE table_name
CHANGE 
   old_column_name 
   new_column_name column_definition;
```

Keep the same name for old and new, and add `NOT NULL` to the definition:

```sql
ALTER TABLE tasks 
CHANGE 
    end_date 
    end_date DATE NOT NULL;
```

Verify:

```sql
DESC tasks;
```

**Output:**
```text
+------------+--------------+------+-----+---------+----------------+
| Field      | Type         | Null | Key | Default | Extra          |
+------------+--------------+------+-----+---------+----------------+
| id         | int          | NO   | PRI | NULL    | auto_increment |
| title      | varchar(255) | NO   |     | NULL    |                |
| start_date | date         | NO   |     | NULL    |                |
| end_date   | date         | NO   |     | NULL    |                |
+------------+--------------+------+-----+---------+----------------+
4 rows in set (0.00 sec)
```

`end_date` now shows `NO` in the `Null` column.

## Removing a NOT NULL constraint
Use `ALTER TABLE ... MODIFY`:

```sql
ALTER TABLE table_name
MODIFY column_name column_definition;
```

The new definition must repeat the column's original definition, minus `NOT NULL`.

### Example 3: Removing NOT NULL from `end_date`
```sql
ALTER TABLE tasks 
MODIFY end_date DATE;
```

```sql
DESC tasks;
```

**Output:**
```text
+------------+--------------+------+-----+---------+----------------+
| Field      | Type         | Null | Key | Default | Extra          |
+------------+--------------+------+-----+---------+----------------+
| id         | int          | NO   | PRI | NULL    | auto_increment |
| title      | varchar(255) | NO   |     | NULL    |                |
| start_date | date         | NO   |     | NULL    |                |
| end_date   | date         | YES  |     | NULL    |                |
+------------+--------------+------+-----+---------+----------------+
4 rows in set (0.00 sec)
```

## Key takeaways
- `NOT NULL` keeps `NULL` values out of a column.
- Add it to an existing column with `ALTER TABLE ... CHANGE` (after cleaning up existing `NULL`s).
- Remove it with `ALTER TABLE ... MODIFY`.

## Additional explanation (not from source)
- `start_date + 7` performs numeric arithmetic on the date (20170201 + 7 = 20170208), which only gives a valid
  date when it does not cross a month boundary. `DATE_ADD(start_date, INTERVAL 7 DAY)` is the reliable form.
- `ALTER TABLE tasks MODIFY end_date DATE NOT NULL;` would also add the constraint.
