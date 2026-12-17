# Introduction to MySQL Stored Procedures

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-stored-procedure/introduction-to-sql-stored-procedures/ |
| **Category** | MySQL Stored Procedures › Basic MySQL Stored procedures |
| **Sample database** | classicmodels (`customers`) |
| **MySQL version notes** | None stated in source |

## Overview
This tutorial explains what a MySQL stored procedure is, what happens when one is called, and the main advantages
and disadvantages of using them.

## Getting started with stored procedures

### Example 1: A regular query
This query lists customers from the sample database:

```sql
SELECT 
    customerName, 
    city, 
    state, 
    postalCode, 
    country
FROM
    customers
ORDER BY customerName;
```
The source shows part of the output as a screenshot (customer names with city, state, postal code and country).

When you run a query from MySQL Workbench or the mysql shell, the server processes it and sends back the result
set. If you want to keep the query on the server so it can be run again later, a stored procedure is one way to do
that.

### Example 2: Wrapping the query in a stored procedure
```sql
DELIMITER $$

CREATE PROCEDURE GetCustomers()
BEGIN
	SELECT 
		customerName, 
		city, 
		state, 
		postalCode, 
		country
	FROM
		customers
	ORDER BY customerName;    
END$$
DELIMITER ;
```
**Definition:** a stored procedure is a set of declarative SQL statements stored inside the MySQL server. Here the
procedure is named `GetCustomers()`.

### Example 3: Calling the procedure
```sql
CALL GetCustomers();
```
It returns the same result as running the query directly.

### What happens on the first call
1. MySQL looks the procedure up by name in the database catalog.
2. It compiles the procedure's code.
3. It stores the compiled procedure in a cache.
4. It executes the procedure.

Later calls to the same procedure within the same session run straight from the cache, without recompiling.

### Further capabilities
- Procedures can take **parameters**, to pass values in and get results out, e.g. a procedure that returns
  customers for a given country and city.
- They can contain **control-flow statements** such as `IF`, `CASE` and `LOOP`.
- They can **call other stored procedures or stored functions**, which helps organise code.

How to create procedures step by step is covered in the next tutorial.

## MySQL Stored Procedures advantages
- **Less network traffic** – the application sends only the procedure name and its arguments instead of many long
  SQL statements.
- **Business logic in one place** – reusable logic lives in the database and can be shared by several
  applications, so it is not duplicated and data stays more consistent.
- **Better security** – applications can be granted permission to run specific procedures without being given any
  privileges on the underlying tables.

## MySQL stored procedures disadvantages
- **Resource usage** – many stored procedures raise the memory used by each connection, and heavy logical
  processing inside procedures increases CPU load, which MySQL is not designed to handle well.
- **Troubleshooting** – debugging is hard; MySQL has no built-in stored-procedure debugger, unlike enterprise
  products such as Oracle Database or SQL Server.
- **Maintenance** – writing and maintaining procedures requires specialised skills that not every application
  developer has, which can complicate development and maintenance.

## Key takeaways
- A stored procedure wraps a set of SQL statements and is stored in the MySQL server.
- Advantages: less network traffic, reusable and centralised business logic, and controlled access via privileges
  on the procedure rather than on the tables.
- Disadvantages: more memory per connection, difficult debugging due to the lack of tools, and the need for
  specialised skills, which can make development and maintenance harder.
