# MySQL View Processing Algorithms

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-views/mysql-view-processing-algorithms/ |
| **Category** | MySQL Views |
| **Sample database** | classicmodels (`customers`) |
| **MySQL version notes** | None stated in source |

## Overview
This tutorial explains the three ways MySQL can process a view: `MERGE`, `TEMPTABLE` and `UNDEFINED`.
You choose one with the optional `ALGORITHM` clause of `CREATE VIEW` or `ALTER VIEW`. The choice
decides how MySQL turns a query against the view into work on the underlying tables.

## The ALGORITHM clause
The `ALGORITHM` clause accepts `MERGE`, `TEMPTABLE` or `UNDEFINED` (the source prose writes "UNDEFINE",
which is a typo for `UNDEFINED`).

`CREATE VIEW` with the `ALGORITHM` clause:

```sql
CREATE [OR REPLACE][ALGORITHM = {MERGE | TEMPTABLE | UNDEFINED}] VIEW 
   view_name[(column_list)]
AS 
   select-statement;
```

The source labels the next block as the `ALTER VIEW` form, but the code it shows begins with `CREATE`
(reproduced exactly below):

```sql
CREATE [ALGORITHM = {MERGE | TEMPTABLE | UNDEFINED}] VIEW 
   view_name[(column_list)] 
AS 
   select-statement;
```

> **Added note (not from source):** the actual `ALTER VIEW` statement begins with the keyword `ALTER`,
> i.e. `ALTER [ALGORITHM = {MERGE | TEMPTABLE | UNDEFINED}] VIEW view_name[(column_list)] AS select-statement;`.

## MERGE
With a `MERGE` view, MySQL handles a query in two steps:

- It combines the query you wrote with the `SELECT` in the view definition, producing one single query.
- It runs that combined query and returns its result.

Combining the outer query and the view's `SELECT` into one statement is called **view resolution**.

The example uses the `customers` table of the sample database (the source shows the table structure as a
screenshot).

### Example 1: Create a MERGE view
```sql
CREATE ALGORITHM=MERGE VIEW contactPersons(
    customerName, 
    firstName, 
    lastName, 
    phone
) AS
SELECT 
    customerName, 
    contactFirstName, 
    contactLastName, 
    phone
FROM customers;
```
This defines a view named `contactPersons` over `customers`, renaming the contact columns to `firstName`
and `lastName`.

### Example 2: How a query against the view is resolved
```sql
SELECT * FROM contactPersons
WHERE customerName LIKE '%Co%';
```
MySQL rewrites this query as follows:

- The view name `contactPersons` is replaced by the base table name `customers`.
- The `*` is expanded into the view columns `customerName`, `firstName`, `lastName`, `phone`, which map to
  `customerName`, `contactFirstName`, `contactLastName`, `phone` in the table.
- The `WHERE` clause is appended.

The statement that is actually run:

```sql
SELECT 
    customerName, 
    contactFirstName, 
    contactLastName, 
    phone
FROM
    customers
WHERE
    customerName LIKE '%Co%';
```

## TEMPTABLE
With a `TEMPTABLE` view, MySQL:

- First materialises the result of the view's `SELECT` into a temporary table.
- Then runs your query against that temporary table.

Because the data must be copied from the base tables into a temporary table, `TEMPTABLE` is less
efficient than `MERGE`. A `TEMPTABLE` view is also **not updatable**.

## UNDEFINED
- `UNDEFINED` is the default: it applies when you omit the `ALGORITHM` clause or write `ALGORITHM=UNDEFINED`
  explicitly.
- If you ask for `ALGORITHM = MERGE` but the view can only be processed with a temporary table, MySQL
  switches the algorithm to `UNDEFINED` on its own and raises a warning.
- With `UNDEFINED`, MySQL picks `MERGE` or `TEMPTABLE` itself, favouring `MERGE` whenever possible because
  it is usually faster.

## Key takeaways
- MySQL views can be processed with the `MERGE`, `TEMPTABLE` or `UNDEFINED` algorithm.
- `MERGE` folds the view definition into the outer query (view resolution).
- `TEMPTABLE` builds a temporary table first; it is slower and makes the view non-updatable.
- `UNDEFINED` is the default and lets MySQL choose, preferring `MERGE`.

## Additional explanation (not from source)
- Views whose `SELECT` uses aggregates, `DISTINCT`, `GROUP BY`, `HAVING`, `UNION`, etc. typically cannot
  be merged, so MySQL has to use a temporary table for them.
