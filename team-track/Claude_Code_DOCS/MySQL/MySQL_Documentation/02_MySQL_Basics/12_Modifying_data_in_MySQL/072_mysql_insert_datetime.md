# MySQL Insert DateTime

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-basics/mysql-insert-datetime/ |
| **Category** | MySQL Basics › Modifying data in MySQL |
| **Sample database** | none (own demo table `events`) |
| **MySQL version notes** | None stated in source |

## Overview
How to store values in a `DATETIME` column: using a literal in the expected format, using the current date and time, and converting a string in another format with `STR_TO_DATE()`.

## Defining a DATETIME column
`DATETIME` holds a date together with a time. Declare it like this:

```sql
column_name DATETIME
```

- Common uses: event times, log timestamps and similar.
- Values to insert must be in `'YYYY-MM-DD HH:MM:SS'` format.
- Values in some other format need to be converted to that format first.

## Inserting a datetime value example

### Example 1: Insert a datetime literal
```sql
CREATE TABLE events(
    id INT AUTO_INCREMENT PRIMARY KEY,
    event_name VARCHAR(255) NOT NULL,
    event_time DATETIME NOT NULL
);
```

- `id`: auto-increment primary key.
- `event_name`: name of the event.
- `event_time`: `DATETIME` column for when the event happens.

```sql
INSERT INTO events(event_name, event_time)
VALUES('MySQL tutorial livestream', '2023-10-28 19:30:35');
```

```sql
SELECT * FROM events;
```

**Output:**
```text
+----+---------------------------+---------------------+
| id | event_name                | event_time          |
+----+---------------------------+---------------------+
|  1 | MySQL tutorial livestream | 2023-10-28 19:30:35 |
+----+---------------------------+---------------------+
1 row in set (0.00 sec)
```

## Inserting the current datetime

### Example 2: Use NOW()
`NOW()` returns the current date and time, which can be used directly as the inserted value:

```sql
INSERT INTO events(event_name, event_time)
VALUES('MySQL Workshop', NOW());
```

## Inserting a datetime string example

### Example 3: Convert a string with STR_TO_DATE()
A datetime string in a different layout must be converted with `STR_TO_DATE()`, giving the string and its format pattern:

```sql
INSERT INTO events (event_name, event_time)
VALUES ('MySQL Party', STR_TO_DATE('10/28/2023 20:00:00', '%m/%d/%Y %H:%i:%s'));
```

Here `'10/28/2023 20:00:00'` (month/day/year) is parsed into a proper `DATETIME` value.

## Key takeaways
- Insert into a `DATETIME` column using values formatted as `'YYYY-MM-DD HH:MM:SS'`.

## Additional explanation (not from source)
- In the format string, `%m` = month, `%d` = day, `%Y` = four-digit year, `%H` = hour (00-23), `%i` = minutes, `%s` = seconds.
