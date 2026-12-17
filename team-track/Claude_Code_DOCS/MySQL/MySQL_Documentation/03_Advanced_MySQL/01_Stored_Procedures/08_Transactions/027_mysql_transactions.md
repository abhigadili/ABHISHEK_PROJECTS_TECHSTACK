# MySQL Transactions

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-stored-procedure/mysql-transactions/ |
| **Category** | MySQL Stored Procedures › Transactions |
| **Sample database** | none (own demo database `banks` with tables `users`, `accounts`, `transactions`) |
| **MySQL version notes** | None stated in source |

## Overview
A transaction groups one or more SQL statements into a single unit of work: either all of the changes are applied, or, if something goes wrong, all of them are undone. This protects data integrity. The tutorial covers `START TRANSACTION`, `COMMIT`, `ROLLBACK`, the `autocommit` setting, and using transactions inside a stored procedure.

## Introduction to MySQL transactions
MySQL manages transactions with three statements:
- `START TRANSACTION` – begins a transaction. `BEGIN` and `BEGIN WORK` are synonyms.
- `COMMIT` – makes the transaction's changes permanent in the database.
- `ROLLBACK` – discards the transaction's changes, returning the database to the state it had before the transaction began.

### Autocommit
By default MySQL puts each SQL statement in its own implicit transaction and commits it automatically.

Turn auto-commit off (no implicit commit after each statement):
```sql
SET autocommit = OFF;
```
or
```sql
SET autocommit = 0;
```
Turn it back on:
```sql
SET autocommit = 1;
```
or
```sql
SET autocommit = ON;
```

## Basic MySQL transactions example

### 1) Setting up sample tables
Connect to the server:
```bash
mysql -u root -p
```
Create the `banks` database and a `users` table:
```sql
CREATE DATABASE banks;

USE banks;

CREATE TABLE users (
    id INT PRIMARY KEY,
    username VARCHAR(255) NOT NULL,
    email VARCHAR(255)
);
```

### 2) COMMIT example
Begin a transaction, add a user, and set the user's email:
```sql
START TRANSACTION;

INSERT INTO users (id, username) 
VALUES (1, 'john');


UPDATE users 
SET email = '[email protected]' 
WHERE id = 1;
```
Query the table in the same session:
```sql
SELECT * FROM users;
```
**Output:**
```text
+----+----------+----------------------+
| id | username | email                |
+----+----------+----------------------+
|  1 | john     | [email protected] |
+----+----------+----------------------+
1 row in set (0.00 sec)
```
- The new row is visible only in the current session. A second session querying `users` at this point sees no rows, because the transaction is not yet committed.

Commit:
```sql
COMMIT;
```
- `COMMIT` makes every change in the transaction permanent and visible to other sessions; the second session can now see the row.

### 3) ROLLBACK example
Begin a transaction:
```sql
START TRANSACTION;
```
Add another user and update their email:
```sql
INSERT INTO users (id, username) 
VALUES (2, 'jane');


UPDATE users 
SET email = '[email protected]' 
WHERE id = 2;
```
Undo it:
```sql
ROLLBACK;
```
`ROLLBACK` cancels all changes made in the transaction, restoring the state from before it began.

Check the table:
```sql
SELECT * FROM users;
```
**Output:**
```text
+----+----------+----------------------+
| id | username | email                |
+----+----------+----------------------+
|  1 | john     | [email protected] |
+----+----------+----------------------+
1 row in set (0.00 sec)
```
Jane's row is absent because the transaction was rolled back.

> **Added note (not from source):** `[email protected]` is an e-mail-obfuscation artefact of the downloaded page; the original statements used ordinary e-mail address strings.

## Using MySQL transactions in stored procedures

### 1) Setting up sample tables
The source says to switch to the `banks` database here but shows the following statement (it should be `USE banks;` since the database already exists):
```sql
CREATE DATABASE banks;
```
Create the `accounts` table holding account holders and balances:
```sql
CREATE TABLE accounts (
    account_id INT AUTO_INCREMENT  PRIMARY KEY ,
    account_holder VARCHAR(255) NOT NULL,
    balance DECIMAL(10, 2) NOT NULL
);
```
Create the `transactions` table recording movements between accounts:
```sql
CREATE TABLE transactions (
    transaction_id INT AUTO_INCREMENT PRIMARY KEY,
    account_id INT NOT NULL,
    amount DECIMAL(10, 2) NOT NULL,
    transaction_type ENUM('DEPOSIT', 'WITHDRAWAL') NOT NULL,
    FOREIGN KEY (account_id) REFERENCES accounts(account_id)
);
```
Insert two accounts:
```sql
INSERT INTO accounts (account_holder, balance) 
VALUES ('John Doe', 1000.00),
       ('Jane Doe', 500.00);
```

