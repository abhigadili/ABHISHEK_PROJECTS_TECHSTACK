# How To Select The nth Highest Record In MySQL

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-basics/select-the-nth-highest-record-in-a-database-table/ |
| **Category** | MySQL Basics › Advanced techniques |
| **Sample database** | classicmodels (`products`) |
| **MySQL version notes** | None stated in source |

## Overview
`MAX()` and `MIN()` make it easy to get the highest or lowest value, but finding the *n*th highest record (for
example the second most expensive product) needs a little more work. This tutorial shows a `LIMIT`-based approach
and a correlated-subquery approach.

## The idea
1. Take the top *n* records and arrange them in ascending order; the *n*th highest is then the last row.
2. Re-sort that set in descending order and take the first row.

Top *n* records in ascending order:

```sql
SELECT 
    *
FROM
    table_name
ORDER BY column_name ASC
LIMIT N;
```

Wrapping it to obtain the *n*th highest record:

```sql
SELECT 
    *
FROM
    (SELECT 
        *
    FROM
        table_name
    ORDER BY column_name ASC
    LIMIT N) AS tbl
ORDER BY column_name DESC
LIMIT 1;
```

## Simpler form with LIMIT offset, count
Because `LIMIT` accepts an offset, the query can be simplified:

```sql
SELECT 
    *
FROM
    table_name
ORDER BY column_name DESC
LIMIT n - 1, 1;
```
Sorting in descending order and skipping `n - 1` rows leaves the *n*th highest record as the single row returned.

## Get the nth highest record example

### Example 1: Second most expensive product with LIMIT (n = 2)
```sql
SELECT 
    productCode, productName, buyPrice
FROM
    products
ORDER BY buyPrice DESC
LIMIT 1 , 1;
```
The source shows the result as a screenshot: one row with the product code, name and buy price of the product
that has the second highest `buyPrice`.

## Using a subquery
A second technique counts, for each row, how many rows have a larger value; the *n*th highest row is the one with
exactly `n - 1` larger rows:

```sql
SELECT *
FROM table_name AS a 
WHERE n - 1 = (
	SELECT COUNT(primary_key_column) 
	FROM products b 
	WHERE  b.column_name > a. column_name)
```
(The generic template in the source names `products` in the subquery; in general it should be the same
`table_name`.)

### Example 2: Second most expensive product with a subquery
```sql
SELECT 
    productCode, productName, buyPrice
FROM
    products a
WHERE
    1 = (SELECT 
            COUNT(productCode)
        FROM
            products b
        WHERE
            b.buyPrice > a.buyPrice);
```
This returns the same product as Example 1. No output is shown in the source for this query.

## Key takeaways
- Sort descending and use `LIMIT n - 1, 1` to get the *n*th highest record.
- Alternatively, use a correlated subquery that keeps the row with exactly `n - 1` larger values.

## Additional explanation (not from source)
- `LIMIT` does not accept expressions such as `n - 1` directly; compute the number first (e.g. write `LIMIT 1, 1`
  for n = 2), or use a prepared statement.
- With ties, the two methods behave differently: `LIMIT` counts rows, while the subquery counts strictly larger
  values and may return several rows or none. On MySQL 8.0+, `DENSE_RANK()` is another option.
