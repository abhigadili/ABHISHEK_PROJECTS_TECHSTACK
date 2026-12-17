# MySQL TIME_FORMAT() Function

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-date-functions/mysql-time_format-function/ |
| **Category** | MySQL Date Functions › Formatting Date & Time functions |
| **Sample database** | none; own demo table `appointments` |
| **MySQL version notes** | None stated in source |

## Overview
`TIME_FORMAT()` displays a time value according to a format string. It is the time-only counterpart of `DATE_FORMAT()`, handy for presenting times in whatever style an application needs.

## Introduction to the TIME_FORMAT() function

```sql
TIME_FORMAT(time, format)
```

- `time`: the time value to format.
- `format`: the format string describing the desired layout.

The result is a string. If `time` or `format` is `NULL`, the result is `NULL`.

Because only time data is being formatted, the format string uses specifiers for hours, minutes, seconds, and microseconds only.

### Time format specifiers
Some commonly used ones:
- `%H`: hour (00-23)
- `%h`: hour (01-12)
- `%i`: minutes (00-59)
- `%s`: seconds (00-59)
- `%p`: AM or PM

## TIME_FORMAT() examples

### Example 1: Format a time literal
```sql
SELECT TIME_FORMAT('15:30:45', '%h:%i %p');
```
**Output:**
```text
+-------------------------------------+
| TIME_FORMAT('15:30:45', '%h:%i %p') |
+-------------------------------------+
| 03:30 PM                            |
+-------------------------------------+
1 row in set (0.00 sec)
```

### Example 2: Using TIME_FORMAT() with table data
First, create an `appointments` table:
```sql
CREATE TABLE appointments (
    id INT AUTO_INCREMENT PRIMARY KEY,
    time TIME NOT NULL,
    description VARCHAR(255) NOT NULL
);
```
Columns:
- `id`: auto-increment primary key.
- `time`: when the appointment happens.
- `description`: what the appointment is about.

Second, add some appointments:
```sql
INSERT INTO appointments (time, description) 
VALUES
    ('10:00:00', 'Meeting with client'),
    ('14:30:00', 'Team discussion'),
    ('16:45:00', 'Project presentation'),
    ('18:15:00', 'Dinner with colleagues');
```

Third, show the appointments with the time in 12-hour form:
```sql
SELECT 
  id, 
  description, 
  TIME_FORMAT(time, '%h:%i %p') AS time 
FROM 
  appointments;
```
**Output:**
```text
+----+------------------------+----------+
| id | description            | time     |
+----+------------------------+----------+
|  1 | Meeting with client    | 10:00 AM |
|  2 | Team discussion        | 02:30 PM |
|  3 | Project presentation   | 04:45 PM |
|  4 | Dinner with colleagues | 06:15 PM |
+----+------------------------+----------+
4 rows in set (0.00 sec)
```
The `time` column is rendered in a friendlier 12-hour format.

## Key takeaways
- `TIME_FORMAT(time, format)` formats a time value as a string.
- Only hour, minute, second and microsecond specifiers apply.
- `NULL` for either argument gives `NULL`.
