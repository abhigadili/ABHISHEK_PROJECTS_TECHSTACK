# MySQL CUME_DIST Function

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-window-functions/mysql-cume_dist-function/ |
| **Category** | MySQL Window Functions |
| **Sample database** | own demo table `scores` |
| **MySQL version notes** | None stated in source (window functions need MySQL 8.0+) |

## Overview
`CUME_DIST()` is a window function that computes the cumulative distribution of a value within a set: the number of rows whose value is less than or equal to the current row's value, divided by the total number of rows.

- The result always lies in the range 0 < `CUME_DIST()` <= 1.
- Rows with equal values get the same `CUME_DIST()` value.

## Syntax

```sql
CUME_DIST() 
OVER (
   PARTITION BY expr
   ORDER BY expr [ASC | DESC]
)
```

### PARTITION BY
Splits the result set into partitions, and the function is evaluated separately for each one. Without it, the whole result set is a single partition.

### ORDER BY
Sets the row order inside each partition (or the whole result set when there is no `PARTITION BY`). The cumulative distribution of each row is based on its position in this order.

Roughly, the calculation is:

```sql
ROW_NUMBER() / total_rows
```

## MySQL CUME_DIST() function example

Create and fill a `scores` table:

```sql
CREATE TABLE scores (
    name VARCHAR(20) PRIMARY KEY,
    score INT NOT NULL
);

INSERT INTO
	scores(name, score)
VALUES
	('Smith',81),
	('Jones',55),
	('Williams',55),
	('Taylor',62),
	('Brown',62),
	('Davies',84),
	('Evans',87),
	('Wilson',72),
	('Thomas',72),
	('Johnson',100);
```

Compute the cumulative distribution of the scores (with `ROW_NUMBER()` added only for comparison):

```sql
SELECT 
  name, 
  score, 
  ROW_NUMBER() OVER (
    ORDER BY 
      score
  ) row_num, 
  CUME_DIST() OVER (
    ORDER BY 
      score
  ) cume_dist_val 
FROM 
  scores;
```
**Output:** shown only as a screenshot in the source: the ten rows sorted by score ascending (55 to 100), with `row_num` and `cume_dist_val` columns.

How the values are computed (as explained in the source):
- First row: two rows have a score less than or equal to 55, so the value is 2 / 10 = 0.2 (20%). The second row (also 55) gets the same value.
- Third row: four rows have a score less than or equal to 62, so the value is 4 / 10 = 0.4 (40%).
- The remaining rows follow the same logic.

The source also illustrates the first-row calculation with a diagram.

## Key takeaways
- `CUME_DIST()` returns the cumulative distribution of a value in a set: (rows with value <= current value) / (total rows), in the range (0, 1].
- Equal values share the same result.
