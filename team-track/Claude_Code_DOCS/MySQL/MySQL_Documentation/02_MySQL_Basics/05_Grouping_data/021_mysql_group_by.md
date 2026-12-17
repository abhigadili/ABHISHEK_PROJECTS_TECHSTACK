# MySQL GROUP BY

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-basics/mysql-group-by/ |
| **Category** | MySQL Basics › Grouping data |
| **Sample database** | classicmodels (`orders`, `orderdetails`, `customers`) |
| **MySQL version notes** | MySQL 8.0+ no longer sorts `GROUP BY` results implicitly; earlier versions did |

## Overview
`GROUP BY` collapses rows that share the same values (of columns or expressions) into a single summary row
per group, so the result usually has fewer rows than the input.

## Introduction to the GROUP BY clause

`GROUP BY` is an optional part of `SELECT`:

```sql
SELECT 
    c1, c2,..., cn, aggregate_function(ci)
FROM
    table_name
WHERE
    conditions
GROUP BY c1 , c2,...,cn;
```

- It goes after `FROM` and `WHERE`; after the keywords you list the grouping columns/expressions,
  separated by commas.
- Logical evaluation order: MySQL handles `GROUP BY` after `FROM` and `WHERE`, but before `HAVING`,
  `SELECT`, `DISTINCT`, `ORDER BY` and `LIMIT` (the source illustrates this with a diagram).
- It is normally combined with aggregate functions such as `SUM`, `AVG`, `MAX`, `MIN` and `COUNT`; the
  aggregate in the `SELECT` list produces one value per group.

## GROUP BY examples

### Example 1: Basic GROUP BY

Using the `orders` table, group by order status:

```sql
SELECT 
  status 
FROM 
  orders 
GROUP BY 
  status;
```

**Output:**
```text
+------------+
| status     |
+------------+
| Shipped    |
| Resolved   |
| Cancelled  |
| On Hold    |
| Disputed   |
| In Process |
+------------+
6 rows in set (0.02 sec)
```

Each distinct `status` appears once - the same effect as `DISTINCT`:

```sql
SELECT 
  DISTINCT status 
FROM 
  orders;
```

### Example 2: GROUP BY with aggregate functions

An aggregate function takes a set of rows and returns one value. Count orders per status:

```sql
SELECT 
  status, 
  COUNT(*) 
FROM 
  orders 
GROUP BY 
  status;
```

**Output:**
```text
+------------+----------+
| status     | COUNT(*) |
+------------+----------+
| Shipped    |      303 |
| Resolved   |        4 |
| Cancelled  |        6 |
| On Hold    |        4 |
| Disputed   |        3 |
| In Process |        6 |
+------------+----------+
6 rows in set (0.01 sec)
```

Total order value per status, joining `orders` with `orderdetails` (their relationship is shown in the
source as a diagram) and summing:

```sql
SELECT 
  status, 
  SUM(quantityOrdered * priceEach) AS amount 
FROM 
  orders 
  INNER JOIN orderdetails USING (orderNumber) 
GROUP BY 
  status;
```

**Output:**
```text
+------------+------------+
| status     | amount     |
+------------+------------+
| Shipped    | 8865094.64 |
| Resolved   |  134235.88 |
| Cancelled  |  238854.18 |
| On Hold    |  169575.61 |
| Disputed   |   61158.78 |
| In Process |  135271.52 |
+------------+------------+
6 rows in set (0.01 sec)
```

Total value of each order:

```sql
SELECT 
  orderNumber, 
  SUM(quantityOrdered * priceEach) AS total 
FROM 
  orderdetails 
GROUP BY 
  orderNumber;
```

**Output:** shown in the source only as a screenshot - one row per `orderNumber` with its `total`.

### Example 3: GROUP BY an expression

Groups can be formed from expressions, not just columns. Total shipped sales per year:

```sql
SELECT 
  YEAR(orderDate) AS year, 
  SUM(quantityOrdered * priceEach) AS total 
FROM 
  orders 
  INNER JOIN orderdetails USING (orderNumber) 
WHERE 
  status = 'Shipped' 
GROUP BY 
  YEAR(orderDate);
```

