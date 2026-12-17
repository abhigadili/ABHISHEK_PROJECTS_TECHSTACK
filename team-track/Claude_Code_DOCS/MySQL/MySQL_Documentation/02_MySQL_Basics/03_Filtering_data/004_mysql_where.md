# MySQL WHERE

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-basics/mysql-where/ |
| **Category** | MySQL Basics › Filtering data |
| **Sample database** | classicmodels (`employees`) |
| **MySQL version notes** | None stated in source |

## Overview
This tutorial shows how to filter the rows returned by `SELECT` using the `WHERE` clause, combined with equality,
`AND`, `OR`, `BETWEEN`, `LIKE`, `IN`, `IS NULL` and the comparison operators.

## Introduction to the MySQL WHERE clause
`WHERE` defines a search condition that rows must meet to be returned:

```sql
SELECT 
    select_list
FROM
    table_name
WHERE
    search_condition;
```

- `search_condition` is built from one or more expressions joined with the logical operators `AND`, `OR` and `NOT`.
- A **predicate** in MySQL is a Boolean expression whose value is `TRUE`, `FALSE` or `UNKNOWN`.
- Only rows for which the condition holds are included in the result set.
- `WHERE` is not limited to `SELECT`: in `UPDATE` and `DELETE` it determines which rows are changed or removed.
- **Evaluation order:** MySQL evaluates `WHERE` after `FROM` and before `SELECT` and `ORDER BY` (shown as a diagram
  in the source).

## MySQL WHERE clause examples
All examples use the `employees` table (structure shown as a diagram in the source).

### Example 1: WHERE with the equality operator
Employees whose job title is `Sales Rep`:

```sql
SELECT 
    lastname, 
    firstname, 
    jobtitle
FROM
    employees
WHERE
    jobtitle = 'Sales Rep';
```
**Output:**
```text
+-----------+-----------+-----------+
| lastname  | firstname | jobtitle  |
+-----------+-----------+-----------+
| Jennings  | Leslie    | Sales Rep |
| Thompson  | Leslie    | Sales Rep |
| Firrelli  | Julie     | Sales Rep |
| Patterson | Steve     | Sales Rep |
| Tseng     | Foon Yue  | Sales Rep |
| Vanauf    | George    | Sales Rep |
| Bondur    | Loui      | Sales Rep |
| Hernandez | Gerard    | Sales Rep |
| Castillo  | Pamela    | Sales Rep |
| Bott      | Larry     | Sales Rep |
| Jones     | Barry     | Sales Rep |
| Fixter    | Andy      | Sales Rep |
| Marsh     | Peter     | Sales Rep |
| King      | Tom       | Sales Rep |
| Nishi     | Mami      | Sales Rep |
| Kato      | Yoshimi   | Sales Rep |
| Gerard    | Martin    | Sales Rep |
+-----------+-----------+-----------+
17 rows in set (0.00 sec)
```
MySQL checks every row in `employees` and keeps only those whose `jobTitle` equals `Sales Rep`.

### Example 2: WHERE with AND
Employees who are `Sales Rep` **and** work in office 1:

```sql
SELECT 
    lastname, 
    firstname, 
    jobtitle,
    officeCode
FROM
    employees
WHERE
    jobtitle = 'Sales Rep' AND 
    officeCode = 1;
```
**Output:**
```text
+----------+-----------+-----------+------------+
| lastname | firstname | jobtitle  | officeCode |
+----------+-----------+-----------+------------+
| Jennings | Leslie    | Sales Rep | 1          |
| Thompson | Leslie    | Sales Rep | 1          |
+----------+-----------+-----------+------------+
2 rows in set (0.00 sec)
```
The condition joins two expressions with `AND`:

```sql
jobtitle = 'Sales Rep' AND officeCode = 1;
```
`AND` yields `TRUE` only when both sides are `TRUE`, so only Sales Reps in office 1 are returned.

### Example 3: WHERE with OR
Employees who are `Sales Rep` **or** work in office 1, sorted by office code and job title:

