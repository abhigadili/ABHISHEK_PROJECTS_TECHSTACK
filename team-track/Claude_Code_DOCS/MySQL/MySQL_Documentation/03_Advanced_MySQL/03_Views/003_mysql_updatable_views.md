# Create MySQL Updatable Views

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-views/mysql-updatable-views/ |
| **Category** | MySQL Views |
| **Sample database** | classicmodels (`offices`); own demo table `items` |
| **MySQL version notes** | None stated in source |

## Overview
This tutorial shows how to build a view that can be written to, and how changes made through the view
end up in the underlying (base) table.

## Introduction to MySQL updatable views
A MySQL view is not read-only by nature. If it is updatable you can run `INSERT` or `UPDATE` against it to
add or change rows in the base table, and `DELETE` to remove rows from the base table.

For a view to be updatable, its defining `SELECT` must **not** contain:

- Aggregate functions such as `MIN`, `MAX`, `SUM`, `AVG` and `COUNT`.
- `DISTINCT`.
- A `GROUP BY` clause.
- A `HAVING` clause.
- `UNION` or `UNION ALL`.
- A left join or outer join.
- A subquery in the `SELECT` list or `WHERE` clause that refers to a table in the `FROM` clause.
- A reference to a non-updatable view in the `FROM` clause.
- Literal values.
- More than one reference to the same column of the base table.

Additional rules:

- A view created with the `TEMPTABLE` algorithm is never updatable.
- A view built on several tables joined with an **inner join** can still be updatable.

## MySQL updatable view example

### Example 1: Create the `officeInfo` view
The view exposes three columns of `offices`: `officeCode`, `phone` and `city`.

```sql
CREATE VIEW officeInfo
 AS 
   SELECT officeCode, phone, city
   FROM offices;
```

### Example 2: Query the view
```sql
SELECT * FROM officeInfo;
```
The source shows the result as a screenshot: a list of offices with their code, phone and city.

### Example 3: Update the base table through the view
Change the phone number of office `4` via the view:

```sql
UPDATE officeInfo 
SET 
    phone = '+33 14 723 5555'
WHERE
    officeCode = 4;
```

### Example 4: Verify the change
```sql
SELECT 
    *
FROM
    officeInfo
WHERE
    officeCode = 4;
```
The source's screenshot shows office `4` now carrying the new phone number `+33 14 723 5555`.

## Checking updatable view information
The `information_schema.views` table has an `is_updatable` column that tells you whether each view can be
written to. This query lists every view in `classicmodels` together with that flag:

```sql
SELECT 
    table_name, 
    is_updatable
FROM
    information_schema.views
WHERE
    table_schema = 'classicmodels';
```
The source shows the output as a screenshot (view names with `YES`/`NO` in `is_updatable`).

## Removing rows through the view

### Example 5: Set up the `items` table and `LuxuryItems` view
Create a table, insert three rows, and define a view that returns items priced above 700:

```sql
-- create a new table named items
CREATE TABLE items (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    price DECIMAL(11 , 2 ) NOT NULL
);

-- insert data into the items table
INSERT INTO items(name,price) 
VALUES('Laptop',700.56),('Desktop',699.99),('iPad',700.50) ;

-- create a view based on items table
CREATE VIEW LuxuryItems AS
    SELECT 
        *
    FROM
        items
    WHERE
        price > 700;
-- query data from the LuxuryItems view
SELECT 
    *
FROM
    LuxuryItems;
```
The screenshot in the source shows the two items above 700 (Laptop and iPad).

### Example 6: Delete through the view
```sql
DELETE FROM LuxuryItems 
WHERE id = 3;
```
MySQL reports that 1 row was affected.

### Example 7: Check the view and the base table
```sql
SELECT 
    *
FROM
    LuxuryItems;
```
The view (screenshot in source) now returns only the remaining luxury item.

```sql
SELECT 
    *
FROM
    items;
```
The base table (screenshot in source) no longer contains the row with id 3, proving that the `DELETE`
issued against the view removed the row from `items`.

## Key takeaways
- A view is updatable when its `SELECT` avoids aggregates, `DISTINCT`, `GROUP BY`, `HAVING`, `UNION`,
  outer joins, certain subqueries, literals, and similar constructs.
- `INSERT`, `UPDATE` and `DELETE` on an updatable view modify the underlying table.
- `information_schema.views.is_updatable` shows which views are updatable.

## Additional explanation (not from source)
- Deleting through a view can only affect rows the view can "see": a `DELETE FROM LuxuryItems WHERE id = 2`
  would affect no rows, because item 2 (price 699.99) is filtered out by the view.
