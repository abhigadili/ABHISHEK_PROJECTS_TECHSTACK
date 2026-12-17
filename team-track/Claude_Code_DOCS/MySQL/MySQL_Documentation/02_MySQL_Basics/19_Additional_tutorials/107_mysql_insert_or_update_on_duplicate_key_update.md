# MySQL INSERT ON DUPLICATE KEY UPDATE Statement

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-basics/mysql-insert-or-update-on-duplicate-key-update/ |
| **Category** | MySQL Basics › Additional tutorials |
| **Sample database** | none (own demo table `employees`, not the classicmodels one) |
| **MySQL version notes** | Tutorial applies to MySQL 8.0.19+ (row and column aliases after `VALUES`) |

## Overview
`INSERT ... ON DUPLICATE KEY UPDATE` inserts a new row, but when the insert would violate a primary key or unique
constraint, it updates the existing row instead of raising an error. It is useful whenever you work with unique
keys or primary keys and want "insert or update" (upsert) behaviour.

**Version note:** the source states the tutorial is relevant to MySQL 8.0.19 or later.

## Introduction to the MySQL INSERT ON DUPLICATE KEY UPDATE statement
Syntax:

```sql
INSERT INTO table_name (column1, column2, ...)
VALUES (value1, value2, ...)
ON DUPLICATE KEY UPDATE
   column1 = new_value1, 
   column2 = new_value2, 
   ...;
```
- `INSERT INTO table_name` – the target table.
- `(column1, column2, ...)` – the columns to fill.
- `VALUES(...)` – the values for those columns.
- `ON DUPLICATE KEY UPDATE` – what to do when a duplicate key is detected.
- `column1 = new_value1, ...` – how the existing row should be changed in that case.

Affected-rows value reported by the statement:
- **1** – a new row was inserted.
- **2** – an existing row was updated.
- **0** – an existing row matched but nothing actually changed.

### Row aliases
After `VALUES` you can name the incoming row with `AS alias_name` and then refer to its values inside
`ON DUPLICATE KEY UPDATE`:

```sql
INSERT INTO table_name (column1, column2, ...)
VALUES (value1, value2, ...)
AS new_data -- Row alias
ON DUPLICATE KEY UPDATE
  column1 = new_data.column1,
  column2 = new_data.column2 + 1;
```

### Column aliases
You can also give the incoming columns their own aliases, which avoids ambiguity and shortens long column names:

```sql
INSERT INTO table_name (column1, column2, column3, ...)
VALUES (...)
AS new(alias1, alias2, alias3, ...)
ON DUPLICATE KEY UPDATE
  column1 = alias2 + alias3;
```

## MySQL INSERT ON DUPLICATE KEY UPDATE examples
Demo table:

```sql
CREATE TABLE employees(
   id INT PRIMARY KEY,
   name VARCHAR(255) NOT NULL,
   age INT NOT NULL,
   salary DECIMAL(10,2) NOT NULL,
   bonus DECIMAL(10,2) DEFAULT 0
);
```

### Example 1: Using a row alias
Insert an initial row:

```sql
INSERT INTO employees(id, name, age, salary)
VALUES(1, 'Jane Doe', 25, 120000);
```

```sql
SELECT * FROM employees;
```
**Output:**
```text
+----+----------+-----+-----------+-------+
| id | name     | age | salary    | bonus |
+----+----------+-----+-----------+-------+
|  1 | Jane Doe |  25 | 120000.00 |  0.00 |
+----+----------+-----+-----------+-------+
1 row in set (0.00 sec)
```

Insert again with the same id, updating on conflict:

```sql
INSERT INTO employees(id, name, age, salary)
VALUES (1, 'Jane Smith', 26, 130000)

AS new
ON DUPLICATE KEY UPDATE
   name = new.name,
   age = new.age,
   salary = new.salary;
```
**Output:**
```text
Query OK, 2 rows affected (0.00 sec)
```
`new` is the row alias. Since id 1 already exists, the existing row is updated (hence "2 rows affected") using the
values from the `VALUES` clause, accessed as `new.name`, `new.age` and `new.salary`.

```sql
SELECT * FROM employees;
```
**Output:**
```text
+----+------------+-----+-----------+-------+
| id | name       | age | salary    | bonus |
+----+------------+-----+-----------+-------+
|  1 | Jane Smith |  26 | 130000.00 |  0.00 |
+----+------------+-----+-----------+-------+
1 row in set (0.00 sec)
```

### Example 2: Updating another column on conflict
The update can set columns that are not in the insert list, here a bonus computed from the new salary:

```sql
INSERT INTO employees(id, name, age, salary)
VALUES(1, 'Jane Doe', 26, 140000)
AS new
ON DUPLICATE KEY UPDATE
   salary = new.salary,
   bonus = new.salary * 0.1;
```
**Output:**
```text
Query OK, 2 rows affected (0.01 sec)
```

```sql
SELECT * FROM employees;
```
**Output:**
```text
+----+------------+-----+-----------+----------+
| id | name       | age | salary    | bonus    |
+----+------------+-----+-----------+----------+
|  1 | Jane Smith |  26 | 140000.00 | 14000.00 |
+----+------------+-----+-----------+----------+
1 row in set (0.00 sec)
```
Only `salary` and `bonus` changed; the name stays `Jane Smith` because `name` was not in the update list.

## Key takeaways
- Add `ON DUPLICATE KEY UPDATE` to an `INSERT` to update the existing row instead of failing on a duplicate key.
- The affected-rows count is 1 for an insert, 2 for an update, 0 for no change.
- From MySQL 8.0.19, use a row alias (`AS new`) or column aliases to refer to the incoming values.

## Additional explanation (not from source)
- Before 8.0.19 the incoming value was referenced with `VALUES(column)`, e.g. `salary = VALUES(salary)`. That form
  is deprecated in 8.0.20+ in favour of row aliases.