```sql
SELECT 
    lastName, 
    firstName, 
    jobTitle, 
    officeCode
FROM
    employees
WHERE
    jobtitle = 'Sales Rep' OR 
    officeCode = 1
ORDER BY 
    officeCode , 
    jobTitle;
```
**Output:**
```text
+-----------+-----------+--------------------+------------+
| lastName  | firstName | jobTitle           | officeCode |
+-----------+-----------+--------------------+------------+
| Murphy    | Diane     | President          | 1          |
| Bow       | Anthony   | Sales Manager (NA) | 1          |
| Jennings  | Leslie    | Sales Rep          | 1          |
| Thompson  | Leslie    | Sales Rep          | 1          |
| Firrelli  | Jeff      | VP Marketing       | 1          |
| Patterson | Mary      | VP Sales           | 1          |
| Firrelli  | Julie     | Sales Rep          | 2          |
| Patterson | Steve     | Sales Rep          | 2          |
| Tseng     | Foon Yue  | Sales Rep          | 3          |
| Vanauf    | George    | Sales Rep          | 3          |
| Bondur    | Loui      | Sales Rep          | 4          |
| Hernandez | Gerard    | Sales Rep          | 4          |
| Castillo  | Pamela    | Sales Rep          | 4          |
| Gerard    | Martin    | Sales Rep          | 4          |
| Nishi     | Mami      | Sales Rep          | 5          |
| Kato      | Yoshimi   | Sales Rep          | 5          |
| Fixter    | Andy      | Sales Rep          | 6          |
| Marsh     | Peter     | Sales Rep          | 6          |
| King      | Tom       | Sales Rep          | 6          |
| Bott      | Larry     | Sales Rep          | 7          |
| Jones     | Barry     | Sales Rep          | 7          |
+-----------+-----------+--------------------+------------+
21 rows in set (0.00 sec)
```
The condition:

```sql
jobtitle = 'Sales Rep' OR officeCode = 1
```
`OR` yields `TRUE` when either expression is `TRUE`, so the result contains every Sales Rep plus everyone in office 1.

### Example 4: WHERE with BETWEEN
`BETWEEN` is `TRUE` when a value lies within a range:

```sql
expression BETWEEN low AND high
```
Employees in offices with codes 1 through 3:

```sql
SELECT 
    firstName, 
    lastName, 
    officeCode
FROM
    employees
WHERE
    officeCode BETWEEN 1 AND 3
ORDER BY officeCode;
```
**Output:**
```text
+-----------+-----------+------------+
| firstName | lastName  | officeCode |
+-----------+-----------+------------+
| Diane     | Murphy    | 1          |
| Mary      | Patterson | 1          |
| Jeff      | Firrelli  | 1          |
| Anthony   | Bow       | 1          |
| Leslie    | Jennings  | 1          |
| Leslie    | Thompson  | 1          |
| Julie     | Firrelli  | 2          |
| Steve     | Patterson | 2          |
| Foon Yue  | Tseng     | 3          |
| George    | Vanauf    | 3          |
+-----------+-----------+------------+
10 rows in set (0.00 sec)
```

### Example 5: WHERE with LIKE
`LIKE` is `TRUE` when a value matches a pattern. Patterns use two wildcards:
- `%` matches any sequence of zero or more characters;
- `_` matches exactly one character.

Employees whose last name ends in `'son'`:

```sql
SELECT 
    firstName, 
    lastName
FROM
    employees
WHERE
    lastName LIKE '%son'
ORDER BY firstName;
```
**Output:**
```text
+-----------+-----------+
| firstName | lastName  |
+-----------+-----------+
| Leslie    | Thompson  |
| Mary      | Patterson |
| Steve     | Patterson |
| William   | Patterson |
+-----------+-----------+
4 rows in set (0.00 sec)
```

### Example 6: WHERE with IN
`IN` is `TRUE` when a value equals any value in a list:

```sql
value IN (value1, value2,...)
```
Employees in offices 1, 2 or 3:

```sql
SELECT 
    firstName, 
    lastName, 
    officeCode
FROM
    employees
WHERE
    officeCode IN (1 , 2, 3)
ORDER BY 
    officeCode;
```
**Output:**
```text
+-----------+-----------+------------+
| firstName | lastName  | officeCode |
+-----------+-----------+------------+
| Diane     | Murphy    | 1          |
| Mary      | Patterson | 1          |
| Jeff      | Firrelli  | 1          |
| Anthony   | Bow       | 1          |
| Leslie    | Jennings  | 1          |
| Leslie    | Thompson  | 1          |
| Julie     | Firrelli  | 2          |
| Steve     | Patterson | 2          |
| Foon Yue  | Tseng     | 3          |
| George    | Vanauf    | 3          |
+-----------+-----------+------------+
10 rows in set (0.00 sec)
```

