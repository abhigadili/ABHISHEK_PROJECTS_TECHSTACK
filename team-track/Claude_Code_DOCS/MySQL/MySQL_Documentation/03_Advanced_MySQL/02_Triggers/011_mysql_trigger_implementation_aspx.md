# MySQL Triggers Implementation

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-triggers/mysql-trigger-implementation-aspx/ |
| **Category** | MySQL Triggers |
| **Sample database** | none (mentions `classicmodels` data directory only) |
| **MySQL version notes** | Before 5.7.2: max six triggers per table; 5.7.2+: multiple triggers per event/timing; 5.1.4+: triggers can call stored procedures/functions |

## Overview
This page explains how triggers are implemented in MySQL: the trigger event/timing combinations, what does and does not fire a trigger, naming conventions, how triggers are stored on disk, and what triggers are not allowed to do.

## Introduction to MySQL triggers
A trigger is a set of SQL statements that runs automatically when data in its table is changed. It can run either before or after the change made by an `INSERT`, `UPDATE` or `DELETE` statement.

**Version note:** Before MySQL 5.7.2, each table could have at most six triggers, one for each combination:
- `BEFORE INSERT` – fires before data is inserted.
- `AFTER INSERT` – fires after data is inserted.
- `BEFORE UPDATE` – fires before data is updated.
- `AFTER UPDATE` – fires after data is updated.
- `BEFORE DELETE` – fires before data is deleted.
- `AFTER DELETE` – fires after data is deleted.

**Version note:** From MySQL 5.7.2 onward, several triggers can be defined for the same event and action time.

### What fires (and doesn't fire) a trigger
- Changing data with a statement other than `INSERT`, `UPDATE` or `DELETE` does not fire the table's triggers. For instance, `TRUNCATE` removes all rows but does not invoke the table's triggers.
- Some statements perform an `INSERT` internally, such as `REPLACE` and `LOAD DATA`; these do fire the corresponding triggers.

### Naming triggers
- Each trigger on a table must have a unique name. The same trigger name may exist on different tables (the source adds that this is "a good practice").
- Suggested naming convention:
```sql
(BEFORE | AFTER)_tableName_(INSERT| UPDATE | DELETE)
```
  Example: `before_order_update` fires before a row of the `order` table is updated.
- An equally good alternative:
```sql
tablename_(BEFORE | AFTER)_(INSERT| UPDATE | DELETE)
```
  Example: `order_before_update`, equivalent to `before_order_update` above.

> **Added note (not from source):** In MySQL 5.0.10 and later, trigger names must actually be unique within the whole schema (database), not just per table, so reusing a trigger name on another table of the same database fails.

## MySQL triggers storage
According to the source, MySQL keeps triggers in the data directory (e.g. `/data/classicmodels/`) in files named `tablename.TRG` and `triggername.TRN`:
- `tablename.TRG` maps the trigger to its table.
- `triggername.TRN` contains the trigger definition.

Triggers can be backed up by copying these files to a backup folder, or by using the `mysqldump` tool.

> **Added note (not from source):** The `.TRG`/`.TRN` files belong to MySQL 5.x. In MySQL 8.0 trigger metadata lives in the transactional data dictionary and those files no longer exist; use `mysqldump` (or `SHOW CREATE TRIGGER`) to back up triggers.

## MySQL trigger limitations
MySQL triggers cover the features of standard SQL, but they have restrictions. A trigger cannot:
- Use the `SHOW`, `LOAD DATA`, `LOAD TABLE`, `BACKUP DATABASE`, `RESTORE`, `FLUSH` or `RETURN` statements.
- Use statements that commit or roll back implicitly or explicitly, such as `COMMIT`, `ROLLBACK`, `START TRANSACTION`, `LOCK/UNLOCK TABLES`, `ALTER`, `CREATE`, `DROP`, `RENAME`.
- Use prepared statements such as `PREPARE` and `EXECUTE`.
- Use dynamic SQL statements.

**Version note:** Since MySQL 5.1.4, a trigger may call a stored procedure or stored function; earlier versions did not allow this.

## Key takeaways
- Triggers fire on `INSERT`, `UPDATE`, `DELETE` (including statements that insert internally like `REPLACE` and `LOAD DATA`), but not on `TRUNCATE`.
- Use a consistent naming convention such as `before_order_update`.
- Triggers cannot use transaction-control, DDL, prepared or dynamic SQL statements.
