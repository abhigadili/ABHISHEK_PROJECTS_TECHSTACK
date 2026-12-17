# PHP MySQL Transaction

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/php-mysql/php-mysql-transaction/ |
| **Category** | PHP MySQL Tutorial |
| **Sample database** | own demo table `accounts` |
| **MySQL version notes** | None stated in source (transactions require a transactional engine such as InnoDB) |

## Overview
This tutorial shows how to run MySQL transactions from PHP with PDO so the database stays consistent.

## Introduction to PHP MySQL Transaction
A transaction groups SQL statements that must succeed or fail together. It succeeds only when every statement
succeeds; if any one fails, the database is rolled back to its earlier state so no half-done changes remain.

The classic case is a bank transfer between two accounts:
1. Check that the sender's balance covers the transfer.
2. If it does, subtract the amount from the sender.
3. Add the amount to the receiver.

If step 2 fails, step 3 must not run; if step 3 fails, step 2 must be undone. Either both balances stay as they
were, or both are updated correctly.

## MySQL transaction in PHP
- A PDO connection to a database that supports transactions starts in **auto-commit mode**: each statement runs in
  its own implicit transaction.
- Not every MySQL storage engine supports transactions: MyISAM does not, InnoDB does.

Handling a transaction in PHP:
1. Call the PDO object's `beginTransaction()` to start.
2. Put the SQL statements and the `commit()` call inside a `try` block.
3. In the `catch` block, call `rollBack()` to undo the work.

### Setting up a sample table
Create the `accounts` table:
```sql
CREATE TABLE accounts (
    id     INT AUTO_INCREMENT PRIMARY KEY,
    name   VARCHAR (50)    NOT NULL,
    amount DECIMAL (19, 4) NOT NULL
);
```
Add two accounts:
```sql
INSERT INTO accounts(name,amount)
VALUES('John',25000),
      ('Mary',95000);
```
Check the data:
```sql
SELECT * FROM accounts;
```
**Output:**
```text
+----+------+------------+
| id | name | amount     |
+----+------+------------+
|  1 | John | 25000.0000 |
|  2 | Mary | 95000.0000 |
+----+------+------------+
2 rows in set (0.00 sec)
```

## Handling transactions in PHP

### Example: transfer() function
```php
<?php
require_once 'config.php';

function transfer($conn, $sender, $receiver, $amount)
{
    try {
        $conn->beginTransaction();

        // get balance of the sender
        $sql = 'SELECT amount FROM accounts WHERE id=:sender';
        $stmt = $conn->prepare($sql);
        $stmt->execute([":sender" => $sender]);
        $availableAmount = $stmt->fetchColumn();
        $stmt->closeCursor();

        if ($availableAmount < $amount) {
            echo 'Insufficient amount to transfer';
            return $conn->rollBack();
        }

        // deduct from the sender
        $sql_deduct = 'UPDATE accounts
		               SET amount = amount - :amount
				       WHERE id = :sender';

        $stmt = $conn->prepare($sql_deduct);
        $stmt->execute([":sender" => $sender, ":amount" => $amount]);
        $stmt->closeCursor();

        // add amount to the receiver
        $sql_add = 'UPDATE accounts
                    SET amount = amount + :amount
                    WHERE id = :receiver';

        $stmt = $conn->prepare($sql_add);
        $stmt->execute([":receiver" => $receiver, ":amount" => $amount]);

        // commit the transaction
        $conn->commit();
        echo 'The amount has been transferred successfully';
    } catch (PDOException $e) {
        if($conn) {
            $conn->rollBack();
        }
        die($e);
    }
}

// connect the database
$conn = new PDO("mysql:host=$host;dbname=$dbname", $username, $password);

// transfer 30K from from account 1 to 2
transfer($conn, 1, 2, 30000); // failed

// transfer 5K from from account 1 to 2
transfer($conn, 1, 2, 5000); // success
```

How it works:
1. `transfer()` moves an amount from a sender account to a receiver account.
2. Start the transaction:
   ```php
   $conn->beginTransaction();
   ```
3. Read the sender's current balance:
   ```php
   // get balance of the sender
   $sql = 'SELECT amount FROM accounts WHERE id=:sender';
   $stmt = $conn->prepare($sql);
   $stmt->execute([":sender" => $sender]);
   $availableAmount = $stmt->fetchColumn();
   $stmt->closeCursor();
   ```
4. If the balance is too small, report it and roll back:
   ```php
   if ($availableAmount < $amount) {
       echo 'Insufficient amount to transfer';
       return $conn->rollBack();
   }
   ```
5. Subtract the amount from the sender:
   ```php
   $sql_deduct = 'UPDATE accounts
                  SET amount = amount - :amount
   	       WHERE id = :sender';

   $stmt = $conn->prepare($sql_deduct);
   $stmt->execute([":sender" => $sender, ":amount" => $amount]);
   $stmt->closeCursor();
   ```
6. Add the amount to the receiver:
   ```php
   $sql_add = 'UPDATE accounts
               SET amount = amount + :amount
               WHERE id = :receiver';

   $stmt = $conn->prepare($sql_add);
   $stmt->execute([":receiver" => $receiver, ":amount" => $amount]);
   ```
7. Make the changes permanent:
   ```php
   $conn->commit();
   ```
8. In the `catch` block, undo everything if an error occurred:
   ```php
   $conn->rollBack();
   ```

### Testing
Connect to the database:
```php
$conn = new PDO("mysql:host=$host;dbname=$dbname", $username, $password);
```
Try to move 30K from account 1 to account 2 (John only has 25,000):
```php
$obj->transfer(1, 2, 30000);
```
**Output (error):**
```text
Insufficient amount to transfer
```
Move 5K from account 1 to account 2:
```php
$obj->transfer(1, 2, 5000);
```
**Output:**
```text
The amount has been transferred successfully.
```

> **Added note (not from source):** the testing snippets call `$obj->transfer(...)` as a method, left over from an
> object-based version of the code. With the function defined above, the equivalent calls are
> `transfer($conn, 1, 2, 30000);` and `transfer($conn, 1, 2, 5000);`, exactly as at the end of the full script.

## Key takeaways
- `beginTransaction()` starts a transaction on a PDO connection.
- `commit()` saves all changes made during the transaction.
- `rollBack()` discards all changes made during the transaction.
- Use a transactional storage engine (InnoDB, not MyISAM).
