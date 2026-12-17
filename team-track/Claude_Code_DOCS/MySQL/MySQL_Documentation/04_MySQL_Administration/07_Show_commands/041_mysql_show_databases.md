# MySQL SHOW DATABASES

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-administration/mysql-show-databases/ |
| **Category** | MySQL Administration › Show commands |
| **Sample database** | classicmodels (appears in the database list) |
| **MySQL version notes** | None stated in source |

## Overview
`SHOW DATABASES` lists the databases on the MySQL server you are connected to. You can filter the list with
`LIKE`, or query `information_schema.schemata` for more flexible filtering.

## Introduction to SHOW DATABASES

```sql
SHOW DATABASES;
```

### Example 1: List all databases

1. Open Command Prompt (Windows) or a terminal (macOS/Linux).
2. Connect to the server; enter the root password when asked:

```bash
mysql -u root -p
```

3. Run the command:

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
5 rows in set (0.07 sec)
```

Five databases are listed: the four system databases `information_schema`, `mysql`, `performance_schema` and
`sys`, plus the `classicmodels` sample database.

### SHOW SCHEMAS
`SHOW SCHEMAS` is simply another name for `SHOW DATABASES`:

```sql
SHOW SCHEMAS;
```

### Example 2: Filtering with LIKE

On a server with many databases, narrow the list with a pattern:

```sql
SHOW DATABASES LIKE pattern;
```

Databases whose name ends in `schema`:

```sql
SHOW DATABASES LIKE '%schema';
```

**Output:**
```text
+--------------------+
| Database (%schema) |
+--------------------+
| information_schema |
| performance_schema |
+--------------------+
2 rows in set (0.00 sec)
```

## Querying databases from information_schema

When a single `LIKE` pattern is not enough, query the `schemata` table of `information_schema` directly.

### Example 3: Same result as SHOW DATABASES

```sql
SELECT 
  schema_name 
FROM 
  information_schema.schemata;
```

### Example 4: Databases ending in 'schema' or 's'

```sql
SELECT 
  schema_name 
FROM 
  information_schema.schemata 
WHERE 
  schema_name LIKE '%schema' 
  OR schema_name LIKE '%s';
```

**Output:**
```text
+--------------------+
| SCHEMA_NAME        |
+--------------------+
| information_schema |
| performance_schema |
| sys                |
| classicmodels      |
+--------------------+
4 rows in set (0.01 sec)
```

## Key takeaways
- `SHOW DATABASES` (or its synonym `SHOW SCHEMAS`) lists all databases on the server; `LIKE` filters them.
- `information_schema.schemata` lets you filter database names with any `WHERE` condition.
