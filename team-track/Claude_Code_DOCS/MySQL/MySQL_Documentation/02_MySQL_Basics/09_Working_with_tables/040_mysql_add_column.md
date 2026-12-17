# How to Add Columns to a Table Using MySQL ADD COLUMN Statement

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-basics/mysql-add-column/ |
| **Category** | MySQL Basics › Working with tables |
| **Sample database** | none - own demo tables `vendors`, `contacts` (the existence check queries schema `classicmodels`) |
| **MySQL version notes** | None stated in source |

## Overview
How to add one or more columns to an existing table with `ALTER TABLE ... ADD COLUMN`.

## Introduction to ADD COLUMN

```sql
ALTER TABLE table_name
ADD COLUMN new_column_name data_type 
[FIRST | AFTER existing_column];
```

- After `ALTER TABLE`, give the table to extend.
- After `ADD COLUMN`, define the new column and its attributes. `COLUMN` is optional.
- Optionally choose a position: `FIRST` makes it the first column; `AFTER existing_column` places it after
  a given column. With no position, it becomes the last column.

Several columns at once, using multiple `ADD COLUMN` clauses:

```sql
ALTER TABLE table_name
ADD [COLUMN] new_column_name data_type [FIRST|AFTER existing_column],
ADD [COLUMN] new_column_name data_type [FIRST|AFTER existing_column],
...;
```

## ADD COLUMN examples

Create a `vendors` table with `id` and `name`:

```sql
CREATE TABLE vendors (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255)
);
```

> **Added note (not from source):** the source code reads `PRIMARY KEY,l` - a stray `l` that would cause a
> syntax error; it has been removed above.

### Example 1: Add one column at a chosen position

Add `phone` after `name`:

```sql
ALTER TABLE vendors
ADD COLUMN phone VARCHAR(15) AFTER name;
```

Because `AFTER name` is given, `phone` is placed right after `name`. Show the columns with `DESC`:

```sql
DESC vendors;
```

**Output:**
```text
+-------+--------------+------+-----+---------+----------------+
| Field | Type         | Null | Key | Default | Extra          |
+-------+--------------+------+-----+---------+----------------+
| id    | int          | NO   | PRI | NULL    | auto_increment |
| name  | varchar(255) | YES  |     | NULL    |                |
| phone | varchar(15)  | YES  |     | NULL    |                |
+-------+--------------+------+-----+---------+----------------+
3 rows in set (0.00 sec)
```

### Example 2: Add a column at the end

```sql
ALTER TABLE vendors
ADD COLUMN vendor_group INT NOT NULL;
```

No position is given, so `vendor_group` becomes the last column:

```sql
DESC vendors;
```

**Output:**
```text
+--------------+--------------+------+-----+---------+----------------+
| Field        | Type         | Null | Key | Default | Extra          |
+--------------+--------------+------+-----+---------+----------------+
| id           | int          | NO   | PRI | NULL    | auto_increment |
| name         | varchar(255) | YES  |     | NULL    |                |
| phone        | varchar(15)  | YES  |     | NULL    |                |
| vendor_group | int          | NO   |     | NULL    |                |
+--------------+--------------+------+-----+---------+----------------+
4 rows in set (0.00 sec)
```

### Example 3: Add two columns to a table with data

First, insert some rows:

```sql
INSERT INTO vendors(name,phone,vendor_group)
VALUES('IBM','(408)-298-2987',1),
      ('Microsoft','(408)-298-2988',1);
```

Second, query them:

```sql
SELECT 
  id, 
  name, 
  phone, 
  vendor_group 
FROM 
  vendors;
```

**Output:**
```text
+----+-----------+----------------+--------------+
| id | name      | phone          | vendor_group |
+----+-----------+----------------+--------------+
|  1 | IBM       | (408)-298-2987 |            1 |
|  2 | Microsoft | (408)-298-2988 |            1 |
+----+-----------+----------------+--------------+
2 rows in set (0.00 sec)
```

