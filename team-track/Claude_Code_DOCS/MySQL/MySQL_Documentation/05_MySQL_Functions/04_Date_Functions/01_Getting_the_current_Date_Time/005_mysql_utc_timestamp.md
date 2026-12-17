# MySQL UTC_TIMESTAMP() Function

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-date-functions/mysql-utc_timestamp/ |
| **Category** | MySQL Date Functions › Getting the current Date & Time |
| **Sample database** | none – own demo table `activity_logs` |
| **MySQL version notes** | None stated in source |

## Overview
`UTC_TIMESTAMP()` returns the current date and time in Coordinated Universal Time (UTC).

## Introduction to MySQL UTC_TIMESTAMP() function
Syntax:
```sql
UTC_TIMESTAMP()
```
- No arguments are needed.
- It is typically used to store and process date/time values independently of any particular time zone.

## MySQL UTC_TIMESTAMP() function examples

### Example 1: Current UTC time
```sql
SELECT UTC_TIMESTAMP() AS current_utc_time;
```
**Output:**
```text
+---------------------+
| current_utc_time    |
+---------------------+
| 2023-10-17 06:49:00 |
+---------------------+
1 row in set (0.00 sec)
```
The value depends on when you run the query.

### Example 2: UTC_TIMESTAMP() with table data
Step 1 – create `activity_logs`:
```sql
CREATE TABLE activity_logs (
    id INT AUTO_INCREMENT PRIMARY KEY,
    description VARCHAR(255) NOT NULL,
    time TIMESTAMP NOT NULL
);
```
Step 2 – log some events using the current UTC time:
```sql
INSERT INTO activity_logs(description, time) 
VALUES
('User logged in', UTC_TIMESTAMP()),
('File uploaded', UTC_TIMESTAMP()),
('Data processed', UTC_TIMESTAMP());
```
Each row's `time` gets the current UTC date and time.

Step 3 – view the log:
```sql
SELECT * FROM activity_logs;
```
**Output:**
```text
+----+----------------+---------------------+
| id | description    | time                |
+----+----------------+---------------------+
|  1 | User logged in | 2023-10-17 07:05:19 |
|  2 | File uploaded  | 2023-10-17 07:05:19 |
|  3 | Data processed | 2023-10-17 07:05:19 |
+----+----------------+---------------------+
3 rows in set (0.00 sec)
```
The events are recorded in UTC.

Step 4 – display them in the `US/Eastern` time zone with `CONVERT_TZ`:
```sql
SELECT 
  description, 
  CONVERT_TZ(time, 'UTC', 'US/Eastern') AS time
FROM 
  activity_logs;
```
**Output:**
```text
+----------------+---------------------+
| description    | time                |
+----------------+---------------------+
| User logged in | 2023-10-17 04:17:21 |
| File uploaded  | 2023-10-17 04:17:21 |
| Data processed | 2023-10-17 04:17:21 |
+----------------+---------------------+
3 rows in set (0.01 sec)
```
If the `time` column comes back as NULL, the server's time zone data is probably not set up correctly.

> **Added note (not from source):** the converted times in the source (04:17:21) do not correspond exactly to
> the stored times shown just before (07:05:19 UTC would be 03:05:19 EDT); the outputs were evidently captured
> in separate runs. They are reproduced as given.

## Key takeaways
- `UTC_TIMESTAMP()` returns the current UTC date and time.
- Store times in UTC and convert for display with `CONVERT_TZ()` (requires loaded time zone tables).

## Additional explanation (not from source)
- Named zones such as `'US/Eastern'` require the MySQL time zone tables to be loaded (e.g. with
  `mysql_tzinfo_to_sql`); otherwise `CONVERT_TZ` returns NULL.
