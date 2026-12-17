# MySQL CREATE PROCEDURE

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-stored-procedure/getting-started-with-mysql-stored-procedures/ |
| **Category** | MySQL Stored Procedures › Basic MySQL Stored procedures |
| **Sample database** | classicmodels (`products`, `customers`) |
| **MySQL version notes** | `CREATE PROCEDURE IF NOT EXISTS` available from MySQL 8.0.29 |

## Overview
This tutorial walks through creating stored procedures with `CREATE PROCEDURE`, using the mysql client, a MySQL
Workbench SQL tab and the Workbench wizard, and then running them with `CALL`.

## Introduction to MySQL CREATE PROCEDURE statement
Basic syntax:

```sql
CREATE PROCEDURE sp_name(parameter_list)
BEGIN
   statements;
END;
```
- `sp_name` – the procedure's name, written after `CREATE PROCEDURE`.
- `parameter_list` – the parameters, in parentheses after the name; use empty parentheses `()` when there are
  none.
- The body – one or more valid SQL statements between `BEGIN` and `END`.

Creating a procedure whose name already exists raises an error. To avoid it, add `IF NOT EXISTS`:

```sql
CREATE PROCEDURE [IF NOT EXISTS] sp_name ([parameter[,...]])
routine_body;
```
With `IF NOT EXISTS`, MySQL only issues a warning (not an error) when the procedure already exists.

**Version note:** `IF NOT EXISTS` for `CREATE PROCEDURE` is available from MySQL 8.0.29.

## MySQL CREATE PROCEDURE statement example
The demonstration uses the `products` table of the sample database (shown as a diagram in the source). Only the
syntax and steps are shown here; procedures with parameters come in a later tutorial.

### Example 1: `GetAllProducts()`
```sql
DELIMITER //

CREATE PROCEDURE GetAllProducts()
BEGIN
	SELECT *  FROM products;
END //

DELIMITER ;
```

How it works:

1. Switch the delimiter to `//`:

```sql
DELIMITER //
```

2. Create the procedure. Because the delimiter is now `//`, semicolons can be used inside the body:

```sql
CREATE PROCEDURE GetAllProducts()
BEGIN
	SELECT *  FROM products;
END //
```

3. Switch back to the default `;` delimiter:

```sql
DELIMITER ;
```

### Example 2: Creating a stored procedure using the mysql client
Connect to `classicmodels`:

```bash
C:\>mysql -u root -p classicmodels
Enter password: ********
```

Change the delimiter:

```sql
mysql> DELIMITER //
```

Type the procedure definition:

```text
mysql> CREATE PROCEDURE GetAllProducts()
    -> BEGIN
    -> SELECT * FROM products;
    -> END //
Query OK, 0 rows affected (0.01 sec)
```

Restore the delimiter:

```sql
DELIMITER ;
```

### Example 3: Creating a stored procedure using MySQL Workbench (SQL tab)
The source illustrates each step with screenshots:
1. Start MySQL Workbench and log in as `root`.
2. Open a new SQL tab.
3. Type the statements (the `DELIMITER` / `CREATE PROCEDURE` code above) into the tab.
4. Execute them. You can select all the statements, or select nothing, and click the Execute button. If there are
   no errors, MySQL creates the procedure and stores it on the server.
5. Verify by expanding the **Stored Procedures** node of the schema. If the procedure is not listed, click the
   Refresh button next to the **SCHEMAS** heading.

## Creating a stored procedure using MySQL Workbench wizard
The wizard takes care of details such as delimiters and running the `CREATE` statement for you. Steps (each shown
as a screenshot in the source):

1. In the **Navigator**, right-click **Stored Procedures** and choose **Create Stored Procedure…**. A new editor
   tab opens with a template.
2. Change the procedure name and write the code between `BEGIN ... END`. In the source's example the procedure is
   named `GetAllCustomers()` and returns all rows from the `customers` table.
3. Click **Apply**; Workbench shows a window to review the SQL script before it is applied.
4. Click **Apply** again to confirm; Workbench creates the procedure.
5. Click **Finish** to close the window.
6. The new procedure now appears in the **Stored Procedures** list.

## Executing a stored procedure
```sql
CALL sp_name(argument_list);
```
- Put the procedure name after `CALL`.
- If the procedure has parameters, pass the arguments in parentheses after the name.

### Example 4: Run `GetAllProducts()`
```sql
CALL GetAllProducts();
```
Calling the procedure works just like running a SQL statement. The source shows the call and part of its output
(rows from the `products` table) as screenshots.

## Key takeaways
- Use `CREATE PROCEDURE` to create a stored procedure (optionally `IF NOT EXISTS`, MySQL 8.0.29+).
- Use `CALL` to execute it.
- Stored procedures are stored on the MySQL server.
