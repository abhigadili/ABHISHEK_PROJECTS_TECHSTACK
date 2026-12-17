# MySQL Aliases

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-basics/mysql-alias/ |
| **Category** | MySQL Basics › Joining tables |
| **Sample database** | classicmodels (`employees`, `orderdetails`, `customers`, `orders`) |
| **MySQL version notes** | None stated in source |

## Overview
An **alias** is a temporary name given to a column or a table for the duration of a query. MySQL supports two kinds:
**column aliases** and **table aliases**. This tutorial shows how to use both.

## Column aliases
A column alias renames a column (or expression) in the query's result set. This is useful when the real column names
are too technical to make the output easy to read.

Syntax:

```sql
SELECT 
   [column_1 | expression] AS descriptive_name
FROM table_name;
```

- Write `AS` followed by the alias.
- If the alias contains spaces, it must be quoted:

```sql
SELECT 
   [column_1 | expression] AS `descriptive name`
FROM 
   table_name;
```

- `AS` is optional and can be left out.
- Expressions as well as plain columns can be given aliases.

The examples below use the `employees` table (diagram in source). The outputs on the source page are screenshots and
are described rather than reproduced.

### Example 1: An expression without an alias
`CONCAT_WS()` joins last name and first name into a full name:

```sql
SELECT 
    CONCAT_WS(', ', lastName, firstname)
FROM
    employees;
```
(Output: screenshot - the column heading is the whole expression text, which is hard to read.)

### Example 2: The same expression with an alias
```sql
SELECT
   CONCAT_WS(', ', lastName, firstname) AS `Full name`
FROM
   employees;
```
(Output: screenshot - the column is now headed `Full name`.)

### Example 3: Using a column alias in ORDER BY
In MySQL, a column alias can be referenced in the `ORDER BY`, `GROUP BY` and `HAVING` clauses. Sort full names
alphabetically by the alias:

```sql
SELECT
	CONCAT_WS(', ', lastName, firstname) `Full name`
FROM
	employees
ORDER BY
	`Full name`;
```
(Output: screenshot of the sorted full names.)

### Example 4: Using column aliases in GROUP BY and HAVING
Orders whose total amount exceeds 60000:

```sql
SELECT
	orderNumber `Order no.`,
	SUM(priceEach * quantityOrdered) Total
FROM
	orderdetails
GROUP BY
	`Order no.`
HAVING
	total > 60000;
```
(Output: screenshot of order numbers with totals above 60000.)

**Limitation:** a column alias cannot be used in the `WHERE` clause. When MySQL evaluates `WHERE`, the values in the
`SELECT` list have not been computed yet.

## Table aliases
A table alias gives a table a temporary name inside a query:

```sql
table_name AS table_alias
```
`AS` is optional here too.

### Example 5: Assigning a table alias
Give `employees` the alias `e`:

```sql
SELECT * FROM employees e;
```

After that, columns can be qualified with the alias:

```sql
table_alias.column_name
```

### Example 6: Referencing columns through a table alias
```sql
SELECT 
    e.firstName, 
    e.lastName
FROM
    employees e
ORDER BY e.firstName;
```
**Output:**
```text
 firstName | lastName
-----------+-----------
 Andy      | Fixter
 Anthony   | Bow
 Barry     | Jones
 Diane     | Murphy
 Foon Yue  | Tseng
 George    | Vanauf
 Gerard    | Bondur
 Gerard    | Hernandez
...
```

Table aliases are most common in statements with `INNER JOIN`, `LEFT JOIN`, `RIGHT JOIN`, or in subqueries.

### Example 7: Resolving an ambiguous column in a join
The `customers` and `orders` tables (diagram in source) both have a column called `customerNumber`. Referencing it
without saying which table it belongs to produces this error:

```text
Error Code: 1052. Column 'customerNumber' in on clause is ambiguous
```

Qualify the column with a table alias to avoid the error:

```sql
SELECT
	customerName,
	COUNT(o.orderNumber) total
FROM
	customers c
INNER JOIN orders o ON c.customerNumber = o.customerNumber
GROUP BY
	customerName
ORDER BY
	total DESC;
```
(Output: screenshot of customer names with their order counts, highest first.)

The query returns each customer's name and number of orders. `c` is the alias for `customers` and `o` for `orders`;
columns are referenced through these aliases.

### Example 8: The same query without aliases
Without aliases you must use full table names to qualify columns, which makes the query longer:

```sql
SELECT
	customers.customerName,
	COUNT(orders.orderNumber) total
FROM
	customers
INNER JOIN orders ON customers.customerNumber = orders.customerNumber
GROUP BY
	customerName
ORDER BY
	total DESC
```

## Key takeaways
- Aliases give a column or table a temporary name within a query.
- A column alias renames a column/expression in the result set; it can be used in `ORDER BY`, `GROUP BY` and
  `HAVING`, but not in `WHERE`.
- A table alias shortens table references and removes ambiguity when tables share column names.
