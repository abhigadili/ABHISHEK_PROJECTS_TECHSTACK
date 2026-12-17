# MySQL Rename View

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-views/mysql-rename-views/ |
| **Category** | MySQL Views |
| **Sample database** | classicmodels (`productlines`, `products`, `orderdetails`) |
| **MySQL version notes** | None stated in source |

## Overview
You can rename a view either directly with `RENAME TABLE`, or indirectly by dropping it and recreating it
under a new name.

## Introduction to the RENAME TABLE statement
Views and tables live in the same namespace in MySQL, which is why `RENAME TABLE` works on views too:

```sql
RENAME TABLE original_view_name 
TO new_view_name;
```

- After `RENAME TABLE`, give the current view name.
- After `TO`, give the new name.

Limitation: `RENAME TABLE` cannot move a view into a different database; trying to do so raises an error.

### Indirect method: DROP VIEW + CREATE VIEW
1. Get the view's `CREATE VIEW` statement with `SHOW CREATE VIEW`.
2. Copy that statement and save it (for example, to a file).
3. Drop the view with `DROP VIEW`.
4. Edit the view name in the saved `CREATE VIEW` statement.
5. Run the edited `CREATE VIEW` statement.

This route also lets you move a view from one database to another.

## MySQL Rename View examples

### Example 1: Rename with RENAME TABLE
Create a demo view:

```sql
CREATE VIEW productLineSales AS
SELECT 
    productLine, 
    SUM(quantityOrdered) totalQtyOrdered
FROM
    productLines
        INNER JOIN
    products USING (productLine)
        INNER JOIN
    orderdetails USING (productCode)
GROUP BY productLine;
```

Rename it:

```sql
RENAME TABLE productLineSales 
TO productLineQtySales;
```

Confirm the rename by listing views:

```sql
SHOW FULL TABLES WHERE table_type = 'VIEW';
```

### Example 2: Rename with DROP VIEW and CREATE VIEW
Goal: rename `productLineQtySales` to `categorySales`.

Get the definition:

```sql
SHOW CREATE VIEW productLineQtySales;
```
The source shows the output as a screenshot; copy the statement from its `Create View` column.

Drop the view:

```sql
DROP VIEW productLineQtySales;
```

Run the `CREATE VIEW` statement with the new name:

```sql
CREATE VIEW categorySales AS
SELECT 
    productLine, 
    SUM(quantityOrdered) totalQtyOrdered
FROM
    productLines
        INNER JOIN
    products USING (productLine)
        INNER JOIN
    orderDetails USING (productCode)
GROUP BY productLine;
```

## Key takeaways
- `RENAME TABLE old TO new` renames a view (within the same database).
- Dropping and recreating a view is an alternative, and it can also move the view to another database.
