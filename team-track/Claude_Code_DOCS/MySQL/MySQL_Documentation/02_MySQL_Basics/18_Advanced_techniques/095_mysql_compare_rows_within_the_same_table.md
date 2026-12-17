# How to Compare Successive Rows within the Same Table in MySQL

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-basics/mysql-compare-rows-within-the-same-table/ |
| **Category** | MySQL Basics › Advanced techniques |
| **Sample database** | none (own demo table `inventory`) |
| **MySQL version notes** | None stated in source (CTEs and window functions need MySQL 8.0+; see added note) |

## Overview
This tutorial shows how to compare each row of a table with the row that follows it, here to work out how many
items were received each day from a running on-hand quantity. It uses a common table expression (CTE) together
with a window function that looks at the next row.

## Setting up sample data

### Example 1: Create the `inventory` table
```sql
CREATE TABLE inventory(
  id INT AUTO_INCREMENT PRIMARY KEY,
  counted_date date NOT NULL,
  item_no VARCHAR(20) NOT NULL,
  qty INT NOT NULL
);
```
Columns:
- `id` – auto-increment key.
- `counted_date` – the date the stock was counted.
- `item_no` – the code of the item posted to inventory.
- `qty` – the cumulative quantity on hand.

### Example 2: Insert rows
```sql
INSERT INTO inventory(counted_date,item_no,qty)
VALUES ('2014-10-01','A',20),
	   ('2014-10-02','A',30),
	   ('2014-10-03','A',45),
	   ('2014-10-04','A',80),
	   ('2014-10-05','A',100);
```

### Example 3: Query the table
```sql
SELECT * FROM inventory;
```
**Output:**
```text
+----+--------------+---------+-----+
| id | counted_date | item_no | qty |
+----+--------------+---------+-----+
|  1 | 2014-10-01   | A       |  20 |
|  2 | 2014-10-01   | A       |  30 |
|  3 | 2014-10-01   | A       |  45 |
|  4 | 2014-10-01   | A       |  80 |
|  5 | 2014-10-01   | A       | 100 |
+----+--------------+---------+-----+
5 rows in set (0.00 sec)
```
> **Added note (not from source):** this output is reproduced exactly from the source, but it appears to be a
> typo there: given the `INSERT` above, the `counted_date` values would actually be 2014-10-01 through 2014-10-05
> (as the next query's output confirms).

To find how much of item A was received on a given day, you compare that day's on-hand quantity with the
quantity of the neighbouring day, i.e. each row has to be compared with the next row.

## Comparing the current row with the next row within the same table

### Example 4: Received quantity per day using a CTE and `LEAD()`
```sql
WITH cte AS (
  SELECT 
    item_no, 
    counted_date from_date, 
    LEAD(counted_date, 1) OVER ( ORDER BY counted_date) to_date, 
    qty, 
    LEAD(qty, 1) OVER (ORDER BY counted_date) new_qty 
  FROM 
    inventory
) 
SELECT 
  item_no, 
  from_date, 
  to_date, 
  (new_qty - qty) AS received_qty 
FROM 
  cte 
WHERE 
  to_date IS NOT NULL;
```
**Output:**
```text
+---------+------------+------------+--------------+
| item_no | from_date  | to_date    | received_qty |
+---------+------------+------------+--------------+
| A       | 2014-10-01 | 2014-10-02 |           10 |
| A       | 2014-10-02 | 2014-10-03 |           15 |
| A       | 2014-10-03 | 2014-10-04 |           35 |
| A       | 2014-10-04 | 2014-10-05 |           20 |
+---------+------------+------------+--------------+
4 rows in set (0.00 sec)
```
(The source's introductory sentence mentions the `LAG` function, but the query actually uses `LEAD`.)

### How it works

**Part 1 – the CTE:**

```sql
WITH cte AS (
  SELECT 
    item_no, 
    counted_date from_date, 
    LEAD(counted_date, 1) OVER ( ORDER BY counted_date) to_date, 
    qty, 
    LEAD(qty, 1) OVER (ORDER BY counted_date) new_qty 
  FROM 
    inventory
) 
```
The CTE produces, for every row:
- `item_no` – the item code.
- `counted_date` (aliased `from_date`) – the counting date of the current row.
- `LEAD(counted_date, 1) OVER (ORDER BY counted_date)` as `to_date` – the counting date of the following row,
  with rows ordered by date.
- `qty` – the on-hand quantity on the current day.
- `LEAD(qty, 1) OVER (ORDER BY counted_date)` as `new_qty` – the on-hand quantity on the following day.

**Part 2 – the outer query:**

```sql
SELECT 
  item_no, 
  from_date, 
  to_date, 
  (new_qty - qty) AS received_qty 
FROM 
  cte 
WHERE 
  to_date IS NOT NULL;
```
- `item_no` – item code.
- `from_date` – the starting date of the interval.
- `to_date` – the next counting date, taken from `LEAD` in the CTE.
- `new_qty - qty AS received_qty` – the next day's quantity minus the current day's quantity, i.e. what was
  received.
- `WHERE to_date IS NOT NULL` – drops the final row, which has no following day.

## Key takeaways
- Combine a CTE with a window function (the source's summary names `LAG`; its example uses `LEAD`) to compare
  successive rows in the same table.

## Additional explanation (not from source)
- **Version note:** CTEs (`WITH`) and window functions such as `LEAD()`/`LAG()` require MySQL 8.0 or later.
- `LEAD(col, 1)` reads the next row; `LAG(col, 1)` reads the previous row. Using `LAG(qty) ... ` you could compute
  `qty - LAG(qty)` to get the same differences attached to the later date instead.
- With several items, add `PARTITION BY item_no` to the `OVER` clause so rows of different items are not compared.
