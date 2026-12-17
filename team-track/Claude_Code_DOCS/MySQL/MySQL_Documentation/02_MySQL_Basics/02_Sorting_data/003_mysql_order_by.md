# MySQL ORDER BY

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-basics/mysql-order-by/ |
| **Category** | MySQL Basics › Sorting data |
| **Sample database** | classicmodels (`customers`, `orderdetails`, `orders`, `employees`) |
| **MySQL version notes** | None stated in source |

## Overview
This tutorial explains how to sort a result set with the `ORDER BY` clause: by one or several columns, by an
expression or alias, by a custom list using `FIELD()`, and how `NULL` values are placed in the sort.

## Introduction to the MySQL ORDER BY clause
Without `ORDER BY`, the order of rows returned by `SELECT` is not defined. Add `ORDER BY` to sort them:

```sql
SELECT 
   select_list
FROM 
   table_name
ORDER BY 
   column1 [ASC|DESC], 
   column2 [ASC|DESC],
   ...;
```

- List one or more sort columns after `ORDER BY`.
- `ASC` = ascending, `DESC` = descending.

Ascending by `column1`:

```sql
ORDER BY column1 ASC;
```

Descending by `column1`:

```sql
ORDER BY column1 DESC;
```

If you give no direction, `ASC` is used, so these two are the same:

```sql
ORDER BY column1 ASC;
```

```sql
ORDER BY column1;
```

**Multiple columns** - give a comma-separated list. The rows are sorted by `column1` (ascending), and rows that tie
on `column1` are then sorted by `column2` (ascending):

```sql
ORDER BY
   column1,
   column2;
```

**Mixed directions** - each column can have its own direction:

```sql
ORDER BY
    column1 ASC,
    column2 DESC;
```

Here rows are first ordered by `column1` ascending; then, within that order, by `column2` descending. The second
step does not disturb the `column1` ordering - it only reorders `column2` values among rows that share the same
`column1` value.

**Evaluation order:** MySQL evaluates `ORDER BY` after the `FROM` and `SELECT` clauses (shown in the source as a
diagram: `FROM` -> `SELECT` -> `ORDER BY`).

## MySQL ORDER BY examples
The first examples use the `customers` table (its structure is shown as a diagram in the source).

### Example 1a: Sort by one column, ascending
Sort customers by contact last name:

```sql
SELECT 
  contactLastname, 
  contactFirstname 
FROM 
  customers 
ORDER BY 
  contactLastname;
```
**Output:**
```text
+-----------------+------------------+
| contactLastname | contactFirstname |
+-----------------+------------------+
| Accorti         | Paolo            |
| Altagar,G M     | Raanan           |
| Andersen        | Mel              |
| Anton           | Carmen           |
| Ashworth        | Rachel           |
| Barajas         | Miguel           |
...
```

### Example 1b: Sort by one column, descending
Add `DESC` after the column to reverse the order:

```sql
SELECT 
  contactLastname, 
  contactFirstname 
FROM 
  customers 
ORDER BY 
  contactLastname DESC;
```
**Output:**
```text
+-----------------+------------------+
| contactLastname | contactFirstname |
+-----------------+------------------+
| Young           | Jeff             |
| Young           | Julie            |
| Young           | Mary             |
| Young           | Dorothy          |
| Yoshido         | Juri             |
| Walker          | Brydey           |
| Victorino       | Wendy            |
| Urs             | Braun            |
| Tseng           | Jerry            |
....
```

### Example 2: Sort by multiple columns
Last name descending, then first name ascending:

```sql
SELECT 
  contactLastname, 
  contactFirstname 
FROM 
  customers 
ORDER BY 
  contactLastname DESC, 
  contactFirstname ASC;
```
**Output:**
```text
+-----------------+------------------+
| contactLastname | contactFirstname |
+-----------------+------------------+
| Young           | Dorothy          |
| Young           | Jeff             |
| Young           | Julie            |
| Young           | Mary             |
| Yoshido         | Juri             |
| Walker          | Brydey           |
| Victorino       | Wendy            |
| Urs             | Braun            |
| Tseng           | Jerry            |
| Tonini          | Daniel           |
...
```
The rows are ordered by last name descending; among rows with the same last name (the four `Young` contacts), first
names are put in ascending order.

### Example 3a: Sort by an expression
Uses the `orderdetails` table (shown as a diagram in the source). The query computes a subtotal for every line item
and sorts by it:

```sql
SELECT 
  orderNumber, 
  orderlinenumber, 
  quantityOrdered * priceEach 
FROM 
  orderdetails 
ORDER BY 
  quantityOrdered * priceEach DESC;
```
**Output:**
```text
+-------------+-----------------+-----------------------------+
| orderNumber | orderlinenumber | quantityOrdered * priceEach |
+-------------+-----------------+-----------------------------+
|       10403 |               9 |                    11503.14 |
|       10405 |               5 |                    11170.52 |
|       10407 |               2 |                    10723.60 |
|       10404 |               3 |                    10460.16 |
|       10312 |               3 |                    10286.40 |
...
```

