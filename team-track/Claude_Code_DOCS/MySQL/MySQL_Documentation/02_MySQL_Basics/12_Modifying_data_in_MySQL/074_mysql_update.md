# MySQL UPDATE

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-basics/mysql-update/ |
| **Category** | MySQL Basics › Modifying data in MySQL |
| **Sample database** | classicmodels (`employees`, `customers`) |
| **MySQL version notes** | None stated in source |

## Overview
The `UPDATE` statement changes existing data: one or more columns, in one row or many. The tutorial covers the syntax, the `LOW_PRIORITY` and `IGNORE` modifiers, and examples updating one column, several columns, string replacement, and values taken from a subquery.

## Introduction to MySQL UPDATE statement
```sql
UPDATE [LOW_PRIORITY] [IGNORE] table_name 
SET 
    column_name1 = expr1,
    column_name2 = expr2,
    ...
[WHERE
    condition];
```

- Name the table to modify after `UPDATE`.
- In `SET`, assign each column its new value. Multiple assignments are comma-separated; each value can be a literal, an expression or a subquery.
- `WHERE` chooses which rows change. It is optional, but without it **every row** in the table is updated.
- Take care not to forget `WHERE` when you mean to change only one row; omitting it accidentally rewrites the whole table.

Modifiers:
- `LOW_PRIORITY`: postpones the update until no connection is reading from the table. It only matters for engines with table-level locking, such as `MyISAM`, `MERGE` and `MEMORY`.
- `IGNORE`: lets the update keep going when errors occur; rows that would cause an error (e.g. duplicate-key conflicts) are simply not changed.

> **Coverage note:** the extracted source shows the new e-mail addresses as `[email protected]` (obfuscated by the site). The SQL is kept exactly as extracted.

## MySQL UPDATE examples

### Example 1: Update a single column
The source shows the `employees` table structure as a screenshot. Goal: change Mary Patterson's e-mail.

Look up her current e-mail:

```sql
SELECT 
    firstname, 
    lastname, 
    email
FROM
    employees
WHERE
    employeeNumber = 1056;
```

(The result, Mary Patterson's row with her current address, is shown as a screenshot in the source.)

Update it:

```sql
UPDATE employees 
SET 
    email = '[email protected]'
WHERE
    employeeNumber = 1056;
```

**Output:**
```text
1 row(s) affected
```

- `WHERE` limits the change to employee number `1056`.
- `SET` gives `email` its new value.

Run the same `SELECT` again to confirm:

```sql
SELECT 
    firstname, 
    lastname, 
    email
FROM
    employees
WHERE
    employeeNumber = 1056;
```

The source shows the updated row (with the new e-mail) as a screenshot.

### Example 2: Update multiple columns
List several assignments in `SET`. This changes both the last name and e-mail of employee 1056:

```sql
UPDATE employees 
SET 
    lastname = 'Hill',
    email = '[email protected]'
WHERE
    employeeNumber = 1056;
```

Verify:

```sql
SELECT 
    firstname, 
    lastname, 
    email
FROM
    employees
WHERE
    employeeNumber = 1056;
```

The source shows the result as a screenshot: Mary's last name is now Hill and her e-mail has changed.

### Example 3: Replace part of a string
Change the e-mail domain for every Sales Rep in office `6`:

```sql
UPDATE employees
SET email = REPLACE(email,'@classicmodelcars.com','@mysqltutorial.org')
WHERE
   jobTitle = 'Sales Rep' AND
   officeCode = 6;
```

`REPLACE()` swaps `@classicmodelcars.com` for `@mysqltutorial.org` inside each matching e-mail.

### Example 4: Use a SELECT to supply the new value
Values in `SET` can come from a query on another table. Some customers have no sales representative (`salesRepEmployeeNumber` is `NULL`):

```sql
SELECT 
    customername, 
    salesRepEmployeeNumber
FROM
    customers
WHERE
    salesRepEmployeeNumber IS NULL;
```

(The list of such customers is shown as a screenshot in the source.)

The plan is to assign each of them a randomly chosen employee whose title is Sales Rep. This query picks one at random:

```sql
SELECT 
    employeeNumber
FROM
    employees
WHERE
    jobtitle = 'Sales Rep'
ORDER BY RAND()
LIMIT 1;
```

Embed it in the `SET` clause:

```sql
UPDATE customers 
SET 
    salesRepEmployeeNumber = (SELECT 
            employeeNumber
        FROM
            employees
        WHERE
            jobtitle = 'Sales Rep'
        ORDER BY RAND()
        LIMIT 1)
WHERE
    salesRepEmployeeNumber IS NULL;
```

Afterwards every customer has a sales rep, so this query returns no rows:

```sql
SELECT 
     salesRepEmployeeNumber
FROM
    customers
WHERE
    salesRepEmployeeNumber IS NULL;
```

> **Added note (not from source):** the source says "if you query data from the `employees` table" here, but the check query actually reads `customers`.

## Key takeaways
- `UPDATE` modifies column values in existing rows of a table.
- Always check the `WHERE` clause; leaving it out updates all rows.

## Additional explanation (not from source)
- A safe habit: run the `WHERE` condition in a `SELECT` first to see which rows will change, then run the `UPDATE`.
