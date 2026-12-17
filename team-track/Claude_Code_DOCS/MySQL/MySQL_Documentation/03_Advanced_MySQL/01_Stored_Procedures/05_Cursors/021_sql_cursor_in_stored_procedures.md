# MySQL Cursor

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-stored-procedure/sql-cursor-in-stored-procedures/ |
| **Category** | MySQL Stored Procedures › Cursors |
| **Sample database** | classicmodels (`employees`) |
| **MySQL version notes** | None stated in source |

## Overview
A MySQL cursor is a database object that walks through the rows returned by a `SELECT` statement. Cursors are used in stored procedures, triggers and functions when each row of a query result has to be handled individually, one after another.

## Introduction to MySQL cursor
Overall pattern:
```sql
-- declare a cursor
DECLARE cursor_name CURSOR FOR 
SELECT column1, column2 
FROM your_table 
WHERE your_condition;

-- open the cursor
OPEN cursor_name;

FETCH cursor_name INTO variable1, variable2;
-- process the data


-- close the cursor
CLOSE cursor_name;
```

### Step 1: DECLARE the cursor
```sql
DECLARE cursor_name CURSOR FOR 
SELECT column1, column2 
FROM your_table 
WHERE your_condition;
```
- The cursor must be declared after all variable declarations; declaring it earlier produces an error.
- A cursor is always tied to a `SELECT` statement.

### Step 2: OPEN the cursor
```sql
OPEN cursor_name;
```
`OPEN` builds the cursor's result set, so it has to run before any rows are fetched.

### Step 3: FETCH rows
```sql
FETCH cursor_name INTO variable1, variable2;
```
`FETCH` reads the row the cursor currently points at into the variables and moves the cursor to the following row. Check whether a row was actually available before using the fetched values.

### Step 4: CLOSE the cursor
```sql
CLOSE cursor_name;
```
`CLOSE` deactivates the cursor and frees its memory. Closing a cursor once you no longer need it is good practice.

### The NOT FOUND handler
- You also need a `NOT FOUND` handler. Every `FETCH` tries to read the next row; once the end of the result set is reached no data can be read and a condition is raised, which the handler deals with.
```sql
DECLARE CONTINUE HANDLER FOR NOT FOUND SET finished = 1;
```
- `finished` is a flag variable signalling that the cursor has run past the last row.
- The handler declaration must come after the variable and cursor declarations in the procedure.

The source includes a diagram (image) of the cursor life cycle: declare → open → fetch (repeat while rows remain) → close.

## MySQL Cursor Example
The goal is a stored procedure that builds an e-mail list of every employee in the `employees` table of the sample database (the table structure is shown as an image in the source). It iterates over all rows with a cursor and concatenates the e-mails into a single string:
```sql
DELIMITER $$

CREATE PROCEDURE create_email_list (
	INOUT email_list TEXT
)
BEGIN
	DECLARE done BOOL DEFAULT false;
	DECLARE email_address VARCHAR(100) DEFAULT "";
    
	-- declare cursor for employee email
	DECLARE cur CURSOR FOR SELECT email FROM employees;

	-- declare NOT FOUND handler
	DECLARE CONTINUE HANDLER 
        FOR NOT FOUND SET done = true;
	
    -- open the cursor
	OPEN cur;
	
    SET email_list = '';
	
    process_email: LOOP
		
        FETCH cur INTO email_address;
        
		IF done = true THEN 
			LEAVE process_email;
		END IF;
		
        -- concatenate the email into the emailList
		SET email_list = CONCAT(email_address,";",email_list);
	END LOOP;
    
    -- close the cursor
	CLOSE cur;

END$$

DELIMITER ;
```
How it works:
1. Declare `done` (initially `false`) and `email_address` (initially empty):
   ```sql
   DECLARE done BOOL DEFAULT false;
   DECLARE email_address VARCHAR(100) DEFAULT "";
   ```
2. Declare a cursor that reads the `email` column of `employees`:
   ```sql
   DEClARE cur CURSOR FOR SELECT email FROM employees;
   ```
3. Open it:
   ```sql
   OPEN cur;
   ```
4. Loop, fetching each email and prepending it (with a `;` separator) to `email_list`; leave the loop once `done` becomes true:
   ```sql
   process_email: LOOP
   		
           FETCH cur INTO email_address;
           
   		IF done = true THEN 
   			LEAVE process_email;
   		END IF;
   		
           -- concatenate the email into the emailList
   		SET email_list = CONCAT(email_address,";",email_list);
   	END LOOP;
   ```
5. Close the cursor. The source's step snippet reads `CLOSE email_cursor;`, but the cursor in the procedure is named `cur`, so the correct statement (as in the full procedure) is:
   ```sql
   CLOSE cur;
   ```

### Testing the procedure
```sql
CALL create_email_list(@email_list); 
SELECT @email_list\G
```
**Output:**
```text
*************************** 1. row ***************************
@email_list: mgerard@classicmodelcars.com;ykato@classicmodelcars.com;mnishi@classicmodelcars.com;tking@classicmodelcars.com;pmarsh@classicmodelcars.com;afixter@classicmodelcars.com;bjones@classicmodelcars.com;lbott@classicmodelcars.com;pcastillo@classicmodelcars.com;ghernande@classicmodelcars.com;lbondur@classicmodelcars.com;gvanauf@classicmodelcars.com;ftseng@classicmodelcars.com;spatterson@classicmodelcars.com;jfirrelli@classicmodelcars.com;lthompson@classicmodelcars.com;ljennings@classicmodelcars.com;abow@classicmodelcars.com;gbondur@classicmodelcars.com;wpatterson@classicmodelcars.com;jfirrelli@classicmodelcars.com;mpatterso@classicmodelcars.com;dmurphy@classicmodelcars.com;
1 row in set (0.00 sec)
```
Because each new e-mail is placed in front of the existing list, the addresses appear in reverse order of fetching. (The source text calls the procedure `createEmailList` in prose; the actual name is `create_email_list`.)

## Key takeaways
- Use a MySQL cursor to process a result set one row at a time.
- Order of declarations: variables → cursor → handler; then `OPEN`, `FETCH` in a loop, `CLOSE`.
