# MySQL HOUR() Function

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-date-functions/mysql-hour/ |
| **Category** | MySQL Date Functions › Extracting Date & Time Functions |
| **Sample database** | none; own simplified demo table `orders` (not the classicmodels one) |
| **MySQL version notes** | None stated in source |

## Overview
`HOUR()` extracts the hour part of a time value.

## Introduction to the HOUR() function

```sql
HOUR(time)
```

- `time`: the `TIME` value to take the hour from.

The result is an integer:
- For a time of day, it is between 0 and 23.
- For larger `TIME` values (durations), it can exceed 23.
- For `NULL`, it is `NULL`.

## HOUR() examples

### Example 1: Hour of a time literal
```sql
SELECT HOUR('10:45:20');
```
**Output:**
```text
+------------------+
| HOUR('10:45:20') |
+------------------+
|               10 |
+------------------+
1 row in set (0.01 sec)
```

### Example 2: Using HOUR() with table data
First, create a simplified `orders` table:
```sql
CREATE TABLE orders (
    order_id INT PRIMARY KEY AUTO_INCREMENT,
    order_date DATETIME NOT NULL
);
```
It is kept minimal for the sake of the example.

Second, add some orders:
```sql
INSERT INTO orders (order_date) 
VALUES
    ('2023-10-18 08:15:00'),
    ('2023-10-18 08:30:00'),
    ('2023-10-18 14:45:00'),
    ('2023-10-18 14:00:00'),
    ('2023-10-18 15:30:00');
```

Third, count orders per hour:
```sql
SELECT 
  HOUR(order_date) AS order_hour, 
  COUNT(*) AS order_count 
FROM 
  orders 
GROUP BY 
  order_hour;
```
**Output:**
```text
+------------+-------------+
| order_hour | order_count |
+------------+-------------+
|          8 |           2 |
|         14 |           2 |
|         15 |           1 |
+------------+-------------+
3 rows in set (0.00 sec)
```

## Key takeaways
- `HOUR(time)` returns the hour component; it can exceed 23 for large `TIME` values.

## Additional explanation (not from source)
- This demo creates its own `orders` table; run it in a scratch database, not in `classicmodels`, which already has an `orders` table.
