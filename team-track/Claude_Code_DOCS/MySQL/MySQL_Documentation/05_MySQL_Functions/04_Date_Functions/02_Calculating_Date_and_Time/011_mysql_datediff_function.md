# MySQL DATEDIFF() Function

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-date-functions/mysql-datediff-function/ |
| **Category** | MySQL Date Functions › Calculating Date and Time |
| **Sample database** | classicmodels (`orders`) |
| **MySQL version notes** | None stated in source |

## Overview
`DATEDIFF()` tells you how many days lie between two dates. This page shows its syntax, simple literal examples, use with the `orders` table, and how to deal with `NULL` results.

## Introduction to the DATEDIFF() function

```sql
DATEDIFF(end_date,start_date);
```

- `end_date`: the date the difference is measured up to.
- `start_date`: the date the difference is measured from.

The function returns an integer: the number of days from `start_date` to `end_date`. If either argument is `NULL`, the result is `NULL`.

Only the date parts are used; any time-of-day parts of the arguments are ignored.

## DATEDIFF examples

### Example 1: Simple DATEDIFF() with literal dates
Two identical dates give zero days:
```sql
SELECT 
  DATEDIFF('2011-08-17', '2011-08-17') days;
```
**Output:**
```text
+------+
| days |
+------+
|    0 |
+------+
1 row in set (0.00 sec)
```

Days between `2011-08-17` and `2011-08-08`:
```sql
SELECT 
  DATEDIFF('2011-08-17', '2011-08-08') days;
```
**Output:**
```text
+------+
| days |
+------+
|    9 |
+------+
1 row in set (0.00 sec)
```

### Example 2: Using DATEDIFF() with table data
These queries use the `orders` table from the sample database (the source shows its structure as a diagram).

Days between the required date and the shipped date of each order, largest first:
```sql
SELECT 
  orderNumber, 
  DATEDIFF(requiredDate, shippedDate) daysLeft 
FROM 
  orders 
ORDER BY 
  daysLeft DESC;
```
**Output:**
```text
+-------------+----------+
| orderNumber | daysLeft |
+-------------+----------+
|       10409 |       11 |
|       10410 |       10 |
|       10105 |        9 |
|       10135 |        9 |
|       10190 |        9 |
|       10201 |        9 |
...
```

Orders with status `In Process`, with the number of days between the order date and the required date:
```sql
SELECT 
  orderNumber, 
  DATEDIFF(requiredDate, orderDate) remainingDays 
FROM 
  orders 
WHERE 
  status = 'In Process' 
ORDER BY 
  remainingDays;
```
**Output:**
```text
+-------------+---------------+
| orderNumber | remainingDays |
+-------------+---------------+
|       10423 |             6 |
|       10425 |             7 |
|       10421 |             8 |
|       10424 |             8 |
|       10420 |             9 |
|       10422 |            12 |
+-------------+---------------+
6 rows in set (0.00 sec)
```

### Example 3: Dealing with NULL values
Days from order date to shipped date. Orders that have not shipped yet have a `NULL` `shippedDate`, so their result is `NULL`:
```sql
SELECT 
  orderNumber, 
  DATEDIFF(shippedDate, orderDate) orderToShip 
FROM 
  orders 
ORDER BY 
  orderDate DESC;
```
**Output:**
```text
+-------------+-------------+
| orderNumber | orderToShip |
+-------------+-------------+
|       10424 |        NULL |
|       10425 |        NULL |
|       10422 |        NULL |
|       10423 |        NULL |
|       10420 |        NULL |
|       10421 |        NULL |
|       10419 |           2 |
|       10418 |           4 |
|       10417 |           6 |
...
```

To show `N/A` instead of `NULL`, wrap the call in `IFNULL()`:
```sql
SELECT 
  orderNumber, 
  IFNULL(DATEDIFF(shippedDate, orderDate), 'N/A') orderToShip 
FROM 
  orders 
ORDER BY 
  orderDate DESC;
```
**Output:**
```text
+-------------+-------------+
| orderNumber | orderToShip |
+-------------+-------------+
|       10424 | N/A         |
|       10425 | N/A         |
|       10422 | N/A         |
|       10423 | N/A         |
|       10420 | N/A         |
|       10421 | N/A         |
|       10419 | 2           |
|       10418 | 4           |
|       10417 | 6           |
...
```

## Key takeaways
- `DATEDIFF(end_date, start_date)` returns the number of days between two dates.
- Time parts are ignored; `NULL` input gives `NULL` output.
- Combine it with `IFNULL()` to replace `NULL` results with a display value.

## Additional explanation (not from source)
- The result is negative when `end_date` is earlier than `start_date`, so argument order matters.
