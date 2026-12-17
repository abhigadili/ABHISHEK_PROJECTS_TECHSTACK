# MySQL UTC_DATE() Function

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-date-functions/mysql-utc_date/ |
| **Category** | MySQL Date Functions › Getting the current Date & Time |
| **Sample database** | none – own demo table `events` |
| **MySQL version notes** | None stated in source |

## Overview
`UTC_DATE()` returns the current date in Coordinated Universal Time (UTC).

## Introduction to the MySQL UTC_DATE() function
Syntax:
```sql
UTC_DATE()
```
- Takes no arguments and returns today's date in UTC.
- Useful for treating dates consistently across time zones.

## MySQL UTC_DATE() function examples

### Example 1: Current UTC date
```sql
SELECT UTC_DATE();
```
**Output:**
```text
+------------+
| UTC_DATE() |
+------------+
| 2023-10-18 |
+------------+
1 row in set (0.00 sec)
```

### Example 2: UTC_DATE() with table data
Step 1 – create an `events` table:
```sql
CREATE TABLE events (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  date DATE NOT NULL
);
```
Step 2 – insert rows dated with `UTC_DATE()`:
```sql
INSERT INTO events (name, date) 
VALUES ('AI Conference', UTC_DATE()),
       ('Tech Summit', UTC_DATE()),
       ('RPA Conf', UTC_DATE());
```
Step 3 – query the table:
```sql
SELECT 
  name, 
  date 
FROM 
  events;
```
**Output:**
```text
+---------------+------------+
| name          | date       |
+---------------+------------+
| AI Conference | 2023-10-18 |
| Tech Summit   | 2023-10-18 |
| RPA Conf      | 2023-10-18 |
+---------------+------------+
3 rows in set (0.00 sec)
```

## Key takeaways
- `UTC_DATE()` returns the current date in UTC.

## Additional explanation (not from source)
- An `events` table with a different structure is also used in the `CURRENT_TIME` tutorial; drop or rename one
  of them if you run both examples in the same database.
