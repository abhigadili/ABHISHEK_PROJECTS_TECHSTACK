# MySQL MERGE Storage Engine

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-administration/mysql-merge-storage-engine/ |
| **Category** | MySQL Administration › MySQL Storage Engines |
| **Sample database** | none (own demo tables `t1`, `t2`, `t`) |
| **MySQL version notes** | None stated in source |

## Overview
The `MERGE` engine (also known as `MRG_MyISAM`) lets you define a `MERGE` table that groups several MyISAM tables
with identical columns, so you can work with them as though they were one table.

For MyISAM tables to be combined in a MERGE table:
- they must have the same number of columns, with the same data types, in the same order;
- they must have the same indexes, in the same order.

## Creating a MERGE table
```sql
CREATE TABLE merge_table_name(
    column_list
) ENGINE=MERGE UNION = (t1, t2, ...) [INSERT_METHOD=FIRST|LAST|NO];
```

- `ENGINE=MERGE` makes it a MERGE table.
- `UNION=(t1, t2, ...)` names the MyISAM tables it covers.
- `INSERT_METHOD` decides where inserted rows go: `FIRST` (first underlying table), `LAST` (last underlying
  table), or `NO` (inserts through the MERGE table are refused).

Creating a MERGE table produces a `.MRG` file listing the underlying MyISAM tables; the table's format is stored in
the data dictionary. The underlying tables may come from different databases.

## Removing a MERGE table
```sql
DROP TABLE merge_table_name;
```
Only the MERGE definition is dropped; the underlying MyISAM tables are left untouched.

## Changing the underlying tables
Option 1 – drop and recreate:
```sql
DROP TABLE merge_table_name;

CREATE TABLE merge_table_name(
   ...
) ENGINE=MERGE UNION=(t1, t2, ...);
```
Option 2 – `ALTER TABLE` with a new list:
```sql
ALTER TABLE merge_table_name
UNION=(t1,t2,...);
```

## Manipulating data in a MERGE table
`INSERT`, `UPDATE`, `DELETE` and `SELECT` are allowed, but you need the matching privileges on the underlying
MyISAM tables.

**Security caveat:** a user with access to MyISAM table `t` can create a MERGE table `m` over it. If the user's
privilege on `t` is later revoked, they can still reach `t`'s data through `m`.

## MySQL MERGE storage engine example

### Step 1: Create MyISAM table t1
```sql
CREATE TABLE t1(
   id INT AUTO_INCREMENT PRIMARY KEY,
   name VARCHAR(50) NOT NULL
) ENGINE=MyISAM;
```

### Step 2: Create an identical MyISAM table t2
```sql
CREATE TABLE t2(
   id INT AUTO_INCREMENT PRIMARY KEY,
   name VARCHAR(50) NOT NULL
) ENGINE=MyISAM;
```

### Step 3: Insert rows
```sql
INSERT INTO t1(name) VALUES('John');
INSERT INTO t1(name) VALUES('Jane');
INSERT INTO t2(name) VALUES('Bob');
INSERT INTO t2(name) VALUES('Alice');
```

### Step 4: Create the MERGE table t
```sql
CREATE TABLE t(
   id INT AUTO_INCREMENT PRIMARY KEY,
   name VARCHAR(50) NOT NULL
) ENGINE=MERGE UNION=(t1,t2) INSERT_METHOD=LAST;
```

### Step 5: Query the MERGE table
```sql
SELECT 
  id, 
  name 
FROM 
  t;
```
**Output:**
```text
+----+-------+
| id | name  |
+----+-------+
|  1 | John  |
|  2 | Jane  |
|  1 | Bob   |
|  2 | Alice |
+----+-------+
4 rows in set (0.00 sec)
```
Rows from both tables appear together, so `id` values repeat.

### Step 6: Insert through the MERGE table
```sql
INSERT INTO t(name) VALUES("Peter");
```
Because `INSERT_METHOD=LAST`, the row lands in `t2`.

### Step 7: Check t2
```sql
SELECT * FROM t2;
```
**Output:**
```text
+----+-------+
| id | name  |
+----+-------+
|  1 | Bob   |
|  2 | Alice |
|  3 | Peter |
+----+-------+
3 rows in set (0.00 sec)
```

### Step 8: Delete id 2 through the MERGE table
```sql
DELETE FROM t WHERE id = 2;
```
The engine deletes from `t1` first, so `Jane` disappears:
```sql
SELECT * FROM t1;
```
**Output:**
```text
+----+------+
| id | name |
+----+------+
|  1 | John |
+----+------+
1 row in set (0.00 sec)
```
Running the same statement again now removes the `id = 2` row from `t2`:
```sql
DELETE FROM t WHERE id = 2;
```

### Step 9: Check t2 again
```sql
SELECT * FROM t2;
```
**Output:**
```text
+----+-------+
| id | name  |
+----+-------+
|  1 | Bob   |
|  3 | Peter |
+----+-------+
2 rows in set (0.00 sec)
```

## Key takeaways
- A `MERGE` table is a set of identical MyISAM tables that can be used as a single table.
