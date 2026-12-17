# MySQL SHOW COLUMNS and DESCRIBE: List All Columns in a Table

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-administration/mysql-show-columns/ |
| **Category** | MySQL Administration › Show commands |
| **Sample database** | classicmodels (`orders`, `payments`, `orderdetails`) |
| **MySQL version notes** | None stated in source |

## Overview
Two ways to see the columns of a table: the `DESCRIBE` (`DESC`) statement and the more flexible `SHOW COLUMNS`
command. The tutorial also shows how to find which tables contain a given column via `information_schema`.

## Using the DESCRIBE statement

Steps: log in, switch to the database, run `DESCRIBE`. (The source opens with an illustrative image.)

### Example 1: Columns of the orders table

Step 1 – log in:

```text
>mysql -u root -p
Enter password: **********
mysql>
```

Step 2 – switch to `classicmodels`:

```text
mysql> USE classicmodels;
Database changed
mysql>
```

Step 3 – describe the table:

```text
mysql> DESCRIBE orders;
+----------------+-------------+------+-----+---------+-------+
| Field          | Type        | Null | Key | Default | Extra |
+----------------+-------------+------+-----+---------+-------+
| orderNumber    | int(11)     | NO   | PRI | NULL    |       |
| orderDate      | date        | NO   |     | NULL    |       |
| requiredDate   | date        | NO   |     | NULL    |       |
| shippedDate    | date        | YES  |     | NULL    |       |
| status         | varchar(15) | NO   |     | NULL    |       |
| comments       | text        | YES  |     | NULL    |       |
| customerNumber | int(11)     | NO   | MUL | NULL    |       |
+----------------+-------------+------+-----+---------+-------+
7 rows in set (0.01 sec)
```

`DESC` is the short form most people use; this is equivalent:

```sql
DESC orders;
```

## The SHOW COLUMNS command

`SHOW COLUMNS` is a more flexible way to list a table's columns:

```sql
SHOW COLUMNS FROM table_name;
```

For a table in a database other than the current one, use either form:

```sql
SHOW COLUMNS FROM database_name.table_name;
```

```sql
SHOW COLUMNS FROM table_name IN database_name;
```

### Example 2: SHOW COLUMNS for orders

```sql
SHOW COLUMNS FROM orders;
```

The result is the same as the `DESC orders` output above.

### SHOW FULL COLUMNS

Add `FULL` to get extra details per column:

```sql
SHOW FULL COLUMNS FROM table_name;
```

### Example 3: Full column information for payments

```text
mysql> SHOW FULL COLUMNS FROM payments \G;
*************************** 1. row ***************************
     Field: customerNumber
      Type: int(11)
 Collation: NULL
      Null: NO
       Key: PRI
   Default: NULL
     Extra:
Privileges: select,insert,update,references
   Comment:
*************************** 2. row ***************************
     Field: checkNumber
      Type: varchar(50)
 Collation: latin1_swedish_ci
      Null: NO
       Key: PRI
   Default: NULL
     Extra:
Privileges: select,insert,update,references
   Comment:
*************************** 3. row ***************************
     Field: paymentDate
      Type: date
 Collation: NULL
      Null: NO
       Key:
   Default: NULL
     Extra:
Privileges: select,insert,update,references
   Comment:
*************************** 4. row ***************************
     Field: amount
      Type: decimal(10,2)
 Collation: NULL
      Null: NO
       Key:
   Default: NULL
     Extra:
Privileges: select,insert,update,references
   Comment:
4 rows in set (0.01 sec)
```

Compared with the plain form, `FULL` adds the `Collation`, `Privileges` and `Comment` columns.

### Filtering columns with LIKE or WHERE

```sql
SHOW COLUMNS FROM table_name LIKE pattern;

SHOW COLUMNS FROM table_name WHERE expression;
```

### Example 4: Columns starting with "c"

```text
mysql> SHOW COLUMNS FROM payments LIKE 'c%';
+----------------+-------------+------+-----+---------+-------+
| Field          | Type        | Null | Key | Default | Extra |
+----------------+-------------+------+-----+---------+-------+
| customerNumber | int(11)     | NO   | PRI | NULL    |       |
| checkNumber    | varchar(50) | NO   | PRI | NULL    |       |
+----------------+-------------+------+-----+---------+-------+
2 rows in set (0.01 sec)
```

## Finding tables that include a column

Query the `columns` table in `information_schema` to see which tables contain a particular column.

### Example 5: Tables that have an orderNumber column

```sql
SELECT table_name
FROM information_schema.columns
WHERE column_name = 'orderNumber';
```

**Output:**
```text
+--------------+
| TABLE_NAME   |
+--------------+
| orders       |
| orderdetails |
+--------------+
2 rows in set (0.00 sec)
```

## Key takeaways
- `DESCRIBE` / `DESC` and `SHOW COLUMNS` list a table's columns.
- `SHOW FULL COLUMNS` adds collation, privileges and comment information.
- `LIKE` / `WHERE` filter the columns; `information_schema.columns` finds tables containing a column.

## Additional explanation (not from source)
- The query in Example 5 searches every database; add `AND table_schema = 'classicmodels'` to restrict it to one.
