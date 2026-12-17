# MySQL SHOW TRIGGERS

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-triggers/mysql-show-triggers/ |
| **Category** | MySQL Triggers |
| **Sample database** | classicmodels |
| **MySQL version notes** | None stated in source |

## Overview
`SHOW TRIGGERS` lists the triggers defined on tables. It can be narrowed to a database, to trigger names matching a pattern, or to triggers meeting a condition.

## Introduction to the MySQL SHOW TRIGGERS statement
Syntax:
```sql
SHOW TRIGGERS
[{FROM | IN} database_name]
[LIKE 'pattern' | WHERE search_condition];
```
Without the optional clauses, the source says the statement returns all triggers in all databases:
```sql
SHOW TRIGGERS;
```
> **Added note (not from source):** In practice, `SHOW TRIGGERS` without `FROM`/`IN` lists the triggers of the **current** (default) database; use `information_schema.triggers` to see triggers across all databases.

### Triggers of a specific database
Use `FROM` or `IN`:
```sql
SHOW TRIGGERS 
FROM database_name;
```
or
```sql
SHOW TRIGGERS
IN database_name;
```

### Triggers matching a pattern
```sql
SHOW TRIGGERS 
LIKE 'pattern';
```
or
```sql
SHOW TRIGGERS 
FROM database_name
LIKE 'pattern';
```
`LIKE` works the same way as in `SELECT`.

### Triggers matching a condition
```sql
SHOW TRIGGERS 
WHERE search_condition;
```
or
```sql
SHOW TRIGGERS 
FROM database_name
WHERE search_condition;
```

### Result columns
- **trigger** – trigger name.
- **event** – the event that fires it: `INSERT`, `UPDATE` or `DELETE`.
- **table** – the table it belongs to.
- **statement** – the trigger body.
- **timing** – `BEFORE` or `AFTER`.
- **created** – when the trigger was created.
- **sql_mode** – the `SQL_MODE` in effect when the trigger runs.
- **definer** – the account that created the trigger.
- **character_set_client**
- **collation_connection**
- database collation

Executing `SHOW TRIGGERS` requires the `SUPER` privilege, according to the source.

> **Added note (not from source):** In current MySQL versions, `SHOW TRIGGERS` shows triggers for tables on which you have the `TRIGGER` privilege; `SUPER` is not strictly needed.

## MySQL SHOW TRIGGERS statement examples
All triggers (per the source, in all databases on the server):
```sql
SHOW TRIGGERS;
```
All triggers in `classicmodels`:
```sql
SHOW TRIGGERS
FROM classicmodels;
```
All triggers on the `employees` table:
```sql
SHOW TRIGGERS
FROM classicmodels
WHERE table = 'employees';
```
> **Added note (not from source):** `table` is a reserved word, so MySQL usually needs it quoted with backticks: ``WHERE `table` = 'employees'`` (as done in the multiple-triggers tutorial).

## Key takeaways
- `SHOW TRIGGERS` lists triggers.
- `SHOW TRIGGERS FROM db` lists the triggers in a database.
- `SHOW TRIGGERS FROM ... WHERE ...` lists the triggers tied to a particular table.
