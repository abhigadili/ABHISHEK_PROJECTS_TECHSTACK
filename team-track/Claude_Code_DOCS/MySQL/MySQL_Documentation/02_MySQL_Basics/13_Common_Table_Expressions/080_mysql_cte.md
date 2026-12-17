# MySQL CTE

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-basics/mysql-cte/ |
| **Category** | MySQL Basics › Common Table Expressions |
| **Sample database** | classicmodels (`customers`, `orders`, `orderdetails`, `employees`, `offices`) |
| **MySQL version notes** | CTEs require MySQL 8.0+ |

## Overview
A common table expression (CTE) is a named, temporary result set that you define with `WITH` and then use inside a single statement. CTEs help split complicated queries into readable pieces.

**Version note:** CTEs were added in MySQL 8.0; you need 8.0 or later to run these examples.

## Introduction to the common table expression (CTE)
- A CTE is a named temporary result set that exists only while one SQL statement (`SELECT`, `INSERT`, `UPDATE` or `DELETE`) runs.
- Like a derived table, it is not saved as a database object and disappears when the query finishes.
- Unlike a derived table, a CTE can refer to itself (a recursive CTE) and can be referenced more than once in the same query. The source also says CTEs give better readability and performance than derived tables.

## MySQL CTE syntax
A CTE consists of a name, an optional list of columns, and the query that defines it. Once defined, it can be used much like a view in `SELECT`, `INSERT`, `UPDATE`, `DELETE` or `CREATE VIEW`.

```sql
WITH cte_name (column_list) AS (
    query
) 
SELECT * FROM cte_name;
```

- `WITH cte_name (column_list) AS`: declares a CTE called `cte_name` with the given columns. The column list is optional; without it, the CTE takes its column names from the query's result.
- `query`: the defining query whose result becomes the CTE's contents.
- `SELECT * FROM cte_name`: a sample use of the CTE, here reading all its columns.

## MySQL CTE examples

### Example 1: Basic CTE
Uses the `customers` table (the source shows its structure as a diagram). This example is purely to illustrate the idea.

```sql
WITH customers_in_usa AS (
    SELECT 
        customerName, state
    FROM
        customers
    WHERE
        country = 'USA'
) SELECT 
    customerName
 FROM
    customers_in_usa
 WHERE
    state = 'CA'
 ORDER BY customerName;
```

**Output:**
```text
+------------------------------+
| customerName                 |
+------------------------------+
| Boards & Toys Co.            |
| Collectable Mini Designs Co. |
| Corporate Gift Ideas Co.     |
| Men 'R' US Retailers, Ltd.   |
| Mini Gifts Distributors Ltd. |
| Mini Wheels Co.              |
| Signal Collectibles Ltd.     |
| Technics Stores Inc.         |
| The Sharp Gifts Warehouse    |
| Toys4GrownUps.com            |
| West Coast Collectables Co.  |
+------------------------------+
11 rows in set (0.00 sec)
```

- The CTE `customers_in_usa` holds the name and state of every US customer, read from `customers`.
- The outer query then picks the California customers from the CTE.

### Example 2: Top sales reps using a CTE
Uses `orders`, `orderdetails` and `employees` (plus `customers`) to find the five sales reps with the highest total sales in 2003:

```sql
WITH topsales2003 AS (
    SELECT 
        salesRepEmployeeNumber employeeNumber,
        SUM(quantityOrdered * priceEach) sales
    FROM
        orders
            INNER JOIN
        orderdetails USING (orderNumber)
            INNER JOIN
        customers USING (customerNumber)
    WHERE
        YEAR(shippedDate) = 2003
            AND status = 'Shipped'
    GROUP BY salesRepEmployeeNumber
    ORDER BY sales DESC
    LIMIT 5
)
SELECT 
    employeeNumber, 
    firstName, 
    lastName, 
    sales
FROM
    employees
        JOIN
    topsales2003 USING (employeeNumber);
```

