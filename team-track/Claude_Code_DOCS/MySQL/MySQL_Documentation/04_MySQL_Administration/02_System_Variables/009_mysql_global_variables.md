# MySQL Global Variables

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-administration/mysql-global-variables/ |
| **Category** | MySQL Administration › System Variables |
| **Sample database** | none |
| **MySQL version notes** | None stated in source |

## Overview
Global variables are server-wide settings that control how MySQL behaves, for example memory allocation,
logging and performance tuning. This tutorial shows how to list them, look up specific ones, and change them.

## Displaying all global variables
```sql
SHOW GLOBAL VARIABLES;
```
The result has two columns, `Variable_name` and `Value`. The source shows a partial result only as a screenshot
(a long two-column list of variable names and values).

## Filtering global variables
Add a `LIKE` clause:
```sql
SHOW GLOBAL VARIABLES LIKE 'variable_name';
```

### Example 1: An exact variable name
```sql
SHOW GLOBAL VARIABLES LIKE 'max_connections';
```
**Output:**
```text
+-----------------+-------+
| Variable_name   | Value |
+-----------------+-------+
| max_connections | 151   |
+-----------------+-------+
1 row in set (0.00 sec)
```
The server accepts up to 151 simultaneous connections.

### Example 2: Wildcards
When you are unsure of the exact name, use `%` and `_`. Variables starting with `max_con`:
```sql
 SHOW GLOBAL VARIABLES LIKE 'max_con%';
```
**Output:**
```text
+--------------------+-------+
| Variable_name      | Value |
+--------------------+-------+
| max_connect_errors | 100   |
| max_connections    | 151   |
+--------------------+-------+
2 rows in set (0.00 sec)
```
Two variables match: `max_connect_errors` and `max_connections`.

### Example 3: Using SELECT
A variable's value can also be read with `SELECT`:
```sql
SELECT @@variable_name;
```
```sql
SELECT @@max_connections;
```
**Output:**
```text
+-------------------+
| @@max_connections |
+-------------------+
|               151 |
+-------------------+
1 row in set (0.00 sec)
```

## Setting global variables
```sql
SET GLOBAL variable_name = value;
```
Put the variable's name in place of `variable_name` and the new setting in place of `value`.

### Example 4: Change max_connections
```sql
SET GLOBAL max_connections = 301;
```
(The source's text says it sets the value to 300, but the statement and the output use 301.)

Check the new value:
```sql
SHOW GLOBAL VARIABLES LIKE 'max_connections';
```
**Output:**
```text
+-----------------+-------+
| Variable_name   | Value |
+-----------------+-------+
| max_connections | 301   |
+-----------------+-------+
1 row in set (0.00 sec)
```
If you disconnect and connect again, the new value is still in force.

## Key takeaways
- `SHOW GLOBAL VARIABLES` lists every global variable.
- `SHOW GLOBAL VARIABLES LIKE variable_name` or `SELECT @@variable_name` returns a variable's current value.
- `SET GLOBAL variable_name = value` assigns a new value.

## Additional explanation (not from source)
- `SET GLOBAL` lasts only until the server restarts. To keep a value across restarts, put it in the configuration
  file or (MySQL 8.0+) use `SET PERSIST`.
- `SET GLOBAL` requires an administrative privilege such as `SYSTEM_VARIABLES_ADMIN` (or `SUPER`).
