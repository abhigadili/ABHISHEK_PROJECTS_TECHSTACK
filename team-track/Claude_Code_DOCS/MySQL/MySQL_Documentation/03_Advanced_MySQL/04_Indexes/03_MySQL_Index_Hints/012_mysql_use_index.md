# MySQL USE INDEX Hint

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-index/mysql-use-index/ |
| **Category** | MySQL Indexes › MySQL Index Hints |
| **Sample database** | classicmodels (`customers`) |
| **MySQL version notes** | None stated in source |

## Overview
The `USE INDEX` hint tells the optimizer to consider only the indexes you list when it plans a query.

## Introduction to MySQL USE INDEX hint
- For every query, the optimizer tries to build the best execution plan.
- One of the key inputs for choosing an index is the **stored key distribution**, also called
  **cardinality**.
- Cardinality can be out of date — for example after many inserts or deletes — so it may be inaccurate.
  Running `ANALYZE TABLE` periodically refreshes it.
- You can also suggest which indexes the optimizer should consider by using an index hint.

```sql
SELECT select_list
FROM table_name USE INDEX(index_list)
WHERE condition;
```

`USE INDEX` restricts the optimizer to the named indexes. It is a recommendation: the optimizer may still
decide not to use them, depending on the plan it arrives at.

## MySQL USE INDEX example
The example uses `customers` (diagram in the source).

### Step 1: Show existing indexes
```sql
SHOW INDEXES FROM customers;
```
The source shows the output as a screenshot listing the current indexes of `customers`.

### Step 2: Create four indexes
```sql
CREATE INDEX idx_c_ln  ON customers(contactLastName);
CREATE INDEX idx_c_fn ON customers(contactFirstName);
CREATE INDEX idx_name_fl  ON customers(contactFirstName,contactLastName);
CREATE INDEX idx_name_lf  ON customers(contactLastName,contactFirstName);
```

### Step 3: Let the optimizer choose
Find customers whose contact first or last name starts with `A`:

```sql
EXPLAIN SELECT *
FROM
    customers
WHERE
    contactFirstName LIKE 'A%'
        OR contactLastName LIKE 'A%'\G
```
**Output:**
```text
           id: 1
  select_type: SIMPLE
        table: customers
   partitions: NULL
         type: index_merge
possible_keys: idx_c_ln,idx_c_fn,idx_name_fl,idx_name_lf
          key: idx_c_fn,idx_c_ln
      key_len: 52,52
          ref: NULL
         rows: 16
     filtered: 100.00
        Extra: Using sort_union(idx_c_fn,idx_c_ln); Using where
1 row in set, 1 warning (0.00 sec)
```
The optimizer chose `idx_c_fn` and `idx_c_ln`.

### Step 4: Restrict it with USE INDEX
Suppose you would rather use the two composite indexes (the source calls them `idx_c_fl` and `idx_c_lf`
in the prose, but the actual names are `idx_name_fl` and `idx_name_lf`). This is only a demonstration, not
necessarily the better choice:

```sql
EXPLAIN SELECT *
FROM
    customers
USE INDEX (idx_name_fl, idx_name_lf)
WHERE
    contactFirstName LIKE 'A%'
        OR contactLastName LIKE 'A%'\G
```
**Output:**
```text
           id: 1
  select_type: SIMPLE
        table: customers
   partitions: NULL
         type: index_merge
possible_keys: idx_name_fl,idx_name_lf
          key: idx_name_fl,idx_name_lf
      key_len: 52,52
          ref: NULL
         rows: 16
     filtered: 100.00
        Extra: Using sort_union(idx_name_fl,idx_name_lf); Using where
1 row in set, 1 warning (0.00 sec)
```

What changed:

- `possible_keys` now lists only the indexes named in `USE INDEX`.
- `key` shows `idx_name_fl` and `idx_name_lf` — the optimizer followed the recommendation.

`USE INDEX` is handy when the optimizer keeps picking the wrong index from the candidates.

## Key takeaways
- `USE INDEX (list)` limits the optimizer to the listed indexes for that table.
- It is advisory; the optimizer can still choose a full scan.
- Stale cardinality is a common reason for poor index choices; `ANALYZE TABLE` refreshes it.
