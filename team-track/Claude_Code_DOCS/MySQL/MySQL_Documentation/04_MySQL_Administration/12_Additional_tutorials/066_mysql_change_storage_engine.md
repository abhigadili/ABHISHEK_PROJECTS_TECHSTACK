# How To Change MySQL Storage Engine

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-administration/mysql-change-storage-engine/ |
| **Category** | MySQL Administration › Additional tutorials |
| **Sample database** | classicmodels (`offices` table) |
| **MySQL version notes** | None stated in source |

## Overview
This tutorial explains how to find out which storage engine a table uses and how to switch that table to a
different engine.

- MySQL ships with several storage engines, and each has its own features and behaviour.
- As an example of the differences: InnoDB tables support transactions, while MyISAM tables do not.

## Querying the current storage engine of a table
The source lists three ways to discover a table's engine.

### Example 1: Query `information_schema.tables`
The first method reads the `engine` column from the `tables` table in the `information_schema` database.
This query returns the engine of the `offices` table in `classicmodels`:

```sql
SELECT 
    engine
FROM
    information_schema.tables
WHERE
    table_schema = 'classicmodels'
        AND table_name = 'offices';
```
**Output:** the source shows the result only as a screenshot. It is a single `engine` value for the
`offices` table (InnoDB, as the third method below confirms).

### Example 2: `SHOW TABLE STATUS`
The second method uses `SHOW TABLE STATUS` with a `LIKE` pattern for the table name:

```sql
SHOW TABLE STATUS LIKE 'offices';
```
**Output:** shown in the source only as a screenshot; the status row includes an `Engine` column holding the
table's storage engine.

### Example 3: `SHOW CREATE TABLE`
The third method displays the table's full definition, which ends with the `ENGINE=` clause:

```sql
SHOW CREATE TABLE offices;
```
**Output:**
```sql
mysql> SHOW CREATE TABLE offices\G;
*************************** 1. row ***************************
       Table: offices
Create Table: CREATE TABLE `offices` (
  `officeCode` varchar(10) NOT NULL,
  `city` varchar(50) NOT NULL,
  `phone` varchar(50) NOT NULL,
  `addressLine1` varchar(50) NOT NULL,
  `addressLine2` varchar(50) DEFAULT NULL,
  `state` varchar(50) DEFAULT NULL,
  `country` varchar(50) NOT NULL,
  `postalCode` varchar(15) NOT NULL,
  `territory` varchar(10) NOT NULL,
  PRIMARY KEY (`officeCode`)
) ENGINE=InnoDB DEFAULT CHARSET=latin1
1 row in set (0.00 sec)
mysql>
```
The `ENGINE=InnoDB` part tells you that `offices` is an InnoDB table.

## Changing the storage engine
After you know a table's current engine, you can convert it with `ALTER TABLE`:

```sql
ALTER TABLE table_name ENGINE engine_name;
```

### Example 4: List the engines the server supports
Before converting, check which engines your server actually offers:

```sql
SHOW ENGINES;
```
**Output:** shown in the source only as a screenshot (a list of the available engines and their support status).

### Example 5: Convert `offices` from InnoDB to MyISAM
```sql
ALTER TABLE offices ENGINE = 'MYISAM';
```
This rewrites the `offices` table so that it uses the MyISAM engine.

## Key takeaways
- Find a table's engine through `information_schema.tables`, `SHOW TABLE STATUS`, or `SHOW CREATE TABLE`.
- Use `SHOW ENGINES` to see which engines the server supports.
- Change a table's engine with `ALTER TABLE table_name ENGINE engine_name`.

## Additional explanation (not from source)
- Converting an InnoDB table to MyISAM loses transaction support and foreign key constraints; tables that are
  referenced by or reference foreign keys cannot simply be converted. Back up before converting large tables,
  because `ALTER TABLE ... ENGINE` copies the whole table.
