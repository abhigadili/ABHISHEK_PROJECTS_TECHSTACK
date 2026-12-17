# MySQL Events

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-events/ |
| **Category** | MySQL Events |
| **Sample database** | none |
| **MySQL version notes** | None stated in source |

## Overview
MySQL **events** (scheduled events) are tasks that the server runs automatically according to a schedule. They
play the same role inside MySQL that cron jobs play on Linux or the Task Scheduler on Windows: automating
recurring work. For instance, an event could optimize every table of a database each Sunday at 1:00 AM.

Because they fire on time rather than in response to table changes (as ordinary triggers do), events are also
called **temporal triggers**. A component called the **event scheduler** keeps watching the defined events and
runs each one when it is due.

## Event lifecycle
1. **Creation** - an event is defined with `CREATE EVENT`; MySQL stores it like other database objects, in the
   event scheduler.
2. **Activation** - the source says an event must then be explicitly activated with `ALTER EVENT ... ENABLE`.
3. **Modification** - `ALTER EVENT` changes its attributes, such as the schedule or the SQL it runs.
4. **Deactivation** - `ALTER EVENT ... DISABLE` stops the event.
5. **Removal** - `DROP EVENT` deletes an event that is no longer needed.

> **Added note (not from source):** by default a newly created event is already `ENABLE`d, so the explicit
> activation step is needed only if the event was created with `DISABLE`.

## Event scheduler configuration
All events are executed by a dedicated thread, the event scheduler thread. Its state can be seen with
`SHOW PROCESSLIST`:

```sql
SHOW PROCESSLIST;
```
**Output:**
```text
+----+-----------------+-----------------+------+---------+------+-----------------------------+------------------+
| Id | User            | Host            | db   | Command | Time | State                       | Info             |
+----+-----------------+-----------------+------+---------+------+-----------------------------+------------------+
|  5 | event_scheduler | localhost       | NULL | Daemon  |    0 | Waiting for next activation | NULL             |
|  9 | root            | localhost:53911 | mydb | Query   |    0 | init                        | SHOW PROCESSLIST |
+----+-----------------+-----------------+------+---------+------+-----------------------------+------------------+
2 rows in set (0.00 sec)
```
The `event_scheduler` row (Command `Daemon`, State `Waiting for next activation`) shows the scheduler is running.

Turn the scheduler on (enable and start it) if it is off:

```sql
SET GLOBAL event_scheduler = ON;
```

Turn it off (disable and stop the thread):

```sql
SET GLOBAL event_scheduler = OFF;
```

## Use cases
- **Data backup** - run regular backups automatically so critical data stays safe and recoverable.
- **Data purging** - delete outdated data on a schedule, which helps keep the database fast.
- **Reporting** - produce periodic reports or statistics during off-peak hours.
- **Maintenance tasks** - automate routine jobs such as rebuilding indexes or optimizing tables.

## Tutorials in this section
1. **Create Event** - creating a new event with the `CREATE EVENT` statement.
2. **Alter Event** - changing an existing event with `ALTER EVENT`.
3. **Drop Event** - removing an event with `DROP EVENT`.
4. **Show Events** - listing the events of a given database.

## Key takeaways
- Events are time-triggered tasks run by the event scheduler thread.
- Lifecycle: `CREATE EVENT` → (`ALTER EVENT ... ENABLE`) → `ALTER EVENT` → `ALTER EVENT ... DISABLE` →
  `DROP EVENT`.
- Control the scheduler with `SET GLOBAL event_scheduler = ON | OFF` and check it with `SHOW PROCESSLIST`.

## Additional explanation (not from source)
- `SET GLOBAL` changes last only until the server restarts; to keep the scheduler on permanently, set
  `event_scheduler=ON` in the server configuration file (or use `SET PERSIST` in MySQL 8.0).
