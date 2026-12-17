# MySQL Insert Date

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-basics/mysql-insert-date/ |
| **Category** | MySQL Basics › Modifying data in MySQL |
| **Sample database** | none (own demo table `events`) |
| **MySQL version notes** | None stated in source |

## Overview
How to put values into a `DATE` column: literal dates, invalid dates, the server's current date, the current UTC date, and strings in other formats converted with `STR_TO_DATE()`.

## The DATE data type
Declare a `DATE` column like this:

```sql
column_name DATE
```

Date values to be inserted use this format:

```sql
'YYYY-MM-DD'
```

- `YYYY`: four-digit year, e.g. 2023.
- `MM`: two-digit month, e.g. 10.
- `DD`: two-digit day, e.g. 30.

The source gives the valid range as `'1000-01-01'` to `'999-12-31'`.

> **Added note (not from source):** the upper bound is a typo in the source; MySQL's documented `DATE` range ends at `'9999-12-31'`. The sentence following it in the source is cut off mid-way ("If you attempt to insert an invalid date value into a date column, the"); the behaviour is shown in Example 2 below.

## Inserting a date value into a date column

### Example 1: Insert a date literal
Create the table (the source's lead-in text calls it `sales_orders`, but the statement creates `events`):

```sql
CREATE TABLE events(
   id INT AUTO_INCREMENT PRIMARY KEY,
   event_name VARCHAR(255) NOT NULL,
   event_date DATE NOT NULL
);
```

- `id`: auto-increment primary key identifying each event.
- `event_name`: the event's name.
- `event_date`: the day the event takes place.

```sql
INSERT INTO events(event_name, event_date)
VALUES('MySQL Conference','2023-10-29');
```

This adds an event dated `'2023-10-29'`.

```sql
SELECT event_name, event_date
FROM events;
```

**Output:**
```text
+------------------+------------+
| event_name       | event_date |
+------------------+------------+
| MySQL Conference | 2023-10-29 |
+------------------+------------+
1 row in set (0.00 sec)
```

The mysql client displays dates in `YYYY-MM-DD` form.

### Example 2: Invalid date
```sql
INSERT INTO events(event_name, event_date)
VALUES('MySQL Database Design Workshop','2023-10-39');
```

**Output:**
```text
ERROR 1292 (22007): Incorrect date value: '2023-10-39' for column 'event_date' at row 1
```

October has no 39th day, so MySQL rejects the value.

## Inserting the current date

### Example 3: Server's current date with CURRENT_DATE
```sql
INSERT INTO events(event_name, event_date)
VALUES('MySQL Replication Workshop', CURRENT_DATE);
```

`CURRENT_DATE` yields today's date according to the database server, and that value is stored.

### Example 4: Current UTC date with UTC_DATE()
```sql
INSERT INTO events(event_name, event_date)
VALUES('MySQL Day in USA', UTC_DATE());
```

`UTC_DATE()` returns today's date in UTC.

## Inserting a date string example

### Example 5: Convert a non-standard string with STR_TO_DATE()
```sql
INSERT INTO events (event_name, event_date)
VALUES ('MySQL Innovate', STR_TO_DATE('10/29/2023', '%m/%d/%Y'));
```

The string is in `MM/DD/YYYY` form, which MySQL does not expect, so `STR_TO_DATE()` first turns it into a real date value.

## Key takeaways
- Write date values as `'YYYY-MM-DD'` when inserting into a `DATE` column.
- `CURRENT_DATE` inserts the server's current date.
- `UTC_DATE()` inserts the current UTC date.
- `STR_TO_DATE()` converts a date string in another format before insertion.
