# MySQL CREATE VIEW

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-views/mysql-create-view/ |
| **Category** | MySQL Views |
| **Sample database** | classicmodels (`orderdetails`, `orders`, `customers`, `products`) |
| **MySQL version notes** | None stated in source |

## Overview
`CREATE VIEW` defines a new view in the database. This tutorial explains its syntax and walks through five kinds of views: a simple aggregate view, a view built on another view, a view with joins, a view with a subquery, and a view with explicit column names.

## Introduction to the MySQL CREATE VIEW statement
```sql
CREATE [OR REPLACE] VIEW [db_name.]view_name [(column_list)]
AS
  select-statement;
```
1. **View name** – written after `CREATE VIEW`. It must be unique within the database. Views and tables share a single namespace, so a view cannot have the same name as an existing table.
2. **`OR REPLACE`** – replaces the view if one with that name already exists; if not, it has no effect.
3. **Column list** – by default, view columns come from the `SELECT` list. You can name them explicitly in parentheses after the view name.
4. **`SELECT` statement** – defines the view and may read from tables or other views. An `ORDER BY` in the view's `SELECT` is allowed, but it is ignored when the query selecting from the view has its own `ORDER BY`.
- The view is created in the current database unless you qualify its name with a database name.

## MySQL CREATE VIEW examples

### 1) Creating a simple view
Based on the `orderDetails` table (structure shown as an image in the source), this view gives total sales per order:
```sql
CREATE VIEW salePerOrder AS
    SELECT 
        orderNumber, 
        SUM(quantityOrdered * priceEach) total
    FROM
        orderDetails
    GROUP by orderNumber
    ORDER BY total DESC;
```
Listing the tables of `classicmodels` now also shows the view, since views and tables share the same namespace (the source's prose calls it `salesPerOrder`; the created name is `salePerOrder`):
```sql
SHOW TABLES;
```
The source shows the result as a screenshot: the base tables plus `salePerOrder`.

To tell views from tables, use:
```sql
SHOW FULL TABLES;
```
The screenshot shows an extra `table_type` column, whose value is `VIEW` for views and `BASE TABLE` for tables.

Query total sales per order:
```sql
SELECT * FROM salePerOrder;
```
The output is shown as a screenshot: order numbers with their totals, highest first.

### 2) Creating a view based on another view
A view may be built on top of another view. `bigSalesOrder` uses `salePerOrder` to list orders whose total exceeds 60,000:
```sql
CREATE VIEW bigSalesOrder AS
    SELECT 
        orderNumber, 
        ROUND(total,2) as total
    FROM
        salePerOrder
    WHERE
        total > 60000;
```
Query it:
```sql
SELECT 
    orderNumber, 
    total
FROM
    bigSalesOrder;
```
The source shows the result as a screenshot: the orders with totals above 60,000, rounded to two decimals.

### 3) Creating a view with joins
A view over several tables joined with `INNER JOIN`:
```sql
CREATE OR REPLACE VIEW customerOrders AS
SELECT 
    orderNumber,
    customerName,
    SUM(quantityOrdered * priceEach) total
FROM
    orderDetails
INNER JOIN orders o USING (orderNumber)
INNER JOIN customers USING (customerNumber)
GROUP BY orderNumber;
```
Query it:
```sql
SELECT * FROM customerOrders 
ORDER BY total DESC;
```
The source shows a partial output screenshot: order number, customer name and order total, largest totals first.

### 4) Creating a view with a subquery
Products whose buy price is above the average buy price of all products:
```sql
CREATE VIEW aboveAvgProducts AS
    SELECT 
        productCode, 
        productName, 
        buyPrice
    FROM
        products
    WHERE
        buyPrice > (
            SELECT 
                AVG(buyPrice)
            FROM
                products)
    ORDER BY buyPrice DESC;
```
Querying it is straightforward:
```sql
SELECT * FROM aboveAvgProducts;
```
The output is shown as a screenshot: product code, name and buy price, highest price first.

### 5) Creating a view with explicit view columns
Based on `customers` and `orders`, with column names given explicitly:
```sql
CREATE VIEW customerOrderStats (
   customerName , 
   orderCount
) 
AS
    SELECT 
        customerName, 
        COUNT(orderNumber)
    FROM
        customers
            INNER JOIN
        orders USING (customerNumber)
    GROUP BY customerName;
```
Query it:
```sql
SELECT 
    customerName,
    orderCount
FROM
    customerOrderStats
ORDER BY 
	orderCount, 
    customerName;
```
The source shows the output as a screenshot: customer names with their number of orders, sorted by order count and then name.

## Key takeaways
- `CREATE [OR REPLACE] VIEW name [(columns)] AS SELECT ...` creates a view, by default in the current database.
- View names share the namespace with tables; `SHOW FULL TABLES` distinguishes them via `table_type`.
- Views can be built on tables, other views, joins and subqueries, and can declare explicit column names.
