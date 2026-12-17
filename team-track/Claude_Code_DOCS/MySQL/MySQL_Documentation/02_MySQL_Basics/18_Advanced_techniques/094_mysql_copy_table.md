# MySQL Copy Table

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-basics/mysql-copy-table/ |
| **Category** | MySQL Basics › Advanced techniques |
| **Sample database** | classicmodels (`offices`); also a new `testdb` database |
| **MySQL version notes** | None stated in source |

## Overview
This tutorial explains how to copy a table, either inside one database or into another database, mainly with
`CREATE TABLE ... SELECT`, and how to use `CREATE TABLE ... LIKE` plus `INSERT ... SELECT` when you also need the
table's indexes and constraints.

## Copying tables within the same database
Copying a table is handy for backups or for making a copy of production data to test against.

Basic syntax:

```sql
CREATE TABLE new_table 
SELECT column1, column2, ...
FROM existing_table;
```
- The `CREATE TABLE` clause names the new table.
- The `SELECT` query pulls the data from the existing table.
- MySQL creates `new_table` and fills it with the result set of the `SELECT`.

To copy only some rows, add a `WHERE` clause:

```sql
CREATE TABLE new_table 
SELECT column1, column2, ...
FROM existing_table
WHERE condition;
```

You should make sure the target table does not already exist. Adding `IF NOT EXISTS` handles this, giving the
complete form:

```sql
CREATE TABLE IF NOT EXISTS new_table 
SELECT column1, column2, ...
FROM existing_table
WHERE condition;
```

**Limitation:** this copies the table definition (columns) and data only. Indexes, the primary key, foreign key
constraints, triggers and other objects tied to the original table are not copied.

To copy the table together with its dependent objects, use two statements.

First, create an empty table with the same structure:

```sql
CREATE TABLE IF NOT EXISTS new_table 
LIKE existing_table;
```

Second, copy the rows:

```sql
INSERT new_table
SELECT * FROM existing_table;
```

### Examples of copying a table within the same database
The examples use the `classicmodels` sample database.

#### Example 1: Copy the whole `offices` table
```sql
CREATE TABLE IF NOT EXISTS offices_bk 
SELECT * FROM offices;
```

Verify the copy:

```sql
SELECT * FROM offices_bk;
```
**Output:**
```text
+------------+---------------+------------------+--------------------------+--------------+------------+-----------+------------+-----------+
| officeCode | city          | phone            | addressLine1             | addressLine2 | state      | country   | postalCode | territory |
+------------+---------------+------------------+--------------------------+--------------+------------+-----------+------------+-----------+
| 1          | San Francisco | +1 650 219 4782  | 100 Market Street        | Suite 300    | CA         | USA       | 94080      | NA        |
| 2          | Boston        | +1 215 837 0825  | 1550 Court Place         | Suite 102    | MA         | USA       | 02107      | NA        |
| 3          | NYC           | +1 212 555 3000  | 523 East 53rd Street     | apt. 5A      | NY         | USA       | 10022      | NA        |
| 4          | Paris         | +33 14 723 4404  | 43 Rue Jouffroy D'abbans | NULL         | NULL       | France    | 75017      | EMEA      |
| 5          | Tokyo         | +81 33 224 5000  | 4-1 Kioicho              | NULL         | Chiyoda-Ku | Japan     | 102-8578   | Japan     |
| 6          | Sydney        | +61 2 9264 2451  | 5-11 Wentworth Avenue    | Floor #2     | NULL       | Australia | NSW 2010   | APAC      |
| 7          | London        | +44 20 7877 2041 | 25 Old Broad Street      | Level 7      | NULL       | UK        | EC2N 1HN   | EMEA      |
+------------+---------------+------------------+--------------------------+--------------+------------+-----------+------------+-----------+
7 rows in set (0.00 sec)
```
All seven offices were copied into `offices_bk`.

#### Example 2: Copy only the US offices
```sql
CREATE TABLE IF NOT EXISTS offices_usa 
SELECT * 
FROM
    offices
WHERE
    country = 'USA'
```

```sql
SELECT * FROM offices_usa;
```
**Output:**
```text
+------------+---------------+-----------------+----------------------+--------------+-------+---------+------------+-----------+
| officeCode | city          | phone           | addressLine1         | addressLine2 | state | country | postalCode | territory |
+------------+---------------+-----------------+----------------------+--------------+-------+---------+------------+-----------+
| 1          | San Francisco | +1 650 219 4782 | 100 Market Street    | Suite 300    | CA    | USA     | 94080      | NA        |
| 2          | Boston        | +1 215 837 0825 | 1550 Court Place     | Suite 102    | MA    | USA     | 02107      | NA        |
| 3          | NYC           | +1 212 555 3000 | 523 East 53rd Street | apt. 5A      | NY    | USA     | 10022      | NA        |
+------------+---------------+-----------------+----------------------+--------------+-------+---------+------------+-----------+
3 rows in set (0.00 sec)
```
The `WHERE` clause limited the copy to the three offices in the USA.

#### Example 3: Copy the table together with its indexes and constraints
```sql
CREATE TABLE offices2 LIKE offices;

INSERT offices2
SELECT * FROM offices;
```
`LIKE` reproduces the structure (including indexes and the primary key) before the data is inserted.

## Copying tables across databases
To copy a table into another database, qualify the table names with the database names:

```sql
CREATE TABLE destination_db.new_table 
LIKE source_db.existing_table;

INSERT destination_db.new_table 
SELECT * FROM source_db.existing_table;
```
- The first statement creates `new_table` in `destination_db` with the same structure as `existing_table` in
  `source_db`.
- The second statement copies the rows from the source table into the new table.

### Example 4: Copy `classicmodels.offices` into a `testdb` database
Create the target database:

```sql
CREATE DATABASE IF NOT EXISTS testdb;
```

Create `testdb.offices` with the structure of `classicmodels.offices`:

```sql
CREATE TABLE testdb.offices LIKE classicmodels.offices;
```

Copy the data (the source text misspells the database as "classimodels" in its prose; the SQL is correct):

```sql
INSERT testdb.offices
SELECT *
FROM classicmodels.offices;
```

Check the result:

```sql
SELECT * FROM testdb.offices;
```
The source shows the output as a screenshot: the same office rows as in `classicmodels.offices`.

## Key takeaways
- `CREATE TABLE ... SELECT` copies columns and data (optionally filtered with `WHERE`); use `IF NOT EXISTS` to
  avoid errors if the table exists.
- It does not copy indexes, keys, foreign keys or triggers; for that, use `CREATE TABLE ... LIKE` followed by
  `INSERT ... SELECT`.
- Prefix table names with database names to copy a table between databases.

## Additional explanation (not from source)
- `CREATE TABLE ... LIKE` copies indexes and the primary key, but not foreign key constraints or triggers; those
  must be recreated manually.
