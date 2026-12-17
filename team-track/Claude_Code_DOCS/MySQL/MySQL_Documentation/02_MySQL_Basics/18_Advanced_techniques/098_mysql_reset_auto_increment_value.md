# MySQL Reset Auto Increment Values

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-basics/mysql-reset-auto-increment-value/ |
| **Category** | MySQL Basics › Advanced techniques |
| **Sample database** | none (own demo table `items`) |
| **MySQL version notes** | None stated in source |

## Overview
A column with the `AUTO_INCREMENT` attribute gets a unique, automatically generated number for each new row; it is
normally used for the primary key. Each insert receives the next number in the sequence, so if a table has eight
rows and you insert one without giving the id, the new row gets `id` 9.

Sometimes you want the next generated number to start at a particular value. This tutorial covers three ways to
reset the auto-increment value.

## MySQL reset auto-increment value examples

### Example 1: Set up the `items` table
```sql
CREATE TABLE items (
  id INT AUTO_INCREMENT,
  name VARCHAR(45) NOT NULL,
  PRIMARY KEY (id)
);
```

```sql
INSERT INTO items(name)
VALUES('Item 1'),
      ('Item 2'),
      ('Item 3');
```

```sql
SELECT * FROM items;
```
**Output:**
```text
+----+--------+
| id | name   |
+----+--------+
|  1 | Item 1 |
|  2 | Item 2 |
|  3 | Item 3 |
+----+--------+
3 rows in set (0.00 sec)
```
The three rows received ids 1, 2 and 3.

### 1) Using ALTER TABLE statement
Syntax:

```sql
ALTER TABLE table_name 
AUTO_INCREMENT = value;
```
- Put the table name after `ALTER TABLE`.
- Give the new starting number in `AUTO_INCREMENT = value`.
- The value must be greater than or equal to the current maximum value in the auto-increment column.

#### Example 2: Reuse the id of a deleted last row
Delete the row with id 3:

```sql
DELETE FROM items
WHERE id = 3;
```
Left alone, MySQL would give the next new row the id 4. Reset the counter to 3:

```sql
ALTER TABLE items AUTO_INCREMENT = 3;
```

Insert a new row:

```sql
INSERT INTO items(name)
VALUES ('Items 4');
```

Check the table:

```sql
SELECT * FROM items;
```
**Output:**
```text
+----+---------+
| id | name    |
+----+---------+
|  1 | Item 1  |
|  2 | Item 2  |
|  3 | Items 4 |
+----+---------+
3 rows in set (0.00 sec)
```
The new row received id 3 rather than 4, as intended.

### 2) Using the TRUNCATE TABLE statement
`TRUNCATE TABLE` empties the table and resets the auto-increment counter to zero (so numbering starts again from
the beginning).

```sql
TRUNCATE TABLE table_name;
```
All data in the table is permanently removed.

#### Example 3
```sql
TRUNCATE TABLE items;
```

### 3) Using DROP TABLE and CREATE TABLE statements
Dropping and recreating the table also resets the counter, because the table is built from scratch. As with
`TRUNCATE TABLE`, all data is lost permanently.

#### Example 4
```sql
DROP TABLE items;

CREATE TABLE items (
  id INT AUTO_INCREMENT,
  name VARCHAR(45) NOT NULL,
  PRIMARY KEY (id)
);
```

## Key takeaways
- `ALTER TABLE ... AUTO_INCREMENT = value` resets the counter without touching data; the value must be at least the
  current maximum. The source recommends it as the easiest method with no side effects.
- `TRUNCATE TABLE` and `DROP TABLE` + `CREATE TABLE` also reset the counter but delete all rows.

## Additional explanation (not from source)
- If you specify a value lower than the current maximum, InnoDB silently uses the maximum + 1 instead.
- After a reset, the first new row normally gets id 1 (the source describes this as resetting to "zero").
