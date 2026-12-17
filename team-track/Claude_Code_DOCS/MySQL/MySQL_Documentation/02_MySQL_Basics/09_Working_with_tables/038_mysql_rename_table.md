# MySQL RENAME TABLE Statement

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-basics/mysql-rename-table/ |
| **Category** | MySQL Basics › Working with tables |
| **Sample database** | none - own database `hr` with tables `employees`, `departments` |
| **MySQL version notes** | None stated in source |

## Overview
How to rename tables with `RENAME TABLE` and with `ALTER TABLE`, and what breaks when a table that other
objects depend on is renamed.

## Introduction to RENAME TABLE
Business needs change, and a table may need a name that fits better. MySQL can rename one or more tables:

```sql
RENAME TABLE table_name
TO new_table_name;
```

- `table_name` - the existing table's name.
- `new_table_name` - the name it should get.

Points to keep in mind:
- The table `table_name` must exist, otherwise the statement fails.
- There must be no active transactions or locked tables while it runs.
- `RENAME TABLE` cannot rename a temporary table; `ALTER TABLE` can.
- Privileges granted on the old table are not carried over - you must move them to the new name yourself.
- Assess the impact first: application code that uses the table must be updated, and so must views, stored
  procedures, triggers and foreign key constraints that reference it. The examples below demonstrate this.

## RENAME TABLE examples

### Setup: the hr database
First, create a database `hr` with `employees` and `departments` (the source shows a diagram):

```sql
CREATE DATABASE IF NOT EXISTS hr;
```

```sql
CREATE TABLE departments (
    department_id INT AUTO_INCREMENT PRIMARY KEY,
    dept_name VARCHAR(100) NOT NULL
);

CREATE TABLE employees (
    id int AUTO_INCREMENT primary key,
    first_name VARCHAR(50) not null,
    last_name VARCHAR(50) not null,
    department_id INT not null,
    FOREIGN KEY (department_id)
        REFERENCES departments (department_id)
);
```

Second, add sample data:

```sql
INSERT INTO departments(dept_name) 
VALUES 
  ('Sales'), 
  ('Markting'), 
  ('Finance'), 
  ('Accounting'), 
  ('Warehouses'), 
  ('Production');
```

```sql
INSERT INTO employees(
  first_name, last_name, department_id
) 
VALUES 
  ('John', 'Doe', 1), 
  ('Bush', 'Lily', 2), 
  ('David', 'Dave', 3), 
  ('Mary', 'Jane', 4), 
  ('Jonatha', 'Josh', 5), 
  ('Mateo', 'More', 1);
```

Third, query both tables:

```sql
SELECT 
    department_id, dept_name
FROM
    departments;
```

**Output:** shown in the source only as a screenshot - the six departments.

```sql
SELECT 
    id, first_name, last_name, department_id
FROM
    employees;
```

**Output:** shown in the source only as a screenshot - the six employees with their `department_id`.

### Example 1: Renaming a table that a view uses

A view that references the renamed table becomes invalid and must be fixed by hand.

Create the view `v_employee_info`, which inner-joins `employees` and `departments`:

```sql
CREATE VIEW v_employee_info as 
SELECT 
  id, 
  first_name, 
  last_name, 
  dept_name 
from 
  employees 
  inner join departments USING (department_id);
```

Query it:

```sql
SELECT * FROM v_employee_info;
```

**Output:** shown in the source only as a screenshot - id, names and department name of each employee.

Now rename `employees` to `people` and query the view again:

```sql
RENAME TABLE employees TO people;
```

```sql
SELECT * FROM v_employee_info;
```

**Error:**
```text
Error Code: 1356. View 'hr.v_employee_info' references invalid table(s) or 
column(s) or function(s) or definer/invoker of view lack rights to use them
```

`CHECK TABLE` reports the view's status:

```sql
CHECK TABLE v_employee_info;
```

**Output:** shown in the source only as a screenshot - the check reports the view as broken.

The fix is to edit `v_employee_info` manually so it uses `people` instead of `employees`.

### Example 2: Renaming a table that a stored procedure uses

Stored procedures that reference the table must likewise be edited by hand.

