# How To Copy a MySQL Database

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-administration/mysql-copy-database/ |
| **Category** | MySQL Administration › Additional tutorials |
| **Sample database** | classicmodels (copied to `classicmodels_backup`) |
| **MySQL version notes** | None stated in source |

## Overview
A MySQL database is copied by dumping it with `mysqldump` and loading the dump with the `mysql` client, either into
a new database on the same server or onto a different server.

## Copy a MySQL database on the same server

You need the `mysqldump` and `mysql` client tools. If they are on your own machine, run the commands there; if
they are only on the database server, connect to that server and run them there. (The source includes an
illustrative image.)

Steps:
1. Create a new, empty database with `CREATE DATABASE`.
2. Export the database to be copied to an SQL dump file with `mysqldump`.
3. Import that dump file into the new database with `mysql`.

(The source illustrates these steps with a diagram.)

The demonstration copies the `classicmodels` sample database into `classicmodels_backup`.

### Step 1: Create the classicmodels_backup database

Log in:

```bash
mysql -u root -p
```

Create the new database:

```sql
CREATE DATABASE classicmodels_backup;
```

Verify:

```sql
SHOW DATABASES;
```

**Output:**
```text
+----------------------+
| Database             |
+----------------------+
| classicmodels        |
| classicmodels_backup |
| information_schema   |
| mysql                |
| performance_schema   |
| sys                  |
+----------------------+
6 rows in set (0.00 sec)
```

`classicmodels_backup` now exists.

### Step 2: Dump the source database

Export `classicmodels` to a file in `D:\db`:

```bash
mysqldump -u root -p classicmodels > D:\db\classicmodels.sql
```

`mysqldump` logs in as `root` (prompting for the password) and writes the database objects to
`d:\db\classicmodels.sql`. The `>` operator sends (exports) the output to the file.

### Step 3: Import the dump into the new database

```bash
mysql -u root -p classicmodels_backup < d:\db\classicmodels.sql
```

The `<` operator reads (imports) the file as input.

Quick check:

```sql
SHOW TABLES FROM classicmodels_backup;
```

**Output:**
```text
+--------------------------------+
| Tables_in_classicmodels_backup |
+--------------------------------+
| customers                      |
| employees                      |
| offices                        |
| orderdetails                   |
| orders                         |
| payments                       |
| productlines                   |
| products                       |
+--------------------------------+
8 rows in set (0.01 sec)
```

All objects and data of `classicmodels` have been copied into `classicmodels_backup`.

## Copy a MySQL database from one server to another

Steps:
1. On the source server, export the database to an SQL dump file with `mysqldump`.
2. On the destination server, import the dump with `mysql`.

(The source illustrates these steps with a diagram.)

Export `classicmodels` to `db.sql` (replace `source_server` with your real server):

```bash
mysqldump -h source_server -u root -p --databases classicmodels > d:\db\db.sql
```

Using `--databases` makes `mysqldump` add `CREATE DATABASE` and `USE` statements to the dump. When the file is
loaded, they create `classicmodels` on the destination server and make it the default database for the data that
follows. The beginning of the dump therefore contains:

```sql
CREATE DATABASE `classicmodels`.

USE `classicmodels`;
```

> **Added note (not from source):** the period after the `CREATE DATABASE` line is a typo in the source; the
> real dump ends that statement with `;` (and typically adds `/*!32312 IF NOT EXISTS*/` and character-set clauses).

Import on the destination server (replace `destination_server` with your real server):

```bash
mysql -h destination_server -u root -p classicmodels < c:\tmp\db.sql
```

> **Added note (not from source):** the import path `c:\tmp\db.sql` differs from the export path `d:\db\db.sql`;
> use wherever you placed the file on the machine running the import. Because the dump contains `CREATE DATABASE`,
> the target database need not exist beforehand, but if it is named on the command line as here, it must
> already exist; otherwise omit the database name.

## Key takeaways
- Copy a database by exporting it with `mysqldump` and importing the dump with `mysql`, on one server or between
  two servers.
- Within one server, create the target database first; across servers, `--databases` puts `CREATE DATABASE`/`USE`
  into the dump.
