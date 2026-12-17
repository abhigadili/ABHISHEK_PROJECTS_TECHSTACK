# MySQL SHOW EVENTS

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-events/mysql-show-events/ |
| **Category** | MySQL Events |
| **Sample database** | none (placeholder names such as `database_name`) |
| **MySQL version notes** | None stated in source |

## Overview
`SHOW EVENTS` lists the scheduled events in a database together with their schedule and status details.
This tutorial covers its syntax, the columns it returns, and six common usage patterns.

## Introduction to MySQL SHOW EVENTS statement
```sql
SHOW EVENTS [FROM db_name] 
[LIKE 'pattern' | WHERE expr];
```

- `FROM db_name` (optional): picks the database whose events you want to see. Without it, the current database is used.
- `LIKE 'pattern'` (optional): filters events by name using the wildcards `%` and `_`.
- `WHERE expr` (optional): filters with an arbitrary condition, for example on the event status.

### Columns returned
The table below restates the source's field list. The source's descriptions for `Db` and `Interval Value`
appear to be copy errors (they repeat the `Starts` description); corrected meanings are given and marked.

| Field | Meaning |
|---|---|
| Db | Source text says "timestamp when the event was created or started" (likely an error; this column holds the database the event belongs to) |
| Name | The identifier you gave the event |
| Definer | Account that defined the event (`username@host`) |
| Time Zone | Time zone used for the event's schedule |
| Type | Whether the event is one-time or recurring |
| Execute At | Per the source: next run time for recurring events; scheduled run time for one-time events |
| Interval Value | Source text repeats the "created or started" description (likely an error; this is the number of interval units between runs) |
| Interval Field | Unit of the interval (YEAR, MONTH, DAY, HOUR, MINUTE, SECOND) |
| Starts | When the event was created or begins |
| Ends | For recurring events, when it stops; `NULL` for one-time events |
| Status | `ENABLED` or `DISABLED` |
| Originator | Server ID of the MySQL server where the event was created; used in replication |
| Character_set_client | `character_set_client` value when the event was created |
| Collation_connection | `collation_connection` value when the event was created |
| Database Collation | Collation of the event's database |

## MySQL SHOW EVENTS statement examples

### Example 1: Show all events in the current database
```sql
SHOW EVENTS;
```

### Example 2: Show all events from a specific database
Put the database name after `FROM`:
```sql
SHOW EVENTS FROM database_name;
```

### Example 3: Show events matching a pattern
```sql
SHOW EVENTS LIKE 'daily%';
```
This lists events in the current database whose names begin with `daily`.

### Example 4: Show events based on a condition
Enabled events of a given database:
```sql
SHOW EVENTS 
WHERE db = 'database_name' AND status = 'ENABLED';
```

### Example 5: Show detailed information for one event
Name the event in the `LIKE` clause:
```sql
SHOW EVENTS LIKE 'your_event_name'\G;
```
The `\G` terminator makes the `mysql` client print each column on its own line, which is easier to read.

### Example 6: Show events with a specific status
```sql
SHOW EVENTS WHERE status = 'DISABLED';
```
Change the value to `'ENABLED'` to list the active events instead.

The source shows no output for these examples.

## Key takeaways
- `SHOW EVENTS` returns information about the scheduled events in a database, filterable by `FROM`, `LIKE` or `WHERE`.
