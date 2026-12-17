# MySQL DROP DATABASE

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-basics/mysql-drop-database/ |
| **Category** | MySQL Basics › Managing databases |
| **Sample database** | none - uses `testdb` and `testdb2` from the CREATE DATABASE tutorial |
| **MySQL version notes** | None stated in source |

## Overview
`DROP DATABASE` removes a database together with all of its tables, permanently - so use it with care.

## Introduction to DROP DATABASE

```sql
DROP DATABASE [IF EXISTS] database_name;
```

- Name the database to delete after `DROP DATABASE`.
- Dropping a database that does not exist raises an error; adding `IF EXISTS` makes MySQL end the
  statement quietly instead.
- The statement reports the number of tables it removed.
- Because schema is a synonym for database, this form is equivalent:

```sql
DROP SCHEMA [IF EXISTS] database_name;
```

The following examples use `testdb` and `testdb2` created in the CREATE DATABASE tutorial; create them
first if you don't have them.

## Dropping a database with the mysql program

Step 1 - log in as `root`:

```bash
mysql -u root -p
```

Enter the password and press Enter:

```text
Enter password: ********
```

Step 2 - list the databases:

```sql
SHOW DATABASES;
```

**Output:**
```text
+--------------------+
| Database           |
+--------------------+
| classicmodels      |
| information_schema |
| mysql              |
| performance_schema |
| sys                |
| testdb             |
| testdb2            |
+--------------------+
7 rows in set (0.00 sec)
```

Step 3 - drop `testdb`:

```sql
DROP DATABASE testdb;
```

**Output:**
```text
Query OK, 0 rows affected (0.03 sec)
```

Zero affected rows means `testdb` contained no tables.

## Dropping a database with MySQL Workbench

The source shows each step with screenshots:

1. Start MySQL Workbench and connect to the server.
2. Right-click the database to remove (e.g. `testdb2`) and choose `Drop Schema...`.
3. A confirmation dialog appears. **Review SQL** shows the statement that will run; **Drop Now** deletes the
   database straight away. The tutorial picks **Review SQL** to be safe.
4. After confirming the statement targets the right database, click **Execute**. The output reports success;
   since `testdb2` was empty, zero rows are affected. `testdb2` no longer appears in the **schemas** pane.

## Key takeaways
- `DROP DATABASE` deletes a database (and all its tables).
- `IF EXISTS` avoids an error when the database is missing; `DROP SCHEMA` is a synonym.
