# MySQL DROP TRIGGER

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-triggers/mysql-drop-trigger/ |
| **Category** | MySQL Triggers |
| **Sample database** | none (own demo table `billings`) |
| **MySQL version notes** | None stated in source |

## Overview
`DROP TRIGGER` removes a trigger from the database.

## Introduction to the MySQL DROP TRIGGER statement
```sql
DROP TRIGGER [IF EXISTS] [schema_name.]trigger_name;
```
- Write the trigger's name after `DROP TRIGGER`.
- Optionally prefix it with the schema the trigger belongs to; without a schema, the trigger is looked up in the current database.
- `IF EXISTS` (optional) drops the trigger only if it exists.
- Dropping a non-existent trigger without `IF EXISTS` is an error; with `IF EXISTS`, MySQL only issues a `NOTE`.
- You need the `TRIGGER` privilege on the table the trigger is attached to.
- Dropping a table automatically drops all of its triggers.

## MySQL DROP TRIGGER example

### Step 1: Create the `billings` table
```sql
CREATE TABLE billings (
    billingNo INT AUTO_INCREMENT,
    customerNo INT,
    billingDate DATE,
    amount DEC(10 , 2 ),
    PRIMARY KEY (billingNo)
);
```

### Step 2: Create a BEFORE UPDATE trigger on `billings`
```sql
DELIMITER $$
CREATE TRIGGER before_billing_update
    BEFORE UPDATE 
    ON billings FOR EACH ROW
BEGIN
    IF new.amount > old.amount * 10 THEN
        SIGNAL SQLSTATE '45000' 
            SET MESSAGE_TEXT = 'New amount cannot be 10 times greater than the current amount.';
    END IF;
END$$    
DELIMITER ;
```
- The `DELIMITER` usage is explained in the stored procedure tutorials.
- The trigger runs before every update; if the new amount exceeds ten times the current amount, it raises an error.

### Step 3: Show the triggers
```sql
SHOW TRIGGERS;
```
The source shows the result as a screenshot listing the `before_billing_update` trigger (event `UPDATE`, table `billings`, timing `BEFORE`).

### Step 4: Drop the trigger
```sql
DROP TRIGGER before_billing_update;
```

### Step 5: Verify
```sql
SHOW TRIGGERS;
```
The source's screenshot shows that the trigger is no longer listed.

## Key takeaways
- Use `DROP TRIGGER [IF EXISTS] [schema_name.]trigger_name` to delete a trigger; dropping a table also removes its triggers.
