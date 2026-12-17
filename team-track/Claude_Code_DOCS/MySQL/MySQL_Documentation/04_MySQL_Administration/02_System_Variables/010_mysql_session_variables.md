# MySQL Session Variables

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-administration/mysql-session-variables/ |
| **Category** | MySQL Administration › System Variables |
| **Sample database** | none |
| **MySQL version notes** | None stated in source |

## Overview
Session variables tailor MySQL's behaviour for one connection only, for example its time zone, character set or
the verbosity of query output. They work like global variables but with a narrower scope: a global variable
affects the whole server, while a session variable applies to a **single database session**. A value you set
lasts for the life of the connection and is visible only to your session.

## Displaying all session variables
```sql
SHOW SESSION VARIABLES;
```
The result has the columns `Variable_name` and `Value`. The source shows a partial result only as a screenshot.

## Filtering session variables
```sql
SHOW SESSION VARIABLES LIKE 'variable_name';
```

### Example 1: An exact variable name
```sql
SHOW SESSION VARIABLES LIKE 'foreign_key_checks';
```
**Output:**
```text
+--------------------+-------+
| Variable_name      | Value |
+--------------------+-------+
| foreign_key_checks | ON    |
+--------------------+-------+
1 row in set (0.00 sec)
```
Foreign key checking is currently enabled.

### Example 2: Wildcards
`%` and `_` help when you can't recall the full name. Variables beginning with `f`:
```sql
 SHOW SESSION VARIABLES LIKE 'f%';
```
**Output:**
```text
+--------------------------+----------------+
| Variable_name            | Value          |
+--------------------------+----------------+
| flush                    | OFF            |
| flush_time               | 0              |
| foreign_key_checks       | ON             |
| ft_boolean_syntax        | + -><()~*:""&| |
| ft_max_word_len          | 84             |
| ft_min_word_len          | 4              |
| ft_query_expansion_limit | 20             |
| ft_stopword_file         | (built-in)     |
+--------------------------+----------------+
8 rows in set (0.01 sec)
```
Eight session variables match.

### Example 3: Using SELECT
```sql
SELECT @@variable_name;
```
```sql
SELECT @@foreign_key_checks;
```
**Output:**
```text
+----------------------+
| @@foreign_key_checks |
+----------------------+
|                    1 |
+----------------------+
1 row in set (0.00 sec)
```

## Setting session variables
```sql
SET SESSION variable_name = value;
```

### Example 4: Turn off foreign key checks for this session
```sql
SET foreign_key_checks = 'OFF';
```
(The source uses plain `SET` here; without a scope keyword, `SET` changes the session value.)

Check it:
```sql
SHOW SESSION VARIABLES LIKE 'foreign_key_checks';
```
**Output:**
```text
+--------------------+-------+
| Variable_name      | Value |
+--------------------+-------+
| foreign_key_checks | OFF   |
+--------------------+-------+
1 row in set (0.00 sec)
```
After you disconnect and reconnect, the change is gone: the new session starts with the default value again.

## Key takeaways
- `SHOW SESSION VARIABLES` lists all session variables.
- `SHOW SESSION VARIABLES LIKE variable_name` or `SELECT @@variable_name` returns a variable's current value.
- `SET SESSION variable_name = value` assigns a new value for the current session.

## Additional explanation (not from source)
- A new session takes its session values from the corresponding global values at connect time.
