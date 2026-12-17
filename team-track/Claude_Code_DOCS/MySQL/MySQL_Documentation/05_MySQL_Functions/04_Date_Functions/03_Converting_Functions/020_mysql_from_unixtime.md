# MySQL FROM_UNIXTIME() Function

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-date-functions/mysql-from_unixtime/ |
| **Category** | MySQL Date Functions › Converting Functions |
| **Sample database** | none; own demo table `events` |
| **MySQL version notes** | None stated in source |

## Overview
A Unix timestamp is the count of seconds elapsed since `'1970-01-01 00:00:00'` UTC. `FROM_UNIXTIME()` turns such a number into a human-readable date and time.

## Introduction to the FROM_UNIXTIME() function

```sql
FROM_UNIXTIME(unix_timestamp, [format])
```

- `unix_timestamp`: the Unix timestamp to convert.
- `format`: optional output format. Without it, the default date-time layout is used.

The returned datetime is expressed in the session time zone.

## FROM_UNIXTIME() examples

### Example 1: Basic conversion
```sql
SELECT FROM_UNIXTIME(1697684935);
```
**Output:**
```text
+---------------------------+
| FROM_UNIXTIME(1697684935) |
+---------------------------+
| 2023-10-19 10:08:55       |
+---------------------------+
1 row in set (0.01 sec)
```

### Example 2: Custom output format
Format the result as `YYYY.MM.DD`:
```sql
SELECT FROM_UNIXTIME(1697684935, '%Y.%m.%d');
```
**Output:**
```text
+---------------------------------------+
| FROM_UNIXTIME(1697684935, '%Y.%m.%d') |
+---------------------------------------+
| 2023.10.19                            |
+---------------------------------------+
1 row in set (0.00 sec)
```

### Example 3: Using FROM_UNIXTIME() with table data
First, create a table that keeps event times as Unix timestamps:
```sql
CREATE TABLE events(
    id INT AUTO_INCREMENT PRIMARY KEY,
    event_name VARCHAR(50) NOT NULL,
    event_time INT NOT NULL
);
```

Second, add some events:
```sql
INSERT INTO events(event_name, event_time ) 
VALUES
    ('MySQL Enterprise Workshop', 1634630400), 
    ('MySQL HeatWave and Database Day', 1640966400), 
    ('MySQL HeatWave Hands-on Lab', 1654060800);
```

Third, read the events back, turning `event_time` into readable datetimes:
```sql
SELECT 
  event_name, 
  FROM_UNIXTIME(event_time) AS event_time 
FROM 
  events;
```
**Output:**
```text
+---------------------------------+---------------------+
| event_name                      | event_time          |
+---------------------------------+---------------------+
| MySQL Enterprise Workshop       | 2021-10-19 15:00:00 |
| MySQL HeatWave and Database Day | 2021-12-31 23:00:00 |
| MySQL HeatWave Hands-on Lab     | 2022-06-01 12:20:00 |
+---------------------------------+---------------------+
3 rows in set (0.00 sec)
```

## Key takeaways
- `FROM_UNIXTIME()` converts a Unix timestamp into a readable datetime, in the session time zone.
- An optional format argument controls the output layout.

## Additional explanation (not from source)
- Because the result depends on the session time zone, the same timestamp can display differently on servers or sessions with different `time_zone` settings. The exact outputs above reflect the author's session.