### Example 3b: Sort by a column alias
For readability, alias the expression in `SELECT` and sort by the alias:

```sql
SELECT 
  orderNumber, 
  orderLineNumber, 
  quantityOrdered * priceEach AS subtotal 
FROM 
  orderdetails 
ORDER BY 
  subtotal DESC;
```
**Output:**
```text
+-------------+-----------------+----------+
| orderNumber | orderLineNumber | subtotal |
+-------------+-----------------+----------+
|       10403 |               9 | 11503.14 |
|       10405 |               5 | 11170.52 |
|       10407 |               2 | 10723.60 |
|       10404 |               3 | 10460.16 |
|       10312 |               3 | 10286.40 |
|       10424 |               6 | 10072.00 |
|       10348 |               8 |  9974.40 |
|       10405 |               3 |  9712.04 |
|       10196 |               5 |  9571.08 |
|       10206 |               6 |  9568.73 |
 ...
```
`subtotal` names the expression `quantityOrdered * priceEach`. Because `SELECT` is evaluated before `ORDER BY`, the
alias defined in `SELECT` is available in `ORDER BY`.

## Sorting data by a custom list with FIELD()
`FIELD()` returns the position (index) of a value inside a list of values:

```sql
FIELD(value, value1, value2, ...)
```

- `value` - the value to look for.
- `value1, value2, ...` - the list to search.
- Returns the position of `value` in the list, or **0** if it is not in the list.

### Example 4a: FIELD() finds 'A' at position 1
```sql
SELECT FIELD('A', 'A', 'B','C');
```
**Output:**
```text
+--------------------------+
| FIELD('A', 'A', 'B','C') |
+--------------------------+
|                        1 |
+--------------------------+
1 row in set (0.00 sec)
```

### Example 4b: FIELD() finds 'B' at position 2
```sql
SELECT FIELD('B', 'A','B','C');
```
**Output:**
```text
+-------------------------+
| FIELD('B', 'A','B','C') |
+-------------------------+
|                       2 |
+-------------------------+
1 row in set (0.00 sec)
```

### Example 5: Sort orders by a custom status order
Using the `orders` table (diagram in the source), suppose orders should be sorted by status in this sequence:
In Process, On Hold, Canceled, Resolved, Disputed, Shipped. `FIELD()` turns each status into its position in that
list, and the result is sorted by that number:

```sql
SELECT 
  orderNumber, 
  status 
FROM 
  orders 
ORDER BY 
  FIELD(
    status, 
    'In Process', 
    'On Hold', 
    'Cancelled', 
    'Resolved', 
    'Disputed', 
    'Shipped'
  );
```
**Output:**
```text
+-------------+------------+
| orderNumber | status     |
+-------------+------------+
|       10425 | In Process |
|       10421 | In Process |
|       10422 | In Process |
|       10420 | In Process |
|       10424 | In Process |
|       10423 | In Process |
|       10414 | On Hold    |
|       10401 | On Hold    |
|       10334 | On Hold    |
|       10407 | On Hold    |
...
```

## MySQL ORDER BY and NULL
MySQL treats `NULL` as smaller than any non-NULL value. So with `ASC`, `NULL`s come first; with `DESC`, they come
last.

### Example 6a: NULLs first with ascending sort
Sort employees by `reportsTo`:

```sql
SELECT 
  firstName, 
  lastName, 
  reportsTo 
FROM 
  employees 
ORDER BY 
  reportsTo;
```
**Output:**
```text
+-----------+-----------+-----------+
| firstName | lastName  | reportsTo |
+-----------+-----------+-----------+
| Diane     | Murphy    |      NULL |
| Mary      | Patterson |      1002 |
| Jeff      | Firrelli  |      1002 |
| William   | Patterson |      1056 |
| Gerard    | Bondur    |      1056 |
...
```

### Example 6b: NULLs last with descending sort
```sql
SELECT 
  firstName, 
  lastName, 
  reportsTo 
FROM 
  employees 
ORDER BY 
  reportsTo DESC;
```
**Output:**
```text
+-----------+-----------+-----------+
| firstName | lastName  | reportsTo |
+-----------+-----------+-----------+
| Yoshimi   | Kato      |      1621 |
| Leslie    | Jennings  |      1143 |
| Leslie    | Thompson  |      1143 |
| Julie     | Firrelli  |      1143 |
| ....
| Mami      | Nishi     |      1056 |
| Mary      | Patterson |      1002 |
| Jeff      | Firrelli  |      1002 |
| Diane     | Murphy    |      NULL |
+-----------+-----------+-----------+
23 rows in set (0.00 sec)
```

## Key takeaways
- `ORDER BY` sorts a result set by one or more columns (or expressions/aliases).
- `ASC` sorts ascending (the default); `DESC` sorts descending.
- `ORDER BY` is evaluated after `FROM` and `SELECT`, which is why column aliases work in it.
- In MySQL, `NULL` sorts lower than non-NULL values.

## Additional explanation (not from source)
- The text lists the status "Canceled" while the query uses `'Cancelled'`. `FIELD()` matches exact values, so the
  string in the query must match the data; any status not in the list gets position 0 and sorts first.
