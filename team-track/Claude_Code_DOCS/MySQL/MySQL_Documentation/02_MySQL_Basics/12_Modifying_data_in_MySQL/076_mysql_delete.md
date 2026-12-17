# MySQL DELETE

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-basics/mysql-delete/ |
| **Category** | MySQL Basics › Modifying data in MySQL |
| **Sample database** | none (own demo table `contacts`) |
| **MySQL version notes** | None stated in source |

## Overview
The `DELETE` statement removes rows from a table and reports how many rows were removed. The tutorial covers deleting one row, several rows, a limited number of sorted rows, and all rows.

## Introduction to MySQL DELETE statement
```sql
DELETE FROM table_name
WHERE condition;
```

- After `FROM`, name the table to delete from.
- `WHERE` decides which rows are removed.
- `WHERE` is optional; without it, every row is deleted:

```sql
DELETE FROM table_name;
```

Related points from the source:
- For deleting from several related tables at once, use `DELETE JOIN`.
- For emptying a large table when you do not need the deleted-row count, `TRUNCATE TABLE` is faster.
- If a foreign key is defined with `ON DELETE CASCADE`, deleting parent rows automatically deletes the matching child rows.

## MySQL DELETE statement examples
Demo table and data:

> **Added note (not from source):** in the extracted source every e-mail in this `INSERT` appears as `[email protected]` because the site obfuscated the addresses. The query outputs further down show the real pattern (`firstname.lastname@email.com`, all lower case), so the addresses below were restored from those outputs. The rest of the SQL is unchanged.

```sql
CREATE TABLE contacts (
    id INT AUTO_INCREMENT PRIMARY KEY,
    first_name VARCHAR(50),
    last_name VARCHAR(50),
    email VARCHAR(100) UNIQUE,
    phone VARCHAR(20)
);

INSERT INTO contacts (first_name, last_name, email, phone)
VALUES
    ('John', 'Doe', 'john.doe@email.com', '123-456-7890'),
    ('Jane', 'Smith', 'jane.smith@email.com', '987-654-3210'),
    ('Alice', 'Doe', 'alice.doe@email.com', '555-123-4567'),
    ('Bob', 'Johnson', 'bob.johnson@email.com', '789-321-6540'),
    ('Eva', 'Doe', 'eva.doe@email.com', '111-222-3333'),
    ('Michael', 'Smith', 'michael.smith@email.com', '444-555-6666'),
    ('Sophia', 'Johnson', 'sophia.johnson@email.com', '777-888-9999'),
    ('Matthew', 'Doe', 'matthew.doe@email.com', '333-222-1111'),
    ('Olivia', 'Smith', 'olivia.smith@email.com', '999-888-7777'),
    ('Daniel', 'Johnson', 'daniel.johnson@email.com', '666-555-4444'),
    ('Emma', 'Doe', 'emma.doe@email.com', '222-333-4444'),
    ('William', 'Smith', 'william.smith@email.com', '888-999-0000'),
    ('Ava', 'Johnson', 'ava.johnson@email.com', '111-000-9999'),
    ('Liam', 'Doe', 'liam.doe@email.com', '444-777-3333'),
    ('Mia', 'Smith', 'mia.smith@email.com', '222-444-8888'),
    ('James', 'Johnson', 'james.johnson@email.com', '555-666-1111'),
    ('Grace', 'Doe', 'grace.doe@email.com', '777-222-8888'),
    ('Benjamin', 'Smith', 'benjamin.smith@email.com', '999-111-3333'),
    ('Chloe', 'Johnson', 'chloe.johnson@email.com', '111-444-7777'),
    ('Logan', 'Doe', 'logan.doe@email.com', '333-555-9999');
```

### Example 1: Delete one row
```sql
DELETE FROM contacts
WHERE id = 1;
```

**Output:**
```text
Query OK, 1 row affected (0.01 sec)
```

Only the row with id 1 matches the condition, so exactly one row is removed.

