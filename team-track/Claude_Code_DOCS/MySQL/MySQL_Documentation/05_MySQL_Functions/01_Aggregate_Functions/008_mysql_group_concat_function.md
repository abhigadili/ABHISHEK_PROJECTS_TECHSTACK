# MySQL GROUP_CONCAT() Function

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-aggregate-functions/mysql-group_concat-function/ |
| **Category** | MySQL Aggregate Functions |
| **Sample database** | classicmodels (`customers`, `employees`); own demo table `t` |
| **MySQL version notes** | None stated in source |

## Overview
`GROUP_CONCAT()` is an aggregate function that glues the string values of a group together into one string,
with options for removing duplicates, ordering and choosing a separator.

## Introduction to MySQL GROUP_CONCAT() function
Syntax:
```sql
GROUP_CONCAT(
    DISTINCT expression
    ORDER BY expression
    SEPARATOR sep
);
```

### Example 1: Quick demonstration
```sql
CREATE TABLE t (
    v CHAR
);

INSERT INTO t(v) VALUES('A'),('B'),('C'),('B');

SELECT 
    GROUP_CONCAT(DISTINCT v
        ORDER BY v ASC
        SEPARATOR ';')
FROM
    t;
```
**Output:** shown in the source only as screenshots/diagram (the distinct values A, B, C sorted and joined
with `;`).

What each option does:
- `DISTINCT` removes duplicate values in the group before concatenation.
- `ORDER BY` sorts the values before they are joined. Ascending is the default; write `DESC` explicitly for
  descending order.
- `SEPARATOR` sets the literal placed between values. Without it, a comma (`,`) is used.

Further behaviour:
- NULL values are skipped. The function returns NULL when no rows match or every argument is NULL.
- The return value is a binary or non-binary string, depending on the arguments.
- The result is capped at 1024 characters by default. To allow longer results, raise the
  `group_concat_max_len` system variable at `SESSION` or `GLOBAL` level.

## MySQL GROUP_CONCAT() function examples
These use the `customers` table (diagram in the source).

### Example 2: All customer countries as a comma-separated string
```sql
SELECT 
    GROUP_CONCAT(country)
FROM
    customers;
```
**Output:** shown in the source only as a screenshot (one long string of countries, with repeats).

### Example 3: Remove duplicate countries with DISTINCT
Many customers share a country, so add `DISTINCT`:
```sql
SELECT
  GROUP_CONCAT(DISTINCT country)
FROM
  customers;
```
**Output:** shown in the source only as a screenshot.

### Example 4: Sort the countries with ORDER BY
For readability, sort the names before joining them:
```sql
SELECT
  GROUP_CONCAT(
    DISTINCT country
    ORDER BY
      country
  )
FROM
  customers;
```
**Output:** shown in the source only as a screenshot.

### Example 5: Use a semicolon as the separator
```sql
SELECT 
    GROUP_CONCAT(DISTINCT country
        ORDER BY country
        SEPARATOR ';')
FROM
    customers;
```
**Output:** shown in the source only as a screenshot.

### Example 6: Practical use – sales reps and their customers
Each customer has a sales representative, and each sales employee handles one or more customers. First, an
inner join lists who handles which customer, one row per customer:
```sql
SELECT
  employeeNumber,
  firstname,
  lastname,
  customername
FROM
  employees
  INNER JOIN customers ON customers.salesRepEmployeeNumber = employees.employeeNumber
ORDER BY
  firstname,
  lastname;
```
**Output:** shown in the source only as a screenshot.

