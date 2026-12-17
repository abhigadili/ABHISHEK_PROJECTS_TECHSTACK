# MySQL Temporary Tables

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-basics/mysql-temporary-table/ |
| **Category** | MySQL Basics › Working with tables |
| **Sample database** | classicmodels (`customers`, `payments`) |
| **MySQL version notes** | None stated in source |

## Overview
A temporary table holds an intermediate result set that you can query repeatedly during one session. It is useful
when the data you need is impossible or costly to get with a single `SELECT`: you store the intermediate result in
a temporary table and then work on it with further queries. This tutorial covers creating, using, dropping and
checking for temporary tables.

## Characteristics of MySQL temporary tables
- You create one with `CREATE TEMPORARY TABLE` (the word `TEMPORARY` sits between `CREATE` and `TABLE`).
- MySQL drops it automatically when the session ends or the connection closes. You can also remove it yourself
  with `DROP TABLE` once you no longer need it.
- Only the client that created it can see and use it. Different clients may therefore create temporary tables
  with the same name without conflict, but within one session two temporary tables cannot share a name.
- A temporary table may have the same name as a regular table. In that case the regular table is hidden: for
  example, a temporary `employees` table in the sample database makes every query on `employees` hit the
  temporary table until it is dropped, after which the regular table is visible again.

Giving a temporary table the name of a permanent one is discouraged because it is confusing and can lead to data
loss. For instance, if the connection drops and the client reconnects automatically, you can no longer tell the two
tables apart, and a subsequent `DROP TABLE` might remove the permanent table instead. Using
`DROP TEMPORARY TABLE` for temporary tables avoids this risk.

## CREATE TEMPORARY TABLE syntax
The syntax matches `CREATE TABLE` apart from the `TEMPORARY` keyword:

```sql
CREATE TEMPORARY TABLE table_name(
   column1 datatype constraints,
   column1 datatype constraints,
   ...,
   table_constraints
);
```

According to the source, you cannot use `CREATE TEMPORARY TABLE ... LIKE` to copy the structure of an existing
table; instead use this form:

```sql
CREATE TEMPORARY TABLE temp_table_name
SELECT * FROM original_table
LIMIT 0;
```

### Example 1: Creating a temporary table
Create a temporary table `credits` to hold customer credit limits:

```sql
CREATE TEMPORARY TABLE credits(
  customerNumber INT PRIMARY KEY, 
  creditLimit DEC(10, 2)
);
```

Fill it with rows from `customers`:

```sql
INSERT INTO credits(customerNumber, creditLimit)
SELECT 
  customerNumber, 
  creditLimit 
FROM 
  customers 
WHERE 
  creditLimit > 0;
```

### Example 2: Creating a temporary table whose structure comes from a query
This creates a temporary table holding the top 10 customers by revenue; its columns are taken from the `SELECT`:

```sql
CREATE TEMPORARY TABLE top_customers
SELECT p.customerNumber, 
       c.customerName, 
       ROUND(SUM(p.amount),2) sales
FROM payments p
INNER JOIN customers c ON c.customerNumber = p.customerNumber
GROUP BY p.customerNumber
ORDER BY sales DESC
LIMIT 10;
```

You can query it just like a permanent table:

```sql
SELECT 
    customerNumber, 
    customerName, 
    sales
FROM
    top_customers
ORDER BY sales;
```

The source showed the result as a screenshot: the 10 customers with their `customerNumber`, `customerName` and
`sales`, ordered by sales ascending.

## Dropping a temporary table
`DROP TABLE` works, but adding `TEMPORARY` is recommended:

```sql
DROP TEMPORARY TABLE table_name;
```

`DROP TEMPORARY TABLE` only ever removes temporary tables, so a regular table that happens to share the name is
safe. Example:

```sql
DROP TEMPORARY TABLE top_customers;
```

If you point `DROP TEMPORARY TABLE` at a regular table, you get an error saying the table is unknown.

With connection pooling or persistent connections, temporary tables are not guaranteed to disappear when your
application exits, because the connection may remain open in the pool for reuse by others. Drop temporary tables
explicitly as soon as you are finished with them.

## Checking whether a temporary table exists
MySQL has no built-in function or statement for this. The tutorial offers a stored procedure that tries to prepare
a `SELECT` from the table and catches the "table doesn't exist" condition (SQLSTATE `42S02`):

```sql
DELIMITER //
CREATE PROCEDURE check_table_exists(table_name VARCHAR(100)) 
BEGIN
    DECLARE CONTINUE HANDLER FOR SQLSTATE '42S02' SET @err = 1;
    SET @err = 0;
    SET @table_name = table_name;
    SET @sql_query = CONCAT('SELECT 1 FROM ',@table_name);
    PREPARE stmt1 FROM @sql_query;
    IF (@err = 1) THEN
        SET @table_exists = 0;
    ELSE
        SET @table_exists = 1;
        DEALLOCATE PREPARE stmt1;
    END IF;
END //
DELIMITER ;
```

If the table exists, `@table_exists` becomes 1; otherwise it becomes 0. Check the `credits` table:

```sql
CALL check_table_exists('credits');
SELECT @table_exists;
```

The source showed the output as a screenshot; since `credits` exists in the session, `@table_exists` is 1.

## Key takeaways
- MySQL removes all temporary tables automatically when the session ends.
- Create them with `CREATE TEMPORARY TABLE`.
- Remove them with `DROP TEMPORARY TABLE`.

## Additional explanation (not from source)
- The existence check also returns 1 for a regular (non-temporary) table of the same name, so it tells you that
  *a* table with that name is visible, not specifically a temporary one.
