# MySQL CURRENT_TIME

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-date-functions/mysql-current_time/ |
| **Category** | MySQL Date Functions › Getting the current Date & Time |
| **Sample database** | none – own demo table `events` |
| **MySQL version notes** | None stated in source |

## Overview
`CURRENT_TIME` returns the current time.

## Introduction to MySQL CURRENT_TIME function
Syntax:
```sql
CURRENT_TIME
```
- It takes no arguments.
- In a string context it returns `'hh:mm:ss'`; in a numeric context it returns `hhmmss`.
- `CURRENT_TIME()` and `CURTIME()` are synonyms and can be used interchangeably.

## MySQL CURRENT_TIME function examples

### Example 1: Simple usage
```sql
SELECT CURRENT_TIME;
```
**Output:**
```text
+--------------+
| CURRENT_TIME |
+--------------+
| 09:36:20     |
+--------------+
1 row in set (0.00 sec)
```
Here the function is in a string context, so the time comes back as `'hh:mm:ss'`.

In a numeric context, the `hhmmss` form is returned:
```sql
SELECT CURRENT_TIME + 0;
```
**Output:**
```text
93620
```
`93620` breaks down as hour 9, minutes 36, seconds 20.

### Example 2: CURRENT_TIME with table data
Step 1 – create an `events` table:
```sql
CREATE TABLE events (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    start_date DATE NOT NULL,
    start_time TIME NOT NULL
);
```
Step 2 – insert some events:
```sql
INSERT INTO events (name, start_date, start_time) 
VALUES
('Tech Conference', '2023-10-18', '10:00:00'),
('AI Summit', '2023-10-18', '14:30:00'),
('WebDev World', '2023-10-18', '09:45:00');
```
Step 3 – find events on `2023-10-18` that have not started yet:
```sql
SELECT 
  * 
FROM 
  events 
WHERE 
  start_date = '2023-10-18' 
  and start_time > CURRENT_TIME;
```
**Output:**
```text
+----+-----------+------------+------------+
| id | name      | start_date | start_time |
+----+-----------+------------+------------+
|  2 | AI Summit | 2023-10-18 | 14:30:00   |
+----+-----------+------------+------------+
1 row in set (0.00 sec)
```
The rows returned depend on the time at which you run the query.

## Default current time value
`CURRENT_TIME`, `CURRENT_TIME()` and `CURTIME()` cannot be used as a column's default value, so each of these
statements fails:
```sql
CREATE TABLE test(
  started_at TIME DEFAULT CURRENT_TIME
);

CREATE TABLE test(
  started_at TIME DEFAULT CURRENT_TIME()
);

CREATE TABLE test(
  started_at TIME DEFAULT CURTIME()
);
```
To default a column to the current time, make the column `DATETIME` or `TIMESTAMP` and use `NOW()` as the
default. The source's example:
```sql
CREATE TABLE test(
  started_at DATETIME DEFAULT CURTIME()
);
```

> **Added note (not from source):** the source's prose recommends `NOW()`, but its example still uses
> `CURTIME()`; the example is reproduced exactly. The form that matches the prose is
> `started_at DATETIME DEFAULT NOW()` (or `DEFAULT CURRENT_TIMESTAMP`).

## Key takeaways
- `CURRENT_TIME` returns the current time as `'hh:mm:ss'` (string) or `hhmmss` (number).
- `CURRENT_TIME()` and `CURTIME()` are synonyms.
- They cannot serve as a column `DEFAULT`; use a `DATETIME`/`TIMESTAMP` column defaulting to `NOW()`.
