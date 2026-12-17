# MySQL DROP TABLE

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-basics/mysql-drop-table/ |
| **Category** | MySQL Basics › Working with tables |
| **Sample database** | classicmodels (plus own demo tables `insurances`, `CarAccessories`, `CarGadgets`, `test1`..`test3`) |
| **MySQL version notes** | None stated in source (`RESTRICT`/`CASCADE` are described as reserved for future versions) |

## Overview
This tutorial explains how the `DROP TABLE` statement deletes one or more tables, together with all their data,
from a database. It also shows how to handle tables that may not exist and a workaround for dropping every table
whose name matches a pattern.

## DROP TABLE syntax

```sql
DROP [TEMPORARY] TABLE [IF EXISTS] table_name [, table_name] ...
[RESTRICT | CASCADE]
```

- The table and everything stored in it are removed permanently.
- You can list several tables, separated by commas, to remove them in a single statement.
- `TEMPORARY` limits the statement to temporary tables, which protects you from removing a regular table by accident.
- `IF EXISTS` drops the table only when it is present. If it is absent, MySQL does not raise an error but records a
  NOTE, which you can view with `SHOW WARNINGS`.
- `DROP TABLE` removes only the table. Any user privileges granted specifically on that table remain. If you later
  create a new table with the same name, those old privileges apply to it automatically, which can be a security risk.
- `RESTRICT` and `CASCADE` are accepted but do nothing; they are reserved for future MySQL versions.
- You need the `DROP` privilege on a table to drop it.

## DROP TABLE examples

### Example 1: Dropping a single table
Create a test table called `insurances`:

```sql
CREATE TABLE insurances (
    id INT AUTO_INCREMENT,
    title VARCHAR(100) NOT NULL,
    effectiveDate DATE NOT NULL,
    duration INT NOT NULL,
    amount DEC(10 , 2 ) NOT NULL,
    PRIMARY KEY(id)
);
```

Then remove it:

```sql
DROP TABLE insurances;
```

### Example 2: Dropping multiple tables
Create two tables, `CarAccessories` and `CarGadgets`:

```sql
CREATE TABLE CarAccessories (
    id INT AUTO_INCREMENT,
    name VARCHAR(100) NOT NULL,
    price DEC(10 , 2 ) NOT NULL,
    PRIMARY KEY(id)
);

CREATE TABLE CarGadgets (
    id INT AUTO_INCREMENT,
    name VARCHAR(100) NOT NULL,
    price DEC(10 , 2 ) NOT NULL,
    PRIMARY KEY(id)
);
```

Remove both with one statement by listing them separated by a comma:

```sql
DROP TABLE CarAccessories, CarGadgets;
```

### Example 3: Dropping a table that does not exist
Trying to drop a table that isn't there:

```sql
DROP TABLE aliens;
```

**Output (error):**
```text
Error Code: 1051. Unknown table 'classicmodels.aliens'
```

With `IF EXISTS`, the same request does not fail:

```sql
DROP TABLE IF EXISTS aliens;
```

**Output (warning):**
```text
0 row(s) affected, 1 warning(s): 1051 Unknown table 'classicmodels.aliens'
```

To see the warning details:

```sql
SHOW WARNINGS;
```

The source showed the `SHOW WARNINGS` result as a screenshot; it lists the note about the unknown table
`classicmodels.aliens` (code 1051).

## Dropping tables that match a pattern
MySQL has no statement such as the following for dropping tables by a name pattern:

```sql
DROP TABLE LIKE '%pattern%'
```

The tutorial presents one workaround, which builds a `DROP TABLE` statement dynamically.

**Step 1.** Create three demo tables:

```sql
CREATE TABLE test1(
  id INT AUTO_INCREMENT,
  PRIMARY KEY(id)
);

CREATE TABLE IF NOT EXISTS test2 LIKE test1;
CREATE TABLE IF NOT EXISTS test3 LIKE test1;
```

> **Added note (not from source):** the source's prose mentions `test1`, `test2`, `test4`, but its code creates
> `test1`, `test2` and `test3`; the code is what matters.

The aim is to drop every `test*` table.

**Step 2.** Store the schema name and the name pattern in user variables:

```sql
-- set table schema and pattern matching for tables
SET @schema = 'classicmodels';
SET @pattern = 'test%';
```

**Step 3.** Build the dynamic `DROP TABLE` statement:

```sql
-- construct dynamic sql (DROP TABLE tbl1, tbl2...;)
SELECT CONCAT('DROP TABLE ',GROUP_CONCAT(CONCAT(@schema,'.',table_name)),';')
INTO @droplike
FROM information_schema.tables
WHERE @schema = database()
AND table_name LIKE @pattern;
```

This reads `information_schema.tables` (which describes all tables in all databases), picks the tables in the
`@schema` database (`classicmodels`) whose names match `@pattern` (`test%`), joins them into a comma-separated list
with `GROUP_CONCAT`, and puts `DROP TABLE` in front. The result is stored in `@droplike`.

**Step 4.** Check the generated statement:

```sql
-- display the dynamic sql statement
SELECT @droplike;
```

The source showed the result as a screenshot: a single `DROP TABLE` statement listing the matching
`classicmodels.test...` tables, which is the expected text.

**Step 5.** Run it as a prepared statement:

```sql
-- execute dynamic sql
PREPARE stmt FROM @droplike;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;
```

### The complete script

```sql
-- set table schema and pattern matching for tables
SET @schema = 'classicmodels';
SET @pattern = 'test%';

-- build dynamic sql (DROP TABLE tbl1, tbl2...;)
SELECT CONCAT('DROP TABLE ',GROUP_CONCAT(CONCAT(@schema,'.',table_name)),';')
INTO @droplike
FROM information_schema.tables
WHERE @schema = database()
AND table_name LIKE @pattern;

-- display the dynamic sql statement
SELECT @droplike;

-- execute dynamic sql
PREPARE stmt FROM @droplike;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;
```

To reuse it, change only the values of `@schema` and `@pattern`. If you need this often, you can wrap the script
in a stored procedure.

## Key takeaways
- `DROP TABLE` permanently removes one or more tables and their data.
- `IF EXISTS` turns the "unknown table" error into a warning; `TEMPORARY` restricts the drop to temporary tables.
- Table-level privileges survive a drop and are reused by a new table with the same name.
- Dropping tables by name pattern requires building the statement dynamically from `information_schema.tables`
  and executing it with `PREPARE`/`EXECUTE`.

## Additional explanation (not from source)
- The `WHERE @schema = database()` condition only works when `classicmodels` is the current database; it does not
  filter on `table_schema`. Adding `AND table_schema = @schema` makes the query stricter.
- If no tables match, `@droplike` is `NULL` and `PREPARE` will fail.
