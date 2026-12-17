# MySQL Delimiter

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-stored-procedure/mysql-delimiter/ |
| **Category** | MySQL Stored Procedures › Basic MySQL Stored procedures |
| **Sample database** | classicmodels (`products`, `customers`); own demo table `persons` |
| **MySQL version notes** | None stated in source |

## Overview
This tutorial explains the `DELIMITER` command, which changes the character sequence that the MySQL client uses
to mark the end of a statement, and why you need it when defining stored procedures.

## Why the delimiter matters
Normally, statements are separated by a semicolon:

```sql
SELECT * FROM products;

SELECT * FROM customers;
```
Client programs such as MySQL Workbench or `mysql` split the input at each `;` and send each statement
separately.

A stored procedure body, however, itself contains several statements ending in `;`. If you type a procedure
definition into a client with the default delimiter, the client would split it at the first `;` and treat it as
several statements instead of one. The fix is to change the delimiter temporarily so the whole procedure is sent
to the server as a single statement.

## The DELIMITER command
```sql
DELIMITER delimiter_character
```
- The delimiter can be one character or several, e.g. `//` or `$$`.
- Do not use the backslash (`\`), because it is MySQL's escape character. The escape character lets you put
  special characters in strings without causing syntax errors, for example a single quote:
  `SELECT 'It\'s a sunny day';`

### Example 1: Change the delimiter to `//`
```sql
DELIMITER //
```

### Example 2: End statements with the new delimiter
```sql
DELIMITER //

SELECT * FROM customers //

SELECT * FROM products //
```

### Example 3: Restore the default
```sql
DELIMITER ;
```

## Utilizing MySQL DELIMITER for stored procedures
To compile a whole stored procedure as one compound statement, switch the delimiter from `;` to something else
such as `$$` or `//` first.

### Example 4: A procedure defined with `$$`
```sql
DELIMITER $$

CREATE PROCEDURE CreatePersonTable()
BEGIN
    -- drop persons table 
    DROP TABLE IF EXISTS persons;
    
    -- create persons table
    CREATE TABLE persons(
        id INT AUTO_INCREMENT PRIMARY KEY,
        first_name VARCHAR(255) NOT NULL,
        last_name VARCHAR(255) NOT NULL
    );
    
    -- insert data into the persons table
    INSERT INTO persons(first_name, last_name)
    VALUES('John','Doe'),
		  ('Jane','Doe');
	
    -- retrieve data from the persons table
    SELECT id, first_name, last_name 
    FROM persons;
END $$

DELIMITER ;
```
(The `CREATE PROCEDURE` syntax itself is explained in the next tutorial.)

How it works:
1. The delimiter is changed to `$$`.
2. Inside the procedure body, statements still end with `;`, while `$$` after `END` ends the whole procedure
   definition.
3. The delimiter is set back to `;`.

## Key takeaways
- Use `DELIMITER` to replace the default `;` delimiter with another one (such as `$$` or `//`) while defining stored
  programs, and switch back to `;` afterwards.

## Additional explanation (not from source)
- `DELIMITER` is a command of the client (mysql, Workbench), not an SQL statement understood by the server; APIs
  and connectors that send one statement at a time do not need it.
