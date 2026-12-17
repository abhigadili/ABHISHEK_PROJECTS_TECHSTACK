# MySQL ALTER VIEW

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-views/mysql-alter-view/ |
| **Category** | MySQL Views |
| **Sample database** | classicmodels (`orders`, `orderdetails`) |
| **MySQL version notes** | None stated in source |

## Overview
`ALTER VIEW` changes the definition of a view that already exists. The tutorial shows it both as a SQL
statement and through MySQL Workbench's GUI.

## Introduction to MySQL ALTER VIEW statement
The syntax mirrors `CREATE VIEW`:

```sql
ALTER
    [ALGORITHM = {UNDEFINED | MERGE | TEMPTABLE}]
    VIEW view_name [(column_list)]
    AS select_statement;
```

## MySQL ALTER VIEW examples
The examples use the `orders` and `orderdetails` tables (shown as a diagram in the source).

### Example 1: ALTER VIEW with SQL
Create a view joining the two tables:

```sql
CREATE VIEW salesOrders AS
    SELECT 
        orderNumber, 
        productCode,
        quantityOrdered, 
        priceEach, 
        status
    FROM
        orders
    INNER JOIN
        orderDetails USING (orderNumber);
```

Inspect its definition:

```sql
SHOW CREATE VIEW salesorders;
```
The source shows the result as a screenshot; the stored definition uses `ALGORITHM=UNDEFINED`.

Change the algorithm from `UNDEFINED` to `MERGE` and add the `customerNumber` column:

```sql
ALTER 
    ALGORITHM=MERGE
VIEW salesOrders AS
    SELECT 
        orderNumber, 
        customerNumber,
        productCode,
        quantityOrdered, 
        priceEach, 
        status
    FROM
        orders
    INNER JOIN
        orderDetails USING (orderNumber);    
```

Check the result again:

```sql
SHOW CREATE VIEW salesorders;
```
The screenshot in the source shows the updated definition with `ALGORITHM=MERGE` and the new
`customerNumber` column.

### Example 2: ALTER VIEW using MySQL Workbench
Workbench is convenient because it shows you the complete view definition before you edit it.

1. In the navigator, expand **Views**, right-click the view to change and choose **Alter View…**.
   Workbench opens an editor with the view's DDL.
2. Edit the DDL and click **Apply** (or **Revert** to discard your edits). A confirmation window appears.
3. Click **Apply** in that window to run the change. Note that Workbench generates a
   `CREATE OR REPLACE VIEW` statement rather than `ALTER VIEW`.
4. Click **Finish** to close the window.

Each step is illustrated with a screenshot in the source.

## Key takeaways
- `ALTER VIEW` modifies an existing view's definition, including its algorithm and column list.
- MySQL Workbench offers a GUI for the same task and applies it with `CREATE OR REPLACE VIEW`.
