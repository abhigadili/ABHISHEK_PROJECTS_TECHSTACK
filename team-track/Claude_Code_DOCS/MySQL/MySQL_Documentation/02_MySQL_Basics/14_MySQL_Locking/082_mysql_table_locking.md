# MySQL Table Locking

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-basics/mysql-table-locking/ |
| **Category** | MySQL Basics › MySQL Locking |
| **Sample database** | none (own demo table `messages`) |
| **MySQL version notes** | None stated in source |

## Overview
A table lock is a flag attached to a table. A client session can explicitly take a lock to stop other sessions from using the table for a while, which coordinates table access between sessions. The tutorial covers `LOCK TABLES`, `UNLOCK TABLES`, and the behaviour of `READ` and `WRITE` locks, demonstrated with two sessions.

## Basics
- A session can take or release table locks only for itself; it cannot lock or unlock tables on behalf of another session.
- (The source includes an illustrative image of table locking.)

Practice table:

```sql
CREATE TABLE messages ( 
    id INT AUTO_INCREMENT PRIMARY KEY, 
    message VARCHAR(100) NOT NULL
);
```

## MySQL LOCK TABLES statement
Lock one table, choosing the lock type `READ` or `WRITE`:

```sql
LOCK TABLES table_name [READ | WRITE]
```

Lock several tables at once with a comma-separated list, each with its own lock type:

```sql
LOCK TABLES table_name1 [READ | WRITE], 
            table_name2 [READ | WRITE],
             ... ;
```

## MySQL UNLOCK TABLES statement
Release all table locks held by the current session:

```sql
UNLOCK TABLES;
```

## READ Locks
Properties:
- Many sessions can hold a `READ` lock on the same table simultaneously, and sessions without the lock can still read the table.
- The session holding the `READ` lock can read but not write the table. Other sessions cannot write either; their writes wait until the lock is released.
- When a session ends (normally or not), MySQL automatically releases all its locks. This also applies to `WRITE` locks.

### Example 1: READ lock in the same session (session 1)
Get the connection id:

```sql
SELECT CONNECTION_ID();
```

(Shown as a screenshot in the source: the id of session 1.)

Insert a row:

```sql
INSERT INTO messages(message) 
VALUES('Hello');
```

Query the table:

```sql
SELECT * FROM messages;
```

(Shown as a screenshot: one row, `Hello`.)

Take a read lock:

```sql
LOCK TABLE messages READ;
```

Try to insert:

```sql
INSERT INTO messages(message) 
VALUES('Hi');
```

**Output:**
```text
Error Code: 1099. Table 'messages' was locked with a READ lock and can't be updated.
```

With a `READ` lock held, the same session cannot write to the table.

### Example 2: READ lock seen from another session (session 2)
Check the connection id (a different id from session 1; shown as a screenshot):

```sql
SELECT CONNECTION_ID();
```

Reading works:

```sql
SELECT * FROM messages;
```

(Screenshot: the `Hello` row is returned.)

Try to insert:

```sql
INSERT INTO messages(message) 
VALUES('Bye');
```

The source's screenshot shows the statement not completing: it waits, because session 1 still holds the `READ` lock on `messages`.

From session 1, inspect what is going on:

```sql
SHOW PROCESSLIST;
```

(Screenshot: the process list shows session 2's `INSERT` waiting for the table lock.)

Back in session 1, run `UNLOCK TABLES`. As soon as the lock is released, session 2's pending `INSERT` executes. Confirm:

```sql
SELECT * FROM messages;
```

(Screenshot: the table now contains the row inserted by session 2 as well.)

## Write Locks
Properties:
- Only the session holding the `WRITE` lock can read and write the table.
- All other sessions can neither read nor write it until the lock is released.

### Example 3: WRITE lock
In session 1, take a write lock:

```sql
LOCK TABLE messages WRITE;
```

Insert a row (succeeds):

```sql
INSERT INTO messages(message) 
VALUES('Good Morning');
```

Read the table (also succeeds; result shown as a screenshot):

```sql
SELECT * FROM messages;
```

In session 2, try to write and read:

```sql
INSERT INTO messages(message) 
VALUES('Bye Bye');

SELECT * FROM messages;
```

Both statements are put into a waiting state. Check with:

```sql
SHOW PROCESSLIST;
```

(Screenshot: session 2's statements are waiting for the table lock.)

Release the lock in session 1:

```sql
UNLOCK TABLES;
```

Session 2's pending operations then run; the source's final screenshot shows the resulting table contents including the `Bye Bye` row.

## Read vs. Write locks
- **Read locks are shared:** they block anyone from obtaining a write lock but allow other read locks.
- **Write locks are exclusive:** they block every other lock of any kind.

## Key takeaways
- `LOCK TABLES ... READ | WRITE` and `UNLOCK TABLES` let sessions coordinate access to tables.
- A `READ` lock lets everyone read but blocks all writes, including from the holder.
- A `WRITE` lock gives the holder exclusive read/write access; others wait.

## Additional explanation (not from source)
- `LOCK TABLE` (singular) used in the examples is accepted as a synonym for `LOCK TABLES`.
- While a session holds locks via `LOCK TABLES`, it can only access the tables it has locked.