Third, add `email` and `hourly_rate` with two `ADD` clauses:

```sql
ALTER TABLE vendors
ADD COLUMN email VARCHAR(100) NOT NULL,
ADD COLUMN hourly_rate decimal(10,2) NOT NULL;
```

Both new columns are `NOT NULL` while the table already has rows, so MySQL fills existing rows with default
values. Retrieve the data:

```sql
SELECT 
  id, 
  name, 
  phone, 
  vendor_group, 
  email, 
  hourly_rate 
FROM 
  vendors;
```

**Output:**
```text
+----+-----------+----------------+--------------+-------+-------------+
| id | name      | phone          | vendor_group | email | hourly_rate |
+----+-----------+----------------+--------------+-------+-------------+
|  1 | IBM       | (408)-298-2987 |            1 |       |        0.00 |
|  2 | Microsoft | (408)-298-2988 |            1 |       |        0.00 |
+----+-----------+----------------+--------------+-------+-------------+
2 rows in set (0.00 sec)
```

`email` is filled with empty strings (not `NULL`) and `hourly_rate` with `0.00`.

### Example 4: Adding a column that already exists

Adding an existing column fails:

```sql
ALTER TABLE vendors
ADD COLUMN vendor_group INT NOT NULL;
```

**Output:**
```text
Error Code: 1060. Duplicate column name 'vendor_group'
```

With few columns this is easy to avoid, but in a table with hundreds of columns you may want to check first.
MySQL has no `ADD COLUMN IF NOT EXISTS`; instead, query `information_schema.columns`:

```sql
SELECT 
    IF(count(*) = 1, 'Exist','Not Exist') AS result
FROM
    information_schema.columns
WHERE
    table_schema = 'classicmodels'
        AND table_name = 'vendors'
        AND column_name = 'phone';
```

**Output:**
```text
+-----------+
| result    |
+-----------+
| Not Exist |
+-----------+
1 row in set (0.00 sec)
```

- The `WHERE` clause supplies three values: schema (database), table name and column name.
- `IF()` turns the count into `Exist` or `Not Exist`.

### Example 5: Adding an auto-increment column

A table may have at most one auto-increment column, and it must be defined as a key.

First, create `contacts`:

```sql
CREATE TABLE contacts(
   name VARCHAR(255) NOT NULL
);
```

Second, insert rows:

```sql
INSERT INTO contacts(name) 
VALUES 
   ('John'), 
   ('Jane');
```

Third, view the data:

```sql
SELECT * FROM contacts;
```

**Output:**
```text
+------+
| name |
+------+
| John |
| Jane |
+------+
2 rows in set (0.00 sec)
```

Fourth, add `id` as an auto-increment primary key:

```sql
ALTER TABLE contacts 
ADD COLUMN id INT AUTO_INCREMENT 
PRIMARY KEY;
```

Fifth, describe the table:

```sql
DESC contacts;
```

**Output:**
```text
+-------+--------------+------+-----+---------+----------------+
| Field | Type         | Null | Key | Default | Extra          |
+-------+--------------+------+-----+---------+----------------+
| name  | varchar(255) | NO   |     | NULL    |                |
| id    | int          | NO   | PRI | NULL    | auto_increment |
+-------+--------------+------+-----+---------+----------------+
2 rows in set (0.03 sec)
```

Finally, view the data again:

```sql
SELECT * FROM contacts;
```

**Output:**
```text
+------+----+
| name | id |
+------+----+
| John |  1 |
| Jane |  2 |
+------+----+
2 rows in set (0.00 sec)
```

MySQL generated `id` values for the existing rows automatically.

## Key takeaways
- Use the `ADD COLUMN` clause of `ALTER TABLE` to add one or more columns to a table.

## Additional explanation (not from source)
- The `information_schema` check in Example 4 returns `Not Exist` in the source because the `vendors` table
  there was not in the `classicmodels` schema; set `table_schema` to the database that actually holds your table.
