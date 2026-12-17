# MySQL SELECT INTO Variable

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-basics/mysql-select-into-variable/ |
| **Category** | MySQL Basics › User-defined variables |
| **Sample database** | classicmodels (`customers`) |
| **MySQL version notes** | None stated in source |

> **Coverage note:** on the site's landing page this tutorial is listed under the Section 17 heading; it is placed in Section 16 by content.

## Overview
`SELECT ... INTO` stores the values returned by a query in one or more variables. The tutorial covers the syntax, the zero-or-one-row rule, and examples with one variable, several variables, the multiple-rows error, and an expression.

## Introduction to MySQL SELECT INTO variable statement
```sql
SELECT 
    c1, c2, c3, ...
INTO 
    @v1, @v2, @v3,...
FROM 
    table_name
WHERE 
    condition;
```

- `c1`, `c2`, `c3`: columns or expressions whose values you want to keep.
- `@v1`, `@v2`, `@v3`: the variables that receive those values, in order.
- The number of variables must equal the number of items in the select list.
- The query must return zero or one row:
  - No rows: MySQL raises a "no data" warning and the variables keep their previous values.
  - More than one row: MySQL raises an error.
- Use `LIMIT 1` to guarantee at most one row:

```sql
SELECT 
    c1, c2, c3, ...
INTO 
    @v1, @v2, @v3,...
FROM 
    table_name
WHERE 
    condition
LIMIT 1; -- ensure maximum one row returned
```

## MySQL SELECT INTO variable examples
The examples use the `customers` table (shown as a diagram in the source).

### Example 1: Single variable
Store the city of customer 103 in `@city`:

```sql
SELECT 
    city
INTO
    @city
FROM 
    customers
WHERE 
    customerNumber = 103;
```

```sql
SELECT @city;
```

**Output:**
```text
+--------+
| @city  |
+--------+
| Nantes |
+--------+
1 row in set (0.01 sec)
```

### Example 2: Multiple variables
Separate the variables with commas. Store city and country of customer 103:

```sql
SELECT 
    city,
    country 
INTO
    @city,
    @country
FROM 
    customers
WHERE 
    customerNumber = 103;
```

```sql
SELECT 
    @city, 
    @country;
```

**Output:**
```text
+--------+----------+
| @city  | @country |
+--------+----------+
| Nantes | France   |
+--------+----------+
1 row in set (0.00 sec)
```

### Example 3: Fixing the multiple-rows error
This query matches many customers, so it fails:

```sql
SELECT 
    creditLimit
INTO
    @creditLimit
FROM 
    customers
WHERE 
    customerNumber > 103;
```

**Output:**
```text
Error Code: 1172. Result consisted of more than one row
```

Adding `LIMIT 1` fixes it:

```sql
SELECT 
    creditLimit
INTO
    @creditLimit
FROM 
    customers
WHERE 
    customerNumber > 103
LIMIT 1;
```

### Example 4: Assigning an expression
Build the full contact name of customer 103 from first and last name, store it in `@full_name`, then display it:

```sql
SELECT 
    CONCAT_WS('', contactFirstName, contactLastName)
INTO @full_name FROM
    customers
WHERE
    customerNumber = 103;

SELECT @full_name;
```

**Output:**
```text
+----------------+
| @full_name     |
+----------------+
| Carine Schmitt |
+----------------+
1 row in set (0.00 sec)
```

> **Added note (not from source):** with an empty separator `''`, `CONCAT_WS` would produce `CarineSchmitt`. The output's space suggests the original separator was `' '` (a space), probably lost during extraction; use `CONCAT_WS(' ', contactFirstName, contactLastName)` to get `Carine Schmitt`.

## Key takeaways
- `SELECT INTO variable` saves query results into one or more variables.

## Additional explanation (not from source)
- Without `ORDER BY`, `LIMIT 1` returns an arbitrary matching row; add `ORDER BY` when you need a specific one.
