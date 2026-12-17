# MySQL DECLARE … CONDITION Statement

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-stored-procedure/mysql-declare-condition/ |
| **Category** | MySQL Stored Procedures › Error Handling |
| **Sample database** | classicmodels (`employees`) |
| **MySQL version notes** | None stated in source |

## Overview
Inside a stored procedure, a condition (warning or error) is identified by a MySQL error code or an SQLSTATE value. Those codes are not self-explanatory, so `DECLARE ... CONDITION` lets you give a condition a meaningful name and use that name in handlers.

## Introduction to the MySQL DECLARE … CONDITION statement
Syntax:
```sql
DECLARE condition_name CONDITION FOR condition_value

condition_value: {
    mysql_error_code
  | SQLSTATE [VALUE] sqlstate_value
}
```
- Write the name of the condition after `DECLARE` (`condition_name`).
- After `FOR`, give the value it stands for: a MySQL error code or an SQLSTATE value.
- Do not use error code `0` or any SQLSTATE starting with `'00'`: those mean success, not a warning or error.
- Named conditions make procedure code easier to read and maintain.

### Before and after: naming error 1051
A handler written with a raw code:
```sql
DECLARE CONTINUE HANDLER FOR 1051
  BEGIN
    -- body of handler
  END;
```
The number gives no hint of its meaning; you would have to look it up to learn that it means "unknown table". (The source text says "1015" at this point, which is a typo for 1051.)

The same handler using a named condition states its intent directly:
```sql
DECLARE unknown_table CONDITION FOR 1051;
DECLARE CONTINUE HANDLER FOR unknown_table 
  BEGIN
    -- body of handler
  END;
```

## MySQL DECLARE … CONDITION example
`GetData` selects everything from the table whose name is passed in `tbl_name`:
```sql
DELIMITER $$

CREATE PROCEDURE GetData(
	IN tbl_name VARCHAR(255)
)
BEGIN
    DECLARE unknown_table CONDITION FOR 1051;
    
    DECLARE EXIT HANDLER FOR unknown_table 
	BEGIN
		SHOW ERRORS;
    END;
    
    SET @sql_query = CONCAT('SELECT * FROM ', tbl_name);
    
    PREPARE stmt FROM @sql_query;
    EXECUTE stmt;
    DEALLOCATE PREPARE stmt;

END$$

DELIMITER ;
```
How it works:
1. Name error code `1051` as `unknown_table`:
   ```sql
   DECLARE unknown_table CONDITION FOR 1051;
   ```
2. Declare an exit handler for that named condition which shows the errors when the procedure selects from a table that does not exist:
   ```sql
   DECLARE EXIT HANDLER FOR unknown_table 
      BEGIN
         SHOW ERRORS;
      END;
   ```
3. Build and run a prepared statement that selects all rows and columns from the requested table:
   ```sql
    SET @sql_query = CONCAT('SELECT * FROM ', tbl_name);
       
    PREPARE stmt FROM @sql_query;
    EXECUTE stmt;
    DEALLOCATE PREPARE stmt;
   ```

### Calling GetData
With an existing table:
```sql
CALL GetData('employees');
```
This returns every row and column of `employees` (the source does not show the result set).

With a table that does not exist:
```sql
CALL GetData('abc');
```
**Error output:**
```text
+-------+------+-----------------------------------------+
| Level | Code | Message                                 |
+-------+------+-----------------------------------------+
| Error | 1146 | Table 'classicmodels.abc' doesn't exist |
+-------+------+-----------------------------------------+
1 row in set (0.01 sec)
```

> **Added note (not from source):** The error raised by selecting from a missing table is 1146, not 1051 (1051 is "Unknown table", raised e.g. by `DROP TABLE`). A handler for 1051 alone would not catch it, so in practice you may need `DECLARE no_such_table CONDITION FOR 1146;` (or `SQLSTATE '42S02'`, which covers both) to get the output shown above via the handler.

## Key takeaways
- `DECLARE ... CONDITION` assigns a name to a condition given by a MySQL error code or SQLSTATE value, making stored procedure code more readable and expressive.
