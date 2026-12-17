# MySQL SHOW TABLES

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-administration/mysql-show-tables/ |
| **Category** | MySQL Administration › Show commands |
| **Sample database** | classicmodels (plus the system database `mysql`) |
| **MySQL version notes** | None stated in source |

## Overview
`SHOW TABLES` lists the tables (and views) in a database. Variants add the object type (`FULL`), filter the list
(`LIKE` / `WHERE`), or look at a database other than the current one (`FROM` / `IN`).

## Basic usage
1. Log in with a MySQL client such as `mysql`.
2. Select a database with `USE`.
3. Run `SHOW TABLES`.

```sql
SHOW TABLES;
```

## SHOW TABLES examples

### Example 1: List the tables of classicmodels

Connect (enter the root password when prompted):

```bash
mysql -u root -p
```

Switch to `classicmodels`:

```sql
use classicmodels;
```

List its tables:

```sql
show tables;
```

**Output:**
```text
+-------------------------+
| Tables_in_classicmodels |
+-------------------------+
| customers               |
| employees               |
| offices                 |
| orderdetails            |
| orders                  |
| payments                |
| productlines            |
| products                |
+-------------------------+
8 rows in set (0.00 sec)
```

## SHOW FULL TABLES

Adding `FULL` returns an extra `Table_type` column telling you whether each object is a base table or a view.

### Example 2: SHOW FULL TABLES

```sql
SHOW FULL TABLES;
```

**Output:**
```text
+-------------------------+------------+
| Tables_in_classicmodels | Table_type |
+-------------------------+------------+
| customers               | BASE TABLE |
| employees               | BASE TABLE |
| offices                 | BASE TABLE |
| orderdetails            | BASE TABLE |
| orders                  | BASE TABLE |
| payments                | BASE TABLE |
| productlines            | BASE TABLE |
| products                | BASE TABLE |
+-------------------------+------------+
8 rows in set (0.00 sec)
```

### Example 3: After creating a view

Create a `contacts` view in `classicmodels`:

```sql
CREATE VIEW contacts AS 
SELECT 
  lastName, 
  firstName, 
  extension as phone 
FROM 
  employees 
UNION 
SELECT 
  contactFirstName, 
  contactLastName, 
  phone 
FROM 
  customers;
```

Run the command again:

```sql
SHOW FULL TABLES
```

**Output:**
```text
+-------------------------+------------+
| Tables_in_classicmodels | Table_type |
+-------------------------+------------+
| contacts                | VIEW       |
| customers               | BASE TABLE |
| employees               | BASE TABLE |
| offices                 | BASE TABLE |
| orderdetails            | BASE TABLE |
| orders                  | BASE TABLE |
| payments                | BASE TABLE |
| productlines            | BASE TABLE |
| products                | BASE TABLE |
+-------------------------+------------+
9 rows in set (0.00 sec)
```

Every object is a `BASE TABLE` except `contacts`, which is a `VIEW`.

## Filtering: SHOW TABLES LIKE / WHERE

Listing everything is awkward when a database has many tables. You can filter with a `LIKE` pattern or a
`WHERE` expression:

```sql
SHOW TABLES LIKE pattern;

SHOW TABLES WHERE expression;
```

### Example 4: Tables starting with "p"

```sql
SHOW TABLES LIKE 'p%';
```

**Output:**
```text
+------------------------------+
| Tables_in_classicmodels (p%) |
+------------------------------+
| payments                     |
| productlines                 |
| products                     |
+------------------------------+
3 rows in set (0.00 sec)
```

### Example 5: Tables ending with "es"

```sql
SHOW TABLES LIKE '%es';
```

**Output:**
```text
+-------------------------------+
| Tables_in_classicmodels (%es) |
+-------------------------------+
| employees                     |
| offices                       |
| productlines                  |
+-------------------------------+
3 rows in set (0.00 sec)
```

### Example 6: Only views, using WHERE

```sql
SHOW FULL TABLES WHERE table_type = 'VIEW';
```

**Output:**
```text
+-------------------------+------------+
| Tables_in_classicmodels | Table_type |
+-------------------------+------------+
| contacts                | VIEW       |
+-------------------------+------------+
1 row in set (0.00 sec)
```

## SHOW TABLES FROM / IN

To list tables of a database you are not currently using, name it with `FROM`.

### Example 7: Tables in `mysql` whose names start with "time"

```sql
SHOW TABLES FROM mysql LIKE 'time%';
```

**Output:**
```text
+---------------------------+
| Tables_in_mysql (time%)   |
+---------------------------+
| time_zone                 |
| time_zone_leap_second     |
| time_zone_name            |
| time_zone_transition      |
| time_zone_transition_type |
+---------------------------+
5 rows in set (0.00 sec)
```

`IN` works exactly like `FROM`:

```sql
SHOW TABLES IN mysql LIKE 'time%';
```

**Privileges:** tables or views you have no privileges on are not included in the `SHOW TABLES` result.

## Key takeaways
- `SHOW TABLES` lists the tables in a database.
- `SHOW FULL TABLES` adds a column showing whether each object is a base table or a view.
- `SHOW TABLES FROM` (or `IN`) lists tables in another database.
- `SHOW TABLES LIKE` / `WHERE` filters the list.
