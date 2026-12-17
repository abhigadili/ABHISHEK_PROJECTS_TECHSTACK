# MySQL MyISAM Storage Engine

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-administration/mysql-myisam/ |
| **Category** | MySQL Administration › MySQL Storage Engines |
| **Sample database** | none (placeholder names; example call uses an `HR` database) |
| **MySQL version notes** | MyISAM was the default engine until MySQL 5.5, when InnoDB replaced it |

## Overview
MyISAM is an engine derived from the old, deprecated ISAM (Indexed Sequential Access Method) engine. It is
lightweight, fast and non-transactional, easy to copy between systems, and uses little space. This tutorial
describes its characteristics and how to convert MyISAM tables to InnoDB.

## Introduction to MySQL MyISAM storage engine
**Version note:** MyISAM was the default engine up to MySQL 5.5, when InnoDB took over. InnoDB has since absorbed
MyISAM's major features, so MyISAM is now largely obsolete.

Create a MyISAM table by setting `ENGINE` to `MyISAM`:

```sql
CREATE TABLE table_name(
   ... 
) ENGINE=MYISAM;
```

For each MyISAM table the engine creates two files named after the table:
- `.MYD` (MyData) – the data file.
- `.MYI` (MyIndex) – the index file.

The table definition itself is kept in the MySQL data dictionary.

Capabilities and limits:
- Not supported: transactions, foreign keys, row-level locking.
- Maximum table size: 256TB.
- Supported: full-text indexes, geospatial data types, and indexing.

## Converting MyISAM to InnoDB

### Step 1: List the MyISAM tables in a database
```sql
SELECT 
  table_name 
FROM 
  information_schema.tables 
WHERE 
  table_schema = 'database_name' 
  AND engine = 'MyISAM';
```

### Step 2: Convert each table
```sql
ALTER TABLE table_name ENGINE = InnoDB;
```

### Converting every MyISAM table with a stored procedure
```sql
DELIMITER //
CREATE PROCEDURE ConvertMyISAMToInnoDB(IN dbName VARCHAR(100))
BEGIN
  DECLARE done INT DEFAULT FALSE;
  DECLARE tableName VARCHAR(100);
  DECLARE cur CURSOR FOR
    SELECT table_name
    FROM information_schema.tables
    WHERE table_schema = dbName AND engine = 'MyISAM';

  DECLARE CONTINUE HANDLER FOR NOT FOUND SET done = TRUE;

  OPEN cur;

  read_loop: LOOP
    FETCH cur INTO tableName;
    IF done THEN
      LEAVE read_loop;
    END IF;

    SET @alterSql = CONCAT('ALTER TABLE `', dbName, '`.`', tableName, '` ENGINE=InnoDB;');
    PREPARE stmt FROM @alterSql;
    EXECUTE stmt;
    DEALLOCATE PREPARE stmt;
  END LOOP;

  CLOSE cur;
END //
DELIMITER ;
```

How `ConvertMyISAMToInnoDB(dbName)` works:
- A cursor walks through all tables in `dbName` whose engine is MyISAM.
- For each one, it builds and runs an `ALTER TABLE ... ENGINE=InnoDB` statement with dynamic SQL
  (prepared statements).

Convert all MyISAM tables in the `HR` database:
```sql
CALL ConvertMyISAMToInnoDB('HR');
```

## Key takeaways
- MyISAM suits read-heavy workloads and applications that need full-text search.
- It lacks transactions and foreign keys, which many applications need for data integrity.
