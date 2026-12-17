# MySQL Create Trigger

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-triggers/mysql-create-trigger/ |
| **Category** | MySQL Triggers |
| **Sample database** | none (own demo tables `items`, `item_changes`) |
| **MySQL version notes** | None stated in source |

## Overview
A trigger is a group of SQL statements that runs automatically when a given event (`INSERT`, `UPDATE` or `DELETE`) occurs on a particular table. The `CREATE TRIGGER` statement defines a new trigger and attaches it to a table.

## Introduction to the MySQL CREATE TRIGGER statement
Syntax:
```sql
CREATE TRIGGER trigger_name
{BEFORE | AFTER} {INSERT | UPDATE | DELETE}
ON table_name
FOR EACH ROW
BEGIN
    -- Trigger body (SQL statements)
END;
```
- `trigger_name` – the trigger's name.
- `BEFORE` / `AFTER` – the timing: whether the trigger runs before or after the event.
- `INSERT` / `UPDATE` / `DELETE` – the kind of operation that fires the trigger.
- `table_name` – the table the trigger is defined on.
- `FOR EACH ROW` – the trigger runs once for every row affected by the event.
- `BEGIN` ... `END` – enclose the trigger body, i.e. the statements to execute.

### OLD and NEW
The trigger body can read the column values of the row being changed. To tell the value before the event from the value after it, use the `OLD` and `NEW` prefixes. For example, when the `description` column is updated, `OLD.description` holds the previous value and `NEW.description` holds the new one.

Which prefixes are available depends on the event:

| Trigger Event | `OLD` | `NEW` |
|---|---|---|
| `INSERT` | No | Yes |
| `UPDATE` | Yes | Yes |
| `DELETE` | Yes | No |

## MySQL trigger example

### Step 1: Create the `items` table
```sql
CREATE TABLE items (
    id INT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    price DECIMAL(10, 2) NOT NULL
);
```

### Step 2: Insert a row
```sql
INSERT INTO items(id, name, price) 
VALUES (1, 'Item', 50.00);
```

### Step 3: Create the `item_changes` log table
```sql
CREATE TABLE item_changes (
    change_id INT PRIMARY KEY AUTO_INCREMENT,
    item_id INT,
    change_type VARCHAR(10),
    change_timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (item_id) REFERENCES items(id)
);
```

### Step 4: Create the trigger `update_items_trigger`
```sql
DELIMITER //

CREATE TRIGGER update_items_trigger
AFTER UPDATE
ON items
FOR EACH ROW
BEGIN
    INSERT INTO item_changes (item_id, change_type)
    VALUES (NEW.id, 'UPDATE');
END;
//

DELIMITER ;
```
- Name: `update_items_trigger`.
- Fires `AFTER UPDATE` on `items`.
- Its body writes a row to `item_changes` with the item id and the change type.
- From now on, every update of an `items` row adds a matching record to `item_changes`.

### Step 5: Update a row
```sql
UPDATE items
SET price = 60.00 
WHERE id = 1;
```

### Step 6: Inspect the log
```sql
SELECT * FROM item_changes;
```
**Output:**
```text
+-----------+---------+-------------+---------------------+
| change_id | item_id | change_type | change_timestamp    |
+-----------+---------+-------------+---------------------+
|         1 |       1 | UPDATE      | 2023-12-27 18:21:43 |
+-----------+---------+-------------+---------------------+
1 row in set (0.01 sec)
```

## Key takeaways
- `CREATE TRIGGER` creates a new trigger tied to a table, firing `BEFORE` or `AFTER` an `INSERT`, `UPDATE` or `DELETE`, once per affected row.
- Use `OLD.col` and `NEW.col` to reference column values before and after the change.