**Output:**
```text
+----------------+-----------+-----------+-----------+
| employeeNumber | firstName | lastName  | sales     |
+----------------+-----------+-----------+-----------+
|           1165 | Leslie    | Jennings  | 413219.85 |
|           1370 | Gerard    | Hernandez | 295246.44 |
|           1401 | Pamela    | Castillo  | 289982.88 |
|           1621 | Mami      | Nishi     | 267249.40 |
|           1501 | Larry     | Bott      | 261536.95 |
+----------------+-----------+-----------+-----------+
5 rows in set (0.02 sec)
```

- The CTE computes the five employees with the largest 2003 shipped sales totals.
- The main query joins it to `employees` to add each rep's first and last name.

### Example 3: Multiple CTEs
Uses `customers` and `employees` (shown as a diagram in the source) to pair each customer with their sales rep:

```sql
WITH salesrep AS (
    SELECT 
        employeeNumber,
        CONCAT(firstName, ' ', lastName) AS salesrepName
    FROM
        employees
    WHERE
        jobTitle = 'Sales Rep'
),
customer_salesrep AS (
    SELECT 
        customerName, salesrepName
    FROM
        customers
            INNER JOIN
        salesrep ON employeeNumber = salesrepEmployeeNumber
)
SELECT 
    *
FROM
    customer_salesrep
ORDER BY customerName;
```

**Output:**
```text
+------------------------------------+------------------+
| customerName                       | salesrepName     |
+------------------------------------+------------------+
| Alpha Cognac                       | Gerard Hernandez |
| American Souvenirs Inc             | Foon Yue Tseng   |
| Amica Models & Co.                 | Pamela Castillo  |
| Anna's Decorations, Ltd            | Andy Fixter      |
| Atelier graphique                  | Gerard Hernandez |
| Australian Collectables, Ltd       | Andy Fixter      |
| Australian Collectors, Co.         | Andy Fixter      |
| Australian Gift Network, Co        | Andy Fixter      |
...
```

- CTE `salesrep`: employees titled `'Sales Rep'`, with `firstName` and `lastName` joined into `salesrepName`.
- CTE `customer_salesrep`: joins `customers` with `salesrep` (employee number = customer's sales rep number) to get `customerName` and `salesrepName`. A later CTE can reference an earlier one.
- Main query: returns everything from `customer_salesrep`, sorted by customer name.

### Example 4: Joining two CTEs
Uses `offices` and `employees` (shown as a diagram in the source) to list US-based Sales Reps with their office details:

```sql
WITH e AS (
  SELECT 
    * 
  FROM 
    employees 
  WHERE 
    jobTitle = 'Sales Rep'
), 
o AS (
  SELECT 
    * 
  FROM 
    offices 
  WHERE 
    country = 'USA'
) 
SELECT 
  firstName, 
  lastName, 
  city, 
  state, 
  postalCode 
FROM 
  e 
  INNER JOIN o USING (officeCode);
```

**Output:**
```text
+-----------+-----------+---------------+-------+------------+
| firstName | lastName  | city          | state | postalCode |
+-----------+-----------+---------------+-------+------------+
| Leslie    | Jennings  | San Francisco | CA    | 94080      |
| Leslie    | Thompson  | San Francisco | CA    | 94080      |
| Julie     | Firrelli  | Boston        | MA    | 02107      |
| Steve     | Patterson | Boston        | MA    | 02107      |
| Foon Yue  | Tseng     | NYC           | NY    | 10022      |
| George    | Vanauf    | NYC           | NY    | 10022      |
+-----------+-----------+---------------+-------+------------+
6 rows in set (0.00 sec)
```

- CTE `e`: employees whose title is `Sales Rep`.
- CTE `o`: offices in the USA.
- Main query: joins `e` and `o` on `officeCode`.

## Key takeaways
- CTEs break a complex query into simpler named parts. Each CTE is a temporary result set that the main query can reference.

## Additional explanation (not from source)
- Several CTEs are separated by commas after a single `WITH` keyword; do not repeat `WITH`.
