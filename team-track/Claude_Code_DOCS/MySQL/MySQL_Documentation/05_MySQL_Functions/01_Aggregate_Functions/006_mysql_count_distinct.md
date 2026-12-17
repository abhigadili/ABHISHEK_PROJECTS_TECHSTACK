# MySQL COUNT DISTINCT

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-aggregate-functions/mysql-count-distinct/ |
| **Category** | MySQL Aggregate Functions |
| **Sample database** | classicmodels (`employees`); own demo table `contacts` |
| **MySQL version notes** | None stated in source |

## Overview
`COUNT(DISTINCT ...)` tells you how many different values appear in a given column.

## Introduction to MySQL COUNT DISTINCT function
Basic syntax:
```sql
SELECT COUNT(DISTINCT column_name)
FROM table_name;
```
- `COUNT DISTINCT` – the construct that counts unique values.
- `column_name` – the column whose distinct values you want to count.
- `table_name` – the table containing that column.

Use it whenever the question is "how many unique values are in this column?".

## MySQL COUNT DISTINCT examples
The examples use the `employees` table (diagram in the source). First, a look at the data:
```sql
SELECT firstName, lastName, jobTitle 
FROM employees;
```
**Output:**
```text
+-----------+-----------+----------------------+
| firstName | lastName  | jobTitle             |
+-----------+-----------+----------------------+
| Diane     | Murphy    | President            |
| Mary      | Patterson | VP Sales             |
| Jeff      | Firrelli  | VP Marketing         |
| William   | Patterson | Sales Manager (APAC) |
| Gerard    | Bondur    | Sale Manager (EMEA)  |
| Anthony   | Bow       | Sales Manager (NA)   |
| Leslie    | Jennings  | Sales Rep            |
| Leslie    | Thompson  | Sales Rep            |
| Julie     | Firrelli  | Sales Rep            |
| Steve     | Patterson | Sales Rep            |
| Foon Yue  | Tseng     | Sales Rep            |
| George    | Vanauf    | Sales Rep            |
| Loui      | Bondur    | Sales Rep            |
| Gerard    | Hernandez | Sales Rep            |
| Pamela    | Castillo  | Sales Rep            |
| Larry     | Bott      | Sales Rep            |
| Barry     | Jones     | Sales Rep            |
| Andy      | Fixter    | Sales Rep            |
| Peter     | Marsh     | Sales Rep            |
| Tom       | King      | Sales Rep            |
| Mami      | Nishi     | Sales Rep            |
| Yoshimi   | Kato      | Sales Rep            |
| Martin    | Gerard    | Sales Rep            |
+-----------+-----------+----------------------+
23 rows in set (0.00 sec)
```
The table holds 23 employees.

### Example 1: Number of unique job titles
```sql
SELECT
  COUNT(DISTINCT jobTitle) 
from 
  employees;
```
- `COUNT( DISTINCT jobTitle)` counts the different values in `jobTitle`.
- `FROM employees` names the source table.

**Output:**
```text
+--------------------------+
| count(distinct jobTitle) |
+--------------------------+
|                        7 |
+--------------------------+
```
With a column alias for a friendlier heading:
```sql
SELECT
  COUNT(DISTINCT jobTitle) uniqueJobTitleCount
from 
  employees;
```
**Output:**
```text
+---------------------+
| uniqueJobTitleCount |
+---------------------+
|                   7 |
+---------------------+
1 row in set (0.00 sec)
```

### Example 2: Number of unique first names
```sql
SELECT
  COUNT(DISTINCT firstName) uniqueFirstNameCount
from 
  employees;
```
**Output:**
```text
+----------------------+
| uniqueFirstNameCount |
+----------------------+
|                   21 |
+----------------------+
1 row in set (0.00 sec)
```
(23 employees, but "Leslie" and "Gerard" each appear twice, giving 21 distinct first names.)

## COUNT DISTINCT and NULL
`COUNT DISTINCT` skips NULLs: only distinct non-NULL values are counted.

### Example 3: NULLs are ignored
Step 1 – create `contacts`:
```sql
CREATE TABLE contacts(
   id INT AUTO_INCREMENT,
   name VARCHAR(50),
   PRIMARY KEY(id)
);
```
Step 2 – insert four rows, one with a NULL name:
```sql
INSERT INTO contacts(name)
VALUES ("John"), ("Jane"),(NULL), ("Jane");
```
Step 3 – view the data:
```sql
SELECT * FROM contacts;
```
**Output:**
```text
+----+------+
| id | name |
+----+------+
|  1 | John |
|  2 | Jane |
|  3 | NULL |
|  4 | Jane |
+----+------+
4 rows in set (0.00 sec)
```
Step 4 – count the unique names:
```sql
SELECT COUNT(DISTINCT name)
FROM contacts;
```
**Output:**
```text
+----------------------+
| COUNT(DISTINCT name) |
+----------------------+
|                    2 |
+----------------------+
1 row in set (0.00 sec)
```
Only "John" and "Jane" are counted; the NULL is left out.

## Key takeaways
- `COUNT(DISTINCT column)` returns the number of unique values in a column.
- NULL values are not counted.
