# MySQL LAST_INSERT_ID Function

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-functions/mysql-last_insert_id/ |
| **Category** | MySQL Functions (overview and other functions) |
| **Sample database** | own demo tables `messages`, `accounts`, `phones` |
| **MySQL version notes** | None stated in source |

## Overview
`LAST_INSERT_ID()` returns the first value that was automatically generated and successfully inserted into an
`AUTO_INCREMENT` column.

## Introduction to MySQL LAST_INSERT_ID() function
Tables often use a surrogate primary key whose values MySQL generates through `AUTO_INCREMENT`:
```sql
CREATE TABLE table_name(
    id INT AUTO_INCREMENT,
    ...,
    PRIMARY KEY(id)
);
```
If an insert omits `id`, MySQL fills it with the next unique sequential integer.

Key behaviour of `LAST_INSERT_ID()`:
- It returns the first auto-generated value (type `BIGINT UNSIGNED`) that was successfully inserted.
- When a single `INSERT` adds several rows, it returns the value generated for the **first** of them.
- If an insert fails, the value it returns does not change.
- It is maintained per client connection: each client sees only the IDs it generated itself, so different
  clients never get each other's IDs.

## MySQL LAST_INSERT_ID function examples

### Example 1: Inserting one row
Create a `messages` table with an auto-generated primary key:
```sql
CREATE TABLE messages(
    id INT AUTO_INCREMENT PRIMARY KEY,
    description VARCHAR(250) NOT NULL
);
```
Insert a row:
```sql
INSERT INTO messages(description)
VALUES('MySQL last_insert_id');
```
Read the generated id:
```sql
SELECT LAST_INSERT_ID();
```
**Output:** shown as a screenshot in the source (the id generated for the new row).

Now try an insert that fails, with `NULL` in a `NOT NULL` column:
```sql
INSERT INTO messages(description) 
VALUES(NULL);
```
MySQL rejects it:
```text
Error Code: 1048. Column 'description' cannot be null
```
Check again:
```sql
SELECT LAST_INSERT_ID();
```
**Output:** shown as a screenshot; the value is the same as before, because the failed insert did not change it.

### Example 2: Inserting multiple rows
Insert three rows with one statement:
```sql
INSERT INTO messages(description) 
VALUES
    ('Insert multiple rows'), 
    ('LAST_INSERT_ID() example'), 
    ('MySQL AUTO_INCREMENT');
```
View the table:
```sql
SELECT * FROM messages;
```
**Output:** shown as a screenshot (the original row plus the three new rows).

Get the last insert id:
```sql
SELECT LAST_INSERT_ID();
```
**Output:** shown as a screenshot. It shows the id of the first of the three new rows, not the last one.

### Example 3: Using LAST_INSERT_ID() in a stored procedure
Create two test tables:
```sql
CREATE TABLE accounts (
    account_id INT AUTO_INCREMENT PRIMARY KEY,
    first_name VARCHAR(255) NOT NULL,
    last_name VARCHAR(255) NOT NULL
);

CREATE TABLE phones (
    phone_id INT AUTO_INCREMENT,
    account_id INT NOT NULL,
    phone VARCHAR(25) NOT NULL,
    description VARCHAR(255) NOT NULL,
    PRIMARY KEY (phone_id , account_id),
    FOREIGN KEY (account_id)
        REFERENCES accounts (account_id)
);
```
Create a procedure that adds an account together with a phone number:
```sql
DELIMITER $$

CREATE PROCEDURE CreateAccount(
    fname VARCHAR(255), 
    lname VARCHAR(255),
    phone VARCHAR(25),
    description VARCHAR(255)
)
BEGIN
    DECLARE l_account_id INT DEFAULT 0;
    
    START TRANSACTION;
    -- Insert account data
    INSERT INTO accounts(first_name, last_name)
    VALUES(fname, lname);
    
    -- get account id
    SET l_account_id = LAST_INSERT_ID();
    
    -- insert phone for the account
    IF l_account_id > 0 THEN
	INSERT INTO phones(account_id, phone, description)
        VALUES(l_account_id,phone,description);
        -- commit
        COMMIT;
     ELSE
	ROLLBACK;
    END IF;
END$$

DELIMITER ;
```
- The procedure inserts the account, reads the new `account_id` through `LAST_INSERT_ID()`, and uses it to insert
  the phone row.
- Both inserts run inside a transaction because a phone row must never exist without its account row.

Call it:
```sql
CALL CreateAccount(
    'John',
    'Doe',
    '(408)-456-4567',
    'Emergency Contact'
);
```
Check both tables:
```sql
SELECT * FROM accounts;
```
```sql
SELECT * FROM phones;
```
**Output:** both shown as screenshots; the new account (John Doe) and its linked phone row were created as
expected.

Finally, try to create an account with a `NULL` last name:
```sql
CALL CreateAccount(
   'Jane', 
    null ,
    '(408)-456-1111',
    'Emergency Contact');
```
MySQL raises an error:
```text
Error Code: 1048. Column 'last_name' cannot be null
```

## Key takeaways
- `LAST_INSERT_ID()` returns the first auto-generated `AUTO_INCREMENT` value successfully inserted.
- With multi-row inserts it reports the first row's id; failed inserts leave it unchanged.
- It is per-connection, so concurrent clients each get their own ids.
