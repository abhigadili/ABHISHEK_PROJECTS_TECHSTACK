# MySQL TIMESTAMP Data Type

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-basics/understanding-mysql-timestamp/ |
| **Category** | MySQL Basics › MySQL data types |
| **Sample database** | none (own demo tables `t`, `categories`) |
| **MySQL version notes** | From MySQL 5.6.5, `DATETIME` also supports automatic initialization/updating |

## Overview
`TIMESTAMP` is a temporal type that combines date and time. This tutorial explains its range, its time-zone
conversion behaviour, and automatic initialization and updating.

## Introduction to TIMESTAMP
- Format: `YYYY-MM-DD HH:MM:SS`, a fixed 19 characters.
- Range: `'1970-01-01 00:00:01'` UTC to `'2038-01-19 03:14:07'` UTC.
- On insert, MySQL converts the value from the connection's time zone to UTC; on read, it converts back from UTC to
  the connection's time zone. Other temporal types such as `DATETIME` are not converted.
- The connection time zone defaults to the server's, but a client can choose another one.
- If a client in a different time zone inserted the value, you will read back a different clock time than they
  stored. As long as the time zone stays the same, you get back exactly what was stored.

## TIMESTAMP time zone example

### Example 1: Same value, different session time zones
Create a table with a `TIMESTAMP` column (the source text calls it `t1`, but the code names it `ts`):

```sql
CREATE TABLE t (
   ts TIMESTAMP
);
```

Set the session time zone to UTC:

```sql
SET time_zone='+00:00';
```

Insert a value:

```sql
INSERT INTO t(ts)
VALUES('2008-01-01 00:00:01');
```

```sql
SELECT ts FROM t;
```

**Output:**
```text
+---------------------+
| ts                  |
+---------------------+
| 2008-01-01 00:00:01 |
+---------------------+
1 row in set (0.00 sec)
```

Change the session time zone:

```sql
SET time_zone ='+03:00';
```

```sql
SELECT ts FROM t;
```

**Output:**
```text
+---------------------+
| ts                  |
+---------------------+
| 2008-01-01 03:00:01 |
+---------------------+
1 row in set (0.00 sec)
```

The value is now shown adjusted to the new time zone.

## Automatic initialization and updating

### Example 2: Automatic initialization
```sql
CREATE TABLE categories (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

`created_at` defaults to `CURRENT_TIMESTAMP`. Insert without supplying it:

```sql
INSERT INTO categories(name) 
VALUES ('A');
```

```sql
SELECT * FROM categories;
```

The source showed a screenshot: `created_at` holds the moment the row was inserted. Filling a `TIMESTAMP` column
with the current time when an insert gives no value is called **automatic initialization**.

### Example 3: Automatic updating
Add an `updated_at` column:

```sql
ALTER TABLE categories
ADD COLUMN updated_at 
  TIMESTAMP DEFAULT CURRENT_TIMESTAMP 
  ON UPDATE CURRENT_TIMESTAMP;
```

Besides the `CURRENT_TIMESTAMP` default, this column has `ON UPDATE CURRENT_TIMESTAMP`.

Insert a row:

```sql
INSERT INTO categories(name)
VALUES('B');
```

```sql
SELECT * FROM categories;
```

Screenshot in source: for the new row, `created_at` (and `updated_at`) hold the insertion time.

Update row 2:

```sql
UPDATE categories 
SET name = 'B+'
WHERE id = 2;
```

```sql
SELECT *
FROM categories
WHERE id = 2;
```

Screenshot in source: `updated_at` now shows the time of the update. Setting a `TIMESTAMP` column to the current
time whenever another column in the row actually changes is called **automatic updating**, and `updated_at` is an
auto-updated column.

If the update sets the same value that is already there, `updated_at` does not change:

```sql
UPDATE categories 
SET name = 'B+'
WHERE id = 2;
```

Screenshot in source: `updated_at` is unchanged.

The source points to the time initialization documentation for more details.

**Version note:** since MySQL 5.6.5, `DATETIME` columns also support automatic initialization and updating, and
`DEFAULT CURRENT_TIMESTAMP` / `ON UPDATE CURRENT_TIMESTAMP` can be used on more than one column.

## Key takeaways
- `TIMESTAMP` stores date and time values.
- `DEFAULT CURRENT_TIMESTAMP` fills the column with the current time on insert.
- `ON UPDATE CURRENT_TIMESTAMP` refreshes it whenever the row is modified.
- Values are stored in UTC and converted to the session time zone when read.
