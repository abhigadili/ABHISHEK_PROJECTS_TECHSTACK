# MySQL Descending Index

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-index/mysql-descending-index/ |
| **Category** | MySQL Indexes › MySQL Index Types |
| **Sample database** | none (own demo table `t`) |
| **MySQL version notes** | True descending indexes from MySQL 8.0; `DESC` ignored in 5.7 and earlier |

## Overview
A descending index stores its key values in descending order. The tutorial shows how this differs between
MySQL 5.7 and 8.0, and how the optimizer picks the index whose order matches the query's `ORDER BY`.

## Introduction to MySQL descending index
**Version note:** Before MySQL 8.0, `DESC` was accepted in an index definition but ignored. MySQL could read
an index backwards, but that was expensive.

```sql
CREATE TABLE t(
    a INT NOT NULL,
    b INT NOT NULL,
    INDEX a_asc_b_desc (a ASC, b DESC)
);
```

In MySQL 5.7, `SHOW CREATE TABLE` reveals that `DESC` was dropped:

```text
mysql> SHOW CREATE TABLE t\G;
*************************** 1. row ***************************
       Table: t
Create Table: CREATE TABLE `t` (
  `a` int(11) NOT NULL,
  `b` int(11) NOT NULL,
  KEY `a_asc_b_desc` (`a`,`b`)
) ENGINE=InnoDB DEFAULT CHARSET=latin1
1 row in set (0.00 sec)
```

**Version note:** From MySQL 8.0, `DESC` in an index definition really stores the keys in descending order,
and the optimizer can use such an index when a query asks for descending order. The same table in 8.0:

```text
mysql> SHOW CREATE TABLE t\G;
*************************** 1. row ***************************
       Table: t
Create Table: CREATE TABLE `t` (
  `a` int(11) NOT NULL,
  `b` int(11) NOT NULL,
  KEY `a_asc_b_desc` (`a`,`b` DESC)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci
1 row in set (0.00 sec)
```

## MySQL Descending Index example

### Step 1: Table with four indexes in different orders
```sql
DROP TABLE t;

CREATE TABLE t (
    a INT,
    b INT,
    INDEX a_asc_b_asc (a ASC , b ASC),
    INDEX a_asc_b_desc (a ASC , b DESC),
    INDEX a_desc_b_asc (a DESC , b ASC),
    INDEX a_desc_b_desc (a DESC , b DESC)
);
```

### Step 2: Stored procedure to load sample data
```sql
DELIMITER $$

CREATE PROCEDURE insertSampleData(
    IN rowCount INT, 
    IN low INT, 
    IN high INT
)
BEGIN
    DECLARE counter INT DEFAULT 0;
    REPEAT
        SET counter := counter + 1;
        -- insert data
        INSERT INTO t(a,b)
        VALUES(
            ROUND((RAND() * (high-low))+high),
            ROUND((RAND() * (high-low))+high)
        );
    UNTIL counter >= rowCount
    END REPEAT;
END$$    

DELIMITER ;
```
The procedure inserts `rowCount` rows of random values into `a` and `b`, which the source describes as
lying between `low` and `high`.

> **Added note (not from source):** as written, the expression adds `high` rather than `low`, so the values
> actually fall between `high` and `2*high - low` (about 1000–1999 for the call below). Use `+low` if you
> want values in the `low`–`high` range. This does not affect the index demonstration.

Insert 10,000 rows (values between 1 and 1000 per the source):

```sql
CALL insertSampleData(10000,1,1000);
```

### Step 3: Check which index each sort order uses
Each `EXPLAIN` output is shown as a screenshot in the source; each confirms the index named in the comment.

Both columns ascending:

```sql
EXPLAIN SELECT 
    *
FROM
    t
ORDER BY a , b; -- use index a_asc_b_asc
```

`a` ascending, `b` descending:

```sql
EXPLAIN SELECT 
    *
FROM
    t
ORDER BY a , b DESC; -- use index a_asc_b_desc
```

`a` descending, `b` ascending:

```sql
EXPLAIN SELECT 
    *
FROM
    t
ORDER BY a DESC , b; -- use index a_desc_b_asc
```

Both columns descending:

```sql
EXPLAIN SELECT 
    *
FROM
    t
ORDER BY a DESC , b DESC; -- use index a_desc_b_desc
```

## Key takeaways
- Descending indexes (MySQL 8.0+) can improve performance of queries that sort in descending or mixed order.
- The optimizer picks the index whose column order and direction match the `ORDER BY`.
