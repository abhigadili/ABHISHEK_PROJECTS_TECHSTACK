# MySQL DELETE JOIN

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-basics/mysql-delete-join/ |
| **Category** | MySQL Basics › Modifying data in MySQL |
| **Sample database** | classicmodels (`customers`, `orders`) plus own demo tables `t1`, `t2` |
| **MySQL version notes** | None stated in source |

## Overview
Earlier tutorials deleted rows from multiple tables either with one multi-table `DELETE` or by relying on `ON DELETE CASCADE`. This tutorial shows a more flexible approach: putting an `INNER JOIN` or `LEFT JOIN` inside the `DELETE` statement.

## MySQL DELETE JOIN with INNER JOIN
An `INNER JOIN` in `DELETE` removes rows from one table that have matching rows in another (and optionally the matching rows too).

```sql
DELETE T1, T2
FROM T1
INNER JOIN T2 ON T1.key = T2.key
WHERE condition;
```

- The tables listed between `DELETE` and `FROM` are the ones rows are deleted from. List only `T2` to delete only from `T2`; list only `T1` to delete only from `T1`.
- `T1.key = T2.key` defines which rows match between the two tables.
- The `WHERE` condition decides which of those matching rows in `T1` and `T2` are deleted.

### Example 1: DELETE ... INNER JOIN on two demo tables
```sql
DROP TABLE IF EXISTS t1, t2;

CREATE TABLE t1 (
    id INT PRIMARY KEY AUTO_INCREMENT
);

CREATE TABLE t2 (
    id VARCHAR(20) PRIMARY KEY,
    ref INT NOT NULL
);

INSERT INTO t1 VALUES (1),(2),(3);

INSERT INTO t2(id,ref) VALUES('A',1),('B',2),('C',3);
```

(The source also shows the two tables' data as an image: `t1` holds ids 1-3; `t2` holds A/1, B/2, C/3.)

Delete id 1 from `t1` together with the `t2` row whose `ref` is 1:

```sql
DELETE t1,t2 FROM t1
        INNER JOIN
    t2 ON t2.ref = t1.id 
WHERE
    t1.id = 1;
```

**Output:**
```text
2 row(s) affected
```

Two rows were deleted, one from each table.

## MySQL DELETE JOIN with LEFT JOIN
- In `SELECT`, `LEFT JOIN` is often used to find left-table rows with or without matches in the right table.
- In `DELETE`, it can remove rows from the left table that have **no** matching row in the right table.

```sql
DELETE T1 
FROM T1
        LEFT JOIN
    T2 ON T1.key = T2.key 
WHERE
    T2.key IS NULL;
```

- Only `T1` is named after `DELETE` here, unlike the `INNER JOIN` form where both tables were listed.

### Example 2: Remove customers with no orders
In the sample database (the source shows a diagram of `customers` and `orders`), a customer has zero or more orders and every order belongs to exactly one customer. To clean up customers who never ordered:

```sql
DELETE customers 
FROM customers
        LEFT JOIN
    orders ON customers.customerNumber = orders.customerNumber 
WHERE
    orderNumber IS NULL;
```

Check that no such customers remain:

```sql
SELECT 
    c.customerNumber, 
    c.customerName, 
    orderNumber
FROM
    customers c
        LEFT JOIN
    orders o ON c.customerNumber = o.customerNumber
WHERE
    orderNumber IS NULL;
```

The query returns an empty result set, as expected.

## Key takeaways
- `DELETE ... INNER JOIN` deletes matching rows from one or more joined tables; the tables named before `FROM` are the ones affected.
- `DELETE ... LEFT JOIN ... WHERE right.key IS NULL` deletes rows from the left table that have no match in the right table.

## Additional explanation (not from source)
- Before running a `DELETE` with a join, run the same `FROM ... JOIN ... WHERE` as a `SELECT` to preview the rows that will go.