## Transferring money between two accounts
```sql
DELIMITER //

CREATE PROCEDURE transfer(
    IN sender_id INT,
    IN receiver_id INT,
    IN amount DECIMAL(10,2)
)
BEGIN
    DECLARE rollback_message VARCHAR(255) DEFAULT 'Transaction rolled back: Insufficient funds';
    DECLARE commit_message VARCHAR(255) DEFAULT 'Transaction committed successfully';

    -- Start the transaction
    START TRANSACTION;

    -- Attempt to debit money from account 1
    UPDATE accounts SET balance = balance - amount WHERE account_id = sender_id;

    -- Attempt to credit money to account 2
    UPDATE accounts SET balance = balance + amount WHERE account_id = receiver_id;

    -- Check if there are sufficient funds in account 1
    -- Simulate a condition where there are insufficient funds
    IF (SELECT balance FROM accounts WHERE account_id = sender_id) < 0 THEN
        -- Roll back the transaction if there are insufficient funds
        ROLLBACK;
        SIGNAL SQLSTATE '45000'
            SET MESSAGE_TEXT = rollback_message;
    ELSE
        -- Log the transactions if there are sufficient funds
        INSERT INTO transactions (account_id, amount, transaction_type) VALUES (sender_id, -amount, 'WITHDRAWAL');
        INSERT INTO transactions (account_id, amount, transaction_type) VALUES (receiver_id, amount, 'DEPOSIT');
        
        -- Commit the transaction
        COMMIT;
        SELECT commit_message AS 'Result';
    END IF;
END //

DELIMITER ;
```
Parameters:
- `sender_id` – the account the money leaves.
- `receiver_id` – the account the money goes to.
- `amount` – the sum being transferred.

How it works:
1. Begin the transaction:
   ```sql
   START TRANSACTION;
   ```
2. Debit the sender and credit the receiver (the source's prose has these directions swapped; the code subtracts from the sender and adds to the receiver):
   ```sql
   UPDATE 
     accounts 
   SET 
     balance = balance - amount 
   WHERE 
     account_id = sender_id;
     
   UPDATE 
     accounts 
   SET 
     balance = balance + amount 
   WHERE 
     account_id = receiver_id;
   ```
3. If the sender's balance has gone negative (not enough funds), roll back and raise an error:
   ```sql
   IF (SELECT balance FROM accounts WHERE account_id = sender_id) < 0 THEN
      ROLLBACK;
      
      SIGNAL SQLSTATE '45000'
               SET MESSAGE_TEXT = rollback_message;
   ```
4. Otherwise (the `ELSE` branch), log two rows in `transactions` and commit. The source's excerpt of this branch shows literal account ids, whereas the full procedure uses `sender_id` and `receiver_id`:
   ```sql
   INSERT INTO transactions (account_id, amount, transaction_type) VALUES (1, -amount, 'WITHDRAWAL');
   INSERT INTO transactions (account_id, amount, transaction_type) VALUES (2, amount, 'DEPOSIT');

   COMMIT;
   SELECT commit_message AS 'Result';
   ```

## Calling the transfer stored procedure

### Initial balances
```sql
SELECT * FROM accounts;
```
**Output:**
```text
+------------+----------------+---------+
| account_id | account_holder | balance |
+------------+----------------+---------+
|          1 | John Doe       | 1000.00 |
|          2 | Jane Doe       |  500.00 |
+------------+----------------+---------+
2 rows in set (0.00 sec)
```

### A successful transfer of 100 from account 1 to account 2
```sql
CALL transfer(1,2,100);
```
**Output:**
```text
+------------------------------------+
| Result                             |
+------------------------------------+
| Transaction committed successfully |
+------------------------------------+
1 row in set (0.01 sec)

Query OK, 0 rows affected (0.01 sec)
```
Account 1 had enough money, so the transfer was committed.

Check the balances:
```sql
SELECT 
  * 
FROM 
  accounts 
WHERE 
  account_id IN (1, 2);
```
**Output:**
```text
+------------+----------------+---------+
| account_id | account_holder | balance |
+------------+----------------+---------+
|          1 | John Doe       |  900.00 |
|          2 | Jane Doe       |  600.00 |
+------------+----------------+---------+
2 rows in set (0.00 sec)
```
Account 1 now holds 900 and account 2 holds 600, as expected.

Check the log:
```sql
SELECT * FROM transactions;
```
**Output:**
```text
+----------------+------------+---------+------------------+
| transaction_id | account_id | amount  | transaction_type |
+----------------+------------+---------+------------------+
|              1 |          1 | -100.00 | WITHDRAWAL       |
|              2 |          2 |  100.00 | DEPOSIT          |
+----------------+------------+---------+------------------+
2 rows in set (0.00 sec)
```
Two rows record the transfer.

### A failing transfer of 1000 from account 1 to account 2
```sql
CALL transfer(1,2,1000);
```
**Output:**
```text
ERROR 1644 (45000): Transaction rolled back: Insufficient funds
```
Account 1 lacks the funds, so the transaction is rolled back and both balances are restored:
```sql
SELECT * FROM accounts;
```
**Output:**
```text
+------------+----------------+---------+
| account_id | account_holder | balance |
+------------+----------------+---------+
|          1 | John Doe       |  900.00 |
|          2 | Jane Doe       |  600.00 |
+------------+----------------+---------+
2 rows in set (0.00 sec)
```

## Key takeaways
- A transaction is a set of SQL statements executed as one unit of work.
- `START TRANSACTION` begins a transaction.
- `COMMIT` saves the changes made during the transaction.
- `ROLLBACK` discards the changes and returns the database to its state before the transaction began.

## Additional explanation (not from source)
- Transactions require a transactional storage engine such as InnoDB (the default). Some statements, such as DDL (`CREATE TABLE`, `DROP TABLE`), cause an implicit commit and cannot be rolled back.
