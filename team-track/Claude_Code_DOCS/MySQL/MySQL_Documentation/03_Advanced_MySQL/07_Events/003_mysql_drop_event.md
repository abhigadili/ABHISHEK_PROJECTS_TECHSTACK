# MySQL DROP EVENT

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-events/mysql-drop-event/ |
| **Category** | MySQL Events |
| **Sample database** | none (own demo database `mydb` with table `event_logs`) |
| **MySQL version notes** | None stated in source |

## Overview
This tutorial explains how to delete scheduled events from the MySQL event scheduler with the `DROP EVENT`
statement, and walks through creating an event, confirming it exists, and then removing it.

## Introduction to the MySQL DROP EVENT statement
`DROP EVENT` removes one or more scheduled events. Basic syntax:

```sql
DROP EVENT [IF EXISTS] event_name [, event_name] ...;
```

- `IF EXISTS` is optional; with it, MySQL does not raise an error when the named event is missing.
- `event_name` identifies the event to remove. Several events can be listed, separated by commas.
- The source states that the `%` wildcard can be used in the event name to remove all events matching a pattern.
- You need the `EVENT` privilege on the database that owns the event to run the statement.

> **Added note (not from source):** the official MySQL reference syntax for `DROP EVENT` takes a single
> event name, and does not document wildcard matching. Test this on your server before relying on it.

## MySQL DROP EVENT statement example

### Step 1: Create a database and a log table
```sql
CREATE DATABASE IF NOT EXISTS mydb;

USE mydb;

CREATE TABLE IF NOT EXISTS event_logs (
    id INT AUTO_INCREMENT PRIMARY KEY,
    message VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### Step 2: Create a recurring event `log_writter`
The event writes a row into `event_logs` every second, beginning now and stopping one hour later.

```sql
CREATE EVENT log_writter
ON SCHEDULE EVERY 1 SECOND
STARTS CURRENT_TIMESTAMP
ENDS CURRENT_TIMESTAMP + INTERVAL 1 HOUR
DO
   INSERT INTO event_logs(message) 
   VALUES (CONCAT('Event executed at ',NOW()));
```

- `log_writter` is the event name (the source's prose spells it `log_writer`, but the code uses `log_writter`).
- The schedule fires every second for one hour from the current timestamp.
- Each execution inserts a message into `event_logs`.

### Step 3: Confirm the event exists
```sql
SHOW EVENTS\G
```
**Output:**
```text
*************************** 1. row ***************************
                  Db: mydb
                Name: log_writter
             Definer: root@localhost
           Time zone: SYSTEM
                Type: RECURRING
          Execute at: NULL
      Interval value: 1
      Interval field: SECOND
              Starts: 2024-01-05 13:55:55
                Ends: 2024-01-05 14:55:55
              Status: ENABLED
          Originator: 1
character_set_client: cp850
collation_connection: cp850_general_ci
  Database Collation: utf8mb4_0900_ai_ci
1 row in set (0.00 sec)
```
The event is listed as a `RECURRING`, `ENABLED` event in `mydb`.

### Step 4: Drop the event
```sql
DROP EVENT IF EXISTS log_writter;
```

### Step 5: Verify the removal
```sql
SHOW EVENTS;
```
**Output:**
```text
Empty set (0.00 sec)
```
An empty result shows the event no longer exists.

## Key takeaways
- `DROP EVENT` deletes an event from the database; `IF EXISTS` avoids an error when it is absent.
- Dropping an event requires the `EVENT` privilege on its database.