**Output:**
```text
+------+------------+
| year | total      |
+------+------------+
| 2003 | 3223095.80 |
| 2004 | 4300602.99 |
| 2005 | 1341395.85 |
+------+------------+
3 rows in set (0.02 sec)
```

- `YEAR()` pulls the year out of `orderDate`; only `Shipped` orders are counted.
- The expression in `SELECT` must be the same as the one in `GROUP BY`.

### Example 4: GROUP BY with HAVING

`HAVING` filters the groups. Shipped sales totals for years after 2003:

```sql
SELECT 
  YEAR(orderDate) AS year, 
  SUM(quantityOrdered * priceEach) AS total 
FROM 
  orders 
  INNER JOIN orderdetails USING (orderNumber) 
WHERE 
  status = 'Shipped' 
GROUP BY 
  year 
HAVING 
  year > 2003;
```

**Output:** shown in the source only as a screenshot - the year/total rows for 2004 and 2005.

### Example 5: Grouping by multiple columns

One row per combination of year and status:

```sql
SELECT 
  YEAR(orderDate) AS year, 
  status, 
  SUM(quantityOrdered * priceEach) AS total 
FROM 
  orders 
  INNER JOIN orderdetails USING (orderNumber) 
GROUP BY 
  year, 
  status 
ORDER BY 
  year;
```

**Output:**
```text
+------+------------+------------+
| year | status     | total      |
+------+------------+------------+
| 2003 | Cancelled  |   67130.69 |
| 2003 | Resolved   |   27121.90 |
| 2003 | Shipped    | 3223095.80 |
| 2004 | Cancelled  |  171723.49 |
| 2004 | On Hold    |   23014.17 |
| 2004 | Resolved   |   20564.86 |
| 2004 | Shipped    | 4300602.99 |
| 2005 | Disputed   |   61158.78 |
| 2005 | In Process |  135271.52 |
| 2005 | On Hold    |  146561.44 |
| 2005 | Resolved   |   86549.12 |
| 2005 | Shipped    | 1341395.85 |
+------+------------+------------+
12 rows in set (0.01 sec)
```

## GROUP BY in MySQL vs. the SQL standard

Standard SQL forbids referring to a column alias in `GROUP BY`; MySQL permits it. The query below defines
`year` as an alias for `YEAR(orderDate)` and then groups by that alias - valid in MySQL, not in standard SQL:

```sql
SELECT 
  YEAR(orderDate) AS year, 
  COUNT(orderNumber) 
FROM 
  orders 
GROUP BY 
  year;
```

**Output:**
```text
+------+--------------------+
| year | COUNT(orderNumber) |
+------+--------------------+
| 2003 |                111 |
| 2004 |                151 |
| 2005 |                 64 |
+------+--------------------+
3 rows in set (0.00 sec)
```

## GROUP BY vs. DISTINCT

Without any aggregate function, `GROUP BY` gives the same kind of result as `DISTINCT`. Unique customer states:

```sql
SELECT 
  state 
FROM 
  customers 
GROUP BY 
  state;
```

**Output:**
```text
+---------------+
| state         |
+---------------+
| NULL          |
| NV            |
| Victoria      |
| CA            |
| NY            |
| PA            |
| CT            |
...
```

The `DISTINCT` equivalent:

```sql
SELECT 
  DISTINCT state 
FROM 
  customers;
```

**Output:**
```text
+---------------+
| state         |
+---------------+
| NULL          |
| NV            |
| Victoria      |
| CA            |
| NY            |
| PA            |
| CT            |
...
```

**Version note:** MySQL 8.0 and later dropped the implicit sort that `GROUP BY` used to apply. In older
versions the grouped result comes back sorted.

## Key takeaways
- `GROUP BY` groups rows into subgroups (one output row per group).

## Additional explanation (not from source)
- If you need a specific order in MySQL 8.0+, add an explicit `ORDER BY`.
