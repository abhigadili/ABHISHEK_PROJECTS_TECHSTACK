# MySQL DROP VIEW

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-views/mysql-drop-view/ |
| **Category** | MySQL Views |
| **Sample database** | classicmodels (`customers`, `payments`, `employees`, `offices`, `products`, `productlines`) |
| **MySQL version notes** | Behaviour with non-existent views differs in MySQL 5.7 and earlier (see below) |

## Overview
`DROP VIEW` removes one or more views from a database entirely.

## Introduction to the MySQL DROP VIEW statement
Dropping a single view:

```sql
DROP VIEW [IF EXISTS] view_name;
```

- Write the view's name after `DROP VIEW`.
- `IF EXISTS` is optional; with it, the view is removed only if it is present and no error is raised
  otherwise.

Dropping several views at once — give a comma-separated list:

```sql
DROP VIEW [IF EXISTS] view_name1 [,view_name2]...;
```

Behaviour when the list includes a view that does not exist:

- Without `IF EXISTS`, the whole statement fails and **no** view is removed.
- With `IF EXISTS`, MySQL records a `NOTE` for each missing view instead of failing.

**Version note:** In MySQL 5.7 and earlier, `DROP VIEW` reports an error for any missing view but still
drops the views that do exist.

## MySQL DROP VIEW statement examples

### Example 1: Drop a single view
The view is built from `customers` and `payments` (the source shows their relationship as a diagram).

```sql
CREATE VIEW customerPayments 
AS
    SELECT 
        customerName, 
        SUM(amount) payment
    FROM
        customers
    INNER JOIN payments 
        USING (customerNumber)
    GROUP BY 
        customerName;
```

Drop it:

```sql
DROP VIEW IF EXISTS customerPayments;
```

### Example 2: Drop multiple views
Create a view on `employees` and `offices` (diagram shown in the source):

```sql
CREATE VIEW employeeOffices AS
    SELECT 
        firstName, lastName, addressLine1, city
    FROM
        employees
            INNER JOIN
        offices USING (officeCode);
```

Try to drop `employeeOffices` together with a view `eOffices` that does not exist:

```sql
DROP VIEW employeeOffices, eOffices;
```
**Output:**
```text
Error Code: 1051. Unknown table 'classicmodels.eoffices'
```

Now with `IF EXISTS`:

```sql
DROP VIEW IF EXISTS employeeOffices, eOffices;
```
**Output:**
```text
1 warning(s): 1051 Unknown table 'classicmodels.eoffices'
```
MySQL only issues a warning. According to the source, the `employeeOffices` view remains intact after
this step.

> **Added note (not from source):** in MySQL 8.0, `DROP VIEW IF EXISTS` normally does drop the views that
> exist and only warns about the missing ones, so `employeeOffices` would usually be gone at this point. The
> following step in the source assumes it still exists; if it doesn't, recreate it before continuing.

Create another view on `products` and `productLines` (diagram shown in the source):

```sql
CREATE VIEW productCatalogs AS
    SELECT 
        productLine, productName, msrp
    FROM
        products
            INNER JOIN
        productLines USING (productLine);
```

Drop both existing views in one statement:

```sql
DROP VIEW employeeOffices, productCatalogs;
```
Both views are removed.

## Key takeaways
- `DROP VIEW` deletes one or more views from a database.
- `IF EXISTS` deletes a view only if it exists, turning "missing view" errors into notes/warnings.
