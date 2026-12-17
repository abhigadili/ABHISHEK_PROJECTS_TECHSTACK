# MySQL EXISTS

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-basics/mysql-exists/ |
| **Category** | MySQL Basics › Subqueries |
| **Sample database** | classicmodels (`customers`, `orders`, `employees`, `offices`); creates `customers_archive` |
| **MySQL version notes** | None stated in source |

## Overview
`EXISTS` checks whether a subquery returns any rows. The tutorial shows it in `SELECT`, `UPDATE`, `INSERT`
and `DELETE` statements and compares its performance with `IN`.

## Introduction to the EXISTS operator
- `EXISTS` is a Boolean operator (true/false), mostly used to test whether a subquery produces rows.

```sql
SELECT 
    select_list
FROM
    a_table
WHERE
    [NOT] EXISTS(subquery);
```

- At least one row from the subquery -> `EXISTS` is true; no rows -> false.
- As soon as a matching row is found, `EXISTS` stops processing, which can make queries faster.
- `NOT EXISTS` is the negation: true when the subquery returns no rows.
- What the subquery selects (`SELECT *`, a column, a constant, ...) does not matter - MySQL ignores the
  subquery's select list, so the outcome is identical.

## EXISTS examples

### SELECT with EXISTS

Using `customers` and `orders` (diagram in source). Customers with at least one order:

```sql
SELECT 
    customerNumber, 
    customerName
FROM
    customers
WHERE
    EXISTS(
	SELECT 
            1
        FROM
            orders
        WHERE
            orders.customernumber 
		= customers.customernumber);
```

**Output:** shown in the source only as a screenshot - `customerNumber` and `customerName` of customers
that have orders.

- For every customer row, the subquery looks for that `customerNumber` in `orders`.
- When it finds one, the subquery returns that first matching row, `EXISTS` becomes true and the scan of
  `orders` stops. If nothing is found, `EXISTS` is false.

Customers with no orders, using `NOT EXISTS`:

```sql
SELECT
  customerNumber,
  customerName
FROM
  customers
WHERE
  NOT EXISTS (
    SELECT
      1
    FROM
      orders
    WHERE
      orders.customernumber = customers.customernumber
  );
```

**Output:** shown in the source only as a screenshot - the customers that have no orders.

### UPDATE with EXISTS

Task: change the phone extensions of employees in the San Francisco office. First, list those employees:

```sql
SELECT
  employeenumber,
  firstname,
  lastname,
  extension
FROM
  employees
WHERE
  EXISTS (
    SELECT
      1
    FROM
      offices
    WHERE
      city = 'San Francisco'
      AND offices.officeCode = employees.officeCode
  );
```

**Output:** shown in the source only as a screenshot - employee number, names and extension of the
San Francisco staff.

Then append the digit 1 to their extensions:

```sql
UPDATE employees
SET
  extension = CONCAT(extension, '1')
WHERE
  EXISTS (
    SELECT
      1
    FROM
      offices
    WHERE
      city = 'San Francisco'
      AND offices.officeCode = employees.officeCode
  );
```

- `EXISTS` in `WHERE` restricts the update to employees in the San Francisco office.
- `CONCAT()` appends `1` to the existing extension.

### INSERT with EXISTS

Task: archive customers that have no sales orders into a separate table.

Step 1 - create the archive table with the same structure as `customers`:

```sql
CREATE TABLE customers_archive 
LIKE customers;
```

Step 2 - copy over the customers without orders:

```sql
INSERT INTO customers_archive
SELECT * 
FROM customers
WHERE NOT EXISTS( 
   SELECT 1
   FROM
       orders
   WHERE
       orders.customernumber = customers.customernumber
);
```

Step 3 - check the archive:

```sql
SELECT * FROM customers_archive;
```

**Output:** shown in the source only as a screenshot - the archived customer rows.

### DELETE with EXISTS

The last archiving step removes from `customers` those rows that now exist in `customers_archive`:

```sql
DELETE FROM customers
WHERE EXISTS( 
    SELECT 
        1
    FROM
        customers_archive a
    
    WHERE
        a.customernumber = customers.customerNumber);
```

## EXISTS vs. IN

The "customers with at least one order" query can also be written with `IN`:

```sql
SELECT 
    customerNumber, 
    customerName
FROM
    customers
WHERE
    customerNumber IN (
        SELECT 
            customerNumber
        FROM
            orders);
```

The source compares the two approaches with `EXPLAIN`. The `EXISTS` version:

```sql
EXPLAIN SELECT 
    customerNumber, 
    customerName
FROM
    customers
WHERE
    EXISTS( 
        SELECT 
            1
        FROM
            orders
        WHERE
            orders.customernumber = customers.customernumber);
```

**Output:** shown in the source only as a screenshot of the execution plan / cost.

The `IN` version:

```sql
SELECT 
    customerNumber, customerName
FROM
    customers
WHERE
    customerNumber IN (SELECT 
            customerNumber
        FROM
            orders);
```

**Output:** shown in the source only as a screenshot of its execution plan / cost.

- According to the source, the `EXISTS` query is considerably faster here.
- Reason: `EXISTS` follows an "at least one found" approach and stops scanning once a match appears, whereas
  with `IN` plus a subquery MySQL must first evaluate the subquery and then use its result for the whole query.
- Rule of thumb: when the subquery handles a large amount of data, `EXISTS` tends to perform better; when
  the subquery's result is very small, `IN` can be faster.

Example where `IN` wins - employees of the San Francisco office:

```sql
SELECT
  employeenumber,
  firstname,
  lastname
FROM
  employees
WHERE
  officeCode IN (
    SELECT
      officeCode
    FROM
      offices
    WHERE
      offices.city = 'San Francisco'
  );
```

**Output:** shown in the source only as screenshots - the plan for this `IN` query, and for comparison the
plan of the equivalent `EXISTS` query from the UPDATE section; the `IN` version is slightly faster.

## Key takeaways
- `EXISTS` tests whether a subquery returns any rows; `NOT EXISTS` tests that it returns none.
- It works in `SELECT`, `UPDATE`, `INSERT ... SELECT` and `DELETE` statements.
- Prefer `EXISTS` for large subquery results and `IN` for very small ones.

## Additional explanation (not from source)
- Relative performance of `EXISTS` and `IN` depends on the MySQL version and optimizer; modern MySQL 8.0
  often rewrites both into semi-joins, so check with `EXPLAIN` on your own data.
