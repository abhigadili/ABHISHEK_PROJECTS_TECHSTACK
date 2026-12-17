# MySQL NOW() Function

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-date-functions/mysql-now-function/ |
| **Category** | MySQL Date Functions › Getting the current Date & Time |
| **Sample database** | none – own demo table `contacts` |
| **MySQL version notes** | None stated in source |

## Overview
`NOW()` returns the server's current date and time.

## Introduction to MySQL NOW() function
`NOW()` gives the current date and time in the configured time zone, either as a string or as a number, in the
format `'YYYY-MM-DD HH:MM:DD'` or `'YYYYMMDDHHMMSS.uuuuuu'` (the source writes "HH:MM:DD"; the seconds part
is `SS`).

Syntax:
```sql
NOW()
```
The type of the return value depends on the context.

### Example 1: String context
```sql
SELECT NOW();
```
**Output:**
```text
+---------------------+
| NOW()               |
+---------------------+
| 2023-12-30 21:10:54 |
+---------------------+
1 row in set (0.00 sec)
```

### Example 2: Numeric context
```sql
SELECT NOW() + 0;
```
**Output:**
```text
+----------------+
| NOW() + 0      |
+----------------+
| 20231230211120 |
+----------------+
1 row in set (0.00 sec)
```

### Example 3: NOW() is fixed at statement start
`NOW()` returns the time at which the statement **began** executing:
```sql
SELECT NOW(), SLEEP(5), NOW();
```
**Output:**
```text
+---------------------+----------+---------------------+
| NOW()               | SLEEP(5) | NOW()               |
+---------------------+----------+---------------------+
| 2023-12-30 21:11:36 |        0 | 2023-12-30 21:11:36 |
+---------------------+----------+---------------------+
1 row in set (5.02 sec)
```
The query pauses 5 seconds between the two `NOW()` calls, yet both return the same value.

### Example 4: SYSDATE() for the exact execution time
To get the time at which each call actually runs, use `SYSDATE()`:
```sql
SELECT SYSDATE(), SLEEP(5), SYSDATE();
```
**Output:**
```text
+---------------------+----------+---------------------+
| SYSDATE()           | SLEEP(5) | SYSDATE()           |
+---------------------+----------+---------------------+
| 2023-12-30 21:11:59 |        0 | 2023-12-30 21:12:04 |
+---------------------+----------+---------------------+
1 row in set (5.01 sec)
```
The two values differ by 5 seconds.

### Changing the time zone
To shift what `NOW()` returns, change the server's (session) time zone:
```sql
SET time_zone = your_time_zone;
```

## MySQL NOW() function calculations
Because `NOW()` can act as a number, it can be used in date arithmetic – e.g. now plus/minus an hour or a day.

### Example 5: Now ± 1 hour
```sql
-- mysql now minus 1 hour
SELECT 
  (NOW() - INTERVAL 1 HOUR) 'NOW - 1 hour', 
  NOW(), 
-- mysql now plus 1 hour
  NOW() + INTERVAL 1 HOUR 'NOW + 1 hour';
```
**Output:**
```text
+---------------------+---------------------+---------------------+
| NOW - 1 hour        | NOW()               | NOW + 1 hour        |
+---------------------+---------------------+---------------------+
| 2023-12-30 20:12:23 | 2023-12-30 21:12:23 | 2023-12-30 22:12:23 |
+---------------------+---------------------+---------------------+
1 row in set (0.00 sec)
```

### Example 6: Now ± 1 day
```sql
SELECT (NOW() - INTERVAL 1 DAY) 'NOW - 1 day',
        NOW(),
        (NOW() + INTERVAL 1 DAY) 'NOW + 1 day';
```
**Output:**
```text
+---------------------+---------------------+---------------------+
| NOW - 1 day         | NOW()               | NOW + 1 day         |
+---------------------+---------------------+---------------------+
| 2023-12-29 21:12:37 | 2023-12-30 21:12:37 | 2023-12-31 21:12:37 |
+---------------------+---------------------+---------------------+
1 row in set (0.00 sec)
```

## Using the NOW() function as the default value for a column
`NOW()` can supply the default for a `DATETIME` or `TIMESTAMP` column. When an `INSERT` omits that column,
MySQL fills in the current date and time.

### Example 7: `created_at` / `updated_at` columns
Step 1 – create `contacts`:
```sql
CREATE TABLE contacts(
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    created_at DATETIME NOT NULL DEFAULT NOW(),
    updated_at DATETIME DEFAULT NOW() ON UPDATE NOW()
);
```
Columns:
- `id` – primary key.
- `name` – contact's name.
- `email` – contact's email.
- `created_at` – defaults to `NOW()` (the source calls it `created_on` in the prose).
- `updated_at` – defaults to the current date and time on insert; `ON UPDATE NOW()` also refreshes it
  automatically whenever the row is modified.

`CURRENT_TIMESTAMP` and `CURRENT_TIMESTAMP()` are synonyms of `NOW()` and can be used in its place.

Step 2 – insert a row without the timestamp columns:
```sql
INSERT INTO contacts(name, email)
VALUES('Jane Doe', '[email protected]');
```
Step 3 – read it back:
```sql
SELECT * FROM contacts;
```
**Output:**
```text
+----+----------+----------------------+---------------------+---------------------+
| id | name     | email                | created_at          | updated_at          |
+----+----------+----------------------+---------------------+---------------------+
|  1 | Jane Doe | [email protected] | 2023-12-30 21:36:09 | 2023-12-30 21:36:09 |
+----+----------+----------------------+---------------------+---------------------+
1 row in set (0.00 sec)
```
Both timestamp columns received the current date and time from their `NOW()` defaults.

> **Added note (not from source):** `[email protected]` is how the downloaded page rendered an email address
> that the website had obfuscated; the original address is not recoverable from the source text. Any email
> string (e.g. `jane.doe@example.com`) works.

Step 4 – update the row without touching `updated_at`:
```sql
UPDATE contacts
SET name = 'Jane Smith'
WHERE id = 1;
```
Because `updated_at` is not given, `ON UPDATE NOW()` sets it to the update time.

Step 5 – check the row:
```sql
SELECT * FROM contacts
WHERE id = 1;
```
**Output:**
```text
+----+------------+----------------------+---------------------+---------------------+
| id | name       | email                | created_at          | updated_at          |
+----+------------+----------------------+---------------------+---------------------+
|  1 | Jane Smith | [email protected] | 2023-12-30 21:36:09 | 2023-12-30 21:37:21 |
+----+------------+----------------------+---------------------+---------------------+
1 row in set (0.00 sec)
```
`created_at` is unchanged while `updated_at` reflects the update.

## Key takeaways
- `NOW()` returns the server's current date and time; its value is fixed at the start of the statement
  (use `SYSDATE()` for the actual execution moment).
- It works in arithmetic with `INTERVAL`.
- `DEFAULT NOW()` stamps a column with the insert time; `ON UPDATE NOW()` refreshes it on every update.
