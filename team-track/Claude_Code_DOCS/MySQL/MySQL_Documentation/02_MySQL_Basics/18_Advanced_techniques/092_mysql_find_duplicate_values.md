# How To Find Duplicate Values in MySQL

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-basics/mysql-find-duplicate-values/ |
| **Category** | MySQL Basics › Advanced techniques |
| **Sample database** | none (own demo table `contacts`) |
| **MySQL version notes** | None stated in source |

## Overview
Duplicate data creeps into tables for many reasons, and locating it is a routine database task. This tutorial
shows how to find rows whose value is repeated in a single column, and rows whose combination of values across
several columns is repeated.

> **Added note (not from source):** the email addresses in the extracted source appear as `[email protected]`.
> This is an artifact of the website's email obfuscation, not the real sample data. The SQL is kept exactly as
> extracted. If you run the script yourself, replace them with real, distinct addresses (keeping the duplicates
> for the repeated contacts) so that the duplicate-finding queries make sense.

## Setting up a sample table

### Example 1: Create the `contacts` table
```sql
CREATE TABLE contacts (
    id INT PRIMARY KEY AUTO_INCREMENT,
    first_name VARCHAR(50) NOT NULL,
    last_name VARCHAR(50) NOT NULL,
    email VARCHAR(255) NOT NULL
);
```
The table has four columns: `id`, `first_name`, `last_name` and `email`.

### Example 2: Insert sample rows
```sql
INSERT INTO contacts (first_name,last_name,email) 
VALUES ('Carine ','Schmitt','[email protected]'),
       ('Jean','King','[email protected]'),
       ('Peter','Ferguson','[email protected]'),
       ('Janine ','Labrune','[email protected]'),
       ('Jonas ','Bergulfsen','[email protected]'),
       ('Janine ','Labrune','[email protected]'),
       ('Susan','Nelson','[email protected]'),
       ('Zbyszek ','Piestrzeniewicz','[email protected]'),
       ('Roland','Keitel','[email protected]'),
       ('Julie','Murphy','[email protected]'),
       ('Kwai','Lee','[email protected]'),
       ('Jean','King','[email protected]'),
       ('Susan','Nelson','[email protected]'),
       ('Roland','Keitel','[email protected]');
```
Four contacts (Jean King, Janine Labrune, Susan Nelson, Roland Keitel) are inserted twice.

### Example 3: View the data
```sql
SELECT * FROM contacts
ORDER BY email;
```
The source shows the result as a screenshot: all 14 rows sorted by email, where several rows repeat the same
`first_name`, `last_name` and `email` values.

## Find duplicate values in one column
To find values that occur more than once in a single column:

1. Group all rows by the column you want to check with `GROUP BY`.
2. In the `HAVING` clause, use `COUNT()` to keep only the groups that contain more than one row. Those groups are
   the duplicates.

Template:

```sql
SELECT 
    col, 
    COUNT(col)
FROM
    table_name
GROUP BY col
HAVING COUNT(col) > 1;
```

### Example 4: Duplicate emails
```sql
SELECT 
    email, 
    COUNT(email)
FROM
    contacts
GROUP BY email
HAVING COUNT(email) > 1;
```
The source shows the output as a screenshot: it lists each email that appears more than once together with how
many times it appears.

## Find duplicate values in multiple columns
Sometimes a row counts as a duplicate only when several columns repeat together. The template groups by all of
those columns and checks each count:

```sql
SELECT 
    col1, COUNT(col1),
    col2, COUNT(col2),
    ...

FROM
    table_name
GROUP BY 
    col1, 
    col2, ...
HAVING 
       (COUNT(col1) > 1) AND 
       (COUNT(col2) > 1) AND 
       ...
```
The conditions are joined with `AND` because the row is only a duplicate when the whole combination of columns
repeats.

### Example 5: Duplicates on `first_name`, `last_name` and `email`
```sql
SELECT 
    first_name, COUNT(first_name),
    last_name,  COUNT(last_name),
    email,      COUNT(email)
FROM
    contacts
GROUP BY 
    first_name , 
    last_name , 
    email
HAVING  COUNT(first_name) > 1
    AND COUNT(last_name) > 1
    AND COUNT(email) > 1;
```
The source shows the output as a screenshot: each repeated first name / last name / email combination is listed
with the count of each column.

## Key takeaways
- Use `GROUP BY` on the column(s) to check, and `HAVING COUNT(...) > 1` to keep only repeated values.
- For multi-column duplicates, group by all the columns so that only the full combination is considered.

## Additional explanation (not from source)
- Within one group, `COUNT(col1)`, `COUNT(col2)` etc. are all equal for non-NULL columns, so
  `HAVING COUNT(*) > 1` is a simpler equivalent of the multi-column `HAVING` condition.
