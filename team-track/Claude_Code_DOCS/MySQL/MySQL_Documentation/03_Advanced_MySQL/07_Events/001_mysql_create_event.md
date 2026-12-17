# MySQL CREATE EVENT

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-events/mysql-create-event/ |
| **Category** | MySQL Events |
| **Sample database** | none (own demo database `mydb` with table `messages`) |
| **MySQL version notes** | None stated in source |

## Overview
An event is a task that MySQL runs on a schedule (hence "scheduled event"). `CREATE EVENT` defines such a task,
which is a way to automate repetitive database work.

## Syntax
```sql
CREATE EVENT [IF NOT EXISTS] event_name
ON SCHEDULE schedule
DO
event_body
```
> **Added note (not from source):** the source's syntax block reads `IF NOT EXIST`; the correct keyword is
> `IF NOT EXISTS` (as used in the examples), so it was corrected above.

1. **Event name** - follows `CREATE EVENT`; it must be unique within its database.
2. **Schedule** - follows `ON SCHEDULE`:
   - one-time event:

     ```sql
     AT timestamp [+ INTERVAL]
     ```
   - recurring event, using `EVERY`:

     ```sql
     EVERY interval 
     STARTS timestamp [+INTERVAL] 
     ENDS timestamp [+INTERVAL]
     ```
     `STARTS` sets when repetition begins and `ENDS` sets when it stops.
3. **Body** - the SQL statement after `DO`. Several statements can be grouped in a `BEGIN...END` block, and the
   body may also call a stored procedure.

## Examples

### Example 1: A one-time event
Set up a database and a table:

```sql
CREATE DATABASE IF NOT EXISTS mydb;

USE mydb;

CREATE TABLE IF NOT EXISTS messages (
    id INT AUTO_INCREMENT PRIMARY KEY,
    message VARCHAR(255) NOT NULL,
    created_at DATETIME DEFAULT NOW()
);
```

Create an event that runs once, right away:

```sql
CREATE EVENT IF NOT EXISTS one_time_log
ON SCHEDULE AT CURRENT_TIMESTAMP
DO
  INSERT INTO messages(message)
  VALUES('One-time event');
```
Because it is scheduled `AT CURRENT_TIMESTAMP`, `one_time_log` fires immediately after creation and inserts one
row into `messages`.

```sql
SELECT * FROM messages;
```
**Output:**
```text
+----+----------------+---------------------+
| id | message        | created_at          |
+----+----------------+---------------------+
|  1 | One-time event | 2024-01-07 10:45:07 |
+----+----------------+---------------------+
1 row in set (0.00 sec)
```

List the events of `mydb`:

```sql
SHOW EVENTS FROM mydb;
```
**Output:**
```text
Empty set (0.00 sec)
```
Nothing is listed: an event is dropped automatically once it expires, and a one-time event expires as soon as
it has run.

#### Keeping an expired event: `ON COMPLETION PRESERVE`
To keep the event after it expires, add `ON COMPLETION PRESERVE`. This one runs one minute after creation and
is not dropped afterwards:

```sql
CREATE EVENT one_time_log
ON SCHEDULE AT CURRENT_TIMESTAMP + INTERVAL 1 MINUTE
ON COMPLETION PRESERVE
DO
   INSERT INTO messages(message)
   VALUES('Preserved One-time event');
```

After waiting a minute:

```sql
SELECT * FROM messages;
```
**Output:**
```text
+----+---------------------------+---------------------+
| id | message                   | created_at          |
+----+---------------------------+---------------------+
|  1 | One-time event            | 2024-01-07 10:45:07 |
|  2 | Preserved One-time event  | 2024-01-07 10:48:10 |
+----+---------------------------+---------------------+
2 rows in set (0.00 sec)
```

This time `SHOW EVENTS` still lists the event, thanks to `ON COMPLETION PRESERVE`:

```sql
SHOW EVENTS FROM mydb;
```
**Output:**
```text
+------+--------------+----------------+-----------+----------+---------------------+----------------+----------------+--------+------+---------+------------+----------------------+----------------------+--------------------+
| Db   | Name         | Definer        | Time zone | Type     | Execute at          | Interval value | Interval field | Starts | Ends | Status  | Originator | character_set_client | collation_connection | Database Collation |
+------+--------------+----------------+-----------+----------+---------------------+----------------+----------------+--------+------+---------+------------+----------------------+----------------------+--------------------+
| mydb | one_time_log | root@localhost | SYSTEM    | ONE TIME | 2024-01-07 10:48:10 | NULL           | NULL           | NULL   | NULL | ENABLED |          1 | cp850                | cp850_general_ci     | utf8mb4_0900_ai_ci |
+------+--------------+----------------+-----------+----------+---------------------+----------------+----------------+--------+------+---------+------------+----------------------+----------------------+--------------------+
1 row in set (0.01 sec)
```

### Example 2: A recurring event
This event runs every minute and expires one hour after it is created:

```sql
CREATE EVENT recurring_log
ON SCHEDULE EVERY 1 MINUTE
STARTS CURRENT_TIMESTAMP
ENDS CURRENT_TIMESTAMP + INTERVAL 1 HOUR
DO
   INSERT INTO messages(message)
   VALUES(CONCAT('Running at ', NOW()));
```
`STARTS` and `ENDS` define the window in which the event is active. After a few minutes, check the table:

```sql
SELECT * FROM messages;
```
**Output:**
```text
+----+--------------------------------+---------------------+
| id | message                        | created_at          |
+----+--------------------------------+---------------------+
|  1 | One-time event                 | 2024-01-07 10:45:07 |
|  2 | Preserved One-time event.      | 2024-01-07 10:48:10 |
|  3 | Running at 2024-01-07 10:49:47 | 2024-01-07 10:49:47 |
|  4 | Running at 2024-01-07 10:50:47 | 2024-01-07 10:50:47 |
|  5 | Running at 2024-01-07 10:51:47 | 2024-01-07 10:51:47 |
+----+--------------------------------+---------------------+
5 rows in set (0.00 sec)
```
A new "Running at ..." row appears every minute.

## Key takeaways
- `CREATE EVENT` creates a scheduled event.
- Use `AT` for one-time events and `EVERY` (optionally with `STARTS`/`ENDS`) for recurring ones.
- Expired events are dropped automatically unless `ON COMPLETION PRESERVE` is specified.

## Additional explanation (not from source)
- Events only run while the event scheduler is on (`SET GLOBAL event_scheduler = ON;`).
- When the body contains several statements in `BEGIN...END` in the `mysql` client, change the delimiter
  first (e.g. `DELIMITER $$`), just as for stored procedures.
