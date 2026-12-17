# MySQL FORCE INDEX

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-index/mysql-force-index/ |
| **Category** | MySQL Indexes › MySQL Index Hints |
| **Sample database** | classicmodels (`products`) |
| **MySQL version notes** | None stated in source |

## Overview
`FORCE INDEX` is an index hint that makes the optimizer use the named indexes, even when it would otherwise
prefer a full table scan.

## Introduction to MySQL FORCE INDEX statement
- The query optimizer is the part of the MySQL server that works out an execution plan for each statement.
- It uses statistics to estimate the cost of candidate plans and picks the cheapest.
- Example reasoning: for products priced between 10 and 80, if statistics say 80% of products fall in that
  range, a full scan may be cheapest. If only a few products do, reading the index and then the matching
  table rows is likely faster.
- If the optimizer skips an index you want used, `FORCE INDEX` tells it to use it.

```sql
SELECT * 
FROM table_name 
FORCE INDEX (index_list)
WHERE condition;
```

Place `FORCE INDEX` after the table in the `FROM` clause, followed by the list of indexes the optimizer must
use.

## MySQL FORCE INDEX example
Uses the `products` table (diagram in the source).

### Step 1: Show the existing indexes
```sql
SHOW INDEXES FROM products;
```
The source shows the output as a screenshot listing the current indexes of `products`.

### Step 2: Query by price range without an index
```sql
SELECT 
    productName, 
    buyPrice
FROM
    products
WHERE
    buyPrice BETWEEN 10 AND 80
ORDER BY buyPrice;
```

There is no index on `buyPrice`, so the optimizer scans the whole table:

```sql
EXPLAIN SELECT 
    productName, 
    buyPrice
FROM
    products
WHERE
    buyPrice BETWEEN 10 AND 80
ORDER BY buyPrice;
```

### Step 3: Add an index and check again
```sql
CREATE INDEX idx_buyprice ON products(buyPrice); 
```

```sql
EXPLAIN SELECT 
    productName, 
    buyPrice
FROM
    products
WHERE
    buyPrice BETWEEN 10 AND 80
ORDER BY buyPrice;
```
The optimizer still does not use `idx_buyprice`. The query returns 94 of the 110 rows in `products`, so a
full table scan is judged cheaper.

### Step 4: Force the index
```sql
SELECT 
    productName, buyPrice
FROM
    products 
FORCE INDEX (idx_buyPrice)
WHERE
    buyPrice BETWEEN 10 AND 80
ORDER BY buyPrice;
```

Confirm with `EXPLAIN`:

```sql
EXPLAIN SELECT 
    productName, buyPrice
FROM
    products 
FORCE INDEX (idx_buyprice)
WHERE
    buyPrice BETWEEN 10 AND 80
ORDER BY buyPrice;
```
The source's screenshot shows `idx_buyprice` used as the key this time.

## Key takeaways
- `FORCE INDEX (list)` forces the optimizer to use the listed indexes for row lookup.
- The optimizer can legitimately ignore an index when a query returns a large share of the table.

## Additional explanation (not from source)
- Index names are case-insensitive in MySQL, which is why both `idx_buyPrice` and `idx_buyprice` work.
- Forcing an index is not always faster; compare actual run times before keeping the hint.