First, rename `people` back to `employees`:

```sql
RENAME TABLE people TO employees;
```

Then create a procedure `get_employee` that reads from `employees`:

```sql
DELIMITER $$

CREATE PROCEDURE get_employee(IN p_id INT)
BEGIN
	SELECT first_name, last_name, dept_name
	FROM employees
	INNER JOIN departments using (department_id)
	WHERE id = p_id;
END$$

DELIMITER ;
```

Call it for the employee with ID 1:

```sql
CALL get_employee(1);
```

**Output:** shown in the source only as a screenshot - first name, last name and department of employee 1.

Rename `employees` to `people` again:

```sql
RENAME TABLE employees TO people;
```

Call the procedure for employee 2:

```sql
CALL get_employee(2);
```

**Error:**
```text
Error Code: 1146. Table 'hr.employees' doesn't exist
```

The procedure body must be changed by hand to use `people`.

### Example 3: Renaming a table referenced by foreign keys

`departments` is linked to `employees` through `department_id`; `employees.department_id` is a foreign
key pointing at `departments`. Renaming `departments` does not automatically update the foreign keys that
reference it - the source says you must drop and recreate them manually.

```sql
RENAME TABLE departments TO depts;
```

The tutorial then deletes department 1 and expects the related `people` rows to be deleted too. Because
the table was renamed without adjusting the foreign key, MySQL reports an error:

```sql
DELETE FROM depts 
WHERE
    department_id = 1
```

**Output:**
```text
Error Code: 1451. Cannot delete or update a parent row: a foreign key constraint fails (`hr`.`people`, CONSTRAINT `people_ibfk_1` FOREIGN KEY (`department_id`) REFERENCES `depts` (`department_id`))
```

> **Added note (not from source):** the constraint was declared without `ON DELETE CASCADE`, so deleting a
> referenced parent row would be refused even without the rename; note also that the error message shows the
> constraint now pointing at `depts`, i.e. MySQL did follow the rename in the constraint definition.

## Renaming multiple tables

Several tables can be renamed in one statement:

```sql
RENAME TABLE 
   table_name1 TO new_table_name1,
   table_name2 TO new_table_name2,
   ...;
```

Rename `depts` and `people` back to `departments` and `employees`:

```sql
RENAME TABLE depts TO departments,
             people TO employees;
```

The source says `RENAME TABLE` is "not atomic", yet goes on to explain that if any error occurs MySQL rolls
back every rename in the statement to the old names.

> **Added note (not from source):** that rollback behaviour is what "atomic" means - MySQL documents
> `RENAME TABLE` as an atomic operation (all renames succeed or none do).

## Renaming tables with ALTER TABLE

```sql
ALTER TABLE old_table_name
RENAME TO new_table_name;
```

Unlike `RENAME TABLE`, `ALTER TABLE` can rename a temporary table.

### Example: renaming a temporary table

First, build a temporary table with the distinct last names from `employees`:

```sql
CREATE TEMPORARY TABLE lastnames
SELECT DISTINCT last_name from employees;
```

Second, try `RENAME TABLE`:

```sql
RENAME TABLE lastnames TO unique_lastnames;
```

**Error:**
```text
Error Code: 1017. Can't find file: '.\hr\lastnames.frm' (errno: 2 - No such file or directory)
```

Third, use `ALTER TABLE` instead:

```sql
ALTER TABLE lastnames
RENAME TO unique_lastnames;
```

Fourth, query the renamed temporary table:

```sql
SELECT 
    last_name
FROM
    unique_lastnames;
```

**Output:** shown in the source only as a screenshot - the list of unique last names.

## Key takeaways
- Rename tables with `RENAME TABLE` or `ALTER TABLE ... RENAME TO`.
- Views, stored procedures, privileges and application code that reference the old name must be updated by hand.
- Only `ALTER TABLE` can rename a temporary table (per the source).

## Additional explanation (not from source)
- The `.frm` file in the error 1017 message comes from older MySQL versions (5.x). MySQL 8.0.13 and later
  allow `RENAME TABLE` on temporary tables, so the error may not occur on current servers.
