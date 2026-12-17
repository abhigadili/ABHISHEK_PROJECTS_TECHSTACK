# MySQL Variables

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-basics/mysql-variables/ |
| **Category** | MySQL Basics › User-defined variables |
| **Sample database** | classicmodels (`products`) |
| **MySQL version notes** | None stated in source |

> **Coverage note:** on the site's landing page this tutorial is listed under the Section 17 heading; it is placed in Section 16 by content.

## Overview
User-defined variables let you keep a value produced by one SQL statement and reuse it in later statements in the same session. The tutorial shows how to name them, assign them with `SET` or `SELECT ... INTO`, and what happens if a query returns more than one value.

## Introduction to MySQL user-defined variables
- Store a value in a variable in one statement, then reference it in following statements of the same session.
- Syntax: a user-defined variable is a name prefixed with `@`:

```sql
@variable_name
```

- Names are case-insensitive: `@id` and `@ID` are the same variable.
- User-defined variables are a MySQL extension to standard SQL and may not exist in other database systems.

## MySQL variable assignment
Two ways to assign a value.

### 1) Using the SET statement
```sql
SET @variable_name = value;
```

The `:=` operator can be used in place of `=`:

```sql
SET @variable_name := value;
```

### 2) Using the SELECT statement
```sql
SELECT value INTO @variable_name;
```

## MySQL variable examples
The examples use the `products` table (the source shows its structure as a diagram).

### Example 1: Store the highest MSRP and reuse it
Find the highest price and put it in `@msrp`:

```sql
SELECT 
  MAX(msrp) INTO @msrp
FROM 
  products;
```

Show the variable:

```sql
SELECT @msrp;
```

**Output:**
```text
+------------------+
| @msrp:=MAX(msrp) |
+------------------+
|           214.30 |
+------------------+
1 row in set, 1 warning (0.03 sec)
```

> **Added note (not from source):** the column heading and warning in this output come from an older form of the example (`SELECT @msrp:=MAX(msrp) FROM products;`, which raises a deprecation warning in MySQL 8.0). Running `SELECT @msrp;` would show the heading `@msrp`. The value 214.30 is the same.

Use the variable to find the most expensive product:

```sql
SELECT 
  productCode, 
  productName, 
  productLine, 
  msrp 
FROM 
  products 
WHERE 
  msrp = @msrp;
```

**Output:**
```text
+-------------+--------------------------+--------------+--------+
| productCode | productName              | productLine  | msrp   |
+-------------+--------------------------+--------------+--------+
| S10_1949    | 1952 Alpine Renault 1300 | Classic Cars | 214.30 |
+-------------+--------------------------+--------------+--------+
1 row in set (0.00 sec)
```

### Example 2: Query returning several values
A user-defined variable holds a single value. If the query returns more than one row, MySQL raises an error, and (per the source) the variable takes the value from the first row:

```sql
SELECT 
  buyPrice INTO @buy_price
FROM 
  products 
WHERE 
  buyPrice > 95 
ORDER BY 
  buyPrice;
```

**Output:**
```text
ERROR 1172 (42000): Result consisted of more than one row
```

```sql
SELECT @buy_price;
```

**Output:**
```text
+------------+
| @buy_price |
+------------+
|      95.34 |
+------------+
1 row in set (0.00 sec)
```

`@buy_price` holds 95.34, the first value of the sorted result.

## Key takeaways
- Use user-defined variables to pass data from one SQL statement to another within a session.

## Additional explanation (not from source)
- User-defined variables last until the session ends and are not visible to other sessions.
- An unassigned variable evaluates to `NULL`.
