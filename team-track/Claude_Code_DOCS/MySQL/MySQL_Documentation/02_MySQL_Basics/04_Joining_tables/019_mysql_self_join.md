# MySQL Self Join

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-basics/mysql-self-join/ |
| **Category** | MySQL Basics › Joining tables |
| **Sample database** | classicmodels (`employees`, `customers`) |
| **MySQL version notes** | None stated in source |

## Overview
A self join connects a table with itself. The tutorial shows how to do it with `INNER JOIN` and `LEFT JOIN`.

## Introduction to MySQL self join
- MySQL has no special keyword for a self join; you write an ordinary join (inner or left) in which both
  sides are the same table.
- Because one table appears twice in the query, each occurrence needs its own table alias.

Steps to build a self join:
- **Give each copy an alias** so the two instances can be told apart.
- **Write the join condition** describing how rows of one instance relate to rows of the other - usually
  comparing columns of the same table.
- **Pick the output columns** to appear in the result.

Typical uses: hierarchical data (such as an org chart) and comparing rows within the same table.

## Self join examples

The `employees` table (shown in the source as an image) holds both employee details and the
reporting structure: the `reportsTo` column contains the employee number of each person's manager.

### Example 1: Self join with INNER JOIN

Build the organisation structure by matching `employeeNumber` against `reportsTo`:

```sql
SELECT 
    CONCAT(m.lastName, ', ', m.firstName) AS Manager,
    CONCAT(e.lastName, ', ', e.firstName) AS 'Direct report'
FROM
    employees e
INNER JOIN employees m ON 
    m.employeeNumber = e.reportsTo
ORDER BY 
    Manager;
```

**Output:** shown in the source only as a screenshot - pairs of `Manager` and `Direct report` names,
sorted by manager.

Only employees who have a manager are listed. The President is missing, because the inner join removes
rows with no match.

### Example 2: Self join with LEFT JOIN

The President has no manager - their `reportsTo` value is `NULL`. Switching to `LEFT JOIN` keeps that row:

```sql
SELECT 
    IFNULL(CONCAT(m.lastname, ', ', m.firstname),
            'Top Manager') AS 'Manager',
    CONCAT(e.lastname, ', ', e.firstname) AS 'Direct report'
FROM
    employees e
LEFT JOIN employees m ON 
    m.employeeNumber = e.reportsto
ORDER BY 
    manager DESC;
```

**Output:** shown in the source only as a screenshot - the same manager/report list, now including the
President with `Top Manager` shown as the manager (supplied by `IFNULL`).

### Example 3: Comparing rows within the same table

Find customers that share a city by joining `customers` with itself:

```sql
SELECT 
    c1.city, 
    c1.customerName, 
    c2.customerName
FROM
    customers c1
INNER JOIN customers c2 ON 
    c1.city = c2.city
    AND c1.customername > c2.customerName
ORDER BY 
    c1.city;
```

**Output:** shown in the source only as a screenshot - city plus two customer names located in that city.

- `c1.city = c2.city` pairs only customers in the same city.
- `c1.customerName > c2.customerName` stops a customer from being paired with itself.

## Key takeaways
- A self join joins a table to itself.
- Use table aliases together with `INNER JOIN` or `LEFT JOIN` to write one in MySQL.

## Additional explanation (not from source)
- Using `>` rather than `<>` in Example 3 also keeps each pair from appearing twice (A,B and B,A).
