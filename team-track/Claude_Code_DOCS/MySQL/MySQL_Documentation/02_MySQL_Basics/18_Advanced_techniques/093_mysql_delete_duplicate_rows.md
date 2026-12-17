# How to Delete Duplicate Rows in MySQL

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-basics/mysql-delete-duplicate-rows/ |
| **Category** | MySQL Basics › Advanced techniques |
| **Sample database** | none (own demo table `contacts`) |
| **MySQL version notes** | `ROW_NUMBER()` method requires MySQL 8.0.2+ (source writes "8.02") |

## Overview
After you have found duplicate rows (see the previous tutorial on finding duplicate values), the next step is
usually to remove them. This tutorial presents three approaches:

1. `DELETE JOIN` (self-join on the same table).
2. Copying distinct rows into an intermediate table and swapping it in.
3. Using the `ROW_NUMBER()` window function with a subquery.

> **Added note (not from source):** the email addresses in the extracted source appear as `[email protected]`
> because of the website's email obfuscation. The SQL is kept exactly as extracted; replace them with real
> addresses (duplicated for the repeated contacts) if you want to run the script.

## Prepare sample data
This script (re)creates the `contacts` table and fills it with test data. You can run it again whenever a
`DELETE` has changed the data and you want to start over.

```sql
DROP TABLE IF EXISTS contacts;

CREATE TABLE contacts (
    id INT PRIMARY KEY AUTO_INCREMENT,
    first_name VARCHAR(50) NOT NULL,
    last_name VARCHAR(50) NOT NULL, 
    email VARCHAR(255) NOT NULL
);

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

View the data:

```sql
SELECT * FROM contacts
ORDER BY email;
```
The source shows the result as a screenshot of the 14 rows sorted by email.

Find the duplicate emails:

```sql
SELECT 
    email, COUNT(email)
FROM
    contacts
GROUP BY 
    email
HAVING 
    COUNT(email) > 1;
```
The source shows the output as a screenshot; according to the text, four emails are duplicated.

## 1) Delete duplicate rows using the DELETE JOIN statement
MySQL's `DELETE JOIN` lets you remove duplicates quickly by joining the table to itself.

### Example 1: Keep the row with the highest id
```sql
DELETE t1 FROM contacts t1
INNER JOIN contacts t2 
WHERE 
    t1.id < t2.id AND 
    t1.email = t2.email;
```
**Output:**
```text
Query OK, 4 rows affected (0.10 sec)
```
- The table is referenced twice, so the aliases `t1` and `t2` are needed.
- A row of `t1` is deleted whenever another row with the same email has a larger id, so only the highest id of
  each email survives.
- Four rows were deleted.

Re-run the duplicate check to confirm:

```sql
SELECT 
    email, 
    COUNT(email)
FROM
    contacts
GROUP BY 
    email
HAVING 
    COUNT(email) > 1;
```
**Output:**
```text
Empty set (0.00 sec)
```
No duplicate emails remain.

Check the remaining rows:

```sql
SELECT * FROM contacts;
```
The source shows the result as a screenshot; the rows with id 2, 4, 7 and 9 are gone.

### Example 2: Keep the row with the lowest id
```sql
DELETE c1 FROM contacts c1
INNER JOIN contacts c2 
WHERE
    c1.id > c2.id AND 
    c1.email = c2.email;
```
Flipping the comparison to `>` deletes the rows that have a smaller-id twin, so the lowest id of each email is
kept. Recreate the sample table first to try it. The source shows the resulting table as a screenshot.

## 2) Delete duplicate rows using an intermediate table
Steps:

1. Create a new table with the same structure as the original table.
2. Insert only distinct rows from the original into the new (intermediate) table.
3. Drop the original table and rename the intermediate table to the original name.

Generic form:

Step 1 – copy the structure:

```sql
CREATE TABLE source_copy LIKE source;
```

Step 2 – copy distinct rows:

```sql
INSERT INTO source_copy
SELECT * FROM source
GROUP BY col; -- column that has duplicate values
```

Step 3 – swap the tables:

```sql
DROP TABLE source;
ALTER TABLE source_copy RENAME TO source;
```

### Example 3: Remove duplicate emails from `contacts`
```sql
-- step 1
CREATE TABLE contacts_temp 
LIKE contacts;

-- step 2
INSERT INTO contacts_temp
SELECT * 
FROM contacts 
GROUP BY email;


-- step 3
DROP TABLE contacts;

ALTER TABLE contacts_temp 
RENAME TO contacts;
```

> **Added note (not from source):** `SELECT * ... GROUP BY email` selects non-grouped columns. With the default
> `ONLY_FULL_GROUP_BY` SQL mode (MySQL 5.7.5+), this statement is rejected unless `id` etc. are functionally
> dependent on `email`. Use an aggregate such as `MIN(id)` or temporarily relax the mode.

## 3) Delete duplicate rows using the ROW_NUMBER() function
**Version note:** `ROW_NUMBER()` is available starting from MySQL 8.0.2 (written "8.02" in the source); check
your server version before using this method.

### Example 4: Number the rows within each email
```sql
SELECT 
  id, 
  email, 
  ROW_NUMBER() OVER (
    PARTITION BY email 
    ORDER BY 
      email
  ) AS row_num 
FROM 
  contacts;
```
Each row gets a sequence number within its email group; any row with `row_num` greater than 1 is a duplicate.

### Example 5: List the ids of the duplicate rows
```sql
SELECT 
  id 
FROM 
  (
    SELECT 
      id, 
      ROW_NUMBER() OVER (
        PARTITION BY email 
        ORDER BY 
          email
      ) AS row_num 
    FROM 
      contacts
  ) t 
WHERE 
  row_num > 1;
```
The source shows the output (the ids of the duplicate rows) as a screenshot.

### Example 6: Delete the duplicates with a subquery
```sql
DELETE FROM 
  contacts 
WHERE 
  id IN (
    SELECT 
      id 
    FROM 
      (
        SELECT 
          id, 
          ROW_NUMBER() OVER (
            PARTITION BY email 
            ORDER BY 
              email
          ) AS row_num 
        FROM 
          contacts
      ) t 
    WHERE 
      row_num > 1
  );
```
**Output:**
```text
4 row(s) affected
```

## Key takeaways
- `DELETE JOIN` with `t1.id < t2.id` keeps the highest id; with `>` it keeps the lowest id.
- An intermediate table built with `CREATE TABLE ... LIKE` plus `INSERT ... SELECT ... GROUP BY` can replace the
  original table.
- On MySQL 8.0+, `ROW_NUMBER() OVER (PARTITION BY ...)` identifies duplicates, which a `DELETE ... WHERE id IN`
  subquery then removes.

## Additional explanation (not from source)
- In the `ROW_NUMBER()` approach, ordering by `id` instead of `email` inside `OVER (...)` makes it deterministic
  which row is kept (e.g. `ORDER BY id` keeps the lowest id).
- The extra derived table (`... ) t`) in Example 6 is necessary: MySQL does not allow a `DELETE` to select directly
  from the same table in a subquery, but it does allow it through a derived table.
