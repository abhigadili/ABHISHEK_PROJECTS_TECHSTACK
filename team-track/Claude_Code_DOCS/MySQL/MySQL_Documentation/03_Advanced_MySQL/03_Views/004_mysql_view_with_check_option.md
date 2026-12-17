# MySQL WITH CHECK OPTION Clause

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-views/mysql-view-with-check-option/ |
| **Category** | MySQL Views |
| **Sample database** | none (own demo database `mydb`, table `employees`) |
| **MySQL version notes** | None stated in source |

## Overview
The `WITH CHECK OPTION` clause keeps a view consistent: it stops inserts and updates made through the view
from producing rows that the view itself would not show.

## Introduction to WITH CHECK OPTION clause
- Views are often used to expose only a subset of a table's rows.
- A simple view is updatable, so you could write a row through it that falls outside the view's filter.
  Such a row "disappears" from the view right after being written, which makes the view inconsistent.
- Adding `WITH CHECK OPTION` to `CREATE VIEW` (or when altering the view) makes MySQL verify that every
  row inserted or updated through the view still satisfies the view definition.

Syntax — the clause goes at the end of the statement:

```sql
CREATE OR REPLACE VIEW view_name 
AS
  select_statement
WITH CHECK OPTION;
```

## MySQL WITH CHECK OPTION example

### Example 1: Create the demo table
(The source says "create a table called contacts", but the code creates `employees`.)

```sql
CREATE DATABASE mydb;

USE mydb;

CREATE TABLE employees(
    id INT AUTO_INCREMENT PRIMARY KEY,
    type VARCHAR(50) NOT NULL,
    name VARCHAR(255) NOT NULL
);

INSERT INTO employees (type, name) 
VALUES
('Full-time', 'John Doe'),
('Contractor', 'Jane Smith'),
('Temp', 'Alice Johnson'),
('Full-time', 'Bob Anderson'),
('Contractor', 'Charlie Brown'),
('Temp', 'David Lee'),
('Full-time', 'Eva Martinez'),
('Contractor', 'Frank White'),
('Temp', 'Grace Taylor'),
('Full-time', 'Henry Walker'),
('Contractor', 'Ivy Davis'),
('Temp', 'Jack Turner'),
('Full-time', 'Kelly Harris'),
('Contractor', 'Leo Wilson'),
('Temp', 'Mia Rodriguez'),
('Full-time', 'Nick Carter'),
('Contractor', 'Olivia Clark'),
('Temp', 'Pauline Hall'),
('Full-time', 'Quincy Adams');

SELECT * FROM employees;
```
**Output:**
```text
+----+------------+---------------+
| id | type       | name          |
+----+------------+---------------+
|  1 | Full-time  | John Doe      |
|  2 | Contractor | Jane Smith    |
|  3 | Temp       | Alice Johnson |
|  4 | Full-time  | Bob Anderson  |
|  5 | Contractor | Charlie Brown |
|  6 | Temp       | David Lee     |
|  7 | Full-time  | Eva Martinez  |
|  8 | Contractor | Frank White   |
|  9 | Temp       | Grace Taylor  |
| 10 | Full-time  | Henry Walker  |
| 11 | Contractor | Ivy Davis     |
| 12 | Temp       | Jack Turner   |
| 13 | Full-time  | Kelly Harris  |
| 14 | Contractor | Leo Wilson    |
| 15 | Temp       | Mia Rodriguez |
| 16 | Full-time  | Nick Carter   |
| 17 | Contractor | Olivia Clark  |
| 18 | Temp       | Pauline Hall  |
| 19 | Full-time  | Quincy Adams  |
+----+------------+---------------+
19 rows in set (0.00 sec)
```

### Example 2: Create the `contractors` view (no check option)
```sql
CREATE OR REPLACE VIEW contractors 
AS 
SELECT id, type, name 
FROM 
  employees 
WHERE 
  type = 'Contractor';
```

Query it:

```sql
SELECT * FROM contractors;
```
**Output:**
```text
+----+------------+---------------+
| id | type       | name          |
+----+------------+---------------+
|  2 | Contractor | Jane Smith    |
|  5 | Contractor | Charlie Brown |
|  8 | Contractor | Frank White   |
| 11 | Contractor | Ivy Davis     |
| 14 | Contractor | Leo Wilson    |
| 17 | Contractor | Olivia Clark  |
+----+------------+---------------+
6 rows in set (0.00 sec)
```

### Example 3: Insert a matching row through the view
Because the view is updatable, you can add a contractor via the view:

```sql
INSERT INTO contractors(name, type)
VALUES('Andy Black', 'Contractor');
```
**Output:**
```text
Query OK, 1 row affected (0.00 sec)
```
The row goes into `employees`. Querying the view again shows it:

```text
+----+------------+---------------+
| id | type       | name          |
+----+------------+---------------+
|  2 | Contractor | Jane Smith    |
|  5 | Contractor | Charlie Brown |
|  8 | Contractor | Frank White   |
| 11 | Contractor | Ivy Davis     |
| 14 | Contractor | Leo Wilson    |
| 17 | Contractor | Olivia Clark  |
| 20 | Contractor | Andy Black    |
+----+------------+---------------+
7 rows in set (0.00 sec)
```

### Example 4: The problem — inserting a row the view cannot see
Nothing stops you from inserting a `Full-time` employee through the `contractors` view:

```sql
INSERT INTO contractors(name, type)
VALUES('Deric Seetoh', 'Full-time');
```
**Output:**
```text
Query OK, 1 row affected (0.00 sec)
```
The row is stored in `employees`, yet it is invisible through `contractors`.

### Example 5: Add WITH CHECK OPTION
```sql
CREATE OR REPLACE VIEW contractors 
AS 
SELECT id, type, name 
FROM 
  employees 
WHERE 
  type = 'Contractor'
WITH CHECK OPTION;
```
Now try the same kind of insert:

```sql
INSERT INTO contractors(name, type)
VALUES('Brad Knox', 'Full-time');
```
**Output:**
```text
ERROR 1369 (HY000): CHECK OPTION failed 'mydb.contractors'
```
With the check option in place, MySQL compares the new row against the view's `WHERE` condition. The row
does not satisfy `type = 'Contractor'`, so the insert is rejected with an error.

## Key takeaways
- Put `WITH CHECK OPTION` in the `CREATE VIEW` statement to keep a view consistent, i.e. to block
  inserts/updates of rows the view would not display.

## Additional explanation (not from source)
- The same check applies to `UPDATE`: changing a contractor's `type` to `'Temp'` through the view would also
  fail with error 1369.
