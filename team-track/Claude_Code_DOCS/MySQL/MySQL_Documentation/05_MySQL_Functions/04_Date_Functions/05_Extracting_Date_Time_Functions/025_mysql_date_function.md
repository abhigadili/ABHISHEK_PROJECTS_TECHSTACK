# MySQL DATE() Function

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-date-functions/mysql-date-function/ |
| **Category** | MySQL Date Functions › Extracting Date & Time Functions |
| **Sample database** | none; own demo table `events` |
| **MySQL version notes** | None stated in source |

## Overview
`DATE()` strips the time part from a datetime or timestamp expression and returns only the date. This makes it easy to filter, group, or do arithmetic on calendar days when your columns store full `DATETIME` or `TIMESTAMP` values.

## Introduction to the DATE() function

```sql
DATE(expression)
```

- `expression`: anything that evaluates to a `DATE`, `DATETIME`, or `TIMESTAMP`.

The function returns a `DATE` value, or `NULL` if the expression is `NULL`.

## DATE() examples

### Example 1: Extract the date from a DATETIME literal
```sql
SELECT DATE('2023-10-17 14:30:45');
```
**Output:**
```text
+-----------------------------+
| DATE('2023-10-17 14:30:45') |
+-----------------------------+
| 2023-10-17                  |
+-----------------------------+
1 row in set (0.00 sec)
```
The time `14:30:45` is discarded, leaving the date `'2023-10-17'`.

### Example 2: Using DATE() with table data
First, create an `events` table whose `time` column is a `DATETIME`:
```sql
CREATE TABLE events (
    id INT AUTO_INCREMENT PRIMARY KEY,
    time DATETIME,
    name VARCHAR(255)
);
```
It has three columns: `id`, `time`, and `name`.

Second, add four events:
```sql
INSERT INTO events (time, name)
VALUES
    ('2023-10-15 09:00:00', 'Conference A'),
    ('2023-10-15 18:30:00', 'Conference B'),
    ('2023-10-16 14:00:00', 'Workshop X'),
    ('2023-10-16 19:00:00', 'Workshop Y');
```

Third, find every event that happens on 15 October 2023, whatever the time:
```sql
SELECT *
FROM events
WHERE DATE(time) = '2023-10-15';
```
**Output:**
```text
+----+---------------------+--------------+
| id | time                | name         |
+----+---------------------+--------------+
|  1 | 2023-10-15 09:00:00 | Conference A |
|  2 | 2023-10-15 18:30:00 | Conference B |
+----+---------------------+--------------+
2 rows in set (0.00 sec)
```
`DATE(time)` reduces each datetime to its date so it can be compared with a plain date.

## Key takeaways
- `DATE()` returns the date portion of a datetime or timestamp value.
- It is useful for filtering and grouping by day.

## Additional explanation (not from source)
- Wrapping a column in `DATE()` in a `WHERE` clause can stop MySQL from using an ordinary index on that column. For large tables, a range condition such as `time >= '2023-10-15' AND time < '2023-10-16'` is index-friendly.
