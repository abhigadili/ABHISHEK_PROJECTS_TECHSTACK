# MySQL ARCHIVE Storage Engine

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-administration/mysql-archive-storage-engine/ |
| **Category** | MySQL Administration › MySQL Storage Engines |
| **Sample database** | classicmodels (orders, orderdetails, products, customers) |
| **MySQL version notes** | None stated in source |

## Overview
The `ARCHIVE` engine stores large volumes of unindexed data in very little space. It achieves this by skipping
conventional indexes and compressing the rows.

## Introduction to MySQL ARCHIVE storage engine
Check that the engine is available:
```sql
SHOW ENGINES;
```
**Output:**
```text
+--------------------+---------+----------------------------------------------------------------+--------------+------+------------+
| Engine             | Support | Comment                                                        | Transactions | XA   | Savepoints |
+--------------------+---------+----------------------------------------------------------------+--------------+------+------------+
| MEMORY             | YES     | Hash based, stored in memory, useful for temporary tables      | NO           | NO   | NO         |
| MRG_MYISAM         | YES     | Collection of identical MyISAM tables                          | NO           | NO   | NO         |
| CSV                | YES     | CSV storage engine                                             | NO           | NO   | NO         |
| FEDERATED          | NO      | Federated MySQL storage engine                                 | NULL         | NULL | NULL       |
| PERFORMANCE_SCHEMA | YES     | Performance Schema                                             | NO           | NO   | NO         |
| MyISAM             | YES     | MyISAM storage engine                                          | NO           | NO   | NO         |
| InnoDB             | DEFAULT | Supports transactions, row-level locking, and foreign keys     | YES          | YES  | YES        |
| ndbinfo            | NO      | MySQL Cluster system information storage engine                | NULL         | NULL | NULL       |
| BLACKHOLE          | YES     | /dev/null storage engine (anything you write to it disappears) | NO           | NO   | NO         |
| ARCHIVE            | YES     | Archive storage engine                                         | NO           | NO   | NO         |
| ndbcluster         | NO      | Clustered, fault-tolerant tables                               | NULL         | NULL | NULL       |
+--------------------+---------+----------------------------------------------------------------+--------------+------+------------+
11 rows in set (0.00 sec)
```

Create an ARCHIVE table:
```sql
CREATE TABLE table_name(
   column_list
) ENGINE=ARCHIVE;
```

Behaviour and restrictions:
- The engine creates files named after the table.
- Allowed: `INSERT`, `REPLACE`, `SELECT` (and sorting with `ORDER BY`). Not allowed: `DELETE`, `UPDATE`.
- An `AUTO_INCREMENT` column is permitted and may have a unique or non-unique index. Indexing any other column
  raises an error.
- You cannot insert an `AUTO_INCREMENT` value lower than the column's current maximum; doing so is an error.
- Rows are compressed on insert with zlib lossless compression (`zlib.net`).
- Rows are decompressed on demand when read. There is no row cache, so reads scan the whole table.

## MySQL ARCHIVE storage engine example
The example archives sales data from the `classicmodels` sample database.

### Step 1: Create the ARCHIVE table `sales`
It holds columns drawn from `orders`, `orderdetails`, `products` and `customers`:
```sql
CREATE TABLE sales(
  orderNumber INT NOT NULL, 
  orderDate DATE, 
  requiredDate DATE, 
  status VARCHAR(15), 
  productCode VARCHAR(15) NOT NULL, 
  quantityOrdered INT NOT NULL, 
  priceEach DECIMAL(10, 2) NOT NULL, 
  orderLineNumber SMALLINT NOT NULL, 
  productName VARCHAR(70) NOT NULL, 
  productline VARCHAR(50) NOT NULL, 
  buyPrice DECIMAL(10, 2) NOT NULL, 
  msrp DECIMAL(10, 2) NOT NULL, 
  customerNumber INT NOT NULL, 
  customerName VARCHAR(50) NOT NULL, 
  phone VARCHAR(50) NOT NULL, 
  addressLine1 VARCHAR(50) NOT NULL, 
  addressLine2 VARCHAR(50), 
  city VARCHAR(50) NOT NULL, 
  state VARCHAR(50), 
  country VARCHAR(50) NOT NULL
) ENGINE = ARCHIVE;
```

### Step 2: Load it from the joined source tables
```sql
INSERT INTO sales 
SELECT 
  o.orderNumber, 
  o.orderDate, 
  o.requiredDate, 
  o.status, 
  d.productCode, 
  d.quantityOrdered, 
  d.priceEach, 
  d.orderLineNumber, 
  p.productName, 
  p.productline, 
  p.buyPrice, 
  p.msrp, 
  c.customerNumber, 
  c.customerName, 
  c.phone, 
  c.addressLine1, 
  c.addressLine2, 
  c.city, 
  c.state, 
  c.country 
FROM 
  orders o 
  INNER JOIN orderDetails d using (orderNumber) 
  INNER JOIN products p using (productCode) 
  INNER JOIN customers c using (customerNumber);
```
This inserts `2996` rows into `sales`.

### Step 3: Try to delete a row
```sql
DELETE FROM 
  sales 
WHERE 
  orderNumber = '10100';
```
**Output:**
```text
ERROR 1031 (HY000): Table storage engine for 'sales' doesn't have this option
```
The error occurs because ARCHIVE tables do not support `DELETE`.

## Key takeaways
- Use `ARCHIVE` to keep large amounts of data with a very small storage footprint.
