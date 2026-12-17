# Create Multiple Triggers

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-triggers/create-multiple-triggers-for-the-same-trigger-event-and-action-time/ |
| **Category** | MySQL Triggers |
| **Sample database** | classicmodels (`products`) plus new tables `PriceLogs`, `UserChangeLogs` |
| **MySQL version notes** | Requires MySQL 5.7.2+ |

## Overview
This tutorial shows how to define more than one trigger on the same table for the same event and timing, and how to control the order in which they fire.

**Version note:** The feature applies to MySQL 5.7.2 and later; the statements here do not work on older versions. Before 5.7.2 a table could have only one trigger per event and timing (e.g. only one `BEFORE UPDATE` trigger). From 5.7.2 several such triggers are allowed and they fire one after another when the event happens.

## Syntax: ordering a trigger relative to an existing one
```sql
DELIMITER $$

CREATE TRIGGER trigger_name
{BEFORE|AFTER}{INSERT|UPDATE|DELETE} 
ON table_name FOR EACH ROW 
{FOLLOWS|PRECEDES} existing_trigger_name
BEGIN
    -- statements
END$$

DELIMITER ;
```
- `FOLLOWS` – the new trigger fires after the named existing trigger.
- `PRECEDES` – the new trigger fires before the named existing trigger.

The source includes a diagram (image) showing several triggers on one table firing in sequence.

## MySQL multiple triggers example
The example uses the `products` table of the sample database (structure shown as an image). The goal: when a product's price (`MSRP`) changes, record the old price in a separate `PriceLogs` table.

### Step 1: Create `PriceLogs`
```sql
CREATE TABLE PriceLogs (
    id INT AUTO_INCREMENT,
    productCode VARCHAR(15) NOT NULL,
    price DECIMAL(10,2) NOT NULL,
    updated_at TIMESTAMP NOT NULL 
			DEFAULT CURRENT_TIMESTAMP 
            ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    FOREIGN KEY (productCode)
        REFERENCES products (productCode)
        ON DELETE CASCADE 
        ON UPDATE CASCADE
);
```

### Step 2: First BEFORE UPDATE trigger on `products`
```sql
DELIMITER $$

CREATE TRIGGER before_products_update 
   BEFORE UPDATE ON products 
   FOR EACH ROW 
BEGIN
     IF OLD.msrp <> NEW.msrp THEN
         INSERT INTO PriceLogs(productCode,price)
         VALUES(old.productCode,old.msrp);
     END IF;
END$$

DELIMITER ;
```
When the MSRP changes, the old price is written to `PriceLogs`.

### Step 3: Check the current price of `S12_1099`
```sql
SELECT 
    productCode, 
    msrp 
FROM 
    products
WHERE 
    productCode = 'S12_1099';
```
The source shows the result as a screenshot (the product code with its current MSRP).

### Step 4: Change the price
```sql
UPDATE products
SET msrp = 200
WHERE productCode = 'S12_1099';
```

### Step 5: Inspect `PriceLogs`
```sql
SELECT * FROM PriceLogs;
```
The screenshot shows one log row for `S12_1099` holding the old price; the trigger works as intended.

### Step 6: Add a second log table for the user who made the change
You could simply add a column to `PriceLogs` to store the user, but to demonstrate multiple triggers the tutorial creates a separate table:
```sql
CREATE TABLE UserChangeLogs (
    id INT AUTO_INCREMENT,
    productCode VARCHAR(15) DEFAULT NULL,
    updatedAt TIMESTAMP NOT NULL 
	DEFAULT CURRENT_TIMESTAMP 
        ON UPDATE CURRENT_TIMESTAMP,
    updatedBy VARCHAR(30) NOT NULL,
    PRIMARY KEY (id),
    FOREIGN KEY (productCode)
        REFERENCES products (productCode)
        ON DELETE CASCADE 
        ON UPDATE CASCADE
);
```

### Step 7: Second BEFORE UPDATE trigger, ordered with FOLLOWS
This trigger fires after `before_products_update`:
```sql
DELIMITER $$

CREATE TRIGGER before_products_update_log_user
   BEFORE UPDATE ON products 
   FOR EACH ROW 
   FOLLOWS before_products_update
BEGIN
    IF OLD.msrp <> NEW.msrp THEN
	INSERT INTO 
            UserChangeLogs(productCode,updatedBy)
        VALUES
            (OLD.productCode,USER());
    END IF;
END$$

DELIMITER ;
```

### Step 8: Test
```sql
UPDATE 
    products
SET 
    msrp = 220
WHERE 
    productCode = 'S12_1099';
```
Query both log tables:
```sql
SELECT * FROM PriceLogs;
```
The screenshot shows a second `PriceLogs` row for `S12_1099` (old price 200).
```sql
SELECT * FROM UserChangeLogs;
```
The screenshot shows a row for `S12_1099` with the user account that performed the update.

Both triggers fired, in the expected order.

## Information on trigger order
`SHOW TRIGGERS` does not reveal the firing order of triggers sharing an event and timing:
```sql
SHOW TRIGGERS 
FROM classicmodels
WHERE `table` = 'products';
```
(The source shows the output as a screenshot listing the triggers on `products`, without order information.)

To see the order, query the `action_order` column of `information_schema.triggers`:
```sql
SELECT 
    trigger_name, 
    action_order
FROM
    information_schema.triggers
WHERE
    trigger_schema = 'classicmodels'
ORDER BY 
    event_object_table , 
    action_timing , 
    event_manipulation;
```
The screenshot shows each trigger with its `action_order`; `before_products_update` comes before `before_products_update_log_user`.

## Key takeaways
- From MySQL 5.7.2, a table can have multiple triggers for the same event and timing.
- Use `FOLLOWS` or `PRECEDES` to place a new trigger after or before an existing one.
- Check firing order through `information_schema.triggers.action_order`, not `SHOW TRIGGERS`.