### Example 7: WHERE with IS NULL
To test for `NULL`, use `IS NULL` rather than `=`. It returns `TRUE` when the value is `NULL`:

```sql
value IS NULL
```
In databases, `NULL` marks a value that is missing or unknown. It is not the same as `0` or an empty string.

Employees whose `reportsTo` is `NULL`:

```sql
SELECT 
    lastName, 
    firstName, 
    reportsTo
FROM
    employees
WHERE
    reportsTo IS NULL;
```
**Output:**
```text
+----------+-----------+-----------+
| lastName | firstName | reportsTo |
+----------+-----------+-----------+
| Murphy   | Diane     |      NULL |
+----------+-----------+-----------+
1 row in set (0.01 sec)
```

### Example 8: WHERE with comparison operators
Comparison operators available in `WHERE` expressions:

| Operator | Meaning |
|---|---|
| `=` | Equal to; works with nearly every data type. |
| `<>` or `!=` | Not equal to. |
| `<` | Less than; usually used with numbers and date/time values. |
| `>` | Greater than. |
| `<=` | Less than or equal to. |
| `>=` | Greater than or equal to. |

**8a - not equal (`<>`):** employees who are not Sales Reps:

```sql
SELECT 
    lastname, 
    firstname, 
    jobtitle
FROM
    employees
WHERE
    jobtitle <> 'Sales Rep';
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
| Bow       | Anthony   | Sales Manager (NA)   |
+-----------+-----------+----------------------+
6 rows in set (0.00 sec)
```

**8b - greater than (`>`):** employees whose office code is above 5:

```sql
SELECT 
    lastname, 
    firstname, 
    officeCode
FROM
    employees
WHERE 
    officecode > 5;
```
**Output:**
```text
+-----------+-----------+------------+
| lastname  | firstname | officeCode |
+-----------+-----------+------------+
| Patterson | William   | 6          |
| Bott      | Larry     | 7          |
| Jones     | Barry     | 7          |
| Fixter    | Andy      | 6          |
| Marsh     | Peter     | 6          |
| King      | Tom       | 6          |
+-----------+-----------+------------+
6 rows in set (0.00 sec)
```

**8c - less than or equal (`<=`):** employees whose office code is 4 or lower:

```sql
SELECT 
    lastname, 
    firstname, 
    officeCode
FROM
    employees
WHERE 
    officecode <= 4;
```
**Output:**
```text
+-----------+-----------+------------+
| lastname  | firstname | officeCode |
+-----------+-----------+------------+
| Murphy    | Diane     | 1          |
| Patterson | Mary      | 1          |
| Firrelli  | Jeff      | 1          |
| Bondur    | Gerard    | 4          |
| Bow       | Anthony   | 1          |
| Jennings  | Leslie    | 1          |
| Thompson  | Leslie    | 1          |
| Firrelli  | Julie     | 2          |
| Patterson | Steve     | 2          |
| Tseng     | Foon Yue  | 3          |
| Vanauf    | George    | 3          |
| Bondur    | Loui      | 4          |
| Hernandez | Gerard    | 4          |
| Castillo  | Pamela    | 4          |
| Gerard    | Martin    | 4          |
+-----------+-----------+------------+
15 rows in set (0.00 sec)
```

## Key takeaways
- `WHERE` filters rows by a condition (and also selects rows for `UPDATE`/`DELETE`).
- MySQL evaluates `WHERE` after `FROM` and before `SELECT` and `ORDER BY`.

## Additional explanation (not from source)
- Because `WHERE` runs before `SELECT`, a column alias defined in the `SELECT` list cannot be used in `WHERE`
  (unlike `ORDER BY`).
- `officeCode` is stored as a string in `classicmodels`, so comparisons like `officecode > 5` rely on MySQL
  converting the values to numbers.
