# MySQL SELECT FROM

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-basics/mysql-select-from/ |
| **Category** | MySQL Basics › Querying data |
| **Sample database** | classicmodels (`employees`) |
| **MySQL version notes** | None stated in source |

## Overview
This tutorial introduces the simplest form of the `SELECT FROM` statement, which reads data from a table.

## Introduction to the MySQL SELECT FROM statement
`SELECT` retrieves data from one or more tables. The basic syntax is:

```sql
SELECT select_list
FROM table_name;
```

- After `SELECT`, list the column(s) you want. Separate multiple columns with commas (`,`).
- After `FROM`, give the name of the table to read from.
- The trailing semicolon (`;`) marks the end of a statement and is optional for a single statement. When you run two
  or more statements together, semicolons are needed to separate them so MySQL runs each one on its own.
- `SELECT` and `FROM` are **keywords**. Writing keywords in uppercase is a convention, not a requirement: SQL is
  case-insensitive, so this works too:

```sql
select select_list
from table_name;
```

- **Evaluation order:** MySQL processes the `FROM` clause first and the `SELECT` clause afterwards. (The source shows
  this as a diagram: `FROM` -> `SELECT`.)

## MySQL SELECT FROM statement examples
The examples use the `employees` table of the sample database. It has eight columns: `employeeNumber`, `lastName`,
`firstName`, `extension`, `email`, `officeCode`, `reportsTo` and `jobTitle`, and many rows. (The source shows the
table structure and a screenshot of its rows as images.)

### Example 1: Retrieve data from a single column
Get the last names of all employees:

```sql
SELECT lastName
FROM employees;
```
**Output** (partial, as in source):
```text
+-----------+
| lastName  |
+-----------+
| Murphy    |
| Patterson |
| Firrelli  |
| Patterson |
| Bondur    |
| Bow       |
| Jennings  |
...
```
The rows returned by a `SELECT` statement are called a **result set** - the set of rows the query produces.

### Example 2: Retrieve data from multiple columns
Get each employee's first name, last name and job title:

```sql
SELECT 
    lastName, 
    firstName, 
    jobTitle
FROM
    employees;
```
**Output:**
```text
+-----------+-----------+----------------------+
| lastname  | firstname | jobtitle             |
+-----------+-----------+----------------------+
| Murphy    | Diane     | President            |
| Patterson | Mary      | VP Sales             |
| Firrelli  | Jeff      | VP Marketing         |
| Patterson | William   | Sales Manager (APAC) |
| Bondur    | Gerard    | Sale Manager (EMEA)  |
...
```
Although `employees` has more columns, only the three listed in the `SELECT` clause are returned.

### Example 3: Retrieve data from all columns
You can name every column explicitly:

```sql
SELECT
  employeeNumber,
  lastName,
  firstName,
  extension,
  email,
  officeCode,
  reportsTo,
  jobTitle
FROM
  employees;
```

Or use the asterisk (`*`) as shorthand for "all columns":

```sql
SELECT * 
FROM employees;
```
Both return every column of `employees`.

- `SELECT *` is commonly called "select star" or "select all".
- Use `SELECT *` only for ad hoc queries. When a query is embedded in application code (PHP, Java, Python, Node.js,
  etc.), list the columns you need explicitly.

## Key takeaways
- Use `SELECT ... FROM` to read data from a table.
- Use `SELECT *` to read all columns of a table (best kept to ad hoc queries).

## Additional explanation (not from source)
- Listing columns explicitly protects application code from breaking when columns are added or reordered, and avoids
  transferring data you do not need.
