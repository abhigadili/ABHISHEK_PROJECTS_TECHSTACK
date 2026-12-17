# MySQL IS NULL Optimization

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-index/mysql-is-null-optimization/ |
| **Category** | MySQL Indexes › Additional tutorials |
| **Sample database** | none (own demo table `persons`) |
| **MySQL version notes** | None stated in source |

## Overview
This tutorial shows that MySQL can use an index to answer `IS NULL` conditions, how it optimises
`col = value OR col IS NULL`, and where it cannot use the index.

## Setting up table structure and index
For `IS NULL` queries to benefit from optimisation, the column needs an index.

### Example 1: Create and populate `persons`
```sql
CREATE TABLE persons (
    id INT PRIMARY KEY,
    name VARCHAR(50),
    age INT,
    INDEX age_index (age)
);
```
The `age` column is indexed by `age_index`.

```sql
INSERT INTO persons (id, name, age) 
VALUES
(1, 'John Doe', 30),
(2, 'Jane Smith', NULL),
(3, 'Michael Johnson', 35),
(4, 'Sarah Williams', 28),
(5, 'Robert Brown', NULL),
(6, 'Emily Davis', 29),
(7, 'David Lee', NULL),
(8, 'Olivia Clark', 24),
(9, 'James Taylor', 31),
(10, 'Emma Anderson', 27);
```

## MySQL IS NULL optimization example

### Example 2: Find rows with a NULL age
```sql
SELECT * FROM persons
WHERE age IS NULL;
```
**Output:**
```text
+----+--------------+------+
| id | name         | age  |
+----+--------------+------+
|  2 | Jane Smith   | NULL |
|  5 | Robert Brown | NULL |
|  7 | David Lee    | NULL |
+----+--------------+------+
3 rows in set (0.02 sec)
```

The plan shows the index is used for the `IS NULL` lookup:

```sql
EXPLAIN 
SELECT 
  * 
FROM 
  persons 
WHERE 
  age IS NULL;
```
**Output:**
```text
+----+-------------+---------+------------+------+---------------+-----------+---------+-------+------+----------+-----------------------+
| id | select_type | table   | partitions | type | possible_keys | key       | key_len | ref   | rows | filtered | Extra                 |
+----+-------------+---------+------------+------+---------------+-----------+---------+-------+------+----------+-----------------------+
|  1 | SIMPLE      | persons | NULL       | ref  | age_index     | age_index | 5       | const |    3 |   100.00 | Using index condition |
+----+-------------+---------+------------+------+---------------+-----------+---------+-------+------+----------+-----------------------+
1 row in set, 1 warning (0.02 sec)
```

### Example 3: `col = value OR col IS NULL`
MySQL also optimises this combined pattern:

```sql
EXPLAIN 
SELECT 
  * 
FROM 
  persons 
WHERE 
  age = 12 
  OR age IS NULL;
```
**Output:**
```text
+----+-------------+---------+------------+-------------+---------------+-----------+---------+-------+------+----------+-----------------------+
| id | select_type | table   | partitions | type        | possible_keys | key       | key_len | ref   | rows | filtered | Extra                 |
+----+-------------+---------+------------+-------------+---------------+-----------+---------+-------+------+----------+-----------------------+
|  1 | SIMPLE      | persons | NULL       | ref_or_null | age_index     | age_index | 5       | const |    4 |   100.00 | Using index condition |
+----+-------------+---------+------------+-------------+---------------+-----------+---------+-------+------+----------+-----------------------+
1 row in set, 1 warning (0.01 sec)
```
The access type `ref_or_null` indicates that this optimisation was applied.

### Example 4: A complex OR that defeats the index
When the `OR` mixes conditions on different columns, MySQL may not be able to use the index:

```sql
EXPLAIN 
SELECT 
  * 
FROM 
  persons 
WHERE 
  name = "Jane Smith"
  OR age IS NULL;
```
**Output:**
```text
+----+-------------+---------+------------+------+---------------+------+---------+------+------+----------+-------------+
| id | select_type | table   | partitions | type | possible_keys | key  | key_len | ref  | rows | filtered | Extra       |
+----+-------------+---------+------------+------+---------------+------+---------+------+------+----------+-------------+
|  1 | SIMPLE      | persons | NULL       | ALL  | age_index     | NULL | NULL    | NULL |   10 |    19.00 | Using where |
+----+-------------+---------+------------+------+---------------+------+---------+------+------+----------+-------------+
1 row in set, 1 warning (0.00 sec)
```
`type = ALL` and `key = NULL`: a full table scan, even though `age_index` was a possible key.

## Key takeaways
- MySQL looks for an index on the column tested with `IS NULL` and uses it to optimise the query.
- `col = value OR col IS NULL` is handled with the `ref_or_null` access type.
- `OR` conditions spanning other, unindexed columns can prevent index use.

## Additional explanation (not from source)
- In Example 4, `name` has no index, so MySQL would need to scan anyway to find `'Jane Smith'`; adding an
  index on `name` could allow an index-merge plan instead.
