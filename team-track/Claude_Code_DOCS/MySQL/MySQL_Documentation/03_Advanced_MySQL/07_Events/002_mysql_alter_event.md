# MySQL ALTER EVENT

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-events/mysql-alter-event/ |
| **Category** | MySQL Events |
| **Sample database** | none (own demo database `mydb` with table `messages`) |
| **MySQL version notes** | None stated in source |

## Overview
An event (or **scheduled event**) is a task MySQL runs on a schedule. `ALTER EVENT` changes the attributes of an
event that already exists - its schedule, body, status, name and even the database it belongs to.

## Syntax
```sql
ALTER EVENT [IF EXISTS] event_name
ON SCHEDULE schedule
[ON COMPLETION [NOT] PRESERVE]
[COMMENT 'comment']
[ENABLE | DISABLE]
DO event_body
```
- `IF EXISTS`: optional; avoids an error when the event does not exist.
- `event_name`: the event to change.
- `ON SCHEDULE`: the new schedule - frequency, start time and end time.
- `ON COMPLETION`: `PRESERVE` keeps the event after it completes; `NOT PRESERVE` drops it.
- `COMMENT 'comment'`: an optional description.
- `ENABLE | DISABLE`: switches the event on or off; a disabled event does not run until it is enabled again.
- `DO event_body`: the new SQL statement(s) or procedure call to execute.

## Setup
Create a database and a table:

```sql
CREATE DATABASE IF NOT EXISTS mydb;

USE mydb;

CREATE TABLE IF NOT EXISTS messages (
    id INT AUTO_INCREMENT PRIMARY KEY,
    message VARCHAR(255) NOT NULL,
    created_at DATETIME DEFAULT NOW()
);
```

Create an event that adds a row to `messages` every minute:

```sql
CREATE EVENT test_event
ON SCHEDULE EVERY 1 MINUTE
DO
   INSERT INTO messages(message)
   VALUES('Test ALTER EVENT statement');
```

## Examples

### Example 1: Changing the schedule
Run `test_event` every 2 minutes instead of every minute:

```sql
ALTER EVENT test_event
ON SCHEDULE EVERY 2 MINUTE;
```

### Example 2: Changing the event body
Provide new SQL after `DO`:

```sql
ALTER EVENT test_event
DO
   INSERT INTO messages(message)
   VALUES('New message');
```

After about 2 minutes, check the effect:

```sql
SELECT * FROM messages;
```
> **Coverage note:** the source page shows no output for this query.

### Example 3: Disabling an event
```sql
ALTER EVENT test_event
DISABLE;
```

Check the event's status:

```sql
SHOW EVENTS FROM mydb;
```
> **Coverage note:** the source page shows no output for this query.

### Example 4: Enabling an event
```sql
ALTER EVENT test_event
ENABLE;
```

### Example 5: Renaming an event
Use `ALTER EVENT ... RENAME TO`:

```sql
ALTER EVENT test_event
RENAME TO sample_event;
```

### Example 6: Moving an event to another database
`RENAME TO` with qualified names moves the event between databases:

```sql
ALTER EVENT mydb.sample_event
RENAME TO newdb.test_event;
```
This assumes a database named `newdb` already exists on the server.

## Key takeaways
- `ALTER EVENT` changes the attributes of an existing event: schedule, body, enabled/disabled status, name and
  database.

## Additional explanation (not from source)
- Only the clauses you include are changed; everything else about the event keeps its current value, which is
  why Example 1 can alter the schedule without repeating the `DO` body.
