# MySQL Views

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-views/ |
| **Category** | MySQL Views |
| **Sample database** | classicmodels (`customers`, `payments`, `employees`) |
| **MySQL version notes** | None stated in source |

## Overview
This hub page introduces MySQL views: what a view is, how to create and query a simple one, the benefits views bring, and the list of view tutorials in this section.

## Introduction to MySQL Views
The page starts from two sample-database tables, `customers` and `payments` (shown as a diagram image). The following inner join returns each customer's payments:
```sql
SELECT 
    customerName, 
    checkNumber, 
    paymentDate, 
    amount
FROM
    customers
INNER JOIN
    payments USING (customerNumber);
```
The source shows the output only as a screenshot: rows of customer name, check number, payment date and amount.

To get the same data later you would have to run the query again. You could save it in a `.txt` or `.sql` file and open it in MySQL Workbench or another client, but a better approach is to save the query **in the database server** under a name. Such a named query is a **database view** (or simply a **view**).

**Definition:** a view is a named query stored in the database catalog.

### Creating and querying a view
`CREATE VIEW` creates a view. This one, `customerPayments`, is based on the query above:
```sql
CREATE VIEW customerPayments
AS 
SELECT 
    customerName, 
    checkNumber, 
    paymentDate, 
    amount
FROM
    customers
INNER JOIN
    payments USING (customerNumber);
```
Once created and stored, the view can be used like a table:
```sql
SELECT * FROM customerPayments;
```
The query is now much shorter.

### Views as virtual tables
- A view holds no data of its own. Selecting from it makes MySQL run the view's underlying query and return that result, which is why a view is sometimes called a *virtual table*.
- A view can be based on a `SELECT` that reads from one or several tables (the source illustrates a view combining columns from multiple tables with an image).
- MySQL even permits a view that references no table at all, though such views are uncommon.

Example of a table-less view, `daysofweek`:
```sql
CREATE VIEW daysofweek (day) AS
    SELECT 'Mon' 
    UNION 
    SELECT 'Tue'
    UNION 
    SELECT 'Web'
    UNION 
    SELECT 'Thu'
    UNION 
    SELECT 'Fri'
    UNION 
    SELECT 'Sat'
    UNION 
    SELECT 'Sun';
```
(`'Web'` is a typo in the source for `'Wed'`; the code is kept as published.)

Query it:
```sql
SELECT * FROM daysofweek;
```
The source shows the output as a screenshot: one `day` column with seven rows, one per day value.

## Advantages of MySQL Views

### 1) Simplify complex queries
Build a view on a frequently used complex query, then reach it with a simple `SELECT` instead of retyping the full query.

### 2) Keep business logic consistent
If the same formula or complex business rule appears in many queries, put it in a view so the calculation is defined once and its complexity is hidden.

### 3) Add an extra security layer
Tables may contain sensitive data such as personal or banking details. Combining views with privileges lets you expose only what each user needs. For example, `employees` might hold SSNs and addresses meant only for HR; for the General Administration (GA) department you can create a view with just first name, last name and gender, and grant GA users access to that view rather than the whole `employees` table.

### 4) Enable backward compatibility
In legacy systems, suppose a big table is normalized into several smaller tables, and existing applications still refer to the old table. You can create a view with the old table's name, built on the new tables, so applications keep working as if the table still existed.
- A view and a table cannot share a name, so you must drop the original table before creating the view with that name.

## Managing views in MySQL – tutorials in this section
1. **Create views** ([001_mysql_create_view.md](001_mysql_create_view.md)) – using `CREATE VIEW` to create a view.
2. **Understand view processing algorithms** – how MySQL processes a view.
3. **Create updatable views** – how to make views that accept data changes.
4. **Create views with a `WITH CHECK OPTION`** – keeping views consistent with the `WITH CHECK OPTION` clause.
5. **`LOCAL & CASCADED` and `WITH CHECK OPTION`** – controlling the scope of the check.
6. **Show views** – ways to find the views in a database.
7. **Show create view** – displaying the statement that created a view.
8. **Rename views** – giving a view a new name.
9. **Drop views** – removing one or more views.

## Key takeaways
- A view is a named query stored in the database; it stores no data and is evaluated when queried.
- Views simplify queries, centralize business logic, restrict data exposure and help with backward compatibility.
