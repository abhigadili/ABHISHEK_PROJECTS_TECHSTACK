# MySQL LIMIT

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-basics/mysql-limit/ |
| **Category** | MySQL Basics › Filtering data |
| **Sample database** | classicmodels (`customers`) |
| **MySQL version notes** | None stated in source |

## Overview
This tutorial explains how the `LIMIT` clause restricts how many rows a query returns, why it should be paired with
`ORDER BY`, and how to use it for top/bottom-N queries, pagination, finding the nth highest value, and together with
`DISTINCT`.

## Introduction to the MySQL LIMIT clause
`LIMIT` appears in a `SELECT` statement and caps the number of returned rows. It takes one or two arguments, both of
which must be zero or positive integers.

Two-argument form:

```sql
SELECT 
    select_list
FROM
    table_name
LIMIT [offset,] row_count;
```

- `offset` - the position of the first row to return. The first row has offset **0**, not 1.
- `row_count` - the maximum number of rows to return.

(The source illustrates offset and row count with a picture.)

With a single argument, MySQL treats it as the maximum number of rows counted from the first row. So these are
equivalent:

```sql
LIMIT row_count;
```

```sql
LIMIT 0 , row_count;
```

MySQL also accepts this alternative form:

```sql
LIMIT row_count OFFSET offset
```

### LIMIT and ORDER BY
Without `ORDER BY`, rows come back in no particular order, so which rows `LIMIT` keeps is unpredictable. To get a
predictable result, always pair `LIMIT` with `ORDER BY`:

```sql
SELECT 
    select_list
FROM 
    table_name
ORDER BY 
    sort_expression
LIMIT offset, row_count;
```

(The source shows a diagram of the evaluation order, with `LIMIT` applied last, after `ORDER BY`.)

## MySQL LIMIT clause examples
These use the `customers` table (diagram in source). Most results on the source page are screenshots; they are
described rather than reproduced.

### Example 1a: Top five customers by credit limit
```sql
SELECT
  customerNumber,
  customerName,
  creditLimit
FROM
  customers
ORDER BY
  creditLimit DESC
LIMIT
  5;
```
- `ORDER BY` sorts customers by credit limit from highest to lowest.
- `LIMIT` then keeps the first 5 rows.

(Output: screenshot of the five customers with the highest credit limits.)

### Example 1b: Five customers with the lowest credit limit
```sql
SELECT 
    customerNumber, 
    customerName, 
    creditLimit
FROM
    customers
ORDER BY creditLimit
LIMIT 5;
```
- `ORDER BY` sorts from lowest to highest credit; `LIMIT` keeps the first 5.

(Output: screenshot.) More than five customers have a credit limit of zero, so which five are returned can vary.

### Example 1c: Making the order unique
Add another column to `ORDER BY` so that the ordering is unique and the result is stable:

```sql
SELECT 
    customerNumber, 
    customerName, 
    creditLimit
FROM
    customers
ORDER BY 
    creditLimit, 
    customerNumber
LIMIT 5;
```
(Output: screenshot of five rows.)

### Example 2: Pagination
Screens often show data in pages of, say, 10 or 20 rows. The number of pages is the total row count divided by the
rows per page, and `LIMIT` fetches the rows of a given page.

**2a - total row count:**

```sql
SELECT 
    COUNT(*) 
FROM 
    customers;
```
**Output:**
```text
+----------+
| COUNT(*) |
+----------+
|      122 |
+----------+
1 row in set (0.00 sec)
```
With 10 rows per page, 122 customers need 13 pages; page 13 holds only two rows.

**2b - page 1 (first 10 customers by name):**

```sql
SELECT 
    customerNumber, 
    customerName
FROM
    customers
ORDER BY customerName    
LIMIT 10;
```
(Output: screenshot.)

**2c - page 2 (rows 11-20):**

```sql
SELECT 
    customerNumber, 
    customerName
FROM
    customers
ORDER BY customerName    
LIMIT 10, 10;
```
(Output: screenshot.) `LIMIT 10, 10` skips 10 rows and returns the next 10, i.e. rows 11-20.

### Example 3: The nth highest or lowest value
General pattern:

```sql
SELECT select_list
FROM table_name
ORDER BY sort_expression
LIMIT n-1, 1;
```
`LIMIT n-1, 1` returns a single row, the one at position `n`.

**3a - customer with the second-highest credit limit:**

```sql
SELECT 
    customerName, 
    creditLimit
FROM
    customers
ORDER BY 
    creditLimit DESC    
LIMIT 1,1;
```
(Output: screenshot of one customer row.)

**3b - verification:** list all customers by credit, highest first:

```sql
SELECT 
    customerName, 
    creditLimit
FROM
    customers
ORDER BY 
    creditLimit DESC;
```
(Output: screenshot.) The full list confirms that the previous query returned the correct second row.

This approach only works if no two customers share the same credit limit. For a more accurate answer, use the
`DENSE_RANK()` window function.

## MySQL LIMIT and DISTINCT
When `LIMIT` is combined with `DISTINCT`, MySQL stops searching as soon as it has found the requested number of unique
rows.

### Example 4: First five unique states
```sql
SELECT DISTINCT
    state
FROM
    customers
WHERE
    state IS NOT NULL
LIMIT 5;
```
(Output: screenshot of five distinct, non-NULL states.)

## Key takeaways
- `LIMIT` restricts the number of rows a `SELECT` returns; the offset is 0-based.
- Combine it with `ORDER BY` (ideally on a unique ordering) for predictable results.
- Typical uses: top/bottom N, pagination, nth highest/lowest value.
