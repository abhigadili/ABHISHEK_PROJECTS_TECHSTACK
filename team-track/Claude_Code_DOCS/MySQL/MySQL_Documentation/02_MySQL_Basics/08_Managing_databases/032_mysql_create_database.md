# MySQL CREATE DATABASE

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-basics/mysql-create-database/ |
| **Category** | MySQL Basics › Managing databases |
| **Sample database** | none - creates `testdb` and `testdb2` |
| **MySQL version notes** | None stated in source (the sample output shows MySQL 8 defaults `utf8mb4` / `utf8mb4_0900_ai_ci`) |

## Overview
How to create a new database on a MySQL server with `CREATE DATABASE`, from the `mysql` client and from
MySQL Workbench.

## Introduction to CREATE DATABASE

```sql
CREATE DATABASE [IF NOT EXISTS] database_name
[CHARACTER SET charset_name]
[COLLATE collation_name];
```

- Put the new database's name after `CREATE DATABASE`. Names must be unique within a MySQL server instance;
  reusing an existing name causes an error.
- `IF NOT EXISTS` makes the creation conditional - it only happens if no database with that name exists.
- `CHARACTER SET` and `COLLATE` set the character set and collation. Leave them out and the server defaults
  are used.

## Creating a database with the mysql client

Step 1 - log in with an account that holds the `CREATE DATABASE` privilege:

```bash
mysql -u root -p
```

Type the `root` password at the prompt and press `Enter`:

```text
Enter password: ********
```

Step 2 (optional) - see which databases exist:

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
+--------------------+
5 rows in set (0.00 sec)
```

Step 3 - create `testdb`:

```sql
CREATE DATABASE testdb;
```

**Output:**
```text
Query OK, 1 row affected (0.02 sec)
```

Step 4 - inspect the new database with `SHOW CREATE DATABASE`, which reports its name, character set and
collation:

```sql
SHOW CREATE DATABASE testdb;
```

**Output:**
```text
+----------+----------------------------------------------------------------------------------------------------------------------------------+
| Database | Create Database                                                                                                                  |
+----------+----------------------------------------------------------------------------------------------------------------------------------+
| testdb   | CREATE DATABASE `testdb` /*!40100 DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci */ /*!80016 DEFAULT ENCRYPTION='N' */ |
+----------+----------------------------------------------------------------------------------------------------------------------------------+
1 row in set (0.01 sec)
```

Step 5 - make it the current database:

```sql
USE testdb;
```

**Output:**
```text
Database changed
```

You can now create tables and other objects in `testdb`. To leave the `mysql` program, type `exit`:

```text
exit
```

**Output:**
```text
Bye
```

After creating a database you would typically create a user account and grant it privileges on the database.

## Creating a database with MySQL Workbench

The source walks through these steps with screenshots:

1. Start MySQL Workbench and click the **setup new connection** button.
2. Name the connection and click **Test Connection**. A dialog asks for the `root` password: (1) type it,
   (2) tick **Save password in vault**, (3) click **OK**.
3. Double-click the connection (named **Local**) to connect. The Workbench window has four areas:
   Navigator, Query, Information and Output.
4. Click the toolbar button **create a new schema in the connected server**. In MySQL "schema" means the
   same as "database", so creating a schema creates a database.
5. In the new window, (1) enter the schema name, (2) adjust character set and collation if needed, then
   click **Apply**.
6. Workbench shows the SQL script it will run. Its `CREATE SCHEMA` statement does the same as
   `CREATE DATABASE`. After it runs, the new database appears under the **schemas** tab of the Navigator.
7. To work with the new `testdb2` database, (1) right-click its name and (2) pick **Set as Default Schema**.
   The `testdb2` node then opens and you can work with it in Workbench.

## Key takeaways
- `CREATE DATABASE` creates a new database.
- In MySQL, schema and database are synonyms.
