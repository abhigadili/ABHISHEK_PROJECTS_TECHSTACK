# How to Call a Stored Procedure from a Trigger in MySQL

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-triggers/mysql-call-stored-procedure-from-trigger/ |
| **Category** | MySQL Triggers |
| **Sample database** | none (own demo table `accounts`) |
| **MySQL version notes** | None stated in source |

## Overview
A trigger can run a stored procedure with the `CALL` statement, which lets several triggers share the same procedure logic.

Restrictions: a trigger cannot call a stored procedure that has `OUT` or `INOUT` parameters, nor one that uses dynamic SQL.

## Setting up a sample table
Create `accounts`:
```sql
DROP TABLE IF EXISTS accounts;

CREATE TABLE accounts (
    accountId INT AUTO_INCREMENT,
    name VARCHAR(100) NOT NULL,
    amount DECIMAL(10 , 2 ) NOT NULL ,
    PRIMARY KEY (accountId),
    CHECK(amount >= 0) 
);
```
Insert two accounts:
```sql
INSERT INTO accounts(name, amount)
VALUES
    ('John Doe', 1000),
    ('Jane Bush', 500);
```
Query them:
```sql
SELECT * FROM accounts;
```
The source shows the result as a screenshot: account 1 John Doe with 1000.00 and account 2 Jane Bush with 500.00.

## A stored procedure that withdraws from an account
```sql
DELIMITER $$

CREATE PROCEDURE Withdraw(
    fromAccountId INT, 
    withdrawAmount DEC(10,2)
)
BEGIN
    IF withdrawAmount <= 0 THEN
        SIGNAL SQLSTATE '45000' 
            SET MESSAGE_TEXT = 'The withdrawal amount must be greater than zero';
    END IF;
    
    UPDATE accounts 
    SET amount = amount - withdrawAmount
    WHERE accountId = fromAccountId;
END$$

DELIMITER ;
```
If the amount is zero or negative, the procedure raises an error; otherwise it reduces the account's balance.

## A stored procedure that checks the withdrawal
```sql
DELIMITER $$

CREATE PROCEDURE CheckWithdrawal(
    fromAccountId INT,
    withdrawAmount DEC(10,2)
)
BEGIN
    DECLARE balance DEC(10,2);
    DECLARE withdrawableAmount DEC(10,2);
    DECLARE message VARCHAR(255);

    -- get current balance of the account
    SELECT amount 
    INTO balance
    FROM accounts
    WHERE accountId = fromAccountId;
    
    -- Set minimum balance
    SET withdrawableAmount = balance - 25;

    IF withdrawAmount > withdrawableAmount THEN
        SET message = CONCAT('Insufficient amount, the maximum withdrawable is ', withdrawableAmount);
        SIGNAL SQLSTATE '45000' 
            SET MESSAGE_TEXT = message;
    END IF;
END$$

DELIMITER ;
```
What it does:
- Reads the account's current balance.
- Computes the withdrawable amount, keeping a minimum balance of 25.
- Raises an error if the requested amount exceeds what can be withdrawn.

## A trigger that calls a stored procedure
This `BEFORE UPDATE` trigger calls `CheckWithdrawal`, passing the account id and the amount being taken out (old balance minus new balance):
```sql
DELIMITER $$

CREATE TRIGGER before_accounts_update
BEFORE UPDATE
ON accounts FOR EACH ROW
BEGIN
    CALL CheckWithdrawal (
        OLD.accountId, 
        OLD.amount - NEW.amount
    );
END$$

DELIMITER ;
```

## Testing
Withdraw 400 from account 1:
```sql
CALL withdraw(1, 400);
```
This succeeds. Check the account:
```sql
SELECT * FROM accounts
WHERE accountId = 1;
```
The source's screenshot shows that account 1 now has a balance of 600.

Try to withdraw 600 from account 1:
```sql
CALL withdraw(1, 600);
```
`Withdraw` runs an `UPDATE`, which fires `before_accounts_update`. The trigger calls `CheckWithdrawal`, which rejects the withdrawal because it would leave a balance of zero, below the minimum of 25:
```text
Error Code: 1644. Insufficient amount, the maximum withdrawable is 575.00
```

Withdraw 575 from account 1:
```sql
CALL withdraw(1, 575);
```
Verify:
```sql
SELECT * 
FROM accounts
WHERE accountId = 1;
```
The source shows the result as a screenshot: account 1 is left with the minimum balance (600 − 575 = 25.00).

## Key takeaways
- Use `CALL` inside a trigger body to run a stored procedure and reuse logic across triggers.
- The called procedure must not have `OUT`/`INOUT` parameters or use dynamic SQL.
