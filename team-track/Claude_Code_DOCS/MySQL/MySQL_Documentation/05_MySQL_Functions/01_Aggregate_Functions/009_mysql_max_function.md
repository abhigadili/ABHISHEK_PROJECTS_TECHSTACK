# MySQL MAX() Function

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-aggregate-functions/mysql-max-function/ |
| **Category** | MySQL Aggregate Functions |
| **Sample database** | classicmodels (`payments`, `customers`) |
| **MySQL version notes** | None stated in source |

## Overview
`MAX()` returns the largest value in a set of values. It is useful for questions such as the highest number,
the most expensive product, or the biggest customer payment.

## Introduction to MySQL MAX() function
Syntax:
```sql
MAX(DISTINCT expression)
```
- `expression` – the column or expression whose maximum you want.
- `DISTINCT` is accepted but makes no difference: the maximum of the distinct values equals the maximum of all
  values. (By contrast, `DISTINCT` does change the results of `COUNT()`, `SUM()` and `AVG()`.)

## MySQL MAX() function examples
The examples use the `payments` table (diagram in the source).

### Example 1: Largest value in a column
```sql
SELECT MAX(amount)
FROM payments;
```
**Output:** shown in the source only as a screenshot.

`MAX()` scans every value in `amount` and returns the largest.

### Example 2: MAX() with a WHERE clause
Largest payment made in 2004:
```sql
SELECT 
    MAX(amount) largest_payment_2004
FROM
    payments
WHERE
    YEAR(paymentDate) = 2004;
```
**Output:** shown in the source only as a screenshot.

- The `WHERE` clause keeps only 2004 payments; `YEAR()` extracts the year from `paymentDate`.
- `MAX()` then picks the largest amount among them.

### Example 3: MAX() in a subquery
To see the full details (customer number, check number, payment date) of the largest payment, use `MAX()` in
a subquery:
```sql
SELECT
  *
FROM
  payments
WHERE
  amount = (
    SELECT
      MAX(amount)
    FROM
      payments
  );
```
**Output:** shown in the source only as a screenshot (the row(s) of the largest payment).

- The subquery finds the largest amount.
- The outer query returns the payment row(s) whose amount equals it.

Alternative without `MAX()`: sort descending and keep the first row:
```sql
SELECT 
    *
FROM
    payments
ORDER BY amount DESC
LIMIT 1;
```
Performance comparison from the source:
- Without an index on `amount`, the `LIMIT` version is faster: it scans the table once, while the subquery
  version scans it twice (once in the subquery, once in the outer query).
- With an index on `amount`, the subquery version is faster.

### Example 4: MAX() with GROUP BY
Largest payment for each customer:
```sql
SELECT 
    customerNumber, MAX(amount)
FROM
    payments
GROUP BY customerNumber
ORDER BY MAX(amount);
```
**Output:** shown in the source only as a screenshot.

- `GROUP BY` splits payments into groups per customer number.
- `MAX()` returns the biggest payment in each group.

### Example 5: MAX() with HAVING
To filter groups by their maximum, put `MAX()` in `HAVING`. Customers whose largest payment exceeds 80,000:
```sql
SELECT 
    customerNumber, MAX(amount)
FROM
    payments
GROUP BY customerNumber
HAVING MAX(amount) > 80000
ORDER BY MAX(amount);
```
**Output:** shown in the source only as a screenshot.

To show customer names instead of numbers, join `payments` with `customers` (diagram in the source):
```sql
SELECT 
    customerName, 
    MAX(amount)
FROM
    payments
INNER JOIN customers USING (customerNumber)    
GROUP BY 
    customerName
HAVING 
    MAX(amount) > 80000
ORDER BY 
    MAX(amount);
```
**Output:** shown in the source only as a screenshot (customer names with their largest payment above 80,000).

## Key takeaways
- `MAX()` finds the largest value in a set; `DISTINCT` has no effect on it.
- Use it with `WHERE`, subqueries, `GROUP BY` and `HAVING` for filtered, detailed and per-group maxima.
