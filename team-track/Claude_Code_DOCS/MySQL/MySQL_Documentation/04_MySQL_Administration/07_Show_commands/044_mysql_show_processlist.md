# MySQL SHOW PROCESSLIST

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-administration/mysql-show-processlist/ |
| **Category** | MySQL Administration › Show commands |
| **Sample database** | none (output mentions `classicmodels` as a session's default database) |
| **MySQL version notes** | None stated in source |

## Overview
`SHOW PROCESSLIST` shows the threads currently running on the server. It is useful when, for example, the server
returns a "too many connections" error and you want to see who is connected; idle threads can then be ended with `KILL`.

## Syntax

```sql
SHOW [FULL] PROCESSLIST;
```

**Privileges:** an account with the `PROCESS` privilege sees every thread; any other account sees only threads
belonging to itself.

## Example output

```text
mysql>SHOW PROCESSLIST;

+----+-----------------+-----------------+---------------+---------+------+------------------------+------------------+
| Id | User            | Host            | db            | Command | Time | State                  | Info             |
+----+-----------------+-----------------+---------------+---------+------+------------------------+------------------+
|  4 | event_scheduler | localhost       | NULL          | Daemon  | 2246 | Waiting on empty queue | NULL             |
| 14 | root            | localhost:50924 | NULL          | Query   |    0 | starting               | SHOW PROCESSLIST |
| 15 | car             | localhost:50933 | classicmodels | Sleep   |    2 |                        | NULL             |
+----+-----------------+-----------------+---------------+---------+------+------------------------+------------------+
3 rows in set (0.00 sec)
```

## Output columns

| Column | Meaning |
|---|---|
| **Id** | Identifier of the client process (thread / connection id). |
| **User** | User name the thread belongs to. |
| **Host** | Host the client is connecting from. |
| **DB** | The session's default database, or `NULL` if none is selected. |
| **Command** | Type of command the thread is executing. |
| **Time** | Seconds the thread has spent in its current state. |
| **State** | The action, event or state describing what the thread is doing. |
| **Info** | The statement being executed, or `NULL` if none. Without `FULL`, only the first 100 characters of the statement are shown. |

## Key takeaways
- `SHOW PROCESSLIST` lists currently running threads; `FULL` shows complete statement text in `Info`.
- You need the `PROCESS` privilege to see other accounts' threads.
- Use the `Id` with `KILL` to terminate an idle or problem thread.
