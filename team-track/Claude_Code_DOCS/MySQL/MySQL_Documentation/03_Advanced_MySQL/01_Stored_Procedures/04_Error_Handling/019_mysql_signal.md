# MySQL SIGNAL Statement

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-stored-procedure/mysql-signal/ |
| **Category** | MySQL Stored Procedures › Error Handling |
| **Sample database** | none (own demo database `hr` with table `employees`) |
| **MySQL version notes** | None stated in source |

## Overview
`SIGNAL` lets you raise your own error (exception) from inside a stored program: a stored procedure, stored function, trigger or event. It is typically used to reject invalid input with a clear message.

## Introduction to the MySQL SIGNAL statement
Syntax:
```sql
SIGNAL condition_value
[SET signal_information_item, 
     signal_information_item,...];
```

### condition_value
The error you want to raise. It is either:
- An **SQLSTATE value**. It must not begin with `'00'`, since that class means success rather than an error. For a generic user error use `'45000'`, meaning "unhandled user-defined exception".
- A **named condition** previously declared with `DECLARE ... CONDITION`.

### signal_information_item
An optional `SET` clause can attach one or more signal items, separated by commas. Each item has the form:
```sql
condition_information_item_name = simple_value_specification
```

## MySQL SIGNAL statement example

### Setup: the `hr` database
```sql
-- Create a sample database and switch to it
CREATE DATABASE IF NOT EXISTS hr;
USE hr;

-- Create a sample employee table
CREATE TABLE IF NOT EXISTS employees (
    id INT PRIMARY KEY,
    name VARCHAR(100),
    salary DECIMAL(10,2)
);

-- Insert some sample data
INSERT INTO employees (id, name, salary) 
VALUES
    (1, 'John Doe', 50000),
    (2, 'Jane Smith', 75000),
    (3, 'Bob Johnson', 90000);
```

### The `update_salary` procedure
It changes an employee's salary but raises an error when the employee does not exist or the new salary is negative:
```sql
DELIMITER //

CREATE PROCEDURE update_salary(
	IN p_employee_id INT,
    IN p_salary DECIMAL
)
BEGIN 
	DECLARE employee_count INT;
    
    -- check if employee exists
    SELECT COUNT(*) INTO employee_count 
    FROM employees
    WHERE id = p_employee_id;
    
    IF employee_count = 0 THEN
		SIGNAL SQLSTATE '45000'
		SET MESSAGE_TEXT = 'Employee not found';
    END IF;
    
    -- validate salary
    IF p_salary < 0 THEN
		SIGNAL SQLSTATE '45000'
		SET MESSAGE_TEXT = 'Salary cannot be negative';
    END IF;
    
    -- if every is fine, update the salary
    UPDATE employees
    SET salary = p_salary
    WHERE id = p_employee_id;    

END //

DELIMITER ;
```
How it works:
1. Declare `employee_count` and count the employees matching `p_employee_id`:
   ```sql
       DECLARE employee_count INT;
       
       -- check if employee exists
       SELECT COUNT(*) INTO employee_count 
       FROM employees
       WHERE id = p_employee_id;
   ```
2. If no employee matched, raise an error with `SIGNAL`:
   ```sql
       IF employee_count = 0 THEN
   		SIGNAL SQLSTATE '45000'
   		SET MESSAGE_TEXT = 'Employee not found';
       END IF;
   ```
3. If the salary is below zero, raise a second kind of error:
   ```sql
       IF p_salary < 0 THEN
   		SIGNAL SQLSTATE '45000'
   		SET MESSAGE_TEXT = 'Salary cannot be negative';
       END IF;
   ```
4. Otherwise (employee exists, salary not negative) perform the update:
   ```sql
       UPDATE employees
       SET salary = p_salary
       WHERE id = p_employee_id;   
   ```

### Calling the procedure
The source presents this call as producing the "employee not found" error:
```sql
CALL update_salary(1, 7000);
```
**Output (as given in the source):**
```text
ERROR 1644 (45000): Employee not found
```
> **Added note (not from source):** With the sample data above, employee `1` exists, so this exact call would actually succeed and update the salary. To see the "Employee not found" error, pass an id that is not in the table, e.g. `CALL update_salary(10, 7000);`.

Passing a negative salary:
```sql
CALL update_salary(1, -7000);
```
**Error:**
```text
ERROR 1644 (45000): Salary cannot be negative
```
Both errors use the user-defined SQLSTATE `45000`; MySQL reports them with error number 1644.

## Key takeaways
- `SIGNAL` raises error conditions within stored procedures (and other stored programs).
- Use SQLSTATE `'45000'` for generic user-defined errors and `SET MESSAGE_TEXT` to supply the message.
