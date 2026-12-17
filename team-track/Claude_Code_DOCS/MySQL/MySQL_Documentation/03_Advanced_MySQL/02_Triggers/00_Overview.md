# MySQL Triggers

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-triggers/ |
| **Category** | MySQL Triggers |
| **Sample database** | none |
| **MySQL version notes** | Multiple triggers with the same event and timing on one table: MySQL 8.0 |

## Overview
A MySQL trigger is a stored program that the server runs automatically when a particular event (insert, update or delete) happens on the table the trigger belongs to. For instance, a trigger can be set to fire automatically just before a new row is inserted into a table.

- MySQL triggers respond to `INSERT`, `UPDATE` and `DELETE` events.

## Row-level vs. statement-level triggers
The SQL standard describes two kinds of triggers:
- **Row-level trigger** – fires once for every affected row. If 100 rows are inserted, updated or deleted, the trigger runs 100 times.
- **Statement-level trigger** – fires once per transaction, no matter how many rows are affected.

MySQL implements **only row-level triggers**; statement-level triggers are not supported.

The source includes an illustration (image) of a trigger attached to a table and firing on data changes.

## Advantages of triggers
- They offer an additional means of enforcing data integrity.
- They can deal with errors at the database layer.
- They can stand in for scheduled tasks: rather than waiting for a scheduled event, a trigger runs automatically before or after the data in a table changes.
- They are handy for auditing changes made to table data.

## Disadvantages of triggers
- They supply extended validation only, not every kind of validation. Simple rules are better expressed with `NOT NULL`, `UNIQUE`, `CHECK` and `FOREIGN KEY` constraints.
- They can be hard to debug, since they run automatically inside the database and client applications may not be aware of them.
- They can add load (overhead) to the MySQL server.

## Managing MySQL triggers – tutorials in this section
1. **Create triggers** ([001_mysql_create_trigger.md](001_mysql_create_trigger.md)) – the steps for creating a trigger.
2. **Drop triggers** ([002_mysql_drop_trigger.md](002_mysql_drop_trigger.md)) – removing a trigger.
3. **Create a BEFORE INSERT trigger** ([003_mysql_before_insert_trigger.md](003_mysql_before_insert_trigger.md)) – keeping a summary table in sync with another table.
4. **Create an AFTER INSERT trigger** ([004_mysql_after_insert_trigger.md](004_mysql_after_insert_trigger.md)) – writing rows to one table after rows are inserted into another.
5. **Create a BEFORE UPDATE trigger** ([005_mysql_before_update_trigger.md](005_mysql_before_update_trigger.md)) – validating data before an update is applied.
6. **Create an AFTER UPDATE trigger** ([006_mysql_after_update_trigger.md](006_mysql_after_update_trigger.md)) – logging data changes in a table.
7. **Create a BEFORE DELETE trigger** ([007_mysql_before_delete_trigger.md](007_mysql_before_delete_trigger.md)).
8. **Create an AFTER DELETE trigger** ([008_mysql_after_delete_trigger.md](008_mysql_after_delete_trigger.md)).
9. **Create multiple triggers for a table that has the same trigger event and time** ([009_create_multiple_triggers_for_the_same_trigger_even.md](009_create_multiple_triggers_for_the_same_trigger_even.md)) – **Version note:** the hub page says MySQL 8.0 allows several triggers on one table with the same event and timing (the tutorial itself says the feature exists from MySQL 5.7.2).
10. **Show triggers** ([010_mysql_show_triggers.md](010_mysql_show_triggers.md)) – listing triggers in a database or table, optionally by pattern.

Additional pages in this folder not linked from the hub: [011_mysql_trigger_implementation_aspx.md](011_mysql_trigger_implementation_aspx.md) (MySQL Triggers Implementation) and [012_mysql_call_stored_procedure_from_trigger.md](012_mysql_call_stored_procedure_from_trigger.md) (How to Call a Stored Procedure from a Trigger in MySQL).

## Key takeaways
- Triggers are stored programs that fire automatically on `INSERT`, `UPDATE` or `DELETE` of a table.
- MySQL supports row-level triggers only.
- Use triggers for extended validation and auditing, but remember they are harder to debug and add server overhead.
