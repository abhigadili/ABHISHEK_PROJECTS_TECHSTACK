# MySQL REPLACE

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-basics/mysql-replace/ |
| **Category** | MySQL Basics › Modifying data in MySQL |
| **Sample database** | none (own demo table `cities`) |
| **MySQL version notes** | None stated in source |

## Overview
`REPLACE` is a MySQL extension to standard SQL that either inserts a new row or, if the new row clashes with an existing one on a primary or unique key, deletes the old row and inserts the new one. The tutorial shows three forms: `REPLACE ... VALUES`, `REPLACE ... SET`, and `REPLACE ... SELECT`.

## Introduction to MySQL REPLACE statement
How it works:
1. MySQL tries to insert the new row.
2. If that insert fails with a duplicate-key error:
   - the existing row causing the conflict is deleted, and
   - the new row is inserted.

> **Added note (not from source):** the source's wording of step 1 ("Insert a new row into the table, if a duplicate key error occurs") is garbled; the intended meaning is simply "try to insert the row first", as written above.

- MySQL detects an existing row through a `PRIMARY KEY` or `UNIQUE` index. Without either, `REPLACE` acts just like `INSERT`.
- You need both the `INSERT` and `DELETE` privileges on the table.
- Do not confuse this statement with the `REPLACE()` string function, which is something different.

## Using MySQL REPLACE to insert a new row
Syntax, identical to `INSERT` apart from the keyword:

```sql
REPLACE [INTO] table_name(column_list)
VALUES(value_list);
```

### Example 1: REPLACE with VALUES
Create the table:

```sql
CREATE TABLE cities (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(50),
    population INT NOT NULL
);
```

Add some rows:

```sql
INSERT INTO cities(name,population)
VALUES('New York',8008278),
	  ('Los Angeles',3694825),
	  ('San Diego',1223405);
```

```sql
SELECT * FROM cities;
```

The source shows the result as a screenshot: New York (id 1), Los Angeles (id 2) and San Diego (id 3) with their populations.

Set the population of Los Angeles to `3696820`:

```sql
REPLACE INTO cities(id,population)
VALUES(2,3696820);
```

```sql
SELECT * FROM cities;
```

The source shows the result as a screenshot: row 2 now has population 3696820 and its `name` is `NULL`.

Why `name` became `NULL`:
- `REPLACE` first tried to insert a row with id 2, which failed because id 2 already existed.
- It then deleted the existing row 2 and inserted a fresh row with id 2 and population `3696820`. No `name` was supplied, so it got `NULL`.

## Using MySQL REPLACE statement to update a row
Syntax resembling `UPDATE`, but with the `REPLACE` keyword and no `WHERE` clause:

```sql
REPLACE INTO table
SET column1 = value1,
    column2 = value2;
```

### Example 2: REPLACE with SET
Set the population of Phoenix to `1768980`:

```sql
REPLACE INTO cities
SET id = 4,
    name = 'Phoenix',
    population = 1768980;
```

- Unlike `UPDATE`, any column you leave out of `SET` takes its default value (because the row is effectively rebuilt).

```sql
SELECT * FROM cities;
```

(The source does not show the output of this query.)

## Using MySQL REPLACE to insert data from a SELECT statement
Syntax, similar to `INSERT INTO SELECT`:

```sql
REPLACE INTO table_1(column_list)
SELECT column_list
FROM table_2
WHERE where_condition;
```

### Example 3: Copy a row within the same table
```sql
REPLACE INTO 
    cities(name,population)
SELECT 
    name,
    population 
FROM 
   cities 
WHERE id = 1;
```

This copies the row with id 1 into the same table.

## Key takeaways
- `REPLACE` inserts a row, or deletes a conflicting row (by primary/unique key) and inserts the new one.
- Three forms: `REPLACE ... VALUES`, `REPLACE ... SET`, and `REPLACE ... SELECT`.
- Columns not provided get their default values (or `NULL`), not their old values.

## Additional explanation (not from source)
- In Example 2, there is no city with id 4 yet, so `REPLACE` simply inserts Phoenix as a new row.
- In Example 3, `id` is not supplied, so a new auto-increment id is generated and no key conflict occurs; the result is a duplicate New York row with a new id.
- Because `REPLACE` deletes and re-inserts, it fires `DELETE` and `INSERT` triggers and can trigger `ON DELETE CASCADE` actions on child tables. `INSERT ... ON DUPLICATE KEY UPDATE` is often a safer choice for true updates.
