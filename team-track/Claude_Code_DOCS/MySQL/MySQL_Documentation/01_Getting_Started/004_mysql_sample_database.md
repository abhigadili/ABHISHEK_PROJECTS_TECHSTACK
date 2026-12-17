# MySQL Sample Database

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/getting-started-with-mysql/mysql-sample-database/ |
| **Category** | Getting Started with MySQL |
| **Sample database** | classicmodels |
| **MySQL version notes** | None stated in source |

## Overview
The tutorials in this documentation set use a sample database called **`classicmodels`** so that you can practise
MySQL right away.

- `classicmodels` models a retailer that sells scale models of classic cars.
- It holds ordinary business data: customers, products, sales orders, order line items, and more.
- It is used throughout the tutorials to demonstrate everything from simple queries up to complex stored
  procedures.

## Download the MySQL sample database
- The source page offers a "Download MySQL Sample Database" link (the file is `sampledatabase.zip`).
- The download is a ZIP archive, so you need an unzip tool; the page suggests the free 7-Zip (www.7-zip.org).
- After extracting `sampledatabase.zip`, load the database into your server by following the loading tutorial
  (`005_how_to_load_sample_database_into_mysql_database_se.md`).

## MySQL sample database schema
The schema has eight tables:

| Table | What it stores |
|---|---|
| `customers` | customer data |
| `products` | the list of scale model cars |
| `productlines` | the list of product lines |
| `orders` | sales orders placed by customers |
| `orderdetails` | the line items of every sales order |
| `payments` | payments customers made against their accounts |
| `employees` | employee details and the organisation structure (who reports to whom) |
| `offices` | sales office data |

The source page shows the **ER diagram** of the database as an image (the eight tables above and the relationships
between them). It also links to a downloadable PDF version of the diagram (A4 size).

The page recommends printing the ER diagram and keeping it on your desk so you become familiar with the schema while
learning.

## Key takeaways
- `classicmodels` is a classic-car scale-model retailer database used in all the tutorials.
- It contains eight tables: customers, products, productlines, orders, orderdetails, payments, employees, offices.
- Download the ZIP, extract it, then load it into MySQL.

## Additional explanation (not from source)
- Commonly used relationships when writing joins: `customers` -> `orders` -> `orderdetails` -> `products` ->
  `productlines`; `customers` -> `payments`; `employees` -> `offices`; and `customers.salesRepEmployeeNumber`
  points to an employee.
