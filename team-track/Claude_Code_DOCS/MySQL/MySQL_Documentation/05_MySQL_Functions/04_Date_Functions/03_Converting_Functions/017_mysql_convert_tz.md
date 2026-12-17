# MySQL CONVERT_TZ() Function

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-date-functions/mysql-convert_tz/ |
| **Category** | MySQL Date Functions › Converting Functions |
| **Sample database** | none; own demo table `flights` |
| **MySQL version notes** | None stated in source (requires the time zone tables to be loaded) |

## Overview
`CONVERT_TZ()` takes a datetime expressed in one time zone and returns the same moment expressed in another time zone. It is handy for systems that deal with several regions, such as international flight timetables or worldwide event planning.

## Introduction to the CONVERT_TZ() function

```sql
CONVERT_TZ(datetime, from_tz, to_tz)
```

- `datetime`: the value to convert.
- `from_tz`: the time zone the value is currently in.
- `to_tz`: the time zone to convert into.

The function returns the converted datetime. If any argument is `NULL` or not valid, the result is `NULL`.

Important: named time zones such as `'America/New_York'` only work after the MySQL time zone tables have been populated with data.

## CONVERT_TZ() examples

### Example 1: Basic time zone conversion
Convert a UTC value to New York time:
```sql
SELECT 
  CONVERT_TZ(
    '2023-04-15 15:30:00', 'UTC', 'America/New_York'
  ) NYTime;
```
**Output:**
```text
+---------------------+
| NYTime              |
+---------------------+
| 2023-04-15 11:30:00 |
+---------------------+
1 row in set (0.00 sec)
```

### Example 2: Using CONVERT_TZ() with table data
Scenario: a flight schedule application must show departure and arrival times in a local time zone for travellers.

First, create a table for flights:
```sql
CREATE TABLE flights (
    flight_id INT AUTO_INCREMENT PRIMARY KEY,
    departure_datetime DATETIME,
    arrival_datetime DATETIME,
    departure_time_zone VARCHAR(50) NOT NULL,
    arrival_time_zone VARCHAR(50) NOT NULL
);
```

Second, add two schedules:
```sql
INSERT INTO flights (departure_datetime, arrival_datetime, departure_time_zone, arrival_time_zone)
VALUES
    ('2023-11-01 08:00:00', '2023-11-01 11:30:00', 'UTC', 'America/New_York'),
    ('2023-12-15 14:45:00', '2023-12-15 16:30:00', 'America/Los_Angeles', 'Asia/Tokyo');
```

Third, query the flights, converting each departure time into the arrival zone and each arrival time into the departure zone:
```sql
SELECT 
  flight_id, 
  CONVERT_TZ(
    departure_datetime, departure_time_zone, 
    arrival_time_zone
  ) AS local_departure_time, 
  CONVERT_TZ(
    arrival_datetime, arrival_time_zone, 
    departure_time_zone
  ) AS local_arrival_time 
FROM 
  flights;
```
**Output:**
```text
+-----------+----------------------+---------------------+
| flight_id | local_departure_time | local_arrival_time  |
+-----------+----------------------+---------------------+
|         1 | 2023-11-01 04:00:00  | 2023-11-01 15:30:00 |
|         2 | 2023-12-16 07:45:00  | 2023-12-14 23:30:00 |
+-----------+----------------------+---------------------+
2 rows in set (0.00 sec)
```
Each row stores datetimes alongside their time zone names, and `CONVERT_TZ()` uses those columns to present the times in the other zone.

## Key takeaways
- `CONVERT_TZ(datetime, from_tz, to_tz)` converts a datetime between time zones.
- `NULL` or invalid arguments produce `NULL`.
- Load the time zone tables before using named zones.

## Additional explanation (not from source)
- Numeric offsets such as `'+00:00'` and `'-05:00'` work even without the time zone tables; named zones like `'UTC'` or `'Asia/Tokyo'` need them (e.g. loaded with the `mysql_tzinfo_to_sql` utility on Unix-like systems).
