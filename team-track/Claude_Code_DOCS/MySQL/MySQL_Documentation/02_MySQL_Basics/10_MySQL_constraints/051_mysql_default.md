# MySQL DEFAULT

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-basics/mysql-default/ |
| **Category** | MySQL Basics › MySQL constraints |
| **Sample database** | none (own demo table `cart_items`) |
| **MySQL version notes** | None stated in source |

## Overview
The `DEFAULT` constraint assigns a default value to a column, which MySQL uses whenever an `INSERT` or `UPDATE`
does not supply a value for it.

## Introduction to the DEFAULT constraint

```sql
column_name data_type DEFAULT default_value;
```

- Write `DEFAULT` followed by the value; the value's type matches the column's data type.
- According to the source, `default_value` must be a literal constant such as a number or string, not a function
  or expression. The exception is `CURRENT_TIMESTAMP`, which is allowed for `TIMESTAMP` and `DATETIME` columns.
- A column without `NOT NULL` implicitly defaults to `NULL`.
- If a statement leaves out a column that has a default, the default value is used.
- Defaults are normally set at table creation, but can be added to or removed from existing columns later.

## DEFAULT constraint example

### Example 1: A default sales tax
```sql
CREATE TABLE cart_items 
(
    item_id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    quantity INT NOT NULL,
    price DEC(5,2) NOT NULL,
    sales_tax DEC(5,2) NOT NULL DEFAULT 0.1,
    CHECK(quantity > 0),
    CHECK(sales_tax >= 0) 
);
```

`sales_tax` defaults to 0.1 (10%). (The source says the table has four columns, but the definition has five.)

```sql
DESC cart_items;
```

**Output:**
```text
+-----------+--------------+------+-----+---------+----------------+
| Field     | Type         | Null | Key | Default | Extra          |
+-----------+--------------+------+-----+---------+----------------+
| item_id   | int          | NO   | PRI | NULL    | auto_increment |
| name      | varchar(255) | NO   |     | NULL    |                |
| quantity  | int          | NO   |     | NULL    |                |
| price     | decimal(5,2) | NO   |     | NULL    |                |
| sales_tax | decimal(5,2) | NO   |     | 0.10    |                |
+-----------+--------------+------+-----+---------+----------------+
5 rows in set (0.01 sec)
```

Insert an item without giving `sales_tax`:

```sql
INSERT INTO cart_items(name, quantity, price)
VALUES('Keyboard', 1, 50);
```

```sql
SELECT * FROM cart_items;
```

**Output:**
```text
+---------+----------+----------+-------+-----------+
| item_id | name     | quantity | price | sales_tax |
+---------+----------+----------+-------+-----------+
|       1 | Keyboard |        1 | 50.00 |      0.10 |
+---------+----------+----------+-------+-----------+
1 row in set (0.00 sec)
```

The default 0.10 was used.

### Example 2: Using the DEFAULT keyword explicitly
```sql
INSERT INTO cart_items(name, quantity, price, sales_tax)
VALUES('Battery',4, 0.25 , DEFAULT);
```

```sql
SELECT * FROM cart_items;
```

**Output:**
```text
+---------+----------+----------+-------+-----------+
| item_id | name     | quantity | price | sales_tax |
+---------+----------+----------+-------+-----------+
|       1 | Keyboard |        1 | 50.00 |      0.10 |
|       2 | Battery  |        4 |  0.25 |      0.10 |
+---------+----------+----------+-------+-----------+
2 rows in set (0.01 sec)
```

## Adding a DEFAULT constraint to a column

```sql
ALTER TABLE table_name
ALTER COLUMN column_name SET DEFAULT default_value;
```

### Example 3: Default quantity of 1
```sql
ALTER TABLE cart_items
ALTER COLUMN quantity SET DEFAULT 1;
```

```sql
DESC cart_items;
```

**Output:**
```text
+-----------+--------------+------+-----+---------+----------------+
| Field     | Type         | Null | Key | Default | Extra          |
+-----------+--------------+------+-----+---------+----------------+
| item_id   | int          | NO   | PRI | NULL    | auto_increment |
| name      | varchar(255) | NO   |     | NULL    |                |
| quantity  | int          | NO   |     | 1       |                |
| price     | decimal(5,2) | NO   |     | NULL    |                |
| sales_tax | decimal(5,2) | NO   |     | 0.10    |                |
+-----------+--------------+------+-----+---------+----------------+
5 rows in set (0.00 sec)
```

Insert a row without a quantity:

```sql
INSERT INTO cart_items(name, price, sales_tax)
VALUES('Maintenance services',25.99, 0)
```

```sql
SELECT * FROM cart_items;
```

**Output:**
```text
+---------+----------------------+----------+-------+-----------+
| item_id | name                 | quantity | price | sales_tax |
+---------+----------------------+----------+-------+-----------+
|       1 | Keyboard             |        1 | 50.00 |      0.10 |
|       2 | Battery              |        4 |  0.25 |      0.10 |
|       3 | Maintenance services |        1 | 25.99 |      0.00 |
+---------+----------------------+----------+-------+-----------+
3 rows in set (0.00 sec)    
```

`quantity` took the default value 1.

## Removing a DEFAULT constraint from a column

```sql
ALTER TABLE table_name
ALTER column_name DROP DEFAULT;
```

### Example 4: Dropping the default on `quantity`
```sql
ALTER TABLE cart_items
ALTER COLUMN quantity DROP DEFAULT;
```

```sql
DESC cart_items;
```

**Output:**
```text
+-----------+--------------+------+-----+---------+----------------+
| Field     | Type         | Null | Key | Default | Extra          |
+-----------+--------------+------+-----+---------+----------------+
| item_id   | int          | NO   | PRI | NULL    | auto_increment |
| name      | varchar(255) | NO   |     | NULL    |                |
| quantity  | int          | NO   |     | NULL    |                |
| price     | decimal(5,2) | NO   |     | NULL    |                |
| sales_tax | decimal(5,2) | NO   |     | 0.10    |                |
+-----------+--------------+------+-----+---------+----------------+
5 rows in set (0.00 sec)
```

## Key takeaways
- `DEFAULT` sets the value a column gets when none is supplied.
- Declare it with `DEFAULT default_value`.
- Add one to an existing column with `ALTER TABLE ... ALTER COLUMN ... SET DEFAULT`.
- Remove one with `ALTER TABLE ... ALTER COLUMN ... DROP DEFAULT`.

## Additional explanation (not from source)
- Since MySQL 8.0.13, defaults can also be expressions written in parentheses, e.g. `DEFAULT (UUID())`; the
  literal-only rule in the source describes the classic behaviour.