### Example 2: Delete several rows
First see which contacts have the last name Smith:

```sql
SELECT * FROM contacts 
WHERE last_name = 'Smith';
```

**Output:**
```text
+----+------------+-----------+--------------------------+--------------+
| id | first_name | last_name | email                    | phone        |
+----+------------+-----------+--------------------------+--------------+
|  2 | Jane       | Smith     | jane.smith@email.com     | 987-654-3210 |
|  6 | Michael    | Smith     | michael.smith@email.com  | 444-555-6666 |
|  9 | Olivia     | Smith     | olivia.smith@email.com   | 999-888-7777 |
| 12 | William    | Smith     | william.smith@email.com  | 888-999-0000 |
| 15 | Mia        | Smith     | mia.smith@email.com      | 222-444-8888 |
| 18 | Benjamin   | Smith     | benjamin.smith@email.com | 999-111-3333 |
+----+------------+-----------+--------------------------+--------------+
6 rows in set (0.00 sec)
```

Delete all six:

```sql
DELETE FROM contacts
WHERE last_name = 'Smith';
```

**Output:**
```text
Query OK, 6 rows affected (0.01 sec)
```

### Example 3: DELETE with ORDER BY and LIMIT
List the remaining contacts by first name:

```sql
SELECT * FROM contacts
ORDER BY first_name;
```

**Output:**
```text
+----+------------+-----------+--------------------------+--------------+
| id | first_name | last_name | email                    | phone        |
+----+------------+-----------+--------------------------+--------------+
|  3 | Alice      | Doe       | alice.doe@email.com      | 555-123-4567 |
| 13 | Ava        | Johnson   | ava.johnson@email.com    | 111-000-9999 |
|  4 | Bob        | Johnson   | bob.johnson@email.com    | 789-321-6540 |
| 19 | Chloe      | Johnson   | chloe.johnson@email.com  | 111-444-7777 |
| 10 | Daniel     | Johnson   | daniel.johnson@email.com | 666-555-4444 |
| 11 | Emma       | Doe       | emma.doe@email.com       | 222-333-4444 |
|  5 | Eva        | Doe       | eva.doe@email.com        | 111-222-3333 |
| 17 | Grace      | Doe       | grace.doe@email.com      | 777-222-8888 |
| 16 | James      | Johnson   | james.johnson@email.com  | 555-666-1111 |
| 14 | Liam       | Doe       | liam.doe@email.com       | 444-777-3333 |
| 20 | Logan      | Doe       | logan.doe@email.com      | 333-555-9999 |
|  8 | Matthew    | Doe       | matthew.doe@email.com    | 333-222-1111 |
|  7 | Sophia     | Johnson   | sophia.johnson@email.com | 777-888-9999 |
+----+------------+-----------+--------------------------+--------------+
13 rows in set (0.00 sec)
```

To remove only the first N rows in a given order, combine `ORDER BY` and `LIMIT`:

```sql
DELETE FROM table_table
ORDER BY sort_expression
LIMIT row_count;
```

> **Added note (not from source):** `table_table` is the source's placeholder for the table name (most likely a typo for `table_name`).

Delete the first three contacts by first name:

```sql
DELETE FROM contacts
ORDER BY first_name
LIMIT 3;
```

**Output:**
```text
Query OK, 3 rows affected (0.00 sec)
```

### Example 4: Delete all rows
```sql
DELETE FROM contacts;
```

**Output:**
```text
Query OK, 10 rows affected (0.01 sec)
```

With no `WHERE` clause, the remaining 10 rows are all removed. Checking the table:

```sql
SELECT * FROM contacts;
```

**Output:**
```text
Empty set (0.00 sec)
```

## Key takeaways
- `DELETE` removes one or more rows from a table.
- Without a `WHERE` clause, `DELETE` removes every row.
- Adding `LIMIT` (usually with `ORDER BY`) restricts how many rows are deleted.