Next, group by employee and collapse each employee's customers into a single string:
```sql
SELECT
  firstName,
  lastName,
  GROUP_CONCAT(
    DISTINCT customername
    ORDER BY
      customerName
  )
FROM
  employees
  INNER JOIN customers ON customers.salesRepEmployeeNumber = employeeNumber
GROUP BY
  firstName,
  lastname
ORDER BY
  firstName,
  lastname;
```
**Output:**
```text
 firstName | lastName  |  GROUP_CONCAT(DISTINCT customername ORDER BY customerName)
-----------+-----------+--------------------------------------------------------------
 Andy      | Fixter    | Anna's Decorations, Ltd,Australian Collectables, Ltd,Austra…
 Barry     | Jones     | Baane Mini Imports,Bavarian Collectables Imports, Co.,Blaue…
 Foon Yue  | Tseng     | American Souvenirs Inc,Classic Legends Inc.,Microscale Inc.…
 George    | Vanauf    | Canadian Gift Exchange Network,Gift Depot Inc.,Gift Ideas C…
 Gerard    | Hernandez | Alpha Cognac,Atelier graphique,Auto Associés & Cie.,Daedalu…
 Julie     | Firrelli  | Cambridge Collectables Co.,Classic Gift Ideas, Inc,Collecta…
 Larry     | Bott      | AV Stores, Co.,Double Decker Gift Stores, Ltd,giftsbymail.c…
 Leslie    | Jennings  | Corporate Gift Ideas Co.,Mini Gifts Distributors Ltd.,Mini …
...
```
One row per employee is far easier to read than one row per customer.

### Example 7: Using GROUP_CONCAT() with CONCAT_WS()
`GROUP_CONCAT` can be combined with `CONCAT_WS` for richer output. To build a semicolon-separated list of
customer contacts:
- `CONCAT_WS()` first joins each contact's last and first name into a full name.
- `GROUP_CONCAT()` then joins all those full names into one list.

```sql
SELECT
  GROUP_CONCAT(
    CONCAT_WS(', ', contactLastName, contactFirstName) SEPARATOR ';'
  ) customer_list
FROM
  customers;
```
**Output:**
```text
                        customer_list
--------------------------------------------------------------
 Schmitt, Carine ;King, Jean;Ferguson, Peter;Labrune, Janine…
(1 row)
```
Key distinction: `GROUP_CONCAT()` combines values from **different rows**, whereas `CONCAT_WS()` and
`CONCAT()` combine values from **different columns** (or arguments) of the same row.

## GROUP_CONCAT function: common mistakes

### Mistake 1: Using the result with IN
`GROUP_CONCAT()` yields a single string, not a list. Values 1, 2 and 3 become the string `'1,2,3'`. The `IN`
operator needs a real list such as `(1,2,3)`, so passing it that string does not work as intended and may
return nothing. This query will not behave as expected:
```sql
SELECT 
    id, name
FROM
    table_name
WHERE
    id IN GROUP_CONCAT(id);
```

### Mistake 2: Sorting with the outer ORDER BY
Because `GROUP_CONCAT` is an aggregate, ordering of the concatenated values must be specified with the
`ORDER BY` *inside* the function. The following is incorrect:
```sql
SELECT 
    GROUP_CONCAT(DISTINCT country
        SEPARATOR ';')
FROM
    customers
ORDER BY country;
```
The statement produces just one string value, so the outer `ORDER BY` has no effect on the order of values
inside it.

## MySQL GROUP_CONCAT() function applications
Typical uses:
- A comma-separated list of a user's roles, e.g. 'admin, author, editor'.
- A comma-separated list of a user's hobbies, e.g. 'design, programming, reading'.
- Tags for blog posts, articles or products, e.g. 'mysql, mysql aggregate function, mysql tutorial'.

## Key takeaways
- `GROUP_CONCAT()` concatenates the non-NULL string values of a group into one string.
- `DISTINCT`, `ORDER BY` and `SEPARATOR` (default `,`) control duplicates, order and delimiters.
- The default result length limit is 1024, adjustable via `group_concat_max_len`.
- The result is a string, so it cannot be used as a list for `IN`.

## Additional explanation (not from source)
- Example: `SET SESSION group_concat_max_len = 100000;` raises the limit for the current session. Results
  longer than the limit are silently truncated (with a warning).
- To test membership in a comma-separated string, `FIND_IN_SET(id, list)` is the usual alternative to `IN`.
