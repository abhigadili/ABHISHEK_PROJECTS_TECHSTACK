# CREATE DATABASE

	CREATE DATABASE shop;
	CREATE DATABASE IF NOT EXISTS shop;
	CREATE DATABASE shop_intl CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci;

	CREATE SCHEMA reporting;

	SELECT schema_name, default_character_set_name, default_collation_name FROM information_schema.schemata WHERE schema_name = 'shop_intl';
	
	---------------------------------------------------------------------------------------------
	schema_name		default_character_set_name		default_collation_name	
	---------------------------------------------------------------------------------------------
	shop_intl		utf8mb4					utf8mb4_0900_ai_ci
	---------------------------------------------------------------------------------------------

# DROP DATABASE

	DROP DATABASE shop_intl;

#	# If we see error 'ERROR 1008 (HY000): Can't drop database 'old_reports'; database doesn't exist' then

	DROP DATABASE IF EXISTS old_reports;

	DROP SCHEMA IF EXISTS reporting;

# ALTER DATABASE

	CREATE DATABASE shop CHARACTER SET latin1;

	ALTER DATABASE shop CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci;
#	# O/P like Query OK, 1 row affected (0.01 sec)

#	# Setting a default encryption mode for new tables (MySQL 8.0.16+, requires the keyring/component setup):
	ALTER DATABASE shop DEFAULT ENCRYPTION='Y';

#	# since no rename for Db, we can do below only
	CREATE DATABASE shop_v2 CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci;
	RENAME TABLE shop.customers TO shop_v2.customers, shop.orders TO shop_v2.orders;
	DROP DATABASE shop;

	**Let's assume our current database is cricket_db to rename.**	

#	# Through mysqldump in Linux.

	CREATE DATABASE cricket_universe CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci;
	mysqldump -u abhig -p cricket_db > cricket_db.sql
	mysql -u abhig -p cricket_universe < cricket_db.sql

#	# Through mysqldump in WINDOWS.

	**STEP-1 : Open Command Prompt**

	cd "C:\Program Files\MySQL\MySQL Server 8.0\bin"

	**STEP-2 : Export the existing database**

	mysqldump -u root -p cricket_db > cricket_db.sql

	**STEP-3 : Create the new database**

	mysql -u root -p -e "CREATE DATABASE cricket_universe;"

	**STEP-4 : Import the exported data**

	mysql -u root -p cricket_universe < cricket_db.sql

	**STEP-5 : Verify**

	mysql -u root -p -e "SHOW TABLES FROM cricket_universe;"



# USE AND SHOW DATABASE

#	# for use Database and check
	USE shop; 
#	# output like Database changed

#	# confirm 
	SELECT DATABASE();

#	# show all databases
	SHOW DATABASES;
	SHOW DATABASES LIKE 'sh%';

#	# With a WHERE clause (more flexible than LIKE, e.g., filtering on a computed expression):
	SHOW DATABASES WHERE `Database` NOT IN ('information_schema','mysql','performance_schema','sys');

#	# Equivalent query via information_schema (the standard-SQL alternative to the proprietary SHOW command):
	SELECT schema_name FROM information_schema.schemata ORDER BY schema_name;


# INFORMATION_SCHEMA important categories

	-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------
	| Category                   		| Important `information_schema` objects                                                                                    |
	-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------
	| **Database**               		| `SCHEMATA`                                                                                                                |
	| **Tables**                 		| `TABLES`                                                                                                                  |
	| **Columns**                		| `COLUMNS`                                                                                                                 |
	| **Indexes**                		| `STATISTICS`                                                                                                              |
	| **Constraints**            		| `TABLE_CONSTRAINTS`, `KEY_COLUMN_USAGE`, `REFERENTIAL_CONSTRAINTS`                                                        |
	| **Partitions**            		| `PARTITIONS`                                                                                                              |
	| **Views**                  		| `VIEWS`                                                                                                                   |
	| **Procedures / Functions** 		| `ROUTINES`, `PARAMETERS`                                                                                                  |
	| **Triggers**               		| `TRIGGERS`                                                                                                                |
	| **Events**                 		| `EVENTS`                                                                                                                  |
	| **Storage Engines**        		| `ENGINES`                                                                                                                 |
	| **Character Sets**         		| `CHARACTER_SETS`, `COLLATIONS`                                                                                            |
	| **Privileges**             		| `USER_PRIVILEGES`, `SCHEMA_PRIVILEGES`, `TABLE_PRIVILEGES`, `COLUMN_PRIVILEGES`                                           |
	| **Users/Roles**            		| `APPLICABLE_ROLES`, `ADMINISTRABLE_ROLE_AUTHORIZATIONS`, `ROLE_COLUMN_GRANTS`, `ROLE_ROUTINE_GRANTS`, `ROLE_TABLE_GRANTS` |
	| **Files/Tablespaces**      		| `FILES`, `TABLESPACES`, `TABLESPACES_EXTENSIONS`                                                                          |
	| **Plugins**                		| `PLUGINS`                                                                                                                 |
	| **Processes**              		| `PROCESSLIST`                                                                                                             |
	| **Statistics**             		| `COLUMN_STATISTICS`                                                                                                       |
	-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------

	**From the above table, we can form queries like SELECT * FROM information_schema.SCHEMATA or information_schema.tables etc. like below**

	SELECT
	    TABLE_NAME,
	    TABLE_TYPE
	FROM information_schema.TABLES
	WHERE TABLE_SCHEMA = 'information_schema'
	ORDER BY TABLE_NAME;

#CREATE TABLE

#	# Way 1 — Basic column-by-column definition:

	CREATE TABLE customers (
		id INT PRIMARY KEY,
		name VARCHAR(100),
		email VARCHAR(150)
	);

#	# Way 2 — IF NOT EXISTS (idempotent, avoids error if table already exists):

	CREATE TABLE IF NOT EXISTS customers (id INT PRIMARY KEY, name VARCHAR(100));

#	# Way 3 — CREATE TABLE ... LIKE (copies structure — columns, indexes, engine — but NOT data):

	CREATE TABLE customers_archive LIKE customers;
	SELECT COUNT(*) FROM customers_archive;

#	# Way 4 — CREATE TABLE ... AS SELECT (CTAS — copies both structure AND data from a query):

	CREATE TABLE customers_2026 AS
	SELECT * FROM customers WHERE signup_date >= '2026-01-01';
#	# NOTE : CTAS does not copy indexes, AUTO_INCREMENT , or PRIMARY KEY — only column names/types and the rows themselves.


#	# Way 5 — CREATE TEMPORARY TABLE (session-scoped, auto-dropped on disconnect):
	CREATE TEMPORARY TABLE tmp_calc (total DECIMAL(10,2));

#	# Way 6 — With a fully spelled-out PRIMARY KEY and FOREIGN KEY as table-level constraints:
	CREATE TABLE orders (
		order_id INT AUTO_INCREMENT,
		customer_id INT NOT NULL,
		amount DECIMAL(10,2) NOT NULL,
		PRIMARY KEY (order_id),
		CONSTRAINT fk_orders_customer FOREIGN KEY (customer_id) REFERENCES customers(id)
			ON DELETE CASCADE ON UPDATE CASCADE
	);
	
# 	# Way 7 — Partitioned table (splits storage by a rule — brief mention, covered fully in later parts):	
	
	CREATE TABLE sales (
		sale_id INT,
		sale_date DATE
	)
	PARTITION BY RANGE (YEAR(sale_date)) (
		PARTITION p2024 VALUES LESS THAN (2025),
		PARTITION p2025 VALUES LESS THAN (2026),
		PARTITION pmax VALUES LESS THAN MAXVALUE
	);
	
	**We have Few different types of PARTITION_METHODS like below**
	
	| `PARTITION_METHOD` | Partitioning type  | Basic idea                                        |
	| ------------------ | ------------------ | ------------------------------------------------- |
	| `RANGE`            | Range partitioning | Rows are divided based on ranges of values        |
	| `RANGE COLUMNS`    | Range Columns      | Ranges based directly on one or more columns      |
	| `LIST`             | List partitioning  | Rows are divided based on specific values         |
	| `LIST COLUMNS`     | List Columns       | List values based directly on one or more columns |
	| `HASH`             | Hash partitioning  | MySQL calculates a hash to distribute rows        |
	| `LINEAR HASH`      | Linear Hash        | Linear hashing algorithm distributes rows         |
	| `KEY`              | Key partitioning   | MySQL uses its internal hashing algorithm         |
	| `LINEAR KEY`       | Linear Key         | Linear version of key partitioning                |


	**Example Query like below**

	SELECT
	    TABLE_NAME,
	    PARTITION_NAME,
	    PARTITION_METHOD,
	    PARTITION_EXPRESSION,
	    PARTITION_DESCRIPTION
	FROM information_schema.PARTITIONS
	WHERE TABLE_SCHEMA = 'company'
	  AND TABLE_NAME = 'sales_partitions2'
	  AND PARTITION_NAME IS NOT NULL;
	  
	**OUTPUT will be like below**
	
	| TABLE_NAME        | PARTITION_NAME | PARTITION_METHOD | PARTITION_EXPRESSION | PARTITION_DESCRIPTION |
	| ----------------- | -------------- | ---------------- | -------------------- | --------------------- |
	| sales_partitions2 | p2024          | RANGE            | `year(\`sale_date`)` | 2025                  |
	| sales_partitions2 | p2025          | RANGE            | `year(\`sale_date`)` | 2026                  |
	| sales_partitions2 | pmax           | RANGE            | `year(\`sale_date`)` | MAXVALUE              |


# 	# AUTO_INCREMENT starting value (set at creation or later via ALTER):
	CREATE TABLE invoices (id INT AUTO_INCREMENT PRIMARY KEY) AUTO_INCREMENT = 1000;
	INSERT INTO invoices VALUES (NULL);
	SELECT * FROM invoices;
	
	
# 	# DEFAULT — literal, expression, and CURRENT_TIMESTAMP variants:

	CREATE TABLE events (
		id INT AUTO_INCREMENT PRIMARY KEY,
		status VARCHAR(20) DEFAULT 'pending',
		created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
		updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
		priority INT DEFAULT (1 + 1) 	-- expression default, MySQL 8.0.13+
	);
	INSERT INTO events () VALUES ();
	SELECT * FROM events;	

#	# UNIQUE constraint:
	CREATE TABLE accounts (id INT PRIMARY KEY, email VARCHAR(150) UNIQUE);
	INSERT INTO accounts VALUES (1, 'a@example.com');
	INSERT INTO accounts VALUES (2, 'a@example.com');
# 	OUTPUT LIKE ERROR 1062 (23000): Duplicate entry 'a@example.com' for key 'accounts.email'


#	If we want own unique index/constraint name, 

	CREATE TABLE employees (
	    id INT PRIMARY KEY,
	    email VARCHAR(100),
	    name VARCHAR(100),

	    CONSTRAINT uq_employees_email UNIQUE (email)
	);


#	Add UNIQUE to an existing table

	ALTER TABLE employees ADD CONSTRAINT uq_employees_email UNIQUE (email);
		
	(OR)

	ALTER TABLE employees ADD UNIQUE (email);


#	We can check constraints like below

	SELECT
	    CONSTRAINT_NAME,
	    CONSTRAINT_TYPE
	FROM information_schema.TABLE_CONSTRAINTS
	WHERE TABLE_SCHEMA = DATABASE()
	  AND TABLE_NAME = 'employees';
  

#	Remove UNIQUE

	**First Get the Index name**
	SHOW INDEX FROM employees;

	**Then remove Index like below**

	ALTER TABLE employees DROP INDEX uq_employees_email;

	(OR) 

	DROP INDEX constraint_name


#	Add NOT NULL to an existing column

	ALTER TABLE employees MODIFY email VARCHAR(100) NOT NULL;

	(OR)

	ALTER TABLE employees CHANGE email email VARCHAR(100) NOT NULL;

#	Remove NOT NULL

	ALTER TABLE employees MODIFY email VARCHAR(100) NULL;


# 	# PRIMARY KEY — single-column vs composite:

	CREATE TABLE order_items (
		order_id INT,
		line_no INT,
		product_id INT,
		PRIMARY KEY (order_id, line_no) -- composite key
	);


# 	# CHECK constraint (enforced since MySQL 8.0.16):

	CREATE TABLE payroll (
		id INT PRIMARY KEY,
		salary DECIMAL(10,2) CHECK (salary > 0)
	);
	
	INSERT INTO payroll VALUES (1, -500);
# 	# Output like ERROR 3819 (HY000): Check constraint 'payroll_chk_1' is violated.


# 	# COMMENT — column and table documentation, visible via SHOW CREATE TABLE / information_schema:

	CREATE TABLE logs (
		id INT PRIMARY KEY COMMENT 'Surrogate key',
		message TEXT COMMENT 'Raw log line'
	) COMMENT = 'Application audit log';


# 	# Generated columns — VIRTUAL (computed on read, not stored) and STORED (computed and stored on disk):

	CREATE TABLE rectangles (
		width INT,
		height INT,
		area INT GENERATED ALWAYS AS (width * height) VIRTUAL,
		perimeter INT GENERATED ALWAYS AS (2 * (width + height)) STORED
	);
	
	INSERT INTO rectangles (width, height) VALUES (4, 5);
	SELECT * FROM rectangles;


# 	# Output like below

	+-------+--------+------+-----------+
	| width | height | area | perimeter |
	+-------+--------+------+-----------+
	|    4  |   5    |  20  |     18    |
	+-------+--------+------+-----------+


# 	# UNSIGNED and ZEROFILL :

	CREATE TABLE inventory (
		qty SMALLINT UNSIGNED, -- 0 to 65535 instead of negative range
		code INT ZEROFILL -- pads display with leading zeros
	);

	INSERT INTO inventory VALUES (500, 42);
	SELECT * FROM inventory;
# 	# Output like below
	+------+-------------+
	| qty   |   code     |
	+------+-------------+
	| 500   | 0000000042 |
	+------+-------------+


# 	# Per-column CHARACTER SET / COLLATE (overriding the table/database default):

	CREATE TABLE messages (
		id INT PRIMARY KEY,
		body VARCHAR(500) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_as_cs
	);


# 	# Invisible columns (MySQL 8.0.23+ — excluded from SELECT * unless explicitly named):

	CREATE TABLE users (
		id INT PRIMARY KEY,
		name VARCHAR(100),
		internal_notes TEXT INVISIBLE
	);

	INSERT INTO users (id, name, internal_notes) VALUES (1, 'Alice', 'flagged for review');
	SELECT * FROM users;
	SELECT id, name, internal_notes FROM users;

# 	# Output like below

# 	# -- SELECT * hides the invisible column
	+----+-------+
	| id | name  |
	+----+-------+
	| 1  | Alice |
	+----+-------+

# 	# -- explicit naming still retrieves it
	+----+-------+---------------------+
	| id | name  | internal_notes      |
	+----+-------+---------------------+
	| 1  | Alice | flagged for review  |
	+----+-------+---------------------+


# 	# Table-level ENGINE option:
	CREATE TABLE cache_data (k VARCHAR(50) PRIMARY KEY, v TEXT) ENGINE = MEMORY;

# 	# Table-level ROW_FORMAT option:
	CREATE TABLE compressed_logs (id INT PRIMARY KEY, payload LONGTEXT) ROW_FORMAT = COMPRESSED;



# ALTER TABLE

# 	# ADD COLUMN :

	ALTER TABLE employees ADD COLUMN department VARCHAR(50) DEFAULT 'Unassigned';

# 	# ADD COLUMN ... AFTER (control column position):

	ALTER TABLE employees ADD COLUMN hire_date DATE AFTER name;

# 	# DROP COLUMN :

	ALTER TABLE employees DROP COLUMN department;

#	# MODIFY COLUMN — change type/attributes, keep the same column name:

	ALTER TABLE employees MODIFY COLUMN salary DECIMAL(12,2) NOT NULL;

#	#CHANGE COLUMN — rename AND change type/attributes in one step:

	ALTER TABLE employees CHANGE COLUMN name full_name VARCHAR(150) NOT NULL;

#	# DESCRIBE employees;

	----------------------------------------------------------------------------------------------------
	Field			Type			Null	Key	Default		Extra
	----------------------------------------------------------------------------------------------------
	id			int			NO	PRI	[NULL]		auto_increment
	full_name		varchar(150)		NO		[NULL]
	salary			decimal(12,2)		NO		[NULL]
	----------------------------------------------------------------------------------------------------

#	# RENAME COLUMN (simpler rename-only syntax, MySQL 8.0+):

	ALTER TABLE employees RENAME COLUMN full_name TO emp_name;

#	# ADD INDEX / DROP INDEX :

	ALTER TABLE employees ADD INDEX idx_salary (salary);
	ALTER TABLE employees DROP INDEX idx_salary;
#	# Output will be like below
	Query OK, 0 rows affected (0.02 sec)
	Records: 0 Duplicates: 0 Warnings: 0

#	# ADD PRIMARY KEY / DROP PRIMARY KEY :

	CREATE TABLE t (a INT);
	ALTER TABLE t ADD PRIMARY KEY (a);
	ALTER TABLE t DROP PRIMARY KEY;

#	# ADD FOREIGN KEY / DROP FOREIGN KEY :

	ALTER TABLE employees ADD COLUMN dept_id INT;
	ALTER TABLE employees ADD CONSTRAINT fk_emp_dept FOREIGN KEY (dept_id) REFERENCES departments(dept_id);
	ALTER TABLE employees DROP FOREIGN KEY fk_emp_dept;

#	# ADD CHECK constraint:

	ALTER TABLE employees ADD CONSTRAINT chk_salary_positive CHECK (salary > 0);

	INSERT INTO employees (emp_name, salary) VALUES ('Eve', -100);

#	# ERROR 3819 (HY000): Check constraint 'chk_salary_positive' is violated.


#	# Changing the table's ENGINE :

	ALTER TABLE employees ENGINE = InnoDB;

#	# CONVERT TO CHARACTER SET :

	ALTER TABLE employees CONVERT TO CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci;

#	# Resetting AUTO_INCREMENT :

	ALTER TABLE employees AUTO_INCREMENT = 1000;
	INSERT INTO employees (emp_name, salary) VALUES ('Frank', 62000);
	SELECT id FROM employees WHERE emp_name = 'Frank';

#	# RENAME TO (renaming the whole table via ALTER — see also the dedicated RENAME TABLE statement in Topic 39):

	ALTER TABLE employees RENAME TO staff;

#	# ALGORITHM and LOCK clauses — controlling HOW the alter is performed (important for large production tables):

	ALTER TABLE staff ADD COLUMN notes TEXT, ALGORITHM=INSTANT;
	ALTER TABLE staff ADD INDEX idx_salary (salary), ALGORITHM=INPLACE, LOCK=NONE;


# 	# Output like below
	Query OK, 0 rows affected (0.01 sec) -- INSTANT: metadata-only change, no table rebuild, near-zero time
	Query OK, 0 rows affected (1.20 sec) -- INPLACE, LOCK=NONE: rebuilds in background, reads/writes still allowed
	
#	# ALGORITHM=INSTANT (8.0.12+) is the fastest — used automatically for operations like adding a nullable column at the end of a table. 
#	ALGORITHM=COPY (the oldest, slowest) rebuilds the whole table and blocks writes; MySQL will error out if you request an algorithm the specific change doesn't support:

	ALTER TABLE staff MODIFY COLUMN salary VARCHAR(20), ALGORITHM=INSTANT;

#	# Output like ERROR 1845 (0A000): ALGORITHM=INSTANT is not supported for this operation. Try ALGORITHM=COPY/INPLACE.



# DROP TABLE

	DROP TABLE customers_archive;
	DROP TABLE IF EXISTS nonexistent_table;
	
#	# Dropping multiple tables in one statement:
	DROP TABLE customers_2026, tmp_calc;

#	# Dropping a TEMPORARY table explicitly
	DROP TEMPORARY TABLE tmp_calc;

#	# Blocked by a foreign key from another table:
	DROP TABLE customers;
#	# ERROR 3730 (HY000): Cannot drop table 'customers' referenced by a foreign key constraint 'fk_orders_customer' on table 'order

#	# Then Resolved by dropping the dependent table first, or the constraint first:
	ALTER TABLE orders DROP FOREIGN KEY fk_orders_customer;
	DROP TABLE customers;


# RENAME TABLE

#	# Basic single-table rename:
	RENAME TABLE staff TO employees_master;

#	# Multiple renames in one atomic statement (useful for "swapping" two table names safely):
	RENAME TABLE employees_master TO employees_old, employees_new TO employees_master;
#	# O/P like Query OK, 0 rows affected (0.02 sec)

#	# Moving a table into a different database (rename across schemas):
	RENAME TABLE shop.employees_master TO archive_db.employees_master;

#	# Using ALTER TABLE ... RENAME TO instead (equivalent for single-table renames, shown for comparison
	ALTER TABLE employees_master RENAME TO staff;


# TRUNCATE TABLE

#	# Statement (DELETE — row-by-row, logged, triggers fire, AUTO_INCREMENT counter NOT reset):

	DELETE FROM session_logs;
	INSERT INTO session_logs (msg) VALUES ('d');
	SELECT * FROM session_logs;	
	
#	# Output will be like '-- id continues from 4, not reset to 1'.

#	# Statement (TRUNCATE — table recreated, AUTO_INCREMENT reset, no triggers fire, cannot be rolled back in most engines):

	INSERT INTO session_logs (msg) VALUES ('a'), ('b'), ('c');
	TRUNCATE TABLE session_logs;
	INSERT INTO session_logs (msg) VALUES ('d');
	SELECT * FROM session_logs;
	
#	# Output will be like '-- id reset to 1 after TRUNCATE'.


#	# Blocked by a foreign key reference, same as DROP TABLE:

	TRUNCATE TABLE customers;
	
#	# Output will be like 'ERROR 1701 (42000): Cannot truncate a table referenced in a foreign key constraint (`shop`.`orders`, CONSTRAINT `fk_orders_customers')'.


# TEMPORARY TABLES

#	# A TEMPORARY table is visible only to the session/connection that created it, and is automatically dropped when that session ends.(disconnect, crash, or explicit DROP TEMPORARY TABLE ). 
#	# Useful for intermediate calculation steps in complex reports.

#	# Basic creation:

	CREATE TEMPORARY TABLE tmp_top_customers AS
		SELECT customer_id, SUM(amount) AS total 
		FROM orders
		GROUP BY customer_id
		ORDER BY total DESC
		LIMIT 10;

#	# Confirming automatic cleanup on disconnect:

#	-- Session A:

	CREATE TEMPORARY TABLE tmp_scratch (x INT);
	
#	# -- Session A disconnects.
#	# -- Session B (new connection):

	SELECT * FROM tmp_scratch;
	
#	# Output (Session B): ERROR 1146 (42S02): Table 'shop.tmp_scratch' doesn't exist

#	# Explicit engine choice for a TEMPORARY table (MEMORY is common for pure scratch calculations):

	CREATE TEMPORARY TABLE tmp_fast (k INT, v INT) ENGINE = MEMORY;


# SHOW TABLES

#	# SHOW TABLES lists the tables (and views) in the currently selected database.

#	# Basic form (uses the database selected via USE ):

	USE shop;
	SHOW TABLES;

#	# Explicit FROM / IN database (no need to USE first):

	SHOW TABLES FROM shop;

#	# With LIKE pattern filtering:

	SHOW TABLES LIKE 'cust%';
	
#	# Output like 

	+------------------------------+
	| Tables_in_shop (cust%)	|
	+------------------------------+
	| customers			|
	+------------------------------+


#	# FULL — also shows the table type (BASE TABLE vs VIEW):

	SHOW FULL TABLES FROM shop;
	
#	# Output like 

	+------------------+-----------------	+
	| Tables_in_shop   | Table_type	|
	+------------------+-------------------+
	| customers        | BASE TABLE	|
	| orders           | BASE TABLE 	|
	| active_customers | VIEW		|
	+------------------+-------------------+

	**The above one is Equivalent information_schema query (portable, scriptable):**

	SELECT table_name FROM information_schema.tables WHERE table_schema = 'shop';

# DESCRIBE Table

	**DESCRIBE (or its shorthand DESC ) shows a table's column structure — a quick summary of SHOW COLUMNS.**

	DESCRIBE customers;

	(OR)

	DESC customers;

	**Output:**
	+--------------+---------------+------+-------+---------------+----------------------+
	| Field 	| Type  	| Null | Key 	| Default 	| Extra 		|
	+--------------+---------------+------+-------+---------------+----------------------+
	| id		| int		| NO   | PRI	|NULL		|auto_increment	|
	| name		| varchar(100)	| YES  | 	|NULL		|			|
	| email		| varchar(150)	| YES  | UNI	|NULL		|			|
	+--------------+---------------+------+-------+---------------+----------------------+

	**Describing a single column instead of the whole table:**
	DESCRIBE customers email;

	**Output:**
	+--------------+---------------+------+-------+---------------+----------------------+
	| Field 	| Type  	| Null | Key 	| Default 	| Extra 		|
	+--------------+---------------+------+-------+---------------+----------------------+
	| email		| varchar(150)	| YES  | UNI	|NULL		|			|
	+--------------+---------------+------+-------+---------------+----------------------+


	**The equivalent underlying statement, `SHOW COLUMNS FROM`:**

	SHOW COLUMNS FROM customers;


	**With `FULL` — adds Collation, Privileges, and Comment columns:**

	SHOW FULL COLUMNS FROM customers;

	**Output:**
	+-------+--------------+---------------------+------+-----+---------+----------------+----------------------------------+---------+
	| Field | Type         | Collation           | Null | Key | Default | Extra          | Privileges                       | Comment |
	+-------+--------------+---------------------+------+-----+---------+----------------+----------------------------------+---------+
	| id    | int          | NULL                | NO   | PRI | NULL    | auto_increment | select,insert,update,references  |         |
	+-------+--------------+---------------------+------+-----+---------+----------------+----------------------------------+---------+



## SHOW CREATE TABLE

**Through shell/cmd**

	mysql -u root -p -e "SHOW CREATE TABLE shop.customers\G" | grep -A20 "Create Table" > customers_def.sql

	**Through MySQL App/DBeaver**

	**Table description**
	SHOW CREATE TABLE Teams

	**We can see two columns which are 'Table', 'Create Table' for statement/script**

	**Output is like below**

	"Table","Create Table"
	teams,"CREATE TABLE `teams` (
	  `id` varchar(60) COLLATE utf8mb4_unicode_ci NOT NULL,
	  `league_id` varchar(60) COLLATE utf8mb4_unicode_ci NOT NULL,
	  `name` varchar(200) COLLATE utf8mb4_unicode_ci NOT NULL,
	  `captain` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
	  `coach` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
	  `home_ground` varchar(200) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
	  `titles` int DEFAULT '0',
	  `logo` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
	  `description` text COLLATE utf8mb4_unicode_ci,
	  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
	  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
	  PRIMARY KEY (`id`),
	  KEY `league_id` (`league_id`),
	  CONSTRAINT `teams_ibfk_1` FOREIGN KEY (`league_id`) REFERENCES `leagues` (`id`) ON DELETE CASCADE
	) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci"


	**View description**
	SHOW CREATE TABLE v_all_players_detail

	**We can see two columns which are `View`, `Create View`, character_set_client, collation_connection**

	**Output is like below written in SQL script as Insert**

	INSERT INTO `SHOW CREATE TABLE v_all_players_detail`
	(
	    `View`,
	    `Create View`,
	    `character_set_client`,
	    `collation_connection`
	)
	VALUES
	(
	    'v_all_players_detail',

	    'CREATE ALGORITHM = UNDEFINED
	     DEFINER = `abhig`@`localhost`
	     SQL SECURITY DEFINER
	     VIEW `v_all_players_detail` AS
	     SELECT
		 `cr`.`id` AS `player_id`,
		 `cr`.`name` AS `player_name`,
		 `cr`.`role` AS `role`,
		 `cr`.`batting_style` AS `batting_style`,
		 `cr`.`bowling_style` AS `bowling_style`,
		 `cr`.`age` AS `age`,
		 `cr`.`matches` AS `matches`,
		 `cr`.`runs` AS `runs`,
		 `cr`.`wickets` AS `wickets`,
		 `cr`.`country` AS `player_country_origin`,
		 `t`.`id` AS `team_id`,
		 `t`.`name` AS `team_name`,
		 `t`.`captain` AS `team_captain`,
		 `t`.`home_ground` AS `home_ground`,
		 `l`.`id` AS `league_id`,
		 `l`.`name` AS `league_name`,
		 `l`.`format` AS `league_format`,
		 `c`.`id` AS `country_id`,
		 `c`.`name` AS `country_name`,
		 `c`.`short_name` AS `country_short_name`,
		 `c`.`flag` AS `country_flag`,
		 `c`.`board` AS `cricket_board`
	     FROM `cricketers` AS `cr`
	     INNER JOIN `teams` AS `t`
		 ON `t`.`id` = `cr`.`team_id`
	     INNER JOIN `leagues` AS `l`
		 ON `l`.`id` = `t`.`league_id`
	     INNER JOIN `countries` AS `c`
		 ON `c`.`id` = `l`.`country_id`
	     ORDER BY
		 `c`.`name`,
		 `l`.`name`,
		 `t`.`name`,
		 `cr`.`name`',

	    'utf8mb4',
	    'utf8mb4_0900_ai_ci'
	);	




## MySQL DATA TYPES:

	**1. Numeric Data Types (Overview)**

	**UNSIGNED — removes the negative range, doubling the positive range:**

	CREATE TABLE t_signed (v INT);	**--default signed**
	CREATE TABLE t_unsigned (v INT UNSIGNED);

	INSERT INTO t_signed VALUES (-2147483648);
	INSERT INTO t_unsigned VALUES (-1);

	**Output will be like below**
	<!--
		Query OK, 1 row affected (0.00 sec) -- signed accepts the negative value
		ERROR 1264 (22003): Out of range value for column 'v' at row 1 -- unsigned rejects negative
	-->

	**ZEROFILL — implies UNSIGNED , left-pads the displayed value with zeros to the declared display width:**

	CREATE TABLE t_zf (id INT(6) ZEROFILL);
	INSERT INTO t_zf VALUES (42);
	SELECT * FROM t_zf;

	**Output will be like show id column data with '000042'**

	# Few Standards are

	| Data Type      | Storage   |          Bits |                          Signed Maximum |                         Unsigned Maximum | Notes                                         |
	| -------------- | --------- | ------------: | --------------------------------------: | ---------------------------------------: | --------------------------------------------- |
	| `BIT(1)`       | 1 bit     |             1 |                                  0 or 1 |                                   0 or 1 | Stores a single binary value                  |
	| `BIT(M)`       | 1–8 Bytes | M bits (1–64) |                                     N/A |                               **2ᴹ − 1** | Example: `BIT(8)` → 255, `BIT(16)` → 65,535   |
	| `TINYINT`      | 1 Byte    |             8 |                        2⁷ − 1 = **127** |                         2⁸ − 1 = **255** | Integer                                       |
	| `SMALLINT`     | 2 Bytes   |            16 |                    2¹⁵ − 1 = **32,767** |                     2¹⁶ − 1 = **65,535** | Integer                                       |
	| `MEDIUMINT`    | 3 Bytes   |            24 |                 2²³ − 1 = **8,388,607** |                 2²⁴ − 1 = **16,777,215** | Integer                                       |
	| `INT`          | 4 Bytes   |            32 |             2³¹ − 1 = **2,147,483,647** |              2³² − 1 = **4,294,967,295** | Integer                                       |
	| `BIGINT`       | 8 Bytes   |            64 | 2⁶³ − 1 = **9,223,372,036,854,775,807** | 2⁶⁴ − 1 = **18,446,744,073,709,551,615** | Integer                                       |
	| `FLOAT`        | 4 Bytes   |            32 |                    ~±3.402823466 × 10³⁸ |                                     Same | Approximate (≈7 decimal digits precision)     |
	| `DOUBLE`       | 8 Bytes   |            64 |            ~±1.7976931348623157 × 10³⁰⁸ |                                     Same | Approximate (≈15–17 decimal digits precision) |
	| `DECIMAL(M,D)` | Variable  |      Variable |                        Depends on **M** |                         Depends on **M** | Exact numeric type                            |


	| Definition                     |                                        Maximum Value |
	| ------------------------------ | ---------------------------------------------------: |
	| `DECIMAL(3,0)`                 |                                           **999**    | -- round to nearst rounded value, if we enter 42.9 then 43
	| `DECIMAL(5,2)`                 |                                           **999.99** |
	| `DECIMAL(8,2)`                 |                                        **999999.99** |
	| `DECIMAL(10,2)`                |                                    **99,999,999.99** |
	| `DECIMAL(18,2)`                |                              **9999999999999999.99** |
	| `DECIMAL(65,30)` *(MySQL max)* | 35 digits before decimal and 30 digits after decimal |


	| Definition |                            Maximum Value |
	| ---------- | ---------------------------------------: |
	| `BIT(1)`   |                           2¹ − 1 = **1** |
	| `BIT(2)`   |                           2² − 1 = **3** |
	| `BIT(4)`   |                          2⁴ − 1 = **15** |
	| `BIT(8)`   |                         2⁸ − 1 = **255** |
	| `BIT(16)`  |                     2¹⁶ − 1 = **65,535** |
	| `BIT(32)`  |              2³² − 1 = **4,294,967,295** |
	| `BIT(64)`  | 2⁶⁴ − 1 = **18,446,744,073,709,551,615** |

	**To Conclude all the DataTypes, check below ---- Interview memory trick**

	| Type           | Remember                                                    |
	| -------------- | ----------------------------------------------------------- |
	| `BIT(M)`       | Maximum = **2ᴹ − 1**                                        |
	| `TINYINT`      | **2⁸**                                                      |
	| `SMALLINT`     | **2¹⁶**                                                     |
	| `MEDIUMINT`    | **2²⁴**                                                     |
	| `INT`          | **2³²**                                                     |
	| `BIGINT`       | **2⁶⁴**                                                     |
	| `FLOAT`        | 32-bit IEEE 754 (~7 digits precision)                       |
	| `DOUBLE`       | 64-bit IEEE 754 (~15–17 digits precision)                   |
	| `DECIMAL(M,D)` | Exact value, maximum is all **9's** according to `M` digits | If we mention datatype as Decimal then the default is DECIMAL(10,0).


	# If we see any overflow error, then output will be like 'ERROR 1264 (22003): Out of range value for column 'stars' at row 1'


#	**DATE**
	
#	# DATE stores a calendar date (year, month, day) with no time-of-day component, in 'YYYY-MM-DD' format, range '1000-01-01' to '9999-12-31'.

	CREATE TABLE employees (id INT PRIMARY KEY, hire_date DATE);

	**Example 1 — basic insert and retrieval:**

	INSERT INTO employees VALUES (1, '2020-03-15');

	**Example 2 — flexible input formats MySQL accepts and normalizes:**

	INSERT INTO employees VALUES (2, '2020/03/15'), (3, '20200315'), (4, '20-03-15');
	SELECT * FROM employees WHERE id IN (2,3,4);
#	# Output will be like below all the rows has the same hire_date value which is '2020-03-15'.

	**Example 3 — invalid date rejected under STRICT_TRANS_TABLES:**

	INSERT INTO employees VALUES (5, '2020-02-30'); -- February never has 30 days

#	# Output will be like ERROR 1292 (22007): Incorrect date value: '2020-02-30' for column 'hire_date' at row 1.

	**Example 4 — date arithmetic with DATE_ADD / DATE_SUB / DATEDIFF:**

	SELECT
		hire_date,
		DATE_ADD(hire_date, INTERVAL 90 DAY) AS probation_end,
		DATE_SUB(hire_date, INTERVAL 1 YEAR) AS one_year_before,
		DATEDIFF(CURDATE(), hire_date) AS days_employed
	FROM employees WHERE id = 1;

#	# Output will be like below

	+------------+----------------+------------------+----------------+
	| hire_date  | probation_end  | one_year_before  | days_employed  |
	+------------+----------------+------------------+----------------+
	| 2020-03-15 | 2020-06-13     | 2019-03-15       | 2323           |
	+------------+----------------+------------------+----------------+

	**Example 5 — extracting parts of a DATE (YEAR, MONTH, DAY, DAYNAME, QUARTER):**

	SELECT '2019-03-15' ActualDate, 
		YEAR('2019-03-15') AS yr, 
		MONTH('2019-03-15') AS mo, 
		DAYNAME('2019-03-15') AS weekday,
		MONTHNAME('2019-03-15') AS monthName,
		DAYOFMONTH('2019-03-15') AS dayofMonth,
		DAYOFWEEK('2019-03-15') AS dayOfWeek,
		DAY('2019-03-15') AS dayVal, 
		QUARTER('2019-03-15') AS quarterVal;

	**below is the response**

	-----------------------------------------------------------------------------------------------------------------------------------------------------------
	ActualDate	yr	mo	weekday		monthName		dayofMonth		dayOfWeek		dayVal		quarterVal
	-----------------------------------------------------------------------------------------------------------------------------------------------------------
	2019-03-15	2019	3	Friday		March			15			6			15		1
	-----------------------------------------------------------------------------------------------------------------------------------------------------------



	**Example 6 — filtering by a date range (a very common real-world query pattern):**

	SELECT * FROM employees WHERE hire_date BETWEEN '2020-01-01' AND '2020-12-31';


	**Example 7 — the "zero date" '0000-00-00' , and how NO_ZERO_DATE changes its acceptance (recap from Part 1 Topic 27, shown here in the DATE-specific context):**

	**without 'NO_ZERO_DATE,STRICT_TRANS_TABLES';**

	SET sql_mode = '';
	INSERT INTO employees VALUES (6, '0000-00-00');
	SELECT * FROM employees WHERE id = 6;


	**Output for the above query is**

	Query OK, 1 row affected, 1 warning (0.00 sec)
	+----+------------+
	| id | hire_date  |
	+----+------------+
	| 6 | 0000-00-00  |
	+----+------------+


	**With 'NO_ZERO_DATE,STRICT_TRANS_TABLES';**

	SET sql_mode = 'NO_ZERO_DATE,STRICT_TRANS_TABLES';
	INSERT INTO employees VALUES (7, '0000-00-00');

	**Output: ERROR 1292 (22007): Incorrect date value: '0000-00-00' for column 'hire_date' at row 1**


#	**TIME**

	**Example 1,2,3 — basic time-of-day storage:**

	CREATE TABLE store_hours (day_name VARCHAR(10), opens TIME, closes TIME);
	
	INSERT INTO store_hours VALUES ('Monday', '09:00:00', '18:30:00');
	INSERT INTO race_results VALUES ('Ultra Runner', '30:15:45'); 	-- It is possible

	CREATE TABLE lap_times (car VARCHAR(30), lap_time TIME(3));
	
	INSERT INTO lap_times VALUES ('Car #7', '01:32.456');

# 	**Output is like**

	----------------------------------
	car		lap_time
	----------------------------------
	Car #7		01:32:00.456
	----------------------------------

	**If lap_time is  TIME(6), then for the above example, the response would be '01:32:00.456000'**


	**Example 4 — TIME arithmetic — computing a shift duration:**

	SELECT opens, closes, TIMEDIFF(closes, opens) AS hours_open FROM store_hours;

#	# Output is like 

	-----------------------------------------------
	opens		closes		hours_open	|
	-----------------------------------------------
	09:00:00	18:30:00	09:30:00	|
	-----------------------------------------------


	**Example 5 — negative TIME value (representing "3.5 hours behind schedule", for example):**

	CREATE TABLE schedule_delta (task VARCHAR(30), delta TIME);
	INSERT INTO schedule_delta VALUES ('Deployment', '-03:30:00');	-- Possible

	**Example 6 — out-of-range TIME value rejected:**

	INSERT INTO schedule_delta VALUES ('Overflow', '999:00:00');

#	# Output: ERROR 1292 (22007): Truncated incorrect time value: '999:00:00'


#	**DATETIME**

# 	DATETIME stores a calendar date PLUS time-of-day, 'YYYY-MM-DD HH:MM:SS[.ffffff]' , range '1000-01-01 00:00:00' to '9999-12-31 23:59:59' . 
#	Unlike TIMESTAMP , it stores exactly what you give it — no timezone conversion happens, ever.


	CREATE TABLE appointments (id INT PRIMARY KEY, scheduled_at DATETIME);
	INSERT INTO appointments VALUES (1, '2026-08-01 14:30:00');
	SELECT * FROM appointments;
	
#	# Output is like 

	-------------------------------
	id	scheduled_at
	-------------------------------
	1	2026-08-01 14:30:00
	-------------------------------


	**Example 2 — DATETIME with fractional seconds (DATETIME(3), millisecond precision):**

	CREATE TABLE precise_events (id INT PRIMARY KEY, occurred_at DATETIME(3));
	INSERT INTO precise_events VALUES (1, '2026-07-24 22:55:10.123');
	SELECT * FROM precise_events;

#	# Output is like 

	-------------------------------
	id	occurred_at
	-------------------------------
	1	2026-07-24 22:55:10.123
	-------------------------------


	CREATE TABLE audit_trail (id INT AUTO_INCREMENT PRIMARY KEY, action VARCHAR(50), created_at DATETIME DEFAULT CURRENT_TIMESTAMP());

	**Example 4 — DATETIME does NOT convert across timezones (proving the contrast with TIMESTAMP in Topic 64):**

	SET time_zone = '+00:00';
	
	INSERT INTO appointments VALUES (2, '2026-08-01 14:30:00');
	
	SET time_zone = '+05:30';
	
	SELECT * FROM appointments WHERE id = 2;

#	# Output is like 

	-------------------------------
	id	scheduled_at
	-------------------------------
	2	2026-08-01 14:30:00
	-------------------------------

	**The stored value is identical regardless of session time zone — DATETIME is timezone-naive.**

	**Example 5 — date/time arithmetic across a DATETIME range (finding overlapping appointments):**

	SELECT * FROM appointments WHERE scheduled_at BETWEEN '2026-08-01 00:00:00' AND '2026-08-01 23:59:59';

	**Example 6 — combining DATE_FORMAT for display formatting:**

	SELECT NOW() AS 'CURR_TIME', DATE_FORMAT(NOW(), '%W, %M %e, %Y at %h:%i seconds at %s, and AM/PM is %p') AS 'FORMAT_MSG';

#	# Output is like 

	-------------------------------------------------------------------------------------------------
	CURR_TIME			FORMAT_MSG
	-------------------------------------------------------------------------------------------------
	2026-08-04 22:38:37		Tuesday, August 4, 2026 at 10:38 seconds at 37, and AM/PM is PM
	-------------------------------------------------------------------------------------------------

	**Example 7 — the boundary years — DATETIME supports year 1000 to 9999, far beyond TIMESTAMP's 2038 limit:**

	INSERT INTO appointments VALUES (3, '9999-12-31 23:59:59');
	SELECT * FROM appointments WHERE id = 3;

#	# Output is like 

	+----+---------------------+
	| id | scheduled_at 	    |
	+----+---------------------+
	| 3 | 9999-12-31 23:59:59  |
	+----+---------------------+


	**Example 8 — Know the system, global timezones**

	SELECT
	    @@system_time_zone AS system_time_zone,
	    @@global.time_zone AS global_time_zone,
	    @@session.time_zone AS session_time_zone,
	    @@time_zone AS current_time_zone,
	    NOW() AS 'local_time',
	    UTC_TIMESTAMP() AS 'utc_time',
	    TIMEDIFF(NOW(), UTC_TIMESTAMP()) AS utc_offset_val;

#	# Output is like 
	    
	----------------------------------------------------------------------------------------------------------------------------------------------------------
	system_time_zone	global_time_zone	session_time_zone	current_time_zone	local_time		`utc_time`		utc_offset_val
	----------------------------------------------------------------------------------------------------------------------------------------------------------
	IST			SYSTEM			SYSTEM			SYSTEM			2026-08-04 22:51:42	2026-08-04 17:21:42	05:30:00
	----------------------------------------------------------------------------------------------------------------------------------------------------------



# 	**TIMESTAMP**

#	TIMESTAMP looks similar to DATETIME but has two crucial differences: it is always stored internally as UTC and converted to the session's time_zone on read/write, 
#	and its range is limited to '1970-01-01 00:00:01' UTC to '2038-01-19 03:14:07' UTC (the classic "Year 2038 problem," since it's stored as a 32-bit signed Unix epoch offset internally).


	**Example 1 — basic insert/retrieval, and proving timezone conversion happens:**

	CREATE TABLE login_history (id INT PRIMARY KEY, logged_in_at TIMESTAMP);
	
	SET time_zone = '+00:00';
	
	INSERT INTO login_history VALUES (1, '2026-07-24 22:55:00');
	
	SET time_zone = '+05:30';
	
	SELECT * FROM login_history WHERE id = 1;

#	# Output is like 

	+----+---------------------+
	| id | logged_in_at	    |
	+----+---------------------+
	|1   | 2026-07-25 04:25:00 |
	+----+---------------------+

#	# The same row, read back after switching the session to +05:30 , displays 5 hours 30 minutes later — proof TIMESTAMP is stored as UTC and converted on read, unlike DATETIME.

	**Example 2 — the default auto-populate behavior on INSERT and UPDATE:**

	CREATE TABLE tickets (
		id INT AUTO_INCREMENT PRIMARY KEY,
		subject VARCHAR(100),
		created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
		updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
	);

	INSERT INTO tickets (subject) VALUES ('Cannot log in');
	SELECT * FROM tickets;

#	# Output is like 

	-------------------------------------------------------------------------------------
	id	subject			created_at			updated_at
	-------------------------------------------------------------------------------------
	1	Cannot log in		2026-08-04 23:00:27		2026-08-04 23:00:27
	-------------------------------------------------------------------------------------

	UPDATE tickets SET subject = 'Cannot log in - resolved' WHERE id = 1;
	SELECT * FROM tickets;

#	# Output is like 

	-------------------------------------------------------------------------------------------
	id	subject				created_at			updated_at
	-------------------------------------------------------------------------------------------
	1	Cannot log in - resolved	2026-08-04 23:00:27		2026-08-04 23:01:39
	-------------------------------------------------------------------------------------------

	SET time_zone = '+00:00';

	SELECT * FROM tickets;

#	# Output is like 

	-------------------------------------------------------------------------------------------
	id	subject				created_at			updated_at
	-------------------------------------------------------------------------------------------
	1	Cannot log in - resolved	2026-08-04 17:30:27		2026-08-04 17:31:39
	-------------------------------------------------------------------------------------------

#	# Output is like 

	SET time_zone = '+05:30';

	SELECT * FROM tickets;

	-------------------------------------------------------------------------------------------
	id	subject				created_at			updated_at
	-------------------------------------------------------------------------------------------
	1	Cannot log in - resolved	2026-08-04 23:00:27		2026-08-04 23:01:39
	-------------------------------------------------------------------------------------------



	**Example 3 — the Year 2038 boundary (out-of-range rejected):**

	INSERT INTO login_history VALUES (2, '2038-01-19 03:14:08');

	**Output: ERROR 1292 (22007): Incorrect datetime value: '2038-01-19 03:14:08' for column 'logged_in_at' at row 1**


	**Example 4 — TIMESTAMP with explicit fractional seconds precision:**

	CREATE TABLE api_requests (id INT PRIMARY KEY, requested_at TIMESTAMP(6));
	INSERT INTO api_requests VALUES (1, '2026-07-24 22:55:00.123456');
	SELECT * FROM api_requests;

#	# Output is like 

	+----+----------------------------+
	| id | requested_at 		   |
	+----+----------------------------+
	| 1  | 2026-07-24 22:55:00.123456 |
	+----+----------------------------+


	**Example 5 — using UNIX_TIMESTAMP() and FROM_UNIXTIME() alongside TIMESTAMP columns:**

	SELECT logged_in_at, UNIX_TIMESTAMP(logged_in_at) AS epoch, FROM_UNIXTIME(UNIX_TIMESTAMP(logged_in_at)) AS round_trip
	FROM login_history WHERE id = 1;

#	# Output is like 

	+---------------------+------------+---------------------+
	| logged_in_at        | epoch      | round_trip          |
	+---------------------+------------+---------------------+
	| 2026-07-25 04:25:00 | 1784933700 | 2026-07-25 04:25:00 |
	+---------------------+------------+---------------------+

#	How to Retrive UnixTimestamp value from the above

	SELECT FROM_UNIXTIME(1785032100);
	
	-------------------------------
	  `FROM_UNIXTIME(1785032100)`
	-------------------------------
	   2026-07-26 07:45:00
	-------------------------------
	
	SELECT FROM_UNIXTIME(1784933700);
	
	-------------------------------
	  `FROM_UNIXTIME(1784933700)`
	-------------------------------
	   2026-07-25 04:25:00
	-------------------------------

	**Example 6 — DEFAULT + ON UPDATE combined with an explicit override on insert (bypassing auto-populate):**

	INSERT INTO tickets (subject, created_at) VALUES ('Backdated ticket', '2020-01-01 00:00:00');
	SELECT * FROM tickets WHERE subject = 'Backdated ticket';

#	# Output is like 

	+----+-------------------+---------------------+---------------------+
	| id | subject           | created_at          | updated_at          |
	+----+-------------------+---------------------+---------------------+
	| 2  | Backdated ticket  | 2020-01-01 00:00:00 | 2026-07-24 22:59:00 |
	+----+-------------------+---------------------+---------------------+

#	# created_at accepted the explicit value instead of auto-populating, because an explicit value was provided; updated_at still auto-populated since no value was given for it.

	**Example 7 — multiple TIMESTAMP columns in one table (only one can auto-initialize by default pre-5.6.5; MySQL 8.0 allows several):**

	CREATE TABLE multi_ts (
		id INT PRIMARY KEY,
		started_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
		approved_at TIMESTAMP NULL DEFAULT NULL
	);

	INSERT INTO multi_ts (id) VALUES (1);
	UPDATE multi_ts SET approved_at = NOW() WHERE id = 1;
	SELECT * FROM multi_ts;

#	# Output is like 

	---------------------------------------------------------
	id	started_at		approved_at
	---------------------------------------------------------
	1	2026-08-04 23:10:46	2026-08-04 23:11:13
	---------------------------------------------------------

# 	YEAR

	**Only Year format values be inserted into below table. or we can add 0-9 or 01-99 which are under 99, then it will pick past year value.**
	**Let's say, if it is 01 to 69, then inserted value is 2001 to 2069, if it is more than 69, then 1970-1999**
	**If we insert as 0, 00, 000 or 0000, then it will be stored as 0 only.**
	**The cutoff at 69/70 is an arbitrary pivot year chosen by MySQL to interpret 2-digit years. There is no technical reason that makes 69 special.**
	**Notice that even if the current year (2071) has absolutely no effect. Let's say I inserted 71 into the above table, and my current date is 2072-05-05**
	**We can store the year values upto 2155 year only because Year is 1Byte storage DT. Means 8 bits = 2^8 = 256. So, it will store only 256 values from 1991 along with 0000.**
	
	| Input | Stored Value |
	| ----: | ------------ |
	|    00 | 2000         |
	| 01–69 | 2001–2069    |
	| 70–99 | 1970–1999    |

	
	**Few Queries**
	CREATE TABLE publications (title VARCHAR(100), year_published YEAR);
	INSERT INTO publications VALUES ('MySQL Reference Manual', 2026);
	SELECT * FROM publications WHERE year_published >= YEAR(CURDATE()) - 5;

	
	SELECT NOW(); -- current DATETIME, session timezone
	
	SELECT CURDATE(); -- current DATE
	
	SELECT CURTIME(); -- current TIME
	
	SELECT UTC_TIMESTAMP(); -- current DATETIME in UTC regardless of session timezone
	
	SELECT DATE_ADD('2026-01-31', INTERVAL 1 MONTH); 	-- 2026-02-28 (clamped to last valid day)

	SELECT TIMESTAMPDIFF(YEAR, '1990-05-14', CURDATE()); -- age in whole years

	SELECT LAST_DAY('2026-02-01');	-- 2026-02-28, last day of that month

	SELECT STR_TO_DATE('15-03-2026', '%d-%m-%Y');	-- parses a custom-format string into a DATE



#	**ALL DATE TIME FUNCTIONS**

**PART-1**

	SELECT 'NOW()' AS ColumnName, NOW() AS Value

	UNION ALL
	SELECT 'CURRENT_TIMESTAMP()', CURRENT_TIMESTAMP()

	UNION ALL
	SELECT 'CURRENT_DATE()', CURRENT_DATE()

	UNION ALL
	SELECT 'CURDATE()', CURDATE()

	UNION ALL
	SELECT 'CURRENT_TIME()', CURRENT_TIME()

	UNION ALL
	SELECT 'CURTIME()', CURTIME()

	UNION ALL
	SELECT 'LOCALTIME()', LOCALTIME()

	UNION ALL
	SELECT 'LOCALTIMESTAMP()', LOCALTIMESTAMP()

	UNION ALL
	SELECT 'SYSDATE()', SYSDATE()

	UNION ALL
	SELECT 'DATE(NOW())', DATE(NOW())

	UNION ALL
	SELECT 'TIME(NOW())', TIME(NOW())

	UNION ALL
	SELECT 'YEAR(NOW())', YEAR(NOW())

	UNION ALL
	SELECT 'MONTH(NOW())', MONTH(NOW())

	UNION ALL
	SELECT 'MONTHNAME(NOW())', MONTHNAME(NOW())

	UNION ALL
	SELECT 'DAY(NOW())', DAY(NOW())

	UNION ALL
	SELECT 'DAYOFMONTH(NOW())', DAYOFMONTH(NOW())

	UNION ALL
	SELECT 'DAYOFWEEK(NOW())', DAYOFWEEK(NOW())

	UNION ALL
	SELECT 'DAYOFYEAR(NOW())', DAYOFYEAR(NOW())

	UNION ALL
	SELECT 'DAYNAME(NOW())', DAYNAME(NOW())

	UNION ALL
	SELECT 'WEEKDAY(NOW())', WEEKDAY(NOW())

	UNION ALL
	SELECT 'WEEK(NOW())', WEEK(NOW())

	UNION ALL
	SELECT 'WEEKOFYEAR(NOW())', WEEKOFYEAR(NOW())

	UNION ALL
	SELECT 'YEARWEEK(NOW())', YEARWEEK(NOW())

	UNION ALL
	SELECT 'QUARTER(NOW())', QUARTER(NOW())

	UNION ALL
	SELECT 'HOUR(NOW())', HOUR(NOW())

	UNION ALL
	SELECT 'MINUTE(NOW())', MINUTE(NOW())

	UNION ALL
	SELECT 'SECOND(NOW())', SECOND(NOW())

	UNION ALL
	SELECT 'MICROSECOND(NOW())', MICROSECOND(NOW());
	    
	**below is the response**
	    
	--------------------------------------------------------
	ColumnName			Value
	--------------------------------------------------------
	NOW()				2026-08-05 11:56:39
	CURRENT_TIMESTAMP()		2026-08-05 11:56:39
	CURRENT_DATE()			2026-08-05
	CURDATE()			2026-08-05
	CURRENT_TIME()			11:56:39
	CURTIME()			11:56:39
	LOCALTIME()			2026-08-05 11:56:39
	LOCALTIMESTAMP()		2026-08-05 11:56:39
	SYSDATE()			2026-08-05 11:56:39
	DATE(NOW())			2026-08-05
	TIME(NOW())			11:56:39
	YEAR(NOW())			2026
	MONTH(NOW())			8
	MONTHNAME(NOW())		August
	DAY(NOW())			5
	DAYOFMONTH(NOW())		5
	DAYOFWEEK(NOW())		4
	DAYOFYEAR(NOW())		217
	DAYNAME(NOW())			Wednesday
	WEEKDAY(NOW())			2
	WEEK(NOW())			31
	WEEKOFYEAR(NOW())		32
	YEARWEEK(NOW())			202631
	QUARTER(NOW())			3
	HOUR(NOW())			11
	MINUTE(NOW())			56
	SECOND(NOW())			39
	MICROSECOND(NOW())		0
	--------------------------------------------------------

**PART-2**
	
	SELECT 'DATE_ADD(CURDATE(), INTERVAL 10 DAY)' AS ColumnName, DATE_ADD(CURDATE(), INTERVAL 10 DAY) AS Value

	UNION ALL
	SELECT 'DATE_SUB(CURDATE(), INTERVAL 10 DAY)', DATE_SUB(CURDATE(), INTERVAL 10 DAY)

	UNION ALL
	SELECT 'ADDDATE(CURDATE(), INTERVAL 15 DAY)', ADDDATE(CURDATE(), INTERVAL 15 DAY)

	UNION ALL
	SELECT 'ADDDATE(CURDATE(), 15)', ADDDATE(CURDATE(), 15)

	UNION ALL
	SELECT 'ADDTIME(''10:20:30'', ''02:15:10'')', ADDTIME('10:20:30', '02:15:10')

	UNION ALL
	SELECT 'SUBDATE(CURDATE(), INTERVAL 20 DAY)', SUBDATE(CURDATE(), INTERVAL 20 DAY)

	UNION ALL
	SELECT 'SUBDATE(CURDATE(), 20)', SUBDATE(CURDATE(), 20)

	UNION ALL
	SELECT 'SUBTIME(''10:20:30'', ''01:15:10'')', SUBTIME('10:20:30', '01:15:10')

	UNION ALL
	SELECT 'DATEDIFF(''2026-12-31'', ''2026-01-01'')', DATEDIFF('2026-12-31', '2026-01-01')

	UNION ALL
	SELECT 'TIMEDIFF(''18:45:30'', ''10:15:20'')', TIMEDIFF('18:45:30', '10:15:20')

	UNION ALL
	SELECT 'TIMESTAMP(''2026-08-04'', ''10:20:30'')', TIMESTAMP('2026-08-04', '10:20:30')

	UNION ALL
	SELECT 'TIMESTAMPADD(DAY, 30, CURDATE())', TIMESTAMPADD(DAY, 30, CURDATE())

	UNION ALL
	SELECT 'TIMESTAMPADD(MONTH, 2, CURDATE())', TIMESTAMPADD(MONTH, 2, CURDATE())

	UNION ALL
	SELECT 'TIMESTAMPADD(YEAR, 1, CURDATE())', TIMESTAMPADD(YEAR, 1, CURDATE())

	UNION ALL
	SELECT 'TIMESTAMPDIFF(DAY, ''2026-01-01'', ''2026-12-31'')', TIMESTAMPDIFF(DAY, '2026-01-01', '2026-12-31')

	UNION ALL
	SELECT 'TIMESTAMPDIFF(MONTH, ''2025-01-01'', CURDATE())', TIMESTAMPDIFF(MONTH, '2025-01-01', CURDATE())

	UNION ALL
	SELECT 'TIMESTAMPDIFF(YEAR, ''2000-01-01'', CURDATE())', TIMESTAMPDIFF(YEAR, '2000-01-01', CURDATE())

	UNION ALL
	SELECT 'MAKEDATE(2026, 100)', MAKEDATE(2026, 100)

	UNION ALL
	SELECT 'MAKETIME(14, 35, 50)', MAKETIME(14, 35, 50);

	
	**below is the response**
	
	--------------------------------------------------------------------
	ColumnName						Value
	--------------------------------------------------------------------
	DATE_ADD(CURDATE(), INTERVAL 10 DAY)			2026-08-15
	DATE_SUB(CURDATE(), INTERVAL 10 DAY)			2026-07-26
	ADDDATE(CURDATE(), INTERVAL 15 DAY)			2026-08-20
	ADDDATE(CURDATE(), 15)					2026-08-20
	ADDTIME('10:20:30', '02:15:10')				12:35:40
	SUBDATE(CURDATE(), INTERVAL 20 DAY)			2026-07-16
	SUBDATE(CURDATE(), 20)					2026-07-16
	SUBTIME('10:20:30', '01:15:10')				09:05:20
	DATEDIFF('2026-12-31', '2026-01-01')			364
	TIMEDIFF('18:45:30', '10:15:20')			08:30:10
	TIMESTAMP('2026-08-04', '10:20:30')			2026-08-04 10:20:30
	TIMESTAMPADD(DAY, 30, CURDATE())			2026-09-04
	TIMESTAMPADD(MONTH, 2, CURDATE())			2026-10-05
	TIMESTAMPADD(YEAR, 1, CURDATE())			2027-08-05
	TIMESTAMPDIFF(DAY, '2026-01-01', '2026-12-31')		364
	TIMESTAMPDIFF(MONTH, '2025-01-01', CURDATE())		19
	TIMESTAMPDIFF(YEAR, '2000-01-01', CURDATE())		26
	MAKEDATE(2026, 100)					2026-04-10
	MAKETIME(14, 35, 50)					14:35:50
	--------------------------------------------------------------------


**PART-3**

	SELECT 'LAST_DAY(CURDATE())' AS ColumnName, LAST_DAY(CURDATE()) AS Value

	UNION ALL
	SELECT 'PERIOD_ADD(202508, 6)', PERIOD_ADD(202508, 6)

	UNION ALL
	SELECT 'PERIOD_DIFF(202602, 202508)', PERIOD_DIFF(202602, 202508)

	UNION ALL
	SELECT 'TO_DAYS(CURDATE())', TO_DAYS(CURDATE())

	UNION ALL
	SELECT 'TO_SECONDS(NOW())', TO_SECONDS(NOW())

	UNION ALL
	SELECT 'UNIX_TIMESTAMP()', UNIX_TIMESTAMP()

	UNION ALL
	SELECT 'UNIX_TIMESTAMP(NOW())', UNIX_TIMESTAMP(NOW())

	UNION ALL
	SELECT 'FROM_UNIXTIME(UNIX_TIMESTAMP())', FROM_UNIXTIME(UNIX_TIMESTAMP())

	UNION ALL
	SELECT 'FROM_DAYS(739900)', FROM_DAYS(739900)

	UNION ALL
	SELECT 'SEC_TO_TIME(3661)', SEC_TO_TIME(3661)

	UNION ALL
	SELECT 'TIME_TO_SEC(''12:30:45'')', TIME_TO_SEC('12:30:45')

	UNION ALL
	SELECT 'STR_TO_DATE(''15-08-2025'',''%d-%m-%Y'')',  STR_TO_DATE('15-08-2025','%d-%m-%Y')

	UNION ALL
	SELECT 'DATE_FORMAT(CURDATE(), ''%W, %d %M %Y'')', DATE_FORMAT(CURDATE(), '%W, %d %M %Y')

	UNION ALL
	SELECT 'TIME_FORMAT(CURTIME(), ''%H:%i:%s'')', TIME_FORMAT(CURTIME(), '%H:%i:%s')

	UNION ALL
	SELECT 'EXTRACT(YEAR FROM NOW())', EXTRACT(YEAR FROM NOW())

	UNION ALL
	SELECT 'EXTRACT(MONTH FROM NOW())', EXTRACT(MONTH FROM NOW())

	UNION ALL
	SELECT 'EXTRACT(DAY FROM NOW())', EXTRACT(DAY FROM NOW())

	UNION ALL
	SELECT 'EXTRACT(HOUR FROM NOW())', EXTRACT(HOUR FROM NOW())

	UNION ALL
	SELECT 'EXTRACT(MINUTE FROM NOW())', EXTRACT(MINUTE FROM NOW())

	UNION ALL
	SELECT 'EXTRACT(SECOND FROM NOW())', EXTRACT(SECOND FROM NOW())

	UNION ALL
	SELECT 'GET_FORMAT(DATE, ''ISO'')', GET_FORMAT(DATE, 'ISO')

	UNION ALL
	SELECT 'GET_FORMAT(TIME, ''ISO'')', GET_FORMAT(TIME, 'ISO')

	UNION ALL
	SELECT 'GET_FORMAT(DATETIME, ''ISO'')', GET_FORMAT(DATETIME, 'ISO')

	UNION ALL
	SELECT 'CONVERT_TZ(NOW(), ''+00:00'', ''+05:30'')', CONVERT_TZ(NOW(), '+00:00', '+05:30')

	UNION ALL
	SELECT 'UTC_DATE()', UTC_DATE()

	UNION ALL
	SELECT 'UTC_TIME()', UTC_TIME()

	UNION ALL
	SELECT 'UTC_TIMESTAMP()', UTC_TIMESTAMP();


	**below is the response**

	-------------------------------------------------------------------------
	ColumnName					Value
	-------------------------------------------------------------------------
	LAST_DAY(CURDATE())				2026-08-31
	PERIOD_ADD(202508, 6)				202602
	PERIOD_DIFF(202602, 202508)			6
	TO_DAYS(CURDATE())				740198
	TO_SECONDS(NOW())				63953151087
	UNIX_TIMESTAMP()				1785912087
	UNIX_TIMESTAMP(NOW())				1785912087
	FROM_UNIXTIME(UNIX_TIMESTAMP())			2026-08-05 12:11:27
	FROM_DAYS(739900)				2025-10-11
	SEC_TO_TIME(3661)				01:01:01
	TIME_TO_SEC('12:30:45')				45045
	STR_TO_DATE('15-08-2025','%d-%m-%Y')		2025-08-15
	DATE_FORMAT(CURDATE(), '%W, %d %M %Y')		Wednesday, 05 August 2026
	TIME_FORMAT(CURTIME(), '%H:%i:%s')		12:11:27
	EXTRACT(YEAR FROM NOW())			2026
	EXTRACT(MONTH FROM NOW())			8
	EXTRACT(DAY FROM NOW())				5
	EXTRACT(HOUR FROM NOW())			12
	EXTRACT(MINUTE FROM NOW())			11
	EXTRACT(SECOND FROM NOW())			27
	GET_FORMAT(DATE, 'ISO')				%Y-%m-%d
	GET_FORMAT(TIME, 'ISO')				%H:%i:%s
	GET_FORMAT(DATETIME, 'ISO')			%Y-%m-%d %H:%i:%s
	CONVERT_TZ(NOW(), '+00:00', '+05:30')		2026-08-05 17:41:27
	UTC_DATE()					2026-08-05
	UTC_TIME()					06:41:27
	UTC_TIMESTAMP()					2026-08-05 06:41:27
	-------------------------------------------------------------------------



# CHAR, VARCHAR, TEXTTYPES, BLOBTYPES

	**Max characters Limit for this CHAR datatype for charset 'utf8mb4' is '255' which is fixed for all Charsets.**
	**For CHAR datatype, if we define 10 chars when creation, it consumes all the length if we mention under 10 chars too.**
	**For VARCHAR datatype, if we define 10 chars when creation, it consumes only the used chars length even if we mention under 10 chars.**
	**Max characters Limit for this CHAR datatype for charset 'utf8mb4' is '16383' because which uses up to 4 bytes per character. so ((65536/4) - 1)**
	**If it is latin1 (1 byte per character) then max is 65535 chars only**
	**If it is utf8 (up to 3 bytes) then max is (65536/3) - 1 chars only**
	**Internally, MySQL uses 2 bytes to store the row length. Means, 2 * 8(bits) = 16bits = 2^16. So 65,535 bytes = 64KB - 1 = 64*1025 - 1;**
	
#	SQL Error [1074] [42000]: Column length too big for column 'name' (max = 16383); use BLOB or TEXT instead.
	

	---------------------------------------------------------------------------------------------------------------------------------------------------------------------
	Type			Length Field		What It Stores				Actual Data Stored Where?
	---------------------------------------------------------------------------------------------------------------------------------------------------------------------
	`CHAR`			None			Not needed (fixed size)			Always in the row
	`VARCHAR`		1 or 2 bytes		Length of the string			In the row (may be moved off-page for very large values in some row formats)
	`TINYTEXT`		1 byte			Length (0–255)				Text data
	`TEXT`			2 bytes			Length (0–65,535)			Text data (large values may be off-page)
	`MEDIUMTEXT`		3 bytes			Length (0–16,777,215)			Text data
	`LONGTEXT`		4 bytes			Length (0–4,294,967,295)		Text data
	`TINYBLOB`		1 byte			Length					Binary data
	`BLOB`			2 bytes			Length					Binary data
	`MEDIUMBLOB`		3 bytes			Length					Binary data
	`LONGBLOB`		4 bytes			Length					Binary data
	---------------------------------------------------------------------------------------------------------------------------------------------------------------------

	---------------------------------------------------------------------------------------------------------------------------------------------------------------------
	Data Type		Can realistically require off-page storage?			Why
	---------------------------------------------------------------------------------------------------------------------------------------------------------------------
	CHAR			❌ No								Fixed-length, maximum 255 characters
	VARCHAR			✅ Sometimes							If the stored value and row layout make it beneficial or necessary 
	TINYTEXT		❌ Practically no						Maximum 255 bytes
	TEXT			✅ Yes								Up to 64 KB
	MEDIUMTEXT		✅ Yes								Up to 16 MB
	LONGTEXT		✅ Yes								Up to 4 GB
	TINYBLOB		❌ Practically no						Maximum 255 bytes
	BLOB			✅ Yes								Up to 64 KB
	MEDIUMBLOB		✅ Yes								Up to 16 MB
	LONGBLOB		✅ Yes								Up to 4 GB
	---------------------------------------------------------------------------------------------------------------------------------------------------------------------



	**One small refinement**
	<!--
		Strictly speaking, InnoDB's storage algorithm is based on row format and row size, not solely on the data type. 
		However, from a practical perspective, a TINYTEXT is so small (255 bytes maximum) that you generally won't encounter it being moved off-page,
		whereas larger TEXT and BLOB types commonly do because they can exceed the capacity of a data page. 
		This practical distinction is what you'll typically see in real-world applications and interviews.
	-->
	
	**Where are those pages physically?**
	
	innodb_file_per_table=ON

	/var/lib/mysql/TestDB/
	
	example : books.ibd
	

#	ENUM

# 	ENUM('val1',...) restricts a column to exactly one value from a predefined list, stored internally as a compact integer index — efficient and self-documenting for small, stable sets of options.
	
	**Example 1 — basic use for an order status:**

	CREATE TABLE orders (id INT PRIMARY KEY, status ENUM('pending','shipped','delivered','cancelled'));
	INSERT INTO orders VALUES (1, 'shipped');
	SELECT * FROM orders;

	SELECT status, status + 0 AS internal_index FROM orders;	
	**-- Get the index of inserted enum value for each row of the table, ex: 3 for delivered. Index starts from 1.**

	INSERT INTO orders VALUES (2, 'refunded');
	**Output: ERROR 1265 (01000): Data truncated for column 'status' at row 1 (or a hard error under STRICT mode, silently becomes '' otherwise)**

	**Example 4 — sorting by ENUM sorts by the DEFINED ORDER, not alphabetically (a powerful, often-missed feature):**

	INSERT INTO orders VALUES (3, 'pending'), (4, 'cancelled'), (5, 'delivered');
	SELECT * FROM orders ORDER BY status;

	**--('pending','shipped','delivered','cancelled') , so the true sort result is:**


	**Example 5 — adding a new value requires an ALTER TABLE (an ENUM's inherent maintenance cost):**

	ALTER TABLE orders MODIFY COLUMN status ENUM('pending','shipped','delivered','cancelled','returned');
	INSERT INTO orders VALUES (6, 'returned');
	SELECT * FROM orders WHERE id = 6;


#	SET

# 	SET('val1',...) allows a column to hold zero or more values from a predefined list of up to 64 members, stored internally as a bitmask — one bit per possible member.

	**Example 1 — basic use for multi-select tags:**

	CREATE TABLE articles (id INT PRIMARY KEY, tags SET('sql','nosql','cloud','devops','security'));
	INSERT INTO articles VALUES (1, 'sql,cloud');
	SELECT * FROM articles;

	+----+------------+
	| id | tags       |
	+----+------------+
	|1   | sql,cloud  |
	+----+------------+

	**Example 2 — the internal bitmask representation:**

	SELECT tags, tags + 0 AS bitmask FROM articles;

	**Output is**

	+------------+----------+
	| tags       | bitmask  |
	+------------+----------+
	| sql,cloud  | 5        |
	+------------+----------+

	**Because sql is bit 0 (value 1), cloud is bit 2 (value 4); 1 + 4 = 5 .**

	**Example 3 — using FIND_IN_SET() to check membership:**

	SELECT * FROM articles WHERE FIND_IN_SET('cloud', tags) > 0;

	**Output will be the same above record**


	**Example 4 — inserting a duplicate value in the SET list — MySQL silently de-duplicates:**

	INSERT INTO articles VALUES (2, 'sql,sql,devops');

	SELECT * FROM articles WHERE id = 2;

	+----+---------------+
	| id | tags          |
	+----+---------------+
	| 2  | sql,devops    |
	+----+---------------+


	**Example 5 — inserting a value NOT in the defined list:**

	INSERT INTO articles VALUES (3, 'sql,blockchain');

	**Output: ERROR 1265 (01000): Data truncated for column 'tags' at row 1 (under STRICT mode: a hard error; the invalid member is simply dropped otherwise)**



#	JSON

# 	JSON type stores validated JSON documents in an efficient internal binary format, with dedicated operators and functions for querying and modifying nested structure directly in SQL.

	**Example 1 — basic insert with automatic validation:**

	CREATE TABLE user_profiles (id INT PRIMARY KEY, preferences JSON);
	INSERT INTO user_profiles VALUES (1, '{"theme": "dark", "notifications": {"email": true, "sms": false}}');
	SELECT * FROM user_profiles;

	+----+-------------------------------------------------------------------+
	| id | preferences                                                       |
	+----+-------------------------------------------------------------------+
	| 1  | {"theme": "dark", "notifications": {"email": true, "sms": false}} |
	+----+-------------------------------------------------------------------+

	**Example 2 — invalid JSON is rejected at insert time (unlike a plain TEXT column, which would accept any string):**

	INSERT INTO user_profiles VALUES (2, '{invalid json}');

	**Output: ERROR 3140 (22032): Invalid JSON text: "Invalid value." at position 1 in value for column 'user_profiles.preferences'.**

	**Example 3 — extracting a nested value with -> (JSON_EXTRACT) and ->> (unquoted extract):**

	SELECT id,
		preferences->'$.theme' AS theme_quoted,
		preferences->>'$.theme' AS theme_unquoted,
		preferences->>'$.notifications.email' AS email_enabled_unquoted
	FROM user_profiles WHERE id = 1;

	---------------------------------------------------------------
	id	theme_quoted	theme_unquoted	email_enabled_unquoted
	---------------------------------------------------------------
	1	"dark"		dark		true
	---------------------------------------------------------------


	**Example 4 — updating a nested value with JSON_SET :**

	UPDATE user_profiles 
		SET preferences = JSON_SET(preferences, '$.theme', 'light')
		WHERE id = 1;
	SELECT preferences->>'$.theme' FROM user_profiles WHERE id = 1;


	+---------------------------+
	| preferences->>'$.theme'   |
	+---------------------------+
	| light                     |
	+---------------------------+


	**Example 5 — querying inside a JSON array with JSON_CONTAINS :**

	CREATE TABLE product_tags (id INT PRIMARY KEY, tags JSON);
	INSERT INTO product_tags VALUES (1, '["electronics", "sale", "featured"]');
	SELECT * FROM product_tags WHERE JSON_CONTAINS(tags, '"sale"');

	+----+----------------------------------------+
	| id | tags                                   |
	+----+----------------------------------------+
	| 1  | ["electronics", "sale", "featured"]    |
	+----+----------------------------------------+


	**Example 6 — a generated column indexing a JSON path for fast lookups (the standard way to make JSON queries indexable):**

	ALTER TABLE user_profiles
		ADD COLUMN theme_extracted VARCHAR(20) GENERATED ALWAYS AS (preferences->>'$.theme') STORED,
		ADD INDEX idx_theme (theme_extracted);

	SELECT * FROM user_profiles WHERE theme_extracted = 'light';


	+----+--------------------------------------------------------------------+------------------+
	| id | preferences                                                        | theme_extracted  |
	+----+--------------------------------------------------------------------+------------------+
	| 1  | {"theme": "light", "notifications": {"email": true, "sms": false}} | light            |
	+----+--------------------------------------------------------------------+------------------+


	EXPLAIN SELECT * FROM user_profiles WHERE theme_extracted = 'light';

	+----+-------------+----------------+------+---------------+------------+---------+-------+------+
	| id | select_type | table         | type | possible_keys | key       | key_len | ref   | rows   |
	+----+-------------+----------------+------+---------------+------------+---------+-------+------+
	| 1  | SIMPLE      | user_profiles | ref  | idx_theme     | idx_theme | 83      | const | 1      |
	+----+-------------+----------------+------+---------------+------------+---------+-------+------+


	**Without the generated+indexed column, a query filtering directly on preferences->>'$.theme' would require a full table scan,**
	**evaluating the JSON path on every row; the stored generated column makes it a normal indexed lookup.**


	**Example 7 — JSON_TABLE, converting a JSON array into relational rows:**

	SELECT * FROM JSON_TABLE(
		'[{"name":"Alice","age":30}, {"name":"Bob","age":25}]',
		'$[*]' COLUMNS (name VARCHAR(50) PATH '$.name', age INT PATH '$.age')
	) AS jt;


	+--------+-----+
	| name   | age |
	+--------+-----+
	| Alice  | 30  |
	| Bob    | 25  |
	+--------+-----+


# 	NULL Values

	**NULL represents "unknown" or "absent" — it is not zero, not an empty string, and famously does not equal itself under standard SQL three-valued logic**

	**Example 1 — NULL is not equal to anything, including itself:**

	SELECT NULL = NULL AS test1, NULL = 5 AS test2, NULL IS NULL AS test3;

	+--------+--------+--------+
	| test1  | test2  | test3  |
	+--------+--------+--------+
	| NULL   | NULL   | 1      |
	+--------+--------+--------+

	**NULL = NULL evaluates to NULL (not TRUE ) — you must always use IS NULL / IS NOT NULL , never = NULL**

	**Example 2 — the common WHERE-clause mistake and its fix:**

	CREATE TABLE tasks (id INT PRIMARY KEY, assigned_to VARCHAR(50));
	INSERT INTO tasks VALUES (1, 'Alice'), (2, NULL), (3, 'Bob');

	SELECT * FROM tasks WHERE assigned_to = NULL; 	-- wrong: matches nothing
	SELECT * FROM tasks WHERE assigned_to IS NULL; 	-- correct

	**Example 3 — NULL propagation through arithmetic and string concatenation:**

	SELECT 5 + NULL AS arith_result, CONCAT('Hello ', NULL, ' World') AS concat_result;

	+---------------+---------------------+
	| arith_result  | concat_result       |
	+---------------+---------------------+
	| NULL          | NULL                |
	+---------------+---------------------+

	**Any arithmetic or CONCAT() involving NULL produces NULL — use IFNULL() / COALESCE() to substitute a default when this isn't desired.**


	**Example 4 — COALESCE and IFNULL to handle NULL gracefully:**

	SELECT id, 
		IFNULL(assigned_to, 'Unassigned') AS assignee,
		COALESCE(assigned_to, 'Unassigned') AS assignee2
	FROM tasks;


	+----+--------------+--------------+
	| id | assignee     | assignee2    |
	+----+--------------+--------------+
	| 1  | Alice        | Alice        |
	| 2  | Unassigned   | Unassigned   |
	| 3  | Bob          | Bob          |
	+----+--------------+--------------+


	**Example 5 — NULL and aggregate functions (COUNT, AVG, SUM all IGNORE NULLs, except COUNT(*)):**

	INSERT INTO tasks VALUES (4, NULL);
	SELECT COUNT(*) AS total_rows, COUNT(assigned_to) AS non_null_count FROM tasks;


	+-------------+-----------------+
	| total_rows  | non_null_count  |
	+-------------+-----------------+
	| 4           | 2               |
	+-------------+-----------------+

	**COUNT(*) counts every row including NULLs; COUNT(column) only counts non-NULL values in that column — a frequent source of subtle reporting bugs when the two are confused.**


	**Example 6 — NULL in a UNIQUE index — multiple NULLs are allowed (NULL is never considered a duplicate of another NULL for uniqueness purposes):**

	CREATE TABLE optional_emails (id INT PRIMARY KEY, email VARCHAR(150) UNIQUE);
	INSERT INTO optional_emails VALUES (1, NULL), (2, NULL);
	SELECT * FROM optional_emails;

	+----+--------+
	| id | email  |
	+----+--------+
	| 1 | NULL    |
	| 2 | NULL    |
	+----+--------+

	**Both inserts succeeded despite the UNIQUE constraint — NULL is exempt from uniqueness checking, unlike every other value**
	

	**Example 7 — NULL-safe equality operator <=> , which treats two NULLs as equal:**

	SELECT NULL <=> NULL AS null_safe_eq, 5 <=> NULL AS mixed;

	+----------------+---------+
	| null_safe_eq   | mixed   |
	+----------------+---------+
	| 1              | 0       |
	+----------------+---------+


#	DEFAULT Values

	**The DEFAULT clause supplies a value automatically when an INSERT omits that column.**

	CREATE TABLE subscriptions (id INT PRIMARY KEY, plan VARCHAR(20) DEFAULT 'free');
	INSERT INTO subscriptions (id) VALUES (1);

	(OR)

	INSERT INTO subscriptions (id, plan) VALUES (2, DEFAULT);	--Possible same as the above query

	**a function-based default, CURRENT_TIMESTAMP :**

	CREATE TABLE sessions (id INT PRIMARY KEY, started_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP);
	INSERT INTO sessions (id) VALUES (1);
	SELECT * FROM sessions;

	+----+---------------------+
	| id | started_at          |
	+----+---------------------+
	| 1  | 2026-07-24 22:55:00 |
	+----+---------------------+


	**an expression default (MySQL 8.0.13+, evaluated per row at insert time):**

	CREATE TABLE carts (id INT PRIMARY KEY, expires_at DATETIME DEFAULT (NOW() + INTERVAL 30 MINUTE));
	INSERT INTO carts (id) VALUES (1);
	SELECT * FROM carts;

	+----+---------------------+
	| id | expires_at          |
	+----+---------------------+
	| 1  | 2026-07-24 23:25:00 |
	+----+---------------------+


	**no DEFAULT specified and column is nullable → implicit default of NULL:**

	CREATE TABLE notes (id INT PRIMARY KEY, note VARCHAR(200));
	INSERT INTO notes (id) VALUES (1);

	+----+-------+
	| id | note  |
	+----+-------+
	| 1  | NULL  |
	+----+-------+


	**a column that is NOT NULL with no explicit DEFAULT — inserting without it fails under STRICT mode:**

	CREATE TABLE required_field (id INT PRIMARY KEY, code VARCHAR(10) NOT NULL);
	INSERT INTO required_field (id) VALUES (1);

	**Output: ERROR 1364 (HY000): Field 'code' doesn't have a default value**


	**changing a column's default after the table already exists, via ALTER TABLE:**

	ALTER TABLE subscriptions ALTER COLUMN plan SET DEFAULT 'trial';
	INSERT INTO subscriptions (id) VALUES (3);
	SELECT * FROM subscriptions WHERE id = 3;

	+----+--------+
	| id | plan   |
	+----+--------+
	| 3  | trial  |
	+----+--------+


#	AUTO_INCREMENT

	**AUTO_INCREMENT generates a unique sequential integer automatically on insert.**
	**Exactly one AUTO_INCREMENT column is allowed per table, and it must be indexed (typically as the PRIMARY KEY )**

	CREATE TABLE items (id INT AUTO_INCREMENT PRIMARY KEY, name VARCHAR(50));
	INSERT INTO items (name) VALUES ('First'), ('Second'), ('Third');

	**resetting the counter explicitly with ALTER TABLE:**

	DELETE FROM items;
	ALTER TABLE items AUTO_INCREMENT = 1;

	INSERT INTO items (name) VALUES ('Reset Test');
	SELECT * FROM items;

	**retrieving the last inserted AUTO_INCREMENT value with LAST_INSERT_ID():**

	INSERT INTO items (name) VALUES ('Latest Item');
	SELECT LAST_INSERT_ID();


	**AUTO_INCREMENT combined with a composite key (common in MyISAM for grouped sequences —**
	**the AUTO_INCREMENT column must be last in a composite key here, engine-specific behavior):**

	CREATE TABLE animal_shelter (
		species VARCHAR(20),
		seq INT AUTO_INCREMENT,
		name VARCHAR(50),
		PRIMARY KEY (species, seq)
	) ENGINE = MyISAM;
	INSERT INTO animal_shelter (species, name) VALUES ('dog', 'Rex'), ('dog', 'Fido'), ('cat', 'Whiskers');
	SELECT * FROM animal_shelter;


	+---------+-----+-----------+
	| species | seq | name      |
	+---------+-----+-----------+
	| cat     | 1   | Whiskers  |
	| dog     | 1   | Rex       |
	| dog     | 2   | Fido      |
	+---------+-----+-----------+

	**Under MyISAM with this composite-key pattern, the AUTO_INCREMENT counter resets per distinct value of the**
	**leading key part ( species ) — dog and cat each get their own 1, 2, 3... sequence.** 
	**(InnoDB does not support this per-group behavior; its AUTO_INCREMENT is always table-wide.)**


	**AUTO_INCREMENT starting value set at CREATE TABLE time, and confirming with SHOW CREATE TABLE:**

	CREATE TABLE invoices (id INT AUTO_INCREMENT PRIMARY KEY) AUTO_INCREMENT = 5000;
	INSERT INTO invoices VALUES (NULL);
	SHOW CREATE TABLE invoices\G

	**OUTPUT will be**

	*************************** 1. row ***************************
	Table: invoices
	Create Table: CREATE TABLE `invoices` (
		`id` int NOT NULL AUTO_INCREMENT,
		PRIMARY KEY (`id`)
	) ENGINE=InnoDB AUTO_INCREMENT=5001 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci



# CRUD OPERATIONS

#	INSERT


	CREATE TABLE customers (
		id INT AUTO_INCREMENT PRIMARY KEY,
		name VARCHAR(100) NOT NULL,
		email VARCHAR(150) UNIQUE,
		signup_date DATE DEFAULT (CURRENT_DATE)
	);

	INSERT INTO customers (name, email) VALUES ('Alice', 'alice@example.com');

	INSERT INTO customers VALUES (2, 'Bob', 'bob@example.com', '2026-07-01');

	INSERT INTO customers (name, email) VALUES
		('Frank', 'frank@example.com'),
		('Grace', 'grace@example.com'),
		('Heidi', 'heidi@example.com');

	INSERT INTO customers (name, email, signup_date) VALUES ('Eve', 'eve@example.com', DEFAULT);

	INSERT INTO customers (name, email, signup_date) VALUES
		('Ivan', 'ivan@example.com', '2025-01-10'),
		('Judy', 'judy@example.com', DEFAULT);

	**Way 3 — INSERT ... SET syntax (column = value pairs, an alternative to VALUES):**

	INSERT INTO customers SET name = 'Carol', email = 'carol@example.com';

	**Way 4 — omitting columns that have a DEFAULT or are nullable/AUTO_INCREMENT:**

	INSERT INTO customers (name) VALUES ('Dave');

	**Way 6 — a failing INSERT that violates NOT NULL, to show error behavior:**

	INSERT INTO customers (email) VALUES ('noname@example.com');

	**Output will be ERROR 1364 (HY000): Field 'name' doesn't have a default value**

	**Way 7 — a failing INSERT that violates UNIQUE:**

	INSERT INTO customers (name, email) VALUES ('Alice2', 'alice@example.com');

	**Output will be ERROR 1062 (23000): Duplicate entry 'alice@example.com' for key 'customers.email'**


	**Way 8 — LOW_PRIORITY / HIGH_PRIORITY modifiers (control queuing relative to concurrent reads on MyISAM/lock-based engines):**

	INSERT LOW_PRIORITY INTO customers (name, email) VALUES ('Zack', 'zack@example.com');

	INSERT HIGH_PRIORITY INTO customers (name, email) VALUES ('Yara', 'yara@example.com');

	**Way 9 — inserting a value computed from a scalar subquery:**

	CREATE TABLE order_counts (customer_name VARCHAR(100), total_orders INT);

	INSERT INTO order_counts (customer_name, total_orders) 
		VALUES ('Alice', (SELECT COUNT(*) FROM orders WHERE customer_id = 1));

	**A multi-row insert where ONE row violates a constraint — the whole statement is rejected as one unit (atomic, no partial insert) unless IGNORE is used:**

	INSERT INTO customers (name, email) VALUES
		('Kevin', 'kevin@example.com'),
		('Laura', 'alice@example.com'), 	-- duplicate email — will fail
		('Mallory', 'mallory@example.com');

	**Output will be ERROR 1062 (23000): Duplicate entry 'alice@example.com' for key 'customers.email'**
	**-- NONE of the three rows were inserted — the statement is atomic**


	**performance comparison: one multi-row INSERT vs. many single-row INSERTs (illustrative timings at scale):**
	<!--
		-- 1,000 single-row inserts in a loop:
		-- total time ≈ 4.2 seconds (each statement pays parse + round-trip + commit overhead)

		-- one INSERT with 1,000 rows in the VALUES list:
		-- total time ≈ 0.15 seconds

		-- This is why bulk-loading tools (and mysqldump 's default output) batch many rows per INSERT statement rather than emitting one INSERT per row.
	-->


	**controlling batch size with max_allowed_packet — a very large multi-row INSERT can hit a server-side ceiling:**

	SHOW VARIABLES LIKE 'max_allowed_packet';

	+----------------------+---------+
	| Variable_name        | Value   |
	+----------------------+---------+
	| max_allowed_packet   | 4194304 |
	+----------------------+---------+

	**-- an INSERT statement whose total text exceeds max_allowed_packet:**

	INSERT INTO customers (name, email) VALUES (...) /* many thousands of rows */;

	<!--
		-- ERROR 2006 (HY000): MySQL server has gone away

		-- The fix is either raising max_allowed_packet ( SET GLOBAL max_allowed_packet = 67108864; ) 
		-- or splitting the insert into smaller batches (a few thousand rows per statement is a common practical batch size).
	-->


	**Using INSERT IGNORE, skipping a duplicate-key row while inserting the rest:**

	INSERT IGNORE INTO customers (name, email) VALUES
		('Peter', 'peter@example.com'),
		('Quinn', 'alice@example.com'), -- duplicate email — will be skipped, not fatal
		('Rachel', 'rachel@example.com');

	SELECT name FROM customers WHERE name IN ('Peter','Quinn','Rachel');

	<!-- We can see only Peter and Rachel records, and Quinn will be ignored because that email is already exist in the table -->

	**inspecting exactly what was skipped and why with SHOW WARNINGS:**

	SHOW WARNINGS;

	+---------+------+---------------------------------------------------------------+
	| Level   | Code | Message                                                       |
	+---------+------+---------------------------------------------------------------+
	| Warning | 1062 | Duplicate entry 'alice@example.com' for key 'customers.email' |
	+---------+------+---------------------------------------------------------------+


	**INSERT IGNORE also converts a NOT NULL violation into a warning, substituting the column's implicit default:**

	CREATE TABLE strict_demo (id INT PRIMARY KEY, required_field VARCHAR(20) NOT NULL);
	INSERT IGNORE INTO strict_demo (id) VALUES (1);
	SELECT * FROM strict_demo;

	Output:
	Query OK, 1 row affected, 1 warning (0.00 sec)
	+----+-----------------+
	| id | required_field  |
	+----+-----------------+
	| 1  |                 |
	+----+-----------------+

	**The row was inserted with required_field set to '' (the implicit type default) instead of the statement being rejected outright.**


	**INSERT IGNORE with a data-too-long value, truncating instead of erroring:**

	CREATE TABLE short_codes (code CHAR(3));
	INSERT IGNORE INTO short_codes VALUES ('ABCDEF');
	SELECT * FROM short_codes;

	Output: Query OK, 1 row affected, 1 warning (0.00 sec)
	+-------+
	| code  |
	+-------+
	| ABC   |
	+-------+


	**the important caveat: INSERT IGNORE does NOT ignore every error type (e.g., it still fails on a genuinely malformed statement or a missing table):**

	INSERT IGNORE INTO nonexistent_table VALUES (1);

	**Output will be ERROR 1146 (42S02): Table 'shop.nonexistent_table' doesn't exist**


	**Few More**

	INSERT INTO customers_archive (id, name, email) SELECT id, name, email FROM customers;

	INSERT INTO customers_archive (id, name, email) SELECT id, name, email FROM customers WHERE signup_date < '2026-01-01';

	INSERT INTO customers_archive (id, name, email) SELECT id, UPPER(name), LOWER(email) FROM customers WHERE id = 1;

	INSERT INTO order_summary (order_id, customer_name, amount) 
	   SELECT o.order_id, c.name, o.amount 
		FROM orders o 
		JOIN customers c ON o.customer_id = c.id;

			
	**In somecases of duplicate errors validations, we will see ERROR 1062 (23000): Duplicate entry '1' for key 'customers_archive.PRIMARY' for below**

	INSERT INTO customers_archive (id, name, email) SELECT id, name, email FROM customers WHERE id = 1;

	**If we don't want to see the erros and proceed with other statements without error, we have to use INSERT IGNORE then**

	INSERT IGNORE INTO customers_archive (id, name, email) SELECT id, name, email FROM customers WHERE id = 1;

	**INSERT ... SELECT across databases (source and target need not be in the same schema):**

	INSERT INTO reporting.customer_snapshot (id, name, email) SELECT id, name, email FROM shop.customers;

	# Output:Query OK, 11 rows affected (0.03 sec)


#	REPLACE INTO

	<!--
		REPLACE INTO inserts a row, but if it collides with an existing row on a PRIMARY KEY or UNIQUE index, it deletes the old row first, then inserts the new one 
		— effectively a delete-then-insert, not an update. This matters because AUTO_INCREMENT /other columns not in your statement reset to defaults, 
		and any ON DELETE triggers/foreign-key cascades on the old row fire.
	-->


CREATE TABLE product_prices (
	product_id INT PRIMARY KEY,
	price DECIMAL(10,2),
	last_updated TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

INSERT INTO product_prices VALUES (1, 19.99, '2026-01-01 00:00:00');

**Example 1 — REPLACE colliding with an existing PRIMARY KEY:**

REPLACE INTO product_prices (product_id, price) VALUES (1, 24.99);

SELECT * FROM product_prices;

Output:
+-------------+--------+---------------------+
| product_id  | price  | last_updated        |
+-------------+--------+---------------------+
| 1           | 24.99  | 2026-07-24 23:14:00 |
+-------------+--------+---------------------+

# Note last_updated changed to the CURRENT insert time (not preserved from before) — because REPLACE performed a full DELETE + fresh INSERT, 
# not an in-place UPDATE; any column with a DEFAULT CURRENT_TIMESTAMP re-populates as if it were a brand-new row.

REPLACE INTO product_prices (product_id, price) VALUES (1, 29.99);

SELECT ROW_COUNT();

REPLACE INTO product_prices (product_id, price) 
	SELECT product_id, price * 1.1 FROM product_prices WHERE product_id = 2;


**the danger of REPLACE with foreign keys: it can trigger unwanted ON DELETE CASCADE effects the developer didn't intend:**

CREATE TABLE parent_ref (id INT PRIMARY KEY, label VARCHAR(50));
CREATE TABLE child_ref (id INT PRIMARY KEY, parent_id INT, FOREIGN KEY (parent_id) REFERENCES parent_ref(id) ON DELETE CASCADE);
INSERT INTO parent_ref VALUES (1, 'Original');
INSERT INTO child_ref VALUES (100, 1);

REPLACE INTO parent_ref VALUES (1, 'Replaced');
SELECT * FROM child_ref;


**Output:**
```
Empty set (0.00 sec)
```
<!-- 
	The child row was silently cascade-deleted because REPLACE's internal DELETE on `parent_ref` triggered the `ON DELETE CASCADE` 
	— a classic reason many teams prefer `ON DUPLICATE KEY UPDATE` (Topic 82) over `REPLACE INTO` for tables with foreign key relationships.
-->

#	UPSERT (ON DUPLICATE KEY UPDATE)

	<!--
		INSERT ... ON DUPLICATE KEY UPDATE ("upsert") inserts a new row, or — if it collides with an existing PRIMARY KEY / UNIQUE index — performs an in-place UPDATE instead, 
		preserving the rest of the row and not touching foreign-key-related rows. This is almost always the safer, more predictable choice versus REPLACE INTO .
	-->


	CREATE TABLE page_views (
		page_url VARCHAR(200) PRIMARY KEY,
		views INT DEFAULT 1,
		last_viewed TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
	);

	INSERT INTO page_views (page_url) VALUES ('/home');

	**Example 1 — the classic "increment a counter" upsert pattern:**

	INSERT INTO page_views (page_url, views) VALUES ('/home', 1)
		ON DUPLICATE KEY UPDATE views = views + 1;

	SELECT * FROM page_views;

	**Output:**
	+-----------+--------+---------------------+
	| page_url  | views  | last_viewed         |
	+-----------+--------+---------------------+
	| /home     | 2      | 2026-08-06 14:59:41 |
	+-----------+--------+---------------------+

	**If we run the same above Ex-1 queries again, the output will be like below**

	+-----------+--------+---------------------+
	| page_url  | views  | last_viewed         |
	+-----------+--------+---------------------+
	| /home     | 3      | 2026-08-06 15:00:01 |
	+-----------+--------+---------------------+


	**Example 2 — no collision — behaves as a plain INSERT:**

	INSERT INTO page_views (page_url, views) VALUES ('/about', 1)
		ON DUPLICATE KEY UPDATE views = views + 1;


	**Example 3 — referencing VALUES() (pre-8.0.19 syntax) to access the row that would have been inserted:**

	INSERT INTO page_views (page_url, views) VALUES ('/contact', 2)
		ON DUPLICATE KEY UPDATE views = views + VALUES(views);		-- first run: inserts /contact with views = 2
		

	INSERT INTO page_views (page_url, views) VALUES ('/contact', 5)
		ON DUPLICATE KEY UPDATE views = views + VALUES(views);		-- second run: updates /contact with views = 7 because prev/existing value is 2 and new views val is 5, total 7.
		

	**Example 4 — the modern MySQL 8.0.19+ syntax using a row alias instead of VALUES() (VALUES() is deprecated):**

	INSERT INTO page_views (page_url, views) AS new_row
	VALUES ('/pricing', 3)
	ON DUPLICATE KEY UPDATE views = views + new_row.views;


	**Example 5 — updating MULTIPLE columns in the ON DUPLICATE KEY UPDATE clause:**

	CREATE TABLE inventory_sync (
		sku VARCHAR(30) PRIMARY KEY,
		quantity INT,
		last_synced TIMESTAMP
	);

	INSERT INTO inventory_sync VALUES ('SKU-100', 50, '2026-07-01 00:00:00');

	INSERT INTO inventory_sync (sku, quantity, last_synced) VALUES ('SKU-100', 42, NOW())
		ON DUPLICATE KEY UPDATE quantity = VALUES(quantity), last_synced = VALUES(last_synced);

	SELECT * FROM inventory_sync;

	**Output:**

	+----------+-----------+---------------------+
	| sku      | quantity  | last_synced         |
	+----------+-----------+---------------------+
	| SKU-100  | 42        | 2026-07-24 23:14:40 |
	+----------+-----------+---------------------+


	**Example 6 — bulk upsert with a multi-row VALUES list — each row independently inserted or updated:**

	INSERT INTO page_views (page_url, views) VALUES ('/home', 1), ('/faq', 1), ('/about', 1)
	 ON DUPLICATE KEY UPDATE views = views + VALUES(views);

	SELECT * FROM page_views ORDER BY page_url;

	**Output:**

	+------------+--------+---------------------+
	| page_url   | views  | last_viewed         |
	+------------+--------+---------------------+
	| /about     | 2      | 2026-07-24 23:14:45 |		-- existed, incremented 
	| /contact   | 10     | 2026-07-24 23:14:30 | 		-- untouched by this statement
	| /faq       | 1      | 2026-07-24 23:14:45 | 		-- new row inserted
	| /home      | 4      | 2026-07-24 23:14:45 | 		-- existed, incremented
	| /pricing   | 3      | 2026-07-24 23:14:35 | 		-- untouched by this statement
	+------------+--------+---------------------+


	**Example 7 — UPSERT vs. REPLACE INTO on a table with a foreign key — the safety contrast promised in Topic 81, Example 5:**

	INSERT INTO parent_ref (id, label) VALUES (1, 'Updated via Upsert')
	ON DUPLICATE KEY UPDATE label = VALUES(label);
	SELECT * FROM child_ref;

	**Output:**
	+-----+------------+
	| id  | parent_id  |
	+-----+------------+
	| 100 | 1          |
	+-----+------------+

	<!--
		Unlike REPLACE INTO (Topic 81, Example 5), the child row survives — ON DUPLICATE KEY UPDATE never deletes the existing parent row, 
		so no ON DELETE CASCADE ever fires. This is the core reason UPSERT is the recommended pattern over REPLACE whenever foreign keys are involved.
	-->


	**Example 8 — UPSERT with a UNIQUE index (not just the PRIMARY KEY) triggering the update path:**
	CREATE TABLE settings (
		id INT AUTO_INCREMENT PRIMARY KEY,
		setting_key VARCHAR(50) UNIQUE,
		setting_value VARCHAR(200)
	);

	INSERT INTO settings (setting_key, setting_value) VALUES ('theme', 'dark');
	INSERT INTO settings (setting_key, setting_value) VALUES ('theme', 'light')
		ON DUPLICATE KEY UPDATE setting_value = VALUES(setting_value);

	SELECT * FROM settings;

	**Output:**
	+----+--------------+----------------+
	| id | setting_key  | setting_value  |
	+----+--------------+----------------+
	| 1  | theme        | light          |
	+----+--------------+----------------+
	<!--
		The collision was detected via the UNIQUE index on setting_key , not the PRIMARY KEY — ON DUPLICATE KEY UPDATE triggers on a conflict with any unique-constrained index on the table, 
		and the row's id (1) is preserved since this was an UPDATE, not a delete+insert.
	-->

	**Example 9 — a no-op upsert pattern: re-asserting the same value leaves nothing changed and MySQL reports 0 rows affected (not 1):**

	INSERT INTO settings (setting_key, setting_value) VALUES ('theme', 'light')
		ON DUPLICATE KEY UPDATE setting_value = VALUES(setting_value);

	**Output:**
	# Query OK, 0 rows affected (0.00 sec)

	<!--
		MySQL detects that the UPDATE would not actually change any column value and reports 0 rows affected rather than 1 — 
		useful for scripts that check ROW_COUNT() to decide whether a real change occurred.
	-->


#	SELECT, SELECT DISTINCT

	SELECT name, department FROM employees;

	SELECT DISTINCT department FROM employees;
	SELECT DISTINCT employee, project FROM task_assignments;

	SELECT COUNT(DISTINCT department) AS unique_departments FROM employees;	-- OUTPUT is 3

	SELECT name, salary, salary * 12 AS annual_equivalent_note, salary / 12 AS monthly
		FROM employees WHERE id = 1;

	SELECT 2 + 2 AS result, NOW() AS current_time, VERSION() AS mysql_version;	-- SELECT with no FROM clause (evaluating a pure expression):

	**JOIN accross tables.**

	SELECT e.name, e.department, d.budget
		FROM employees e
		JOIN departments d ON e.department = d.dept_name
		WHERE e.department = 'Engineering';

	SELECT name, salary,
		(SELECT AVG(salary) FROM employees) AS company_avg_salary
		FROM employees WHERE id = 1;							-- SELECT WITH SUBQUERY
		

	SELECT name, salary INTO @emp_name, @emp_salary FROM employees WHERE id = 1;		-- SELECT INTO variables (used inside stored procedures/routines):
	SELECT @emp_name, @emp_salary;

	**you can use UNION or UNION ALL**

	SELECT name, 'high_earner' AS tag FROM employees WHERE salary > 90000
	UNION
	SELECT name, 'low_earner' AS tag FROM employees WHERE salary < 65000;

	**SELECT ... FOR UPDATE (row-level locking read, used inside transactions to prevent concurrent modification):**

	START TRANSACTION;
	SELECT * FROM employees WHERE id = 1 FOR UPDATE;
	**-- other sessions attempting to UPDATE or SELECT...FOR UPDATE this same row now block until COMMIT/ROLLBACK**

	**Output:**
	
	+----+-------+--------------+----------+-------------+
	| id | name  | department   | salary   | hire_date   |
	+----+-------+--------------+----------+-------------+
	|  1 | Alice | Engineering  | 98000.00 | 2020-03-15  |
	+----+-------+--------------+----------+-------------+
	1 row in set (0.00 sec)


	SELECT DISTINCT department FROM employees ORDER BY salary;

	<!--
		ERROR 3065 (HY000): Expression #1 of ORDER BY clause is not in SELECT list,
		references column 'shop.employees.salary' which is not in SELECT list;
		this is incompatible with DISTINCT
	-->

	**Fixed by including the ordering column in the SELECT list (or using an aggregate):**

	SELECT DISTINCT department, MAX(salary) AS max_salary
	        FROM employees GROUP BY department ORDER BY max_salary DESC;
		
	**Output:**
	
	+--------------+-------------+
	| department   | max_salary  |
	+--------------+-------------+
	| Engineering  | 105000.00   |
	| Sales        | 71000.00    |
	| Marketing    | 58000.00    |
	+--------------+-------------+



#	WHERE CLAUSE:

	SELECT name, salary FROM employees WHERE salary > 70000;

	SELECT name, department, salary FROM employees
		WHERE department = 'Engineering' AND (salary > 100000 OR hire_date < '2021-01-01');

	SELECT name, salary FROM employees WHERE salary BETWEEN 60000 AND 80000;

	SELECT name, department FROM employees WHERE department IN ('Sales', 'Marketing');

	SELECT name FROM employees WHERE name LIKE 'A%';
	SELECT name FROM employees WHERE name LIKE '_a%';

	SELECT name, bonus FROM employees WHERE bonus IS NULL;

	SELECT name, department, salary FROM employees e1
		WHERE salary > (
		      SELECT AVG(salary) FROM employees e2 WHERE e2.department = e1.department
		);

	SELECT name FROM employees WHERE name REGEXP '^(A|C)';


#	UPDATE:

	UPDATE employees SET bonus = 1000;

	UPDATE employees SET salary = 98000 WHERE id = 1;

	UPDATE employees SET department = 'Platform Engineering', salary = 110000 WHERE id = 3;

	UPDATE employees SET salary = salary * 1.05 WHERE department = 'Sales';

	UPDATE employees e
		JOIN departments d ON e.department = d.dept_name
		SET e.salary = e.salary + (d.budget * 0.0001)
		WHERE d.dept_name = 'Marketing';				--UPDATE with a JOIN (multi-table update, common for syncing a denormalized column):
		
	UPDATE employees SET bonus = bonus + 500 ORDER BY salary DESC LIMIT 2;
	SELECT name, salary, bonus FROM employees ORDER BY salary DESC;

	**Output:**

	+-------+-----------+---------+
	| name  | salary    | bonus   |
	+-------+-----------+---------+
	| Carol | 110000.00 | 1500.00 | -- updated (top 2 by salary)
	| Alice | 98000.00  | 1500.00 | -- updated
	| Eve   | 74550.00  | 1000.00 | -- untouched
	| Bob   | 65100.00  | 1000.00 | -- untouched
	| Dave  | 58015.00  | 1000.00 | -- untouched
	+-------+-----------+---------+

	**UPDATE IGNORE (skips rows that would violate a constraint instead of aborting the whole statement, mirroring INSERT IGNORE):**

	CREATE TABLE emp_codes (id INT PRIMARY KEY, code VARCHAR(10) UNIQUE);
	INSERT INTO emp_codes VALUES (1,'E001'), (2,'E002');

	UPDATE IGNORE emp_codes SET code = 'E002' WHERE id = 1;
	SELECT * FROM emp_codes;

	**Output:Query OK, 0 rows affected, 1 warning (0.00 sec) Rows matched: 1; Changed: 0; Warnings: 1;**

	+----+-------+
	| id | code  |
	+----+-------+
	| 1  | E001  |	-- unchanged: the update would have created a duplicate, so it was skipped
	| 2  | E002  |
	+----+-------+

	**The classic missing-WHERE-clause disaster, and how to guard against it with sql_safe_updates :**

	SET SQL_SAFE_UPDATES = 1;
	UPDATE employees SET bonus = 0;

	**Output:**
	<!--
		ERROR 1175 (HY000): You are using safe update mode and you tried to update a table
		without a WHERE that uses a KEY column. To disable safe mode, toggle the option in
		Preferences -> SQL Editor and reconnect, or run SET SQL_SAFE_UPDATES = 0;
	-->

	**sql_safe_updates is a valuable session-level safety net, particularly when running ad-hoc updates directly against production data.**



#	DELETE

	DELETE FROM employees WHERE id = 4;

	DELETE FROM employees WHERE department = 'Sales' AND salary < 70000;

	DELETE FROM scratch_log;	-- DELETE ALL rows (no WHERE clause — every row removed, one at a time, triggers fire for each):

	DELETE e FROM employees e 
		JOIN inactive_departments i ON e.department = i.dept_name;	-- DELETE with a JOIN (removing rows based on a condition in a related table):
		
	DELETE FROM access_log ORDER BY id ASC LIMIT 2;


	**DELETE blocked by a foreign key (recap of the referential-integrity behavior from Part 2A Topic 38, now in the DELETE-specific context):**

	CREATE TABLE order_lines (id INT PRIMARY KEY, emp_id INT, FOREIGN KEY (emp_id) REFERENCES employees(id));
	INSERT INTO order_lines VALUES (1, 1);

	DELETE FROM employees WHERE id = 1;

	**OUTPUT is**
	<!--
	ERROR 1451 (23000): Cannot delete or update a parent row: a foreign key constraint fails
	(`shop`.`order_lines`, CONSTRAINT `order_lines_ibfk_1` FOREIGN KEY (`emp_id`) REFERENCES `employees` (`id`))
	-->

	DELETE FROM order_lines WHERE emp_id NOT IN (SELECT id FROM employees);	-- Delete Using Subquery

	ALTER TABLE employees ADD COLUMN deleted_at TIMESTAMP NULL;
	UPDATE employees SET deleted_at = NOW() WHERE id = 5;

	SELECT * FROM employees WHERE deleted_at IS NULL;


	+----+-------+--------------+-----------+-------------+---------+-------------+
	| id | name  | department   | salary    | hire_date   | bonus   | deleted_at  |
	+----+-------+--------------+-----------+-------------+---------+-------------+
	| 1  | Alice | Engineering  | 98000.00  | 2020-03-15  | 1500.00 | NULL        |
	+----+-------+--------------+-----------+-------------+---------+-------------+
	<!--
		The row for Eve ( id=5 ) still physically exists but is filtered out of normal queries by the application's WHERE deleted_at 
		IS NULL convention — trading the simplicity of a real DELETE for the ability to recover or audit "deleted" records later.
	-->


# 	LIMIT, OFFSET, ORDER BY, GROUP BY, HAVING, Aliases, SQL Execution Order

	**Before Data (used throughout this part):**
	CREATE TABLE sales (
		id INT AUTO_INCREMENT PRIMARY KEY,
		salesperson VARCHAR(50),
		region VARCHAR(30),
		amount DECIMAL(10,2),
		sale_date DATE
	);

	INSERT INTO sales (salesperson, region, amount, sale_date) VALUES
		('Alice', 'West', 1200.00, '2026-01-05'),
		('Alice', 'West', 800.00, '2026-02-10'),
		('Bob', 'East', 1500.00, '2026-01-15'),
		('Bob', 'East', 300.00, '2026-03-01'),
		('Carol', 'West', 2200.00, '2026-02-20'),
		('Dave', 'North', 600.00, '2026-01-25'),
		('Dave', 'North', 900.00, '2026-03-10');


#	LIMIT

	SELECT * FROM sales LIMIT 3;					-- basic LIMIT, top N rows in insertion order:

	SELECT * FROM sales ORDER BY amount DESC LIMIT 3;		-- LIMIT combined with ORDER BY (the far more common, meaningful pattern — "top N by some criteria")

	SELECT * FROM sales LIMIT 0;					-- EMPTY Result set

	**the two-argument form LIMIT offset, row_count (older MySQL-specific syntax, equivalent to LIMIT row_count OFFSET offset ):**

	SELECT amount FROM sales ORDER BY amount DESC LIMIT 2, 3;	-- This skips the first 2 rows and returns the next 3 — identical in effect to LIMIT 3 OFFSET 2

	**Example 5 — LIMIT with a very large row_count to mean "no practical limit," combined with a required OFFSET (a documented MySQL idiom):**

	SELECT salesperson FROM sales ORDER BY id LIMIT 5, 18446744073709551615;	--Skip 5 records, and display remaining based on limit


# 	OFFSET

	**OFFSET skips a number of rows before starting to return results — almost always paired with LIMIT for pagination.**

	SELECT salesperson, amount FROM sales ORDER BY amount DESC LIMIT 3 OFFSET 2;

	**Building "Page 2 of results" pagination (page size 3, page 2 → offset 3):**

	SET @page_size = 3;
	SET @page_number = 2;
	SELECT salesperson, amount FROM sales
		ORDER BY amount DESC
		LIMIT @page_size OFFSET (@page_number - 1) * @page_size;


	SELECT * FROM sales LIMIT 5 OFFSET 100;		-- OFFSET beyond the total row count returns an empty set, not an error: && so result is Empty set (0.00 sec)

	<!-- -- conceptually, on a table with 10 million rows: -->
	SELECT * FROM sales ORDER BY id LIMIT 20 OFFSET 5000000;

	**20 rows in set (2.35 sec) -- slow: MySQL must still scan and discard 5,000,000 rows internally**

	**The standard fix — "keyset pagination" using a WHERE condition on the last-seen key instead of OFFSET:**

	SELECT * FROM sales WHERE id > 5000000 ORDER BY id LIMIT 20;

	**Output (illustrative): ---- 20 rows in set (0.004 sec) -- fast: uses the PRIMARY KEY index directly, no rows discarded**


	**Another example, OFFSET combined with SQL_CALC_FOUND_ROWS for a full pagination widget**

	SELECT SQL_CALC_FOUND_ROWS * FROM sales ORDER BY amount DESC LIMIT 3 OFFSET 0;
	SELECT FOUND_ROWS() AS total_available_for_pagination;

	**Output:**
	+--------------------------------+
	| total_available_for_pagination |
	+--------------------------------+
	|  7                             |
	+--------------------------------+


#	ORDER BY --> ORDER BY sorts the final result set.

	SELECT salesperson, amount FROM sales ORDER BY amount;

	SELECT salesperson, amount FROM sales ORDER BY amount DESC;

	SELECT region, salesperson, amount FROM sales ORDER BY region ASC, amount DESC;	-- sorting by MULTIPLE columns, each independently ASC/DESC

	**sorting by column POSITION (a legacy syntax, still valid, generally discouraged for maintainability):**

	SELECT salesperson, region, amount FROM sales ORDER BY 3 DESC LIMIT 3;

	SELECT salesperson, amount, MONTH(sale_date) "sm" FROM sales ORDER BY MONTH(sale_date);	-- sorting by a computed expression, not a raw column:

	**ORDER BY with a custom sort order via FIELD() (sorting by an arbitrary, non-alphabetical priority list):**

	SELECT salesperson, region FROM sales GROUP BY salesperson, region ORDER BY FIELD(region, 'West', 'North', 'East');

	**OUTPUT**

	+--------------+---------+
	| salesperson  | region  |
	+--------------+---------+
	| Alice        | West    |
	| Carol        | West    |
	| Dave         | North   |
	| Bob          | East    |
	+--------------+---------+

	**ORDER BY NULLs — where they sort by default, and how to control it:**

	CREATE TABLE nullable_amounts (label VARCHAR(20), val INT);

	INSERT INTO nullable_amounts VALUES ('a', 5), ('b', NULL), ('c', 1);

	SELECT * FROM nullable_amounts ORDER BY val;

	SELECT * FROM nullable_amounts ORDER BY val IS NULL, val;



	Output:
	+-------+------+
	| label | val  |
	+-------+------+
	| b     | NULL |
	| c     |  1   |
	| a     |  5   |
	+-------+------+	-- NULLs sort FIRST by default in ascending order

	+-------+------+
	| label | val  |
	+-------+------+
	| c     |  1   |
	| a     |  5   |
	| b     | NULL |
	+-------+------+	-- the `val IS NULL` trick forces NULLs to the end


#	GROUP BY

	**GROUP BY collapses rows sharing the same value(s) into a single summary row per group, typically combined with aggregate functions.**

	**Example 1 — basic single-column grouping with SUM:**

	SELECT region, SUM(amount) AS total_sales FROM sales GROUP BY region;

	+---------+--------------+
	| region  | total_sales  |
	+---------+--------------+
	| West    |  4200.00     |
	| East    |  1800.00     |
	| North   |  1500.00     |
	+---------+--------------+

	**Example 2 — multiple aggregate functions in the same GROUP BY:**

	SELECT region, COUNT(*) AS num_sales, SUM(amount) AS total, AVG(amount) AS avg_sale, MAX(amount) AS best_sale FROM sales GROUP BY region;

	+---------+------------+---------+-----------+------------+
	| region  | num_sales  | total   | avg_sale  | best_sale  |
	+---------+------------+---------+-----------+------------+
	| West    |   3        | 4200.00 | 1400.00   | 2200.00    |
	| East    |   2        | 1800.00 | 900.00    | 1500.00    |
	| North   |   2        | 1500.00 | 750.00    | 900.00     |
	+---------+------------+---------+-----------+------------+

	**Example 3 —grouping by MULTIPLE columns:**

	SELECT salesperson, region, SUM(amount) AS total FROM sales GROUP BY salesperson, region;

	+--------------+---------+---------+
	| salesperson  | region  | total   |
	+--------------+---------+---------+
	| Alice        | West    | 2000.00 |
	| Bob          | East    | 1800.00 |
	| Carol        | West    | 2200.00 |
	| Dave         | North   | 1500.00 |
	+--------------+---------+---------+

	**Example 4 — grouping by an expression (e.g., grouping sales by month, not by salesperson):**

	SELECT MONTH(sale_date) AS sale_month, SUM(amount) AS monthly_total FROM sales GROUP BY MONTH(sale_date) ORDER BY sale_month;

	+-------------+----------------+
	| sale_month  | monthly_total  |
	+-------------+----------------+
	| 1           | 3300.00        |
	| 2           | 3000.00        |
	| 3           | 1200.00        |
	+-------------+----------------+

	**Example 5 — GROUP BY WITH ROLLUP (adds summary "super-aggregate" rows, e.g., a grand total row):**

	SELECT region, SUM(amount) AS total FROM sales GROUP BY region WITH ROLLUP;

	+---------+---------+
	| region  | total   |
	+---------+---------+
	| East    | 1800.00 |
	| North   | 1500.00 |
	| West    | 4200.00 |
	| NULL    | 7500.00 |		-- the ROLLUP grand-total row (NULL marks "all regions combined")
	+---------+---------+

	**Example 6 — the ONLY_FULL_GROUP_BY error and its correct fix (recap of Part 1 Topic 27, now demonstrated with this dataset):**

	SELECT salesperson, region, SUM(amount) FROM sales GROUP BY region;

	**OUTPUT**
	<!--
		ERROR 1055 (42000): 'shop.sales.salesperson' isn't in GROUP BY clause and contains
		nonaggregated column that is not functionally dependent on columns in GROUP BY clause
	-->

	**Fixed by adding salesperson to GROUP BY, or wrapping it in an aggregate like ANY_VALUE() / GROUP_CONCAT() :**

	SELECT region, GROUP_CONCAT(DISTINCT salesperson ORDER BY salesperson SEPARATOR ', ') AS reps, SUM(amount) FROM sales GROUP BY region;

	+---------+----------------+--------------+
	| region  | reps           | SUM(amount)  |
	+---------+----------------+--------------+
	| East    | Bob            | 1800.00      |
	| North   | Dave           | 1500.00      |
	| West    | Alice, Carol   | 4200.00      |
	+---------+----------------+--------------+



#	HAVING

	**HAVING filters GROUPS after aggregation — the aggregate-aware counterpart to WHERE (which filters individual rows before grouping).**

	**Example 1 — basic HAVING on an aggregate function:**

	SELECT region, SUM(amount) AS total FROM sales GROUP BY region HAVING SUM(amount) > 1600;

	+---------+---------+
	| region  | total   |
	+---------+---------+
	| East    | 1800.00 |
	| West    | 4200.00 |
	+---------+---------+

	**Example 2 — the critical WHERE vs. HAVING distinction, demonstrated side by side on the SAME query intent:-- WHERE filters rows BEFORE grouping:**

	SELECT region, SUM(amount) AS total FROM sales WHERE amount > 500 GROUP BY region;		-- HAVING filters GROUPS after aggregation:
	SELECT region, SUM(amount) AS total FROM sales GROUP BY region HAVING SUM(amount) > 500;

	+---------+---------+
	| region  | total   |
	+---------+---------+
	| East    | 1500.00 | 		-- Bob's 300.00 row was excluded BEFORE summing
	| North   | 900.00  |		-- Dave's 600.00 row was excluded BEFORE summing
	| West    | 4200.00 |
	+---------+---------+


	+---------+---------+
	| region  | total   |
	+---------+---------+
	| East    | 1800.00 |		-- ALL rows summed first, then the (already-summed) total checked
	| North   | 1500.00 |
	| West    | 4200.00 |
	+---------+---------+

	**Both filter on "500," but produce different totals for East and North — proof that WHERE and HAVING operate at fundamentally different stages of query evaluation**

	**Example 3 — HAVING referencing a column alias defined in the SELECT list (allowed in MySQL, unlike WHERE):**

	SELECT region, COUNT(*) AS num_sales FROM sales GROUP BY region HAVING num_sales >= 2;

	+---------+------------+
	| region  | num_sales  |
	+---------+------------+
	| East    | 2          |
	| North   | 2          |
	| West    | 3          |
	+---------+------------+

	**Example 4 — HAVING with multiple conditions (AND/OR), just like WHERE:**

	SELECT region, SUM(amount) AS total, COUNT(*) AS num_sales
		FROM sales GROUP BY region
		HAVING total > 1000 AND num_sales >= 2;

	+---------+---------+------------+
	| region  | total   | num_sales  |
	+---------+---------+------------+
	| East    | 1800.00 | 2          |
	| West    | 4200.00 | 3          |
	+---------+---------+------------+

	**Example 5 — HAVING without GROUP BY (valid — treats the entire result as one implicit group):**

	SELECT SUM(amount) AS grand_total FROM sales HAVING grand_total > 5000;

	+---------------+
	| grand_total   |
	+---------------+
	| 7500.00       |
	+---------------+


#	Aliases

	SELECT salesperson AS rep, amount AS sale_amount FROM sales LIMIT 2;
	SELECT salesperson rep, amount sale_amount FROM sales LIMIT 2;		-- AS is optional

	**expression alias (essential once the expression is complex, otherwise the column header is the raw expression text):**

	SELECT salesperson, amount * 0.1 AS commission FROM sales LIMIT 2;

	**Table alias, essential for self-joins and shorter JOIN syntax: (&) in GROUP BY / ORDER BY / HAVING (referencing the alias, not repeating the expression):**

	SELECT s1.salesperson, s1.amount, s2.amount AS other_sale 
		FROM sales s1
		JOIN sales s2 ON s1.salesperson = s2.salesperson AND s1.id <> s2.id
		WHERE s1.salesperson = 'Alice';
		
	SELECT region AS territory, SUM(amount) AS total FROM sales GROUP BY territory ORDER BY total DESC;

	SELECT salesperson AS `sales rep`, amount AS `order` FROM sales LIMIT 1;	-- aliases must use quotes if they contain spaces or reserved words:

	**a common alias mistake: referencing a SELECT alias inside the WHERE clause (not allowed, due to execution order**

	SELECT amount * 0.1 AS commission FROM sales WHERE commission > 100;

	**O/P is ERROR 1054 (42S22): Unknown column 'commission' in 'where clause'**

	**Fixed by repeating the expression (WHERE evaluates before aliases exist) or moving the filter to HAVING:**

	SELECT amount * 0.1 AS commission FROM sales WHERE amount * 0.1 > 100;


#	SQL Execution Order

	**Although you write a SQL query in the order SELECT ... FROM ... WHERE ... GROUP BY ... HAVING ... ORDER BY ... LIMIT , MySQL does not evaluate the clauses in that order.**
	<!--
		The Actual Logical Order of Evaluation
		
		1. FROM 		-- identify the source table(s)
		2. JOIN 		-- combine with any joined tables
		3. WHERE 		-- filter individual rows
		4. GROUP BY 		-- collapse rows into groups
		5. HAVING 		-- filter groups
		6. SELECT 		-- compute the output column list / aliases
		7. DISTINCT 		-- remove duplicate result rows
		8. ORDER BY 		-- sort the final result set
		9. LIMIT/OFFSET 	-- take a slice of the sorted result
	-->


	**Why This Explains Every Rule Covered So Far**

		**Explains why WHERE can't reference a SELECT alias (Topic 93, Example 6):**
			 WHERE (step 3) runs before SELECT (step 6) — the alias simply doesn't exist yet when WHERE is evaluated.
		**Explains why HAVING CAN reference a SELECT alias (Topic 92, Example 3):**
			HAVING (step 5) runs after GROUP BY (step 4) but MySQL specifically allows it to see SELECT -list aliases as a convenience extension, even though SELECT (step 6)
			technically comes later — this is a MySQL-specific relaxation of the standard order for usability.

		**Explains why WHERE and HAVING give different totals on "the same" filter (Topic 92, Example 2):**
			WHERE removes rows before SUM() ever sees them (step 3, before step 4's grouping); HAVING only removes already-computed group totals (step 5,
			after grouping) — the aggregation itself sees different input rows in each case.

		**Explains why ORDER BY can sort by columns not in a DISTINCT SELECT list, sometimes (Part 4B, Topic 84, Example 5's fix):**
			ORDER BY (step 8) runs after DISTINCT (step 7) collapses rows, so it can only meaningfully sort by what survived into the final projected/deduplicated set.

		**Explains why LIMIT applies to the FINAL sorted result, not before sorting:**
			LIMIT / OFFSET is the very last step (step 9) — this is precisely why "ORDER BY ... LIMIT N" reliably returns the top-N by that order, 
			rather than an arbitrary N rows that then happen to get sorted.


	**Example: Proving the Order with EXPLAIN ANALYZE**

	EXPLAIN ANALYZE SELECT region, SUM(amount) AS total FROM sales WHERE amount > 500 GROUP BY region HAVING total > 1000 ORDER BY total DESC LIMIT 2;

	**Output (abbreviated, showing the actual internal execution plan tree — read bottom-up):**
	<!--
	 -> Limit: 2 row(s)  (actual time=0.045..0.046 rows=2 loops=1)
	    -> Sort: total DESC, limit input to 2 row(s) per chunk  (actual time=0.044..0.044 rows=2 loops=1)
	       -> Filter: (total > 1000)  (actual time=0.038..0.040 rows=2 loops=1)					<- HAVING
		  -> Table scan on <temporary>  (actual time=0.036..0.037 rows=3 loops=1)
		    -> Aggregate using temporary table  (actual time=0.035..0.035 rows=3 loops=1)			<- GROUP BY
		       -> Filter: (sales.amount > 500)  (actual time=0.012..0.020 rows=5 loops=1)			<- WHERE
		          -> Table scan on sales  (actual time=0.008..0.015 rows=7 loops=1)				<- FROM

	-->

	<!--
		Reading this plan from the bottom up traces the actual physical execution order: 
		table scan (FROM) → WHERE filter → GROUP BY aggregation → HAVING filter → sort (ORDER BY) → LIMIT — exactly matching the logical order above, 
		and confirming it is not merely a textbook abstraction but the real thing the optimizer builds.
	-->


	**Practical Takeaway Table**

	-------------------------------------------------------------------------------------------------------------
	Written Position	Clause			Logical Evaluation Step 	Can Reference SELECT Aliases?
	-------------------------------------------------------------------------------------------------------------
	1st 			SELECT 		6th 				n/a (defines them)
	2nd 			FROM / JOIN 		1st/2nd 			No
	3rd 			WHERE 			3rd 				No
	4th 			GROUP BY 		4th 				Yes (MySQL extension)
	5th 			HAVING 		5th 				Yes (MySQL extension)
	6th 			ORDER BY 		8th 				Yes
	7th 			LIMIT / OFFSET 	9th 				n/a
	-------------------------------------------------------------------------------------------------------------


# Operators

#	Arithmetic Operators

	------------------------------------------------------------
	| Operator | Name               | Example    |   Result |
	------------------------------------------------------------
	| `+`      | Addition           | `10 + 3`   |     `13` |
	| `-`      | Subtraction        | `10 - 3`   |      `7` |
	| `*`      | Multiplication     | `10 * 3`   |     `30` |
	| `/`      | Division           | `10 / 3`   | `3.3333` |
	| `DIV`    | Integer Division   | `10 DIV 3` |      `3` |
	| `%`      | Modulo / Remainder | `10 % 3`   |      `1` |
	| `MOD`    | Modulo / Remainder | `10 MOD 3` |      `1` |
	| `-`      | Unary Minus        | `-10`      |    `-10` |
	| `+`      | Unary Plus         | `+10`      |     `10` |
	------------------------------------------------------------


	**Example**

	SELECT '+' AS Operator, 10 + 3 AS Value
		UNION ALL
	SELECT '-' AS Operator, 10 - 3 AS Value
		UNION ALL
	SELECT '*' AS Operator, 10 * 3 AS Value
		UNION ALL
	SELECT '/' AS Operator, 10 / 3 AS Value
		UNION ALL
	SELECT 'DIV' AS Operator, 10 DIV 3 AS Value
		UNION ALL
	SELECT '%' AS Operator, 10 % 3 AS Value
		UNION ALL
	SELECT 'MOD' AS Operator, 10 MOD 3 AS Value
		UNION ALL
	SELECT 'Unary +' AS Operator, +10 AS Value
		UNION ALL
	SELECT 'Unary -' AS Operator, -10 AS Value;
    

	**OUTPUT**

	| Operator  |  Value |
	| --------- | -----: |
	| `+`       |     13 |
	| `-`       |      7 |
	| `*`       |     30 |
	| `/`       | 3.3333 |
	| `DIV`     |      3 |
	| `%`       |      1 |
	| `MOD`     |      1 |
	| Unary `+` |     10 |
	| Unary `-` |    -10 |



# 	Comparison Operators

	-------------------------------------------------------------------------------------------------------------------------------
	| Operator              | Name                        		| Example                   			|
	-------------------------------------------------------------------------------------------------------------------------------
	| `=`                   | Equal to                    		| `10 = 10`                 			|
	| `<>`                  | Not equal to                		| `10 <> 5`                 			|
	| `!=`                  | Not equal to                		| `10 != 5`                 			|
	| `>`                   | Greater than                		| `10 > 5`                  			|
	| `<`                   | Less than                   		| `10 < 5`                  			|
	| `>=`                  | Greater than or equal       		| `10 >= 10`                			|
	| `<=`                  | Less than or equal          		| `10 <= 5`                 			|
	| `<=>`                 | NULL-safe equal             		| `NULL <=> NULL`           			|
	| `BETWEEN ... AND`     | Range comparison            		| `10 BETWEEN 5 AND 15`     			|
	| `NOT BETWEEN ... AND` | Outside range               		| `20 NOT BETWEEN 5 AND 15` 			|
	| `IN`                  | Matches any value in list   		| `10 IN (5,10,15)`         			|
	| `NOT IN`              | Does not match list         		| `10 NOT IN (5,15)`        			|
	| `LIKE`                | Pattern matching            		| `'John' LIKE 'J%'`        			|
	| `NOT LIKE`            | Negative pattern matching   		| `'John' NOT LIKE 'A%'`    			|
	| `REGEXP`              | Regular expression matching 		| `'John' REGEXP '^J'`      			|
	| `RLIKE`               | Alias for `REGEXP`          		| `'John' RLIKE '^J'`       			|
	| `NOT REGEXP`          | Negative regex matching     		| `'John' NOT REGEXP '^A'`  			|
	| `IS NULL`             | Tests for NULL              		| `NULL IS NULL`            			|
	| `IS NOT NULL`         | Tests for non-NULL          		| `10 IS NOT NULL`          			|
	| `IS TRUE`             | Tests for TRUE              		| `1 IS TRUE`               			|
	| `IS NOT TRUE`         | Tests for not TRUE          		| `0 IS NOT TRUE`           			|
	| `IS FALSE`            | Tests for FALSE             		| `0 IS FALSE`              			|
	| `IS NOT FALSE`        | Tests for not FALSE         		| `1 IS NOT FALSE`          			|
	| `IS UNKNOWN`          | Tests for UNKNOWN/NULL      		| `NULL IS UNKNOWN`         			|
	| `IS NOT UNKNOWN`      | Tests for not UNKNOWN       		| `1 IS NOT UNKNOWN`        			|

	| `ANY` / `SOME` 	| Comparison with any subquery value     	|`salary > ANY (SELECT salary FROM employees)` |
	| `ALL`          	| Comparison with every subquery value   	| `salary > ALL (SELECT salary FROM employees)`|
	| `EXISTS`       	| Tests whether subquery returns rows    	| `EXISTS (SELECT 1 FROM employees)`           |
	| `NOT EXISTS`   	| Tests whether subquery returns no rows 	| `NOT EXISTS (SELECT 1 FROM employees)`       |
	-------------------------------------------------------------------------------------------------------------------------------
	
	
	**Example**
	
	SELECT '=' AS Operator, (10 = 10) AS Value
		UNION ALL
	SELECT '<>' AS Operator, (10 <> 5) AS Value
		UNION ALL
	SELECT '!=' AS Operator, (10 != 5) AS Value
		UNION ALL
	SELECT '>' AS Operator, (10 > 5) AS Value
		UNION ALL
	SELECT '<' AS Operator, (10 < 5) AS Value
		UNION ALL
	SELECT '>=' AS Operator, (10 >= 10) AS Value
		UNION ALL
	SELECT '<=' AS Operator, (10 <= 5) AS Value
		UNION ALL
	SELECT '<=>' AS Operator, (NULL <=> NULL) AS Value
		UNION ALL
	SELECT 'BETWEEN' AS Operator, (10 BETWEEN 5 AND 15) AS Value
		UNION ALL
	SELECT 'NOT BETWEEN' AS Operator, (20 NOT BETWEEN 5 AND 15) AS Value
		UNION ALL
	SELECT 'IN' AS Operator, (10 IN (5, 10, 15)) AS Value
		UNION ALL
	SELECT 'NOT IN' AS Operator, (10 NOT IN (5, 15)) AS Value
		UNION ALL
	SELECT 'LIKE' AS Operator, ('John' LIKE 'J%') AS Value
		UNION ALL
	SELECT 'NOT LIKE' AS Operator, ('John' NOT LIKE 'A%') AS Value
		UNION ALL
	SELECT 'REGEXP' AS Operator, ('John' REGEXP '^J') AS Value
		UNION ALL
	SELECT 'RLIKE' AS Operator, ('John' RLIKE '^J') AS Value
		UNION ALL
	SELECT 'NOT REGEXP' AS Operator, ('John' NOT REGEXP '^A') AS Value
		UNION ALL
	SELECT 'IS NULL' AS Operator, (NULL IS NULL) AS Value
		UNION ALL
	SELECT 'IS NOT NULL' AS Operator, (10 IS NOT NULL) AS Value
		UNION ALL
	SELECT 'IS TRUE' AS Operator, (1 IS TRUE) AS Value
		UNION ALL
	SELECT 'IS NOT TRUE' AS Operator, (0 IS NOT TRUE) AS Value
		UNION ALL
	SELECT 'IS FALSE' AS Operator, (0 IS FALSE) AS Value
		UNION ALL
	SELECT 'IS NOT FALSE' AS Operator, (1 IS NOT FALSE) AS Value
		UNION ALL
	SELECT 'IS UNKNOWN' AS Operator, (NULL IS UNKNOWN) AS Value
		UNION ALL
	SELECT 'IS NOT UNKNOWN' AS Operator, (1 IS NOT UNKNOWN) AS Value;
	

	**OUTPUT**

	-----------------------------------
	| Operator         | Value |
	-----------------------------------
	| `=`              |     1 |
	| `<>`             |     1 |
	| `!=`             |     1 |
	| `>`              |     1 |
	| `<`              |     0 |
	| `>=`             |     1 |
	| `<=`             |     0 |
	| `<=>`            |     1 |
	| `BETWEEN`        |     1 |
	| `NOT BETWEEN`    |     1 |
	| `IN`             |     1 |
	| `NOT IN`         |     1 |
	| `LIKE`           |     1 |
	| `NOT LIKE`       |     1 |
	| `REGEXP`         |     1 |
	| `RLIKE`          |     1 |
	| `NOT REGEXP`     |     1 |
	| `IS NULL`        |     1 |
	| `IS NOT NULL`    |     1 |
	| `IS TRUE`        |     1 |
	| `IS NOT TRUE`    |     1 |
	| `IS FALSE`       |     1 |
	| `IS NOT FALSE`   |     1 |
	| `IS UNKNOWN`     |     1 |
	| `IS NOT UNKNOWN` |     1 |
	-----------------------------------
	
	**Example**
	
	SELECT 'IN' AS Operator, 60000 IN (SELECT salary FROM employees) AS Value

	UNION ALL

	SELECT 'NOT IN' AS Operator, 50000 NOT IN (SELECT salary FROM employees) AS Value

	UNION ALL

	SELECT 'EXISTS' AS Operator,
	       EXISTS (
		   SELECT 1 FROM employees WHERE salary > 70000
	       ) AS Value

	UNION ALL

	SELECT 'NOT EXISTS' AS Operator,
	       NOT EXISTS (
		   SELECT 1  FROM employees WHERE salary > 100000
	       ) AS Value

	UNION ALL

	SELECT 'ANY' AS Operator,
	       60000 > ANY (
		   SELECT salary FROM employees
	       ) AS Value

	UNION ALL

	SELECT 'SOME' AS Operator,
	       60000 > SOME (
		   SELECT salary FROM employees
	       ) AS Value

	UNION ALL

	SELECT 'ALL' AS Operator,
	       80000 > ALL (
		   SELECT salary FROM employees
	       ) AS Value;
       
	**OUTPUT**

	----------------------------	
	| Operator     | Value |
	----------------------------
	| `IN`         |     1 |
	| `NOT IN`     |     1 |
	| `EXISTS`     |     1 |
	| `NOT EXISTS` |     1 |
	| `ANY`        |     1 |
	| `SOME`       |     1 |
	| `ALL`        |     1 |
	----------------------------

	
#	Logical Operators

	--------------------------------------------------------------
	| Operator | Name               | Example    |   Result |
	--------------------------------------------------------------
	| `+`      | Addition           | `10 + 3`   |     `13` |
	| `-`      | Subtraction        | `10 - 3`   |      `7` |
	| `*`      | Multiplication     | `10 * 3`   |     `30` |
	| `/`      | Division           | `10 / 3`   | `3.3333` |
	| `DIV`    | Integer Division   | `10 DIV 3` |      `3` |
	| `%`      | Modulo / Remainder | `10 % 3`   |      `1` |
	| `MOD`    | Modulo / Remainder | `10 MOD 3` |      `1` |
	| `-`      | Unary Minus        | `-10`      |    `-10` |
	| `+`      | Unary Plus         | `+10`      |     `10` |
	--------------------------------------------------------------


	**Example**

	SELECT 'AND' AS Operator, (10 = 10 AND 20 = 20) AS Value
		UNION ALL
	SELECT '&&' AS Operator, (10 = 10 && 20 = 20) AS Value
		UNION ALL
	SELECT 'OR' AS Operator, (10 = 10 OR 20 = 30) AS Value
		UNION ALL
	SELECT '||' AS Operator, (10 = 10 || 20 = 30) AS Value
		UNION ALL
	SELECT 'NOT' AS Operator, NOT (10 = 10) AS Value
		UNION ALL
	SELECT '!' AS Operator, !(10 = 10) AS Value
		UNION ALL
	SELECT 'XOR (TRUE XOR TRUE)' AS Operator, (10 = 10 XOR 20 = 20) AS Value
		UNION ALL
	SELECT 'XOR (TRUE XOR FALSE)' AS Operator, (10 = 10 XOR 20 = 30) AS Value
		UNION ALL
	SELECT 'XOR (FALSE XOR FALSE)' AS Operator, (10 = 30 XOR 20 = 30) AS Value;


	**OUTPUT**
	-------------------------------------------
	| Operator                | Value |
	-------------------------------------------
	| `AND`                   |     1 |
	| `&&`                    |     1 |
	| `OR`                    |     1 |
	| `||`                    |     1 |
	| `NOT`                   |     0 |
	| `!`                     |     0 |
	| `XOR (TRUE XOR TRUE)`   |     0 |
	| `XOR (TRUE XOR FALSE)`  |     1 |
	| `XOR (FALSE XOR FALSE)` |     0 |
	-------------------------------------------






# Conditional & Conversion Functions

#	CASE

	SELECT id, status_code,
		CASE status_code
			WHEN 1 THEN 'Pending'
			WHEN 2 THEN 'Shipped'
			WHEN 3 THEN 'Delivered'
			ELSE 'Unknown'
		END AS status_label
	FROM orders;



	SELECT id, salary,
		CASE
			WHEN salary < 50000 THEN 'Entry'
			WHEN salary < 100000 THEN 'Mid'
			WHEN salary < 150000 THEN 'Senior'
			ELSE 'Executive'
		END AS tier
	FROM employees;

	
	**CASE without ELSE**

	SELECT id, status_code,
		CASE status_code
			WHEN 1 THEN 'Pending'
			WHEN 2 THEN 'Shipped'
		END AS status_label
	FROM orders;

	
	**CASE inside AGGREGATE Function**

	SELECT
		SUM(CASE WHEN region = 'East' THEN amount ELSE 0 END) AS east_total,
		SUM(CASE WHEN region = 'West' THEN amount ELSE 0 END) AS west_total
	FROM sales;

	
	**CASE inside ORDERBY**

	SELECT id, priority FROM tickets
		ORDER BY CASE priority
			WHEN 'critical' THEN 1
			WHEN 'high' THEN 2
			WHEN 'medium' THEN 3
			WHEN 'low' THEN 4
		END;


	**Nested CASE expressions**

	SELECT id, salary, department,
		CASE
			WHEN department = 'Engineering' THEN
				CASE WHEN salary < 50000 THEN 'Underpaid Engineer' ELSE 'Fair Engineer' END
			ELSE 'Non-Engineering'
		END AS classification
	FROM employees;




#	IF

	**IF(condition, value_if_true, value_if_false) is a compact two-branch conditional function — simpler than CASE for the common**
	**binary-choice case (note: this is the function IF() , distinct from the IF...THEN...ELSE control-flow statement used inside stored procedures).**

	SELECT id, stock, IF(stock > 0, 'In Stock', 'Out of Stock') AS availability FROM products;

	SELECT id, score, IF(score >= 90, 'A', IF(score >= 70, 'B', IF(score >= 50, 'C', 'F'))) AS grade FROM exam_results;

	SELECT COUNT(IF(status = 'delivered', 1, NULL)) AS delivered_count, SUM(IF(status = 'cancelled', 1, 0)) AS cancelled_count FROM orders;


	CREATE TABLE flags (id INT PRIMARY KEY, is_active BOOLEAN);
	INSERT INTO flags VALUES (1, 1), (2, 0);

	SELECT id, IF(is_active, 100, 'inactive') AS mixed_result FROM flags;

	+----+----------------+
	| id | mixed_result   |
	+----+----------------+
	| 1  | 100            |
	| 2  | inactive       |
	+----+----------------+

	<!--
		Even though one branch is a number ( 100 ) and the other a string ( 'inactive' ), MySQL coerces the result column to a single
		common type (string) so the result set has one consistent column type — the numeric branch is stringified when it wins.
	-->


	**IF() vs. CASE performance/readability tradeoff on a real filter (showing the same logic both ways):**

	CREATE TABLE products (id INT PRIMARY KEY, stock INT);
	INSERT INTO products VALUES (1, 50), (2, 0), (3, 5);

	**Statement (IF — compact):**

	SELECT id FROM products WHERE IF(stock > 0, 1, 0) = 1;

	**Statement (CASE — more verbose, but scales better beyond 2 branches):**

	SELECT id FROM products WHERE CASE WHEN stock > 0 THEN 1 ELSE 0 END = 1;

	**Output (both identical):**

	+----+
	| id |
	+----+
	| 1  |
	| 3  |
	+----+


#	IFNULL

	**IFNULL(expr, alt_value) returns expr if it is not NULL , otherwise returns alt_value — a simpler, two-argument alternative to COALESCE**


	CREATE TABLE contacts (id INT PRIMARY KEY, name VARCHAR(50), phone VARCHAR(20));
	INSERT INTO contacts VALUES (1, 'Alice', '555-1234'), (2, 'Bob', NULL);

	SELECT name, IFNULL(phone, 'No phone on file') AS phone_display FROM contacts;

	+--------+---------------------------+
	| name   | phone_display             |
	+--------+---------------------------+
	| Alice  | 555-1234                  |
	| Bob    | No phone on file          |
	+--------+---------------------------+

	CREATE TABLE order_items (id INT PRIMARY KEY, price DECIMAL(10,2), discount DECIMAL(10,2));
	INSERT INTO order_items VALUES (1, 100.00, 10.00), (2, 50.00, NULL);

	SELECT id, price, discount, price - IFNULL(discount, 0) AS final_price FROM order_items;

	+----+-----------+------------+---------------+
	| id | price     | discount   | final_price   |
	+----+-----------+------------+---------------+
	| 1  | 100.00    | 10.00      | 90.00         |
	| 2  | 50.00     | NULL       | 50.00         |
	+----+-----------+------------+---------------+

	# Without IFNULL , row 2's calculation ( 50.00 - NULL ) would produce NULL , silently corrupting the whole result — a very common defensive pattern in financial calculations.


	**nesting IFNULL for a fallback CHAIN (though COALESCE, Topic 109, is cleaner for 3+ fallbacks):**

	CREATE TABLE contact_prefs (id INT PRIMARY KEY, mobile VARCHAR(20), home_phone VARCHAR(20), email VARCHAR(50));
	INSERT INTO contact_prefs VALUES (1, NULL, NULL, 'alice@example.com'), (2, '555-9999', NULL, NULL);

	SELECT id, IFNULL(mobile, IFNULL(home_phone, email)) AS best_contact FROM contact_prefs;

	+----+--------------------------+
	| id | best_contact             |
	+----+--------------------------+
	| 1  | alice@example.com        |
	| 2  | 555-9999                 |
	+----+--------------------------+


	**IFNULL used with an aggregate result that might itself be NULL (e.g., SUM over zero matching rows):**

	CREATE TABLE payments (id INT PRIMARY KEY, customer_id INT, amount DECIMAL(10,2));
	INSERT INTO payments VALUES (1, 100, 50.00);

	SELECT IFNULL(SUM(amount), 0) AS total_paid FROM payments WHERE customer_id = 999;

	+---------------+
	| total_paid    |
	+---------------+
	| 0.00          |
	+---------------+

	<!--
		SUM() over zero matching rows returns NULL , not 0 — IFNULL here ensures a report displays 0.00 instead of a blank/NULL, 
		which matters for downstream code expecting a numeric value.
	-->


	**IFNULL vs. COALESCE: functionally similar for two arguments, but IFNULL is MySQL-specific (non-standard SQL) while COALESCE is ANSI-standard and portable:**

	CREATE TABLE contacts (id INT PRIMARY KEY, name VARCHAR(50), phone VARCHAR(20));
	INSERT INTO contacts VALUES (1, 'Alice', '555-1234'), (2, 'Bob', NULL);

	SELECT name, IFNULL(phone, 'N/A') AS via_ifnull, COALESCE(phone, 'N/A') AS via_coalesce FROM contacts;

	+--------+--------------+----------------+
	| name   | via_ifnull   | via_coalesce   |
	+--------+--------------+----------------+
	| Alice  | 555-1234     | 555-1234       |
	| Bob    | N/A          | N/A            |
	+--------+--------------+----------------+


#	NULLIF

	**NULLIF(expr1, expr2) returns NULL if expr1 = expr2 , otherwise returns expr1 — the logical inverse of IFNULL : instead of replacing NULL with a val, it replaces a specific val WITH NULL.**

	CREATE TABLE legacy_scores (id INT PRIMARY KEY, score INT);
	INSERT INTO legacy_scores VALUES (1, 85), (2, -1), (3, 92);

	SELECT id, NULLIF(score, -1) AS cleaned_score FROM legacy_scores;

	+----+-----------------+
	| id | cleaned_score   |
	+----+-----------------+
	| 1  | 85              |
	| 2  | NULL            |
	| 3  | 92              |
	+----+-----------------+


	**NULLIF preventing division-by-zero errors (a very common, practical use):**

	CREATE TABLE conversion_stats (id INT PRIMARY KEY, clicks INT, impressions INT);
	INSERT INTO conversion_stats VALUES (1, 50, 1000), (2, 0, 0);

	SELECT id, clicks, impressions, clicks / NULLIF(impressions, 0) AS click_rate FROM conversion_stats;

	+----+---------+---------------+---------------+
	| id | clicks  | impressions   | click_rate    |
	+----+---------+---------------+---------------+
	| 1  | 50      | 1000          | 0.0500        |
	| 2  | 0       | 0             | NULL          |
	+----+---------+---------------+---------------+


	**NULLIF comparing two columns (finding rows where two values happen to match, converting matches to NULL for a diff-style report):**

	CREATE TABLE price_changes (product VARCHAR(30), old_price DECIMAL(10,2), new_price DECIMAL(10,2));
	INSERT INTO price_changes VALUES ('Widget', 9.99, 9.99), ('Gadget', 19.99, 24.99);

	SELECT product, NULLIF(new_price, old_price) AS price_if_changed FROM price_changes;

	+---------+---------------------+
	| product | price_if_changed    |
	+---------+---------------------+
	| Widget  | NULL                | 
	| Gadget  | 24.99               |
	+---------+---------------------+


	<!--
		Widget 's price didn't actually change ( 9.99 = 9.99 ), so NULLIF returns NULL , making it trivial to filter for "only genuinely changed rows" 
		with a simple WHERE price_if_changed IS NOT NULL.
	-->


	**Combining NULLIF with IFNULL/COALESCE to replace a specific bad value with a DIFFERENT clean default (chained cleanup):**

	CREATE TABLE inventory_counts (warehouse VARCHAR(30), expected INT, actual INT);
	INSERT INTO inventory_counts VALUES ('North', 100, 100), ('South', 50, 45);

	SELECT warehouse FROM inventory_counts WHERE NULLIF(expected, actual) IS NOT NULL;

	+-------------+
	| warehouse   |
	+-------------+
	| South       |
	+-------------+

	<!--
		Only warehouses with a genuine discrepancy ( expected <> actual ) are returned — North 's matching counts collapse to NULL via NULLIF and are filtered out.
	-->


#	COALESCE

	**COALESCE(val1, val2, ..., valN) returns the first non-NULL value in its argument list — the ANSI-standard, N-argument generalization of IFNULL.**

	CREATE TABLE contacts (id INT PRIMARY KEY, phone VARCHAR(20));
	INSERT INTO contacts VALUES (1, '555-1234'), (2, NULL);

	SELECT id, COALESCE(phone, 'Unknown') AS phone_display FROM contacts;

	**Output:**
	+----+-----------------+
	| id | pho-ne_display  |
	+----+-----------------+
	| 1  | 555-1234        |
	| 2  | Unknown         |
	+----+-----------------+


	**COALESCE with THREE fallback sources (the case IFNULL cannot handle in one call — recap/improvement on nested-IFNULL workaround):**

	SELECT id, COALESCE(mobile, home_phone, work_phone, email, 'No contact info') AS best_contact FROM contact_prefs;


	**COALESCE across DIFFERENT column types, forcing a common result type:**

	CREATE TABLE mixed_ids (int_id INT, string_id VARCHAR(20));
	INSERT INTO mixed_ids VALUES (NULL, 'REF-001'), (42, NULL);

	SELECT COALESCE(int_id, string_id) AS unified_id FROM mixed_ids;

	+---------------+
	| unified_id    |
	+---------------+
	| REF-001       |
	| 42            |
	+---------------+


	**COALESCE inside a JOIN to fill gaps between a primary and fallback data source:**

	CREATE TABLE primary_prices (product_id INT PRIMARY KEY, price DECIMAL(10,2));
	CREATE TABLE fallback_prices (product_id INT PRIMARY KEY, price DECIMAL(10,2));

	INSERT INTO primary_prices VALUES (1, 19.99);
	INSERT INTO fallback_prices VALUES (1, 15.00), (2, 25.00);


	SELECT f.product_id, COALESCE(p.price, f.price) AS effective_price
		FROM fallback_prices f
	LEFT JOIN primary_prices p ON p.product_id = f.product_id;


	+--------------+-------------------+
	| product_id   | effective_price   |
	+--------------+-------------------+
	| 1            | 19.99             |
	| 2            | 25.00             |
	+--------------+-------------------+


	<!--
		Product 1 has a primary price ( 19.99 wins over the fallback's 15.00 ); product 2 has no primary entry, so COALESCE falls through to the fallback table's 25.00 .
	-->


	**COALESCE with GREATEST/LEAST for combined NULL-safe range logic:**

	CREATE TABLE bids (id INT PRIMARY KEY, bid_amount DECIMAL(10,2), reserve_price DECIMAL(10,2));
	INSERT INTO bids VALUES (1, 100.00, NULL), (2, 50.00, 75.00);


	SELECT id, GREATEST(bid_amount, COALESCE(reserve_price, 0)) AS effective_minimum FROM bids;

	+----+---------------------+
	| id | effective_minimum   |
	+----+---------------------+
	| 1  | 100.00              |
	| 2  | 75.00               |
	+----+---------------------+


#	CAST

	**CAST(expr AS type) explicitly converts a value from one data type to another, using ANSI-standard syntax — the safest, most portable way to force a specific type.**

	**casting a string to an integer for numeric comparison:**

	CREATE TABLE raw_import (id INT PRIMARY KEY, quantity_str VARCHAR(20));
	INSERT INTO raw_import VALUES (1, '150'), (2, '42');

	SELECT id, quantity_str, CAST(quantity_str AS UNSIGNED) AS quantity_int FROM raw_import ORDER BY CAST(quantity_str AS UNSIGNED) DESC;

	**Output:**

	+----+----------------+----------------+
	| id | quantity_str   | quantity_int   |
	+----+----------------+----------------+
	| 1  | 150            | 150            |
	| 2  | 42             | 42             |
	+----+----------------+----------------+


	<!--
		Without the CAST , ORDER BY quantity_str would sort lexicographically (as strings), which happens to agree here but would clearly fail for 
		values like '9' vs '10' ( '10' < '9' as strings).
	-->


	**casting a string to a DATE:**

	CREATE TABLE raw_dates (id INT PRIMARY KEY, date_str VARCHAR(20));
	INSERT INTO raw_dates VALUES (1, '2026-07-24'), (2, '2026-01-01');

	SELECT id, CAST(date_str AS DATE) AS actual_date FROM raw_dates WHERE CAST(date_str AS DATE) > '2026-06-01';

	+----+---------------+
	| id | actual_date   |
	+----+---------------+
	| 1  | 2026-07-24    |
	+----+---------------+


	**casting a number to CHAR (numeric-to-string):**

	CREATE TABLE codes (id INT PRIMARY KEY, numeric_code INT);
	INSERT INTO codes VALUES (1, 4500);

	SELECT id, CONCAT('CODE-', CAST(numeric_code AS CHAR)) AS formatted_code FROM codes;

	+----+------------------+
	| id | formatted_code   |
	+----+------------------+
	| 1  | CODE-4500        |
	+----+------------------+


	**CAST AS DECIMAL(M,D) — controlling precision explicitly during conversion:**

	CREATE TABLE raw_prices (id INT PRIMARY KEY, price_float FLOAT);
	INSERT INTO raw_prices VALUES (1, 19.999999);

	SELECT id, price_float, CAST(price_float AS DECIMAL(10,2)) AS price_clean FROM raw_prices;

	+----+---------------+---------------+
	| id | price_float   | price_clean   |
	+----+---------------+---------------+
	| 1  | 19.999999     |  20.00        |
	+----+---------------+---------------+



	**CAST AS JSON (validating/converting a string into a proper JSON value):**

	CREATE TABLE raw_configs (id INT PRIMARY KEY, config_text TEXT);
	INSERT INTO raw_configs VALUES (1, '{"theme":"dark"}');

	SELECT id, CAST(config_text AS JSON)->>'$.theme' AS theme FROM raw_configs;

	+----+---------+
	| id | theme   |
	+----+---------+
	| 1 | dark     |
	+----+---------+


	**An invalid CAST — the error behavior:**

	CREATE TABLE raw_import (id INT PRIMARY KEY, quantity_str VARCHAR(20));
	INSERT INTO raw_import VALUES (3, 'not-a-number');

	SELECT CAST(quantity_str AS UNSIGNED) FROM raw_import WHERE id = 3;

	+---------------------------------+
	| CAST(quantity_str AS UNSIGNED)  |
	+---------------------------------+
	| 0                               |
	+---------------------------------+
	1 row in set, 1 warning (0.00 sec)



#	CONVERT

	**CONVERT(expr, type) is functionally equivalent to CAST(expr AS type) for data-type conversion, but ALSO has a second, distinct form: CONVERT(expr USING charset)**
	**for character-set conversion — a capability CAST does not have.**

	**CONVERT(expr, type) — identical behavior to CAST, different syntax:**

	CREATE TABLE raw_import (id INT PRIMARY KEY, quantity_str VARCHAR(20));
	INSERT INTO raw_import VALUES (1, '150');

	SELECT CONVERT(quantity_str, UNSIGNED) AS via_convert, CAST(quantity_str AS UNSIGNED) AS via_cast FROM raw_import;

	+---------------+------------+
	| via_convert   | via_cast   |
	+---------------+------------+
	| 150           |  150       |
	+---------------+------------+


	**CONVERT(expr USING charset) — converting a string's character set (something CAST cannot do):**

	CREATE TABLE legacy_text (id INT PRIMARY KEY, note VARCHAR(100)) CHARACTER SET latin1;
	INSERT INTO legacy_text VALUES (1, 'Café');

	SELECT id, note, CONVERT(note USING utf8mb4) AS note_utf8mb4, CHARSET(note) AS original_charset, CHARSET(CONVERT(note USING utf8mb4)) AS converted_charset FROM legacy_text;

	**Output**

	+----+-------+----------------+--------------------+----------------------+
	| id | note  | note_utf8mb4   | original_charset    | converted_charset   |
	+----+-------+----------------+--------------------+----------------------+
	|  1 | Café  | Café           | latin1              | utf8mb4             |
	+----+-------+----------------+--------------------+----------------------+


	**CONVERT to fix a "mojibake" collation mismatch error in a UNION or comparison:**

	CREATE TABLE table_a (val VARCHAR(50)) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci;
	CREATE TABLE table_b (val VARCHAR(50)) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci;

	INSERT INTO table_a VALUES ('test');
	INSERT INTO table_b VALUES ('test');

	SELECT a.val FROM table_a a JOIN table_b b ON a.val = b.val;

	**Output is ERROR 1267 (HY000): Illegal mix of collations (utf8mb4_general_ci,IMPLICIT) and (utf8mb4_0900_ai_ci,IMPLICIT) for operation '='**

	**Fixed with CONVERT ... USING to normalize both sides, or (more commonly) an explicit COLLATE clause:**

	SELECT a.val FROM table_a a JOIN table_b b ON CONVERT(a.val USING utf8mb4) COLLATE utf8mb4_general_ci = CONVERT(b.val USING utf8mb4) COLLATE utf8mb4_general_ci;

	**OUTPUT**

	+-------+
	| val   |
	+-------+
	| test  |
	+-------+

	**CONVERT with DATETIME type conversion, mirroring a CAST use case:**

	CREATE TABLE event_log (id INT PRIMARY KEY, ts_string VARCHAR(30));
	INSERT INTO event_log VALUES (1, '2026-07-24 23:22:00');

	SELECT id, CONVERT(ts_string, DATETIME) AS ts FROM event_log;

	+----+---------------------+
	| id | ts                  |
	+----+---------------------+
	| 1  | 2026-07-24 23:22:00 |
	+----+---------------------+


	**combining CONVERT USING with GROUP_CONCAT to guarantee consistent output encoding across mixed-charset source columns:**

	CREATE TABLE reviews_utf8 (id INT PRIMARY KEY, comment VARCHAR(200)) CHARACTER SET utf8mb4;
	CREATE TABLE reviews_latin1 (id INT PRIMARY KEY, comment VARCHAR(200)) CHARACTER SET latin1;

	INSERT INTO reviews_utf8 VALUES (1, 'Great! 😀');
	INSERT INTO reviews_latin1 VALUES (2, 'Bien fait');

	SELECT GROUP_CONCAT(CONVERT(comment USING utf8mb4) SEPARATOR ' | ') AS all_comments
	FROM (
		SELECT comment FROM reviews_utf8
		UNION ALL
		SELECT comment FROM reviews_latin1
	) combined;


	**OUTPUT**

	+----------------------------+
	| all_comments               |
	+--------------------------- +
	| Great! 😀 | Bien fait      |
	+--------------------------- +




# String Functions (CONCAT through REPLACE):

#	CONCAT

	**CONCAT(str1, str2, ...) joins any number of strings (or values coerced to strings) end to end.**

	SELECT CONCAT(first_name, ' ', last_name) AS full_name FROM customers;	-- Alice Smith or Bob Jones etc

	**CONCAT with a NULL argument — the WHOLE result becomes NULL**

	SELECT CONCAT(first_name, ' ', middle_name, ' ', last_name) AS full_name FROM customers2;	-- NULL; because middleName is null and remaining are not null.

#	CONCAT_WS

	**CONCAT_WS(separator, str1, str2, ...) ("Concat With Separator") joins strings using a common separator between each — and,** 
	**critically, automatically skips NULL arguments instead of propagating NULL through the whole result.**

	SELECT CONCAT_WS(', ', street, city, state, zip) AS full_address FROM addresses;	-- 123 Main St, Springfield, IL, 62701


	CREATE TABLE addresses2 (id INT PRIMARY KEY, street VARCHAR(50), unit VARCHAR(20), city VARCHAR(30), state VARCHAR(20));
	INSERT INTO addresses2 VALUES (1, '123 Main St', NULL, 'Springfield', 'IL');

	SELECT CONCAT(street, ', ', unit, ', ', city) AS via_concat,
		CONCAT_WS(', ', street, unit, city) AS via_concat_ws
	FROM addresses2;

	+--------------+------------------------------+
	| via_concat   | via_concat_ws                |
	+--------------+------------------------------+
	| NULL         | 123 Main St, Springfield     |
	+--------------+------------------------------+


	SELECT CONCAT_WS(' | ', tag1, tag2, tag3) AS tag_list FROM tags_demo;


	**CONCAT_WS with GROUP_CONCAT-style aggregation across rows**

	CREATE TABLE employee_skills (employee VARCHAR(30), skill VARCHAR(30));
	INSERT INTO employee_skills VALUES ('Alice', 'SQL'), ('Alice', 'Python'), ('Bob', 'Java');

	SELECT employee, GROUP_CONCAT(skill SEPARATOR ', ') AS skills FROM employee_skills GROUP BY employee;

	+-----------+-----------------+
	| employee  | skills          |
	+-----------+-----------------+
	| Alice     | SQL, Python     |
	| Bob       | Java            |
	+-----------+-----------------+


#	LENGTH

	**LENGTH(str) returns the length of a string in bytes — not characters. For multi-byte character sets like utf8mb4 , this differs from the character count (see CHAR_LENGTH).**

	CREATE TABLE usernames (id INT PRIMARY KEY, username VARCHAR(30));
	INSERT INTO usernames VALUES (1, 'alice123');

	SELECT username, LENGTH(username) AS byte_length FROM usernames;	-- o/p of two cols data is alice123, 8

	CREATE TABLE messages (id INT PRIMARY KEY, text VARCHAR(100) CHARACTER SET utf8mb4);
	INSERT INTO messages VALUES (1, 'café');

	SELECT text, LENGTH(text) AS byte_length, CHAR_LENGTH(text) AS char_length FROM messages;

	+--------+---------------+---------------+
	| text   | byte_length   | char_length   |
	+--------+---------------+---------------+
	| café   | 5             | 4             |
	+--------+---------------+---------------+

	<!--
		'café' has 4 characters, but the accented é takes 2 bytes in UTF-8, so LENGTH() returns 5 — this is the classic trap when using LENGTH() to validate a 
		"maximum characters allowed" business rule; CHAR_LENGTH() is almost always the correct choice for that purpose.
	-->


	SELECT id FROM notes WHERE note IS NOT NULL AND LENGTH(note) > 0;	-- o/p is 1(Boolean val)

	**LENGTH on a BLOB/binary column (raw byte count, no character-set ambiguity at all):**

	CREATE TABLE file_uploads (id INT PRIMARY KEY, payload BLOB);
	INSERT INTO file_uploads VALUES (1, UNHEX('DEADBEEF1234'));

	SELECT id, LENGTH(payload) AS byte_size FROM file_uploads;

	+----+-------------+
	| id | byte_size   |
	+----+-------------+
	| 1  | 6           |
	+----+-------------+


	**LENGTH used in a CHECK constraint to enforce a maximum byte size (recap of Part 2A Topic 36's CHECK constraint feature):**

	CREATE TABLE short_bios (id INT PRIMARY KEY, bio VARCHAR(500), CHECK (LENGTH(bio) <= 160));

	INSERT INTO short_bios VALUES (1, REPEAT('x', 200));

	**O/P is ERROR 3819 (HY000): Check constraint 'short_bios_chk_1' is violated.**


#	CHAR_LENGTH

	**CHAR_LENGTH(str) (alias CHARACTER_LENGTH ) returns the number of characters, regardless of how many bytes each character occupies — almost**
	**always the right choice for user-facing "how many characters" logic.**

	SELECT username, CHAR_LENGTH(username) AS char_count FROM usernames;

	**CHAR_LENGTH on multi-byte characters (the direct comparison against LENGTH)**

	INSERT INTO messages VALUES (1, 'Résumé 😀');

	SELECT text, LENGTH(text) AS bytes, CHAR_LENGTH(text) AS chars FROM messages;

	+-------------+---------+---------+
	| text        | bytes   | chars   |
	+-------------+---------+---------+
	| Résumé 😀   |      13 |       8 |
	+-------------+---------+---------+


	**Enforcing a "max N characters" validation rule correctly with CHAR_LENGTH instead of LENGTH:**

	CREATE TABLE tweets (id INT PRIMARY KEY, content VARCHAR(300));
	INSERT INTO tweets VALUES (1, REPEAT('é', 100));

	SELECT id, LENGTH(content) AS byte_len, CHAR_LENGTH(content) AS char_len, CHAR_LENGTH(content) <= 140 AS fits_twitter_limit FROM tweets;

	+----+------------+------------+----------------------+
	| id | byte_len   | char_len   | fits_twitter_limit   |
	+----+------------+------------+----------------------+
	| 1  | 200        | 100        |  1                   |
	+----+------------+------------+----------------------+

	<!-- Using LENGTH() here ( 200 <= 140 → false) would have incorrectly rejected this perfectly valid 100-character tweet — a real bug class this function prevents. -->


	**CHAR_LENGTH used in a GROUP BY to bucket strings by length:**

	CREATE TABLE words (word VARCHAR(30));
	INSERT INTO words VALUES ('cat'), ('dog'), ('elephant'), ('ox');

	SELECT CHAR_LENGTH(word) AS length, COUNT(*) AS num_words, GROUP_CONCAT(word) AS words FROM words GROUP BY CHAR_LENGTH(word) ORDER BY length;

	+----------+-------------+-----------+
	| length   | num_words   | words     |
	+----------+-------------+-----------+
	| 2        | 1           | ox        |
	| 3        | 2           | cat,dog   |
	| 8        | 1           | elephant  |
	+----------+-------------+-----------+
	

#	LOWER

	**LOWER(str) converts all characters in a string to lowercase (locale/collation-aware for many alphabets).**

	SELECT email, LOWER(email) AS normalized_email FROM users;

	**LOWER used to normalize data before a UNIQUE check (a common practical use — avoiding case-based duplicate emails):**

	CREATE TABLE users (id INT PRIMARY KEY, email VARCHAR(100));
	INSERT INTO users VALUES (1, 'Alice@EXAMPLE.com');

	SELECT COUNT(*) AS already_exists FROM users WHERE LOWER(email) = LOWER('alice@Example.COM');

	+------------------+
	| already_exists   |
	+------------------+
	| 1                |
	+------------------+

	**LOWER inside a WHERE for case-insensitive matching on a case-SENSITIVE collated column**

	CREATE TABLE strict_names (name VARCHAR(50) COLLATE utf8mb4_0900_as_cs);
	INSERT INTO strict_names VALUES ('Alice'), ('ALICE'), ('alice');

	SELECT name FROM strict_names WHERE name = 'alice';
	-- misses the others due to _cs collation
	SELECT name FROM strict_names WHERE LOWER(name) = LOWER('alice');	-- catches all three
	**Output:**
	+--------+
	| name   |
	+--------+
	| alice  |
	+--------+
	+--------+
	| name   |
	+--------+
	| Alice  |
	| ALICE  |
	| alice  |
	+--------+

	**LCASE, the alias for LOWER:**

	SELECT LCASE(email) FROM users;	-- same as Lower()

#	UPPER

	**UPPER(str) converts all characters to uppercase — the mirror image of LOWER**

	SELECT UPPER(code) AS code, UPPER(name) AS name FROM countries;

	**UPPER combined with LEFT for generating initials**

	INSERT INTO employees VALUES ('alice', 'smith'), ('bob', 'jones');

	SELECT CONCAT(UPPER(LEFT(first_name,1)), '.', UPPER(LEFT(last_name,1)), '.') AS initials FROM employees;

	+------------+
	| initials   |
	+------------+
	| A.S.       |
	| B.J.       |
	+------------+

#	TRIM

	**TRIM([{BOTH | LEADING | TRAILING} [remstr] FROM] str) removes leading and/or trailing occurrences of a substring (whitespace by default) from a string.**

	CREATE TABLE raw_input (id INT PRIMARY KEY, value VARCHAR(50));
	INSERT INTO raw_input VALUES (1, 'hello world');

	SELECT CONCAT('[', TRIM(value), ']') AS trimmed FROM raw_input;

	+-------------------+
	| trimmed           |
	+-------------------+
	| [hello world]     |
	+-------------------+

	**TRIM with an explicit character to remove (not just whitespace):**

	INSERT INTO product_codes VALUES ('***SALE***'), ('***CLEARANCE***');

	SELECT TRIM('*' FROM code) AS clean_code FROM product_codes;

	+---------------+
	| clean_code    |
	+---------------+
	| SALE          |
	| CLEARANCE     |
	+---------------+

	**TRIM with LEADING (removes only from the start):**

	INSERT INTO padded_ids VALUES ('000001234');

	SELECT TRIM(LEADING '0' FROM raw_id) AS trimmed_id FROM padded_ids;	
	**OUTPUT is 1234**

	**TRIM with TRAILING (removes only from the end):**

	INSERT INTO file_names VALUES ('report.txt...');

	SELECT TRIM(TRAILING '.' FROM raw_name) AS clean_name FROM file_names;	
	**OUTPUT is report.txt**

	**TRIM with BOTH explicitly stated (identical to the default, shown for completeness):**

	INSERT INTO product_codes VALUES ('---ITEM---');

	SELECT TRIM(BOTH '-' FROM code) AS clean_code FROM product_codes;
	**OUTPUT is ITEM**

	**TRIM used in a WHERE clause to match despite inconsistent whitespace in stored data (a common data-quality use):**

	INSERT INTO raw_input VALUES (1, 'Alice         '), (2, 'Bob');

	SELECT id FROM raw_input WHERE TRIM(value) = 'Alice';
	**OUTPUT is 1**


#	LTRIM

	**LTRIM(str) removes only LEADING whitespace — a shorthand for TRIM(LEADING ' ' FROM str) , but LTRIM only ever strips spaces (unlike TRIM, it has no custom-character form).**

	SELECT CONCAT('[', LTRIM('     left-padded'), ']') AS result FROM raw_input;	**O/P is [left-padded]**

	INSERT INTO raw_input VALUES (1, '   padded both sides   ');
	SELECT CONCAT('[', LTRIM(value), ']') AS result, CHAR_LENGTH(LTRIM(value)) AS len FROM raw_input;

	+------------------------------+-------+
	| result                       | len   |
	+------------------------------+-------+
	| [padded both sides]          | 20    |
	+------------------------------+-------+

	UPDATE form_submissions SET raw_zip = LTRIM(raw_zip);
		
	SELECT LPAD(LTRIM('   42'), 6, '0') AS normalized FROM ticket_numbers;				**OUTPUT is 000042**

	SELECT LTRIM('already clean') = 'already clean' AS unchanged FROM clean_data;			**OUTPUT is 1**

#	RTRIM

	**RTRIM(str) removes only TRAILING whitespace — the mirror image of LTRIM .**

	SELECT CONCAT('[', RTRIM('right padded   '), ']') AS result FROM raw_input;				**OUTPUT is [right padded]**

	SELECT CONCAT('[', RTRIM('   padded both sides   '), ']') AS result FROM raw_input;			**OUTPUT is [   padded both sides]**

	SELECT CHAR_LENGTH('Raw Data          ') AS before_len, CHAR_LENGTH(RTRIM('Raw Data          ')) AS after_len FROM fixed_width_import;

	SELECT id, name FROM customer_names WHERE LENGTH(name) <> LENGTH(RTRIM(name));

	SELECT tag FROM tags ORDER BY RTRIM(tag);

#	SUBSTRING

	**SUBSTRING(str, pos [, len]) (aliases SUBSTR , MID ) extracts a portion of a string, 1-indexed, with support for negative positions counting from the end.**

	SELECT SUBSTRING('ELEC-100-2026', 1, 4) AS category_code FROM product_codes;				**OUTPUT is ELEC**

	SELECT SUBSTRING('ELEC-100-2026', 10) AS year_part FROM product_codes;				**OUTPUT is 2026**

	**SUBSTRING with a NEGATIVE position (counts from the end of the string):**

	SELECT SUBSTRING('ELEC-100-2026', -4) AS last_four FROM product_codes;				**OUTPUT is 2026**

	**SUBSTRING extracting a middle segment (the classic "parse a delimited code" pattern):**

	SELECT SUBSTRING('ELEC-100-2026', 6, 3) AS model_number FROM product_codes;				**OUTPUT is 100**

	**SUBSTRING combined with LOCATE to dynamically find where to start extracting (previewing LOCATE)**

	SELECT email, SUBSTRING('alice@example.com', LOCATE('@', email) + 1) AS domain FROM emails;		**OUTPUT is 'example.com'**

	SELECT email, SUBSTRING('abc1test@gmail.com', LOCATE('@', email) + 1) AS domain FROM emails;	**OUTPUT is 'gmail.com'**

	**The MID and SUBSTR aliases, functionally identical to SUBSTRING:**

	SELECT MID('ELEC-100-2026', 1, 4) AS via_mid, SUBSTR(sku, 1, 4) AS via_substr FROM product_codes;

	+-----------+--------------+
	| via_mid   | via_substr   |
	+-----------+--------------+
	| ELEC      | ELEC         |
	+-----------+--------------+

#	LEFT

	**LEFT(str, len) returns the leftmost len characters of a string.**

	SELECT LEFT('555-867-5309', 3) AS area_code FROM phone_numbers;					**OUTPUT is 555**

	SELECT LEFT('AB', 100) AS result FROM short_codes;							**OUTPUT is AB. It will return till 100 characters length**

	INSERT INTO months VALUES ('January'), ('February'), ('March');
	SELECT UPPER(LEFT(name, 3)) AS abbreviation FROM months;

	+----------------+
	| abbreviation   |
	+----------------+
	| JAN            |
	| FEB            |
	| MAR            |
	+----------------+

	INSERT INTO customers VALUES ('Alice'), ('Adam'), ('Bob'), ('Carol');

	SELECT LEFT(name, 1) AS first_letter, COUNT(*) AS count FROM customers GROUP BY first_letter ORDER BY first_letter;

	+----------------+---------+
	| first_letter   | count   |
	+----------------+---------+
	| A              | 2       |
	| B              | 1       |
	| C              | 1       |
	+----------------+---------+

	SELECT CONCAT('[', LEFT('5345345', 0), ']') AS result FROM phone_numbers;				**O/P is [], because LEFT with a length of 0 returns an empty, not NULL**


#	RIGHT

	**RIGHT(str, len) returns the rightmost len characters of a string.**

	SELECT RIGHT('3456-65432-6677', 4) AS last_four FROM phone_numbers;					**OUTPUT is 6677**

	SELECT filename, RIGHT('testFile.pdf', 3) AS extension FROM uploaded_files;				**OUTPUT is pdf**

	SELECT RIGHT('AB', 100) AS result FROM short_codes;							**OUTPUT is AB. It will return till 100 chars length same as LEFT**

	SELECT LPAD(RIGHT('4111111111111234', 4), CHAR_LENGTH('4111111111111234'), '*') AS masked		**OUTPUT is '************1234'**

	SELECT email FROM emails WHERE RIGHT(email, 9) = 'gmail.com';					**List all the emails which contains 'gmail.com' in the end**


#	REPLACE

	**REPLACE(str, from_str, to_str) substitutes every occurrence of from_str within str with to_str .**

	SELECT REPLACE('555-867-5309', '-', '') AS digits_only FROM phone_numbers;				**OUTPUT is 5558675309**

	**REPLACE substituting ALL occurrences (not just the first):**

	SELECT REPLACE('Hi {name}, welcome {name}! Enjoy your stay, {name}.', '{name}', 'Alice') AS res;	**O/P is Hi Alice, welcome Alice! Enjoy your stay, Alice.**
	<!--
		All three occurrences of {name} were replaced — REPLACE always substitutes every match, unlike a 
		"replace first occurrence only" function (which MySQL does not provide natively).
	-->

	**REPLACE with no matches found (returns the original string unchanged):**

	SELECT REPLACE('5558675309', '-', '') AS result;							**O/P is '5558675309'**

	**REPLACE used in an UPDATE statement to bulk-fix data (a real data-migration pattern):**

	CREATE TABLE urls (id INT PRIMARY KEY, url VARCHAR(200));
	INSERT INTO urls VALUES (1, 'http://oldsite.com/page1'), (2, 'http://oldsite.com/page2');

	UPDATE urls SET url = REPLACE(url, 'http://oldsite.com', 'https://newsite.com');
	SELECT * FROM urls;

	+----+--------------------------------+
	| id | url                            |
	+----+--------------------------------+
	| 1  | https://newsite.com/page1      |
	| 2  | https://newsite.com/page2      |
	+----+--------------------------------+

	**Chaining multiple REPLACE calls to strip several different unwanted characters at once:**

	INSERT INTO messy_numbers VALUES ('(555) 867-5309');

	SELECT REPLACE(REPLACE(REPLACE(raw, '(', ''), ')', ''), '-', '') AS cleaned,
		REPLACE(REPLACE(REPLACE(REPLACE(raw, '(', ''), ')', ''), '-', ''), ' ', '') AS fully_cleaned 
		FROM messy_numbers;
		
	+---------------+
	| cleaned       |
	+---------------+
	| 555 8675309   |
	+---------------+
	+------------------+
	| fully_cleaned    |
	+------------------+
	| 5558675309       |
	+------------------+


	**REPLACE is case-SENSITIVE for the from_str under a _bin collation, but case-INSENSITIVE under the default _ci collation**

	INSERT INTO announcements VALUES (1, 'URGENT: Server URGENT maintenance tonight');

	SELECT REPLACE(text, 'urgent', '***') AS result FROM announcements;

	+----------------------------------------------+
	| result                                       |
	+----------------------------------------------+
	| ***: Server *** maintenance tonight          |
	+----------------------------------------------+
	<!--
		Both 'URGENT' occurrences were replaced despite the search term being lowercase 'urgent' — under the default case-insensitive(CI) collation, REPLACE 's matching is also CI.
	-->


# 	REVERSE

	**REVERSE(str) returns a string with its characters in reverse order.**

	SELECT word, REVERSE(word) AS reversed FROM words;

	SELECT num, REVERSE(num) AS reversed_digits FROM reference_numbers;



	**REVERSE used to check for a palindrome:**

	INSERT INTO candidate_words VALUES ('racecar'), ('level'), ('hello');

	SELECT word, word = REVERSE(word) AS is_palindrome FROM candidate_words;	**ex: '123456789'**

	+-----------+-----------------+
	| word      | is_palindrome   |
	+-----------+-----------------+
	| racecar   | 1               |
	| level     | 1               |
	| hello     | 0               |
	+-----------+-----------------+

# 	//path = '/var/log/app/server.log';
	SELECT REVERSE(SUBSTRING(REVERSE(path), 1, LOCATE('/', REVERSE(path)) - 1)) AS filename FROM file_paths;	**O/P is server.log**


	INSERT INTO edge_cases VALUES (''), (NULL);

	SELECT CONCAT('[', REVERSE(val), ']') AS result FROM edge_cases;

	+------------+
	| result     |
	+------------+
	| []         |
	| NULL       |
	+------------+


# 	LPAD

	**LPAD(str, len, padstr) left-pads str with padstr (repeated as needed) until it reaches total length len — or truncates str if it's already longer than len .**

	SELECT id, LPAD(id, 6, '0') AS invoice_number FROM invoices;				**O/P like '000042' or '000007' etc**

	SELECT LPAD(code, 10, 'ab') AS padded FROM short_codes;				**O/P like 'ababababaX'**

	**LPAD when the string is ALREADY longer than the target length — it TRUNCATES instead of padding (a common surprise):**

	SELECT LPAD('this is already long', 5, '*') AS result FROM long_strings;		**O/P is 'this'**

	**LPAD used to align numbers for a fixed-width text report:**

	select * from sales_report sr;

	**Actual Data**
	-------------------------
	region		amount
	-------------------------
	West		950
	East		12500
	North		3
	-------------------------

	SELECT CONCAT(RPAD(region, 10, ' '), LPAD(amount, 8, ' ')) AS report_line FROM sales_report;
	**O/P**
	------------------------
	report_line
	------------------------
	West           950
	East         12500
	North            3
	------------------------

	**LPAD masking a card number**

	SELECT LPAD(last_four, 16, '*') AS masked_card FROM payment_cards;			**O/P is '************1234' response**


# 	RPAD

	**RPAD(str, len, padstr) right-pads str with padstr until it reaches total length len — the mirror image of LPAD**

	SELECT RPAD(region, 10, '.') AS padded_region FROM sales_report;			**O/P is 'West......' response**

	SELECT RPAD('this is already long', 5, '*') AS result FROM long_strings;		**O/P is 'this' response**

	INSERT INTO export_records VALUES ('Alice', 99.5);

	SELECT CONCAT(RPAD(name, 20, ' '), RPAD(amount, 10, '0')) AS fixed_width_record FROM export_records;

	+------------------------------------+
	| fixed_width_record                 |
	+------------------------------------+
	| Alice		99.50000000   |
	+------------------------------------+


	CREATE TABLE progress_bars (label VARCHAR(20), pct INT);
	INSERT INTO progress_bars VALUES ('Download', 40);

	SELECT label, CONCAT(RPAD(REPEAT('=', pct DIV 10), 10, '-'), ' ', pct, '%') AS bar FROM progress_bars;

	+------------+--------------------------+
	| label      | bar                      |
	+------------+--------------------------+
	| Download   | ====------ 40%           |
	+------------+--------------------------+

	INSERT INTO articles VALUES ('A Short Title'), ('An Extremely Long And Detailed Article Title About MySQL');

	SELECT RPAD(LEFT(title, 20), 23, '.') AS preview FROM articles;

	+---------------------------+
	| preview                   |
	+---------------------------+
	| A Short Title.........    |
	| An Extremely Long An...   |
	+---------------------------+


# 	LOCATE

	**LOCATE(substr, str [, pos]) returns the 1-indexed position of the first occurrence of substr within str (searching from an optional starting position), or 0 if not found.**

	SELECT LOCATE('@', 'alice@example.com') AS at_position;				**O/P is 6**

	SELECT LOCATE('@', 'not-an-email') AS at_position;					**O/P is 0**

	INSERT INTO file_paths VALUES ('/var/log/app/server.log');

	SELECT LOCATE('/', path) AS first_slash, 
		LOCATE('/', path, LOCATE('/', path) + 1) AS second_slash FROM file_paths;
		
	+---------------+----------------+
	| first_slash   | second_slash   |
	+---------------+----------------+
	| 1             |  5             |
	+---------------+----------------+

	INSERT INTO product_descriptions VALUES (1, 'Wireless bluetooth speaker'), (2, 'USB-C charging cable');

	SELECT id FROM product_descriptions WHERE LOCATE('bluetooth', description) > 0;

	+----+
	| id |
	+----+
	| 1  |
	+----+

	SELECT LOCATE('example', email) AS pos FROM emails;					**O/P is 7 if case insensitive for 'Alice@EXAMPLE.com' else 0**

# 	POSITION

	<!-- 
		POSITION(substr IN str) is the ANSI-standard SQL syntax for the same operation as LOCATE(substr, str) — different syntax, 
		identical behavior (only the two-argument form, no starting-position variant).
	-->

	INSERT INTO emails VALUES ('alice@example.com');

	SELECT POSITION('@' IN email) AS via_position, LOCATE('@', email) AS via_locate FROM emails;

	+----------------+--------------+
	| via_position   | via_locate   |
	+----------------+--------------+
	| 6              |  6           |
	+----------------+--------------+

	**POSITION returning 0 when the substring is absent:**

	INSERT INTO product_names VALUES ('Widget');

	SELECT POSITION('gadget' IN name) AS result FROM product_names;			**O/P is 0**

	**POSITION used inside a CASE expression to categorize free-text feedback:**

	CREATE TABLE feedback (id INT PRIMARY KEY, comment VARCHAR(300));
	INSERT INTO feedback VALUES (1, 'The shipping was too slow'), (2, 'Great product quality');

	SELECT id,
		CASE WHEN POSITION('shipping' IN comment) > 0 THEN 'Shipping-related'
			ELSE 'Other' END AS category
	FROM feedback;

	+----+---------------------+
	| id | category            |
	+----+---------------------+
	| 1  | Shipping-related    |
	| 2  | Other               |
	+----+---------------------+

	**POSITION checking for a substring within a JSON string before parsing it (a quick pre-filter):**

	INSERT INTO raw_payloads VALUES (1, '{"status":"error","code":500}'), (2, '{"status":"ok"}');

	SELECT id FROM raw_payloads WHERE POSITION('"status":"error"' IN payload) > 0;	**O/P is 0**

	**POSITION with an expression on both sides (not just literal substrings):**

	INSERT INTO domains_check VALUES ('alice@company.com', 'company.com'), ('bob@other.com', 'company.com');

	SELECT email, POSITION(expected_domain IN email) > 0 AS domain_matches FROM domains_check;

	+------------------------+------------------+
	| email                  | domain_matches   |
	+------------------------+------------------+
	| alice@company.com      | 1                |
	| bob@other.com          | 0                |
	+------------------------+------------------+


# 	INSTR

	<!--
		INSTR(str, substr) returns the 1-indexed position of the first occurrence of substr in str — argument order is the REVERSE of LOCATE 's ( str first, then substr ), 
		which is the most common source of confusion between the two functions.
	-->

	SELECT INSTR('alice@example.com', '@') AS via_instr, LOCATE('@', 'alice@example.com') AS via_locate FROM emails;

	+-------------+--------------+
	| via_instr   | via_locate   |
	+-------------+--------------+
	|  6          | 6            |
	+-------------+--------------+

	# Same result, but note the argument order: INSTR(str, substr) vs LOCATE(substr, str) — reversing them by mistake is a very common bug when switching between the two functions.

	**INSTR returning 0 when not found:**

	SELECT INSTR(name, 'gadget') AS result FROM product_names;

	**INSTR used in a WHERE clause (a very common, slightly more concise alternative to LIKE '%x%'):**

	INSERT INTO product_descriptions VALUES (1, 'Wireless bluetooth speaker'), (2, 'USB-C charging cable');

	SELECT id FROM product_descriptions WHERE INSTR(description, 'USB') > 0;		**O/P is id column with one row and that value as 2**

	**INSTR combined with SUBSTRING to split a "key=value" string:**

	INSERT INTO config_lines VALUES ('timeout=30'), ('max_retries=5');

	SELECT SUBSTRING(raw_line, 1, INSTR(raw_line, '=') - 1) AS config_key, SUBSTRING(raw_line, INSTR(raw_line, '=') + 1) AS config_value FROM config_lines;

	+----------------+----------------+
	| config_key     | config_value   |
	+----------------+----------------+
	| timeout        | 30             |
	| max_retries    | 5              |
	+----------------+----------------+

	**INSTR on a BINARY column for case-sensitive substring search (an explicit alternative to relying on collation):**

	CREATE TABLE log_lines (line VARBINARY(200));

	INSERT INTO log_lines VALUES ('ERROR: disk full'), ('error: retry succeeded');

	SELECT INSTR(line, 'ERROR') AS pos FROM log_lines;

	+-------+
	| pos   |
	+-------+
	| 1     |
	| 0     |
	+-------+
	<!--
		On a VARBINARY (binary, byte-comparison) column, INSTR is inherently case-sensitive — the lowercase 'error: retry succeeded' row correctly returns 0 .
	-->


# 	FORMAT

	<!--
		FORMAT(number, decimal_places [, locale]) formats a number with grouping commas (thousands separators) and a fixed number of decimal places — 
		ideal for human-readable display of currency/quantities.
	-->

	INSERT INTO sales_totals VALUES (1, 1234567.891);

	SELECT total, FORMAT(total, 2) AS formatted FROM sales_totals;

	+---------------+-----------------+
	| total         | formatted       |
	+---------------+-----------------+
	| 1234567.89    | 1,234,567.89    |
	+---------------+-----------------+

	**FORMAT with 0 decimal places (rounds to the nearest whole number):**

	CREATE TABLE sales_totals (id INT PRIMARY KEY, total DECIMAL(12,2));
	INSERT INTO sales_totals VALUES (1, 1234567.891);

	SELECT FORMAT(total, 0) AS rounded_display FROM sales_totals;

	+-------------------+
	| rounded_display   |
	+-------------------+
	| 1,234,568         |
	+-------------------+

	**FORMAT with a locale argument (changing the grouping/decimal separator style):**

	CREATE TABLE sales_totals (id INT PRIMARY KEY, total DECIMAL(12,2));
	INSERT INTO sales_totals VALUES (1, 1234567.89);

	SELECT FORMAT(total, 2, 'en_US') AS us_format, FORMAT(total, 2, 'de_DE') AS de_format FROM sales_totals;

	+-------------------+-------------------+
	| us_format         | de_format         |
	+-------------------+-------------------+
	| 1,234,567.89      | 1.234.567,89      |
	+-------------------+-------------------+
	# The German locale swaps the roles of . and , — a critical function for internationalized reporting.


	**FORMAT on a small number, showing the difference vs. plain rounding without grouping:**

	CREATE TABLE small_amounts (val DECIMAL(10,4));
	INSERT INTO small_amounts VALUES (42.5);

	SELECT val, ROUND(val, 2) AS rounded, FORMAT(val, 2) AS formatted FROM small_amounts;

	+---------+-----------+-------------+
	| val     | rounded   | formatted   |
	+---------+-----------+-------------+
	| 42.5000 |  42.50    | 42.50       |
	+---------+-----------+-------------+
	<!--
		For values under 1,000 there's no visible grouping-comma difference, but FORMAT always returns a VARCHAR (display-ready text) while 
		ROUND returns a numeric type still usable in further arithmetic — an important distinction when choosing between them.
	-->

	**FORMAT used directly in a report-style SELECT for a dashboard-ready output:**

	CREATE TABLE regional_sales (region VARCHAR(20), total DECIMAL(12,2));
	INSERT INTO regional_sales VALUES ('West', 458200.75), ('East', 1204500.00);

	SELECT region, CONCAT('$', FORMAT(total, 2)) AS display_total FROM regional_sales;

	+----------+------------------+
	| region   | display_total    |
	+----------+------------------+
	| West     | $458,200.75      |
	| East     | $1,204,500.00    |
	+----------+------------------+


# 	ASCII

	**ASCII(char) returns the numeric ASCII code of the LEFTMOST character of a string.**

	CREATE TABLE letters (letter CHAR(1));
	INSERT INTO letters VALUES ('A'), ('a'), ('0');

	SELECT letter, ASCII(letter) AS code FROM letters;

	+----------+--------+
	| letter   | code   |
	+----------+--------+
	| A        | 65     |
	| a        | 97     |
	| 0        | 48     |
	+----------+--------+

	**ASCII only inspects the FIRST character, even on a multi-character string:**

	CREATE TABLE words (word VARCHAR(30));
	INSERT INTO words VALUES ('Zebra');

	SELECT ASCII(word) AS first_char_code FROM words;

	+-------------------+
	| first_char_code   |
	+-------------------+
	| 90                |
	+-------------------+

	**ASCII used to validate that a string starts with an uppercase letter (a data-validation pattern):**

	CREATE TABLE names (name VARCHAR(50));
	INSERT INTO names VALUES ('Alice'), ('bob'), ('Carol');

	SELECT name, ASCII(name) BETWEEN 65 AND 90 AS starts_uppercase FROM names;

	+---------+---------------------+
	| name    | starts_uppercase    |
	+---------+---------------------+
	| Alice   | 1                   |
	| bob     | 0                   |
	| Carol   | 1                   |
	+---------+---------------------+

	**ASCII on an empty string (returns 0, not NULL or an error):**

	CREATE TABLE edge_cases (val VARCHAR(20));
	INSERT INTO edge_cases VALUES ('');

	SELECT ASCII(val) AS result FROM edge_cases;

	+----------+
	| result   |
	+----------+
	| 0        |
	+----------+

	**ASCII combined with a range check to filter for digit-starting strings:**

	CREATE TABLE product_codes (code VARCHAR(20));
	INSERT INTO product_codes VALUES ('100-widget'), ('widget-100');

	SELECT code FROM product_codes WHERE ASCII(code) BETWEEN 48 AND 57;

	+----------------+
	| code           |
	+----------------+
	| 100-widget     |
	+----------------+

# 	CHAR

	**CHAR(N1, N2, ... [USING charset]) is the inverse of ASCII — it builds a string FROM one or more numeric character codes.**

	SELECT CHAR(72, 101, 108, 108, 111) AS built_string;

	+----------------+
	| built_string   |
	+----------------+
	| Hello          |
	+----------------+

	**CHAR used to generate a sequence of letters (e.g., column labels A, B, C...):**

	CREATE TABLE column_indexes (idx INT);
	INSERT INTO column_indexes VALUES (0), (1), (2), (25);

	SELECT idx, CHAR(65 + idx USING utf8mb4) AS column_letter FROM column_indexes;

	+-------+-----------------+
	| idx   | column_letter   |
	+-------+-----------------+
	| 0     | A               |
	| 1     | B               |
	| 2     | C               |
	| 25    | Z               |
	+-------+-----------------+

	**CHAR with the USING clause specifying an explicit character set:**

	SELECT CHAR(224 USING utf8mb4) AS result;

	+----------+
	| result   |
	+----------+
	| à        |
	+----------+

	**round-tripping ASCII and CHAR (proving they are true inverses):**

	CREATE TABLE letters (letter CHAR(1));
	INSERT INTO letters VALUES ('Q');

	SELECT letter, ASCII(letter) AS code, CHAR(ASCII(letter)) AS round_trip FROM letters;

	+----------+--------+--------------+
	| letter   | code   | round_trip   |
	+----------+--------+--------------+
	| Q        | 81     | Q            |
	+----------+--------+--------------+

	**CHAR with an out-of-range or NULL argument:**

	SELECT CHAR(NULL, 72, 105) AS result;

	+----------+
	| result   |
	+----------+
	| Hi       |
	+----------+

# 	Unlike most string functions (where any NULL argument poisons the whole result — recap of CONCAT), CHAR() simply skips a NULL argument rather than returning NULL for everything.

# 	HEX

	**HEX(str_or_number) returns a hexadecimal string representation — either of a number's value, or of a string's underlying bytes.**

	CREATE TABLE color_values (id INT PRIMARY KEY, red INT, green INT, blue INT);
	INSERT INTO color_values VALUES (1, 255, 87, 51);

	SELECT CONCAT('#', LPAD(HEX(red),2,'0'), LPAD(HEX(green),2,'0'), LPAD(HEX(blue),2,'0')) AS hex_color FROM color_values;	**O/P is '#FF5733'**

	**HEX on a string (returns the hex encoding of its raw bytes, not a numeric conversion):**

	SELECT 'Hi' text, HEX('Hi') AS hex_bytes;

	+--------+-------------+
	| text   | hex_bytes   |
	+--------+-------------+
	| Hi     | 4869        |
	+--------+-------------+
	**'H' is byte 0x48 , 'i' is byte 0x69 — HEX() on a string concatenates the hex representation of each underlying byte.**

	**HEX used to inspect a BLOB/binary hash value**

	CREATE TABLE file_hashes (id INT PRIMARY KEY, sha256 BINARY(32));
	INSERT INTO file_hashes VALUES (1, UNHEX(SHA2('hello', 256)));

	SELECT id, HEX(sha256) AS hash_hex FROM file_hashes;

	+----+------------------------------------------------------------------+
	| id | hash_hex                                                         |
	+----+------------------------------------------------------------------+
	| 1 | 2CF24DBA5FB0A30E26E83B2AC5B9E29E1B161E5C1FA7425E73043362938B9824  |
	+----+------------------------------------------------------------------+


# 	UNHEX

	**UNHEX(hex_str) is the inverse of HEX — it converts a hexadecimal string back into its raw binary/character byte representation.**

	**round-tripping HEX and UNHEX (proving they are true inverses, recap of the CHAR/ASCII round-trip**

	CREATE TABLE messages (text VARCHAR(20));
	INSERT INTO messages VALUES ('Hi');

	SELECT text, HEX(text) AS as_hex, UNHEX(HEX(text)) AS round_trip FROM messages;

	+--------+----------+---------------+
	| text   | as_hex   | round_trip    |
	+--------+----------+---------------+
	| Hi     | 4869     | Hi            |
	+--------+----------+---------------+

	**UNHEX used to store a raw binary hash computed elsewhere**

	CREATE TABLE file_hashes (id INT PRIMARY KEY, sha256 BINARY(32));

	INSERT INTO file_hashes VALUES (1, UNHEX('2CF24DBA5FB0A30E26E83B2AC5B9E29E1B161E5C1FA7425E73043362938B9824'));
	SELECT id, HEX(sha256) FROM file_hashes;

	+----+------------------------------------------------------------------+
	| id | HEX(sha256)                                                      |
	+----+------------------------------------------------------------------+
	| 1  | 2CF24DBA5FB0A30E26E83B2AC5B9E29E1B161E5C1FA7425E73043362938B9824 |
	+----+------------------------------------------------------------------+
	<!--
		UNHEX converts the readable hex string into 32 compact raw bytes for storage (using half the space a hex-string CHAR(64) column would need), 
		and HEX() converts it back to readable form on the way out — this pairing is the standard pattern for efficiently storing hash values.
	-->

	**UNHEX with an invalid (odd-length or non-hex) input — returns NULL:**

	**Before Data: (pure expression example)**
	SELECT UNHEX('ZZZ') AS invalid_result, UNHEX('ABC') AS odd_length_result;

	+------------------+---------------------+
	| invalid_result   | odd_length_result   |
	+------------------+---------------------+
	| NULL             | NULL                |
	+------------------+---------------------+
	<!--
		'ZZZ' contains non-hex characters ( Z isn't 0-9/A-F); 'ABC' has an odd number of characters (hex requires pairs of characters per byte) — 
		both correctly return NULL rather than a garbled partial result.
	-->


# 	REPEAT

	**REPEAT(str, count) returns a string consisting of str repeated count times.**

	SELECT REPEAT('ab', 3) AS result;

	+----------+
	| result   |
	+----------+
	| ababab   |
	+----------+

	**REPEAT used to build a visual progress bar (showing REPEAT in isolation):**

	CREATE TABLE tasks (name VARCHAR(30), pct_complete INT);
	INSERT INTO tasks VALUES ('Build', 70), ('Test', 30);

	SELECT name, CONCAT(REPEAT('#', pct_complete DIV 10), REPEAT('-', 10 - pct_complete DIV 10)) AS bar FROM tasks;

	+---------+----------------+
	| name    | bar            |
	+---------+----------------+
	| Build   | #######---     |
	| Test    | ###-------     |
	+---------+----------------+

	**REPEAT with a count of 0 (returns an empty string, not NULL):**

	SELECT CONCAT('[', REPEAT('x', 0), ']') AS result;

	+----------+
	| result   |
	+----------+
	| []       |
	+----------+

	**REPEAT used to generate test/dummy data of a specific size (recap of Part 3 Topic 68's TEXT-length examples):**

	CREATE TABLE stress_test (id INT PRIMARY KEY, big_text MEDIUMTEXT);
	INSERT INTO stress_test VALUES (1, REPEAT('sample data ', 1000));
	SELECT id, CHAR_LENGTH(big_text) FROM stress_test;

	+----+--------------------------+
	| id | CHAR_LENGTH(big_text)    |
	+----+--------------------------+
	| 1  |  12000                   |
	+----+--------------------------+

	**REPEAT combined with LPAD-style alignment for creating a visual separator line in a text report:**

	SELECT REPEAT('=', 40) AS separator_line;

	+------------------------------------------+
	| separator_line                           |
	+------------------------------------------+
	| ======================================== |
	+------------------------------------------+


# 	SPACE

	**SPACE(N) returns a string of N space characters — shorthand for REPEAT(' ', N) .**

	SELECT CONCAT('[', SPACE(5), ']') AS result;

	+---------------+
	| result        |
	+---------------+
	| [     ]       |
	+---------------+

	**SPACE used to build a simple indentation for a hierarchical text display:**

	CREATE TABLE org_chart (name VARCHAR(30), depth INT);
	INSERT INTO org_chart VALUES ('CEO', 0), ('VP Engineering', 1), ('Senior Engineer', 2);

	SELECT CONCAT(SPACE(depth * 4), name) AS indented_name FROM org_chart;

	-----------------------------
	   indented_name
	-----------------------------
	CEO
	    VP Engineering
		Senior Engineer
	-----------------------------

	**SPACE(0) — returns an empty string:**

	SELECT CONCAT('[', SPACE(0), ']') AS result;

	+----------+
	| result   |
	+----------+
	| []       |
	+----------+

	**SPACE compared directly against REPEAT(' ', N) — confirming they're equivalent:**

	SELECT SPACE(5) = REPEAT(' ', 5) AS are_equivalent;

	+------------------+
	| are_equivalent   |
	+------------------+
	| 1                |
	+------------------+

	**SPACE used with CONCAT to build a fixed-width column separator in a report, alongside RPAD for column content**

	CREATE TABLE report_rows (col1 VARCHAR(20), col2 VARCHAR(20));
	INSERT INTO report_rows VALUES ('Alice', '95000');

	SELECT CONCAT(RPAD(col1, 15, ' '), SPACE(3), col2) AS formatted_row FROM report_rows;

	--------------------------
	formatted_row
	--------------------------
	Alice             9500
	--------------------------


# Numeric Functions (ABS through LEAST):

#	ABS

	**ABS(x) returns the absolute (non-negative) value of a number.**

	SELECT id, location, change, ABS(change) AS magnitude FROM temperature_changes;

	SELECT department, budgeted, actual, ABS(budgeted - actual) AS variance FROM budget_variance;

	SELECT 1 WHERE ABS(101.6-100)<=2

	SELECT val, ABS(val) AS result FROM edge_values;

	SELECT id, reading FROM sensor_readings WHERE ABS(reading - 100) <= 2;

	SELECT location, change FROM temperature_changes ORDER BY ABS(change) DESC;


#	CEIL

	**CEIL(x) (alias CEILING(x) ) rounds a number UP to the nearest integer — regardless of the fractional value, it always rounds toward positive infinity.**

	SELECT CEIL(5) AS c1, CEIL(4.1) AS c2, CEIL(4.5) AS c3, CEIL(4.8) AS c4, CEIL(-4.9) AS c5, CEIL(-0.1) AS c6;

		-------------------------------------------
		c1	c2	c3	c4	c5	c6
		-------------------------------------------
		5	5	5	5	-4	0
		-------------------------------------------

#	FLOOR

	**FLOOR(x) rounds a number DOWN to the nearest integer — the mirror image of CEIL , always rounding toward negative infinity.**

	SELECT FLOOR(5) AS f1, FLOOR(4.1) AS f2, FLOOR(4.5) AS f3, FLOOR(4.8) AS f4, FLOOR(-4.9) AS f5, FLOOR(-0.1) AS f6, FLOOR(0) AS f7;

		----------------------------------------------------
		f1	f2	f3	f4	f5	f6	f7
		----------------------------------------------------
		5	4	4	4	-5	-1	0
		----------------------------------------------------


#	ROUND

	**ROUND(x [, d]) rounds a number to the nearest integer, or to d decimal places if specified (negative d rounds to the left of the decimal point).**

	SELECT ROUND(5) AS f1, ROUND(4.1) AS f2, ROUND(4.5) AS f3, ROUND(4.8) AS f4, ROUND(-4.9) AS f5, ROUND(-0.1) AS f6, ROUND(0) AS f7, ROUND(0.499999999) AS f8;

		-----------------------------------------------------------
		f1	f2	f3	f4	f5	f6	f7	f8
		-----------------------------------------------------------
		5	4	5	5	-5	0	0	0
		-----------------------------------------------------------

	**ROUND with a specific number of decimal places (the most common use — money display):**

	SELECT ROUND(19.9995, 2) AS M1, ROUND(0.499999, 2) AS M2, ROUND(0.49867999, 4) AS M3, ROUND(-5.9875, 2) AS M4;

		-------------------------------
		M1	M2	M3	M4
		-------------------------------
		20.00	0.50	0.4987	-5.99
		-------------------------------

	SELECT ROUND(1.1, 0) AS M1, ROUND(1.34, -1) AS M2, ROUND(9.9, -3) AS M3, ROUND(13.99, -1) AS M4, ROUND(13.88, -2) AS M5, ROUND(13.75, -3) AS M6,
		       ROUND(51234,-1) M7, ROUND(51234,-2) M8, ROUND(51234,-3) M9, ROUND(51234,-4) M10, ROUND(51234,-5) M11, ROUND(51234,-6) M12;
		
		------------------------------------------------------------------------------------------
		M1	M2	M3	M4	M5	M6	M7	M8	M9	M10	M11	M12
		------------------------------------------------------------------------------------------
		1	0	0	10	0	0	51230	51200	51000	50000	100000	0
		------------------------------------------------------------------------------------------

#	TRUNCATE

	**TRUNCATE(x, d) removes (chops off) digits beyond d decimal places WITHOUT any rounding — a fundamentally different operation from ROUND.**

	SELECT TRUNCATE(1, 0) AS M1, TRUNCATE(1, 1) AS M2, TRUNCATE(9, 3) AS M3, TRUNCATE(13, 1) AS M4, TRUNCATE(13, 2) AS M5, TRUNCATE(13, 3) AS M6;

		--------------------------------------------
		M1	M2	M3	M4	M5	M6
		--------------------------------------------
		1	1	9	13	13	13
		--------------------------------------------

	SELECT TRUNCATE(-1, 0) AS M1, TRUNCATE(-1, 1) AS M2, TRUNCATE(-9, 3) AS M3, TRUNCATE(-13, 1) AS M4, TRUNCATE(-13, 2) AS M5, TRUNCATE(-13, 3) AS M6;

		--------------------------------------------
		M1	M2	M3	M4	M5	M6
		--------------------------------------------
		-1	-1	-9	-13	-13	-13
		--------------------------------------------

	SELECT TRUNCATE(1.1, 0) AS M1, TRUNCATE(1.34, 1) AS M2, TRUNCATE(9.9, 3) AS M3, TRUNCATE(13.99, 1) AS M4, TRUNCATE(13.88, 2) AS M5, TRUNCATE(13.75, 3) AS M6;

		--------------------------------------------
		M1	M2	M3	M4	M5	M6
		--------------------------------------------
		1	1.3	9.9	13.9	13.88	13.75
		--------------------------------------------

	SELECT TRUNCATE(1.1, 0) AS M1, TRUNCATE(1.34, -1) AS M2, TRUNCATE(9.9, -3) AS M3, TRUNCATE(13.99, -1) AS M4, TRUNCATE(13.88, -2) AS M5, TRUNCATE(13.75, -3) AS M6,
	       TRUNCATE(51234,-1) M7, TRUNCATE(51234,-2) M8, TRUNCATE(51234,-3) M9, TRUNCATE(51234,-4) M10, TRUNCATE(51234,-5) M11, TRUNCATE(51234,-6) M12;

		------------------------------------------------------------------------------------------	
		M1	M2	M3	M4	M5	M6	M7	M8	M9	M10	M11	M12
		------------------------------------------------------------------------------------------
		1	0	0	10	0	0	51230	51200	51000	50000	0	0
		------------------------------------------------------------------------------------------


	SELECT ROUND(512340,-5) M01, ROUND(512340,-6) M02, TRUNCATE(512340,-5) M11, TRUNCATE(512340,-6) M12;

		-----------------------------------------------------	
		M01		M02		M11		M12
		-----------------------------------------------------
		500000		1000000	500000		0
		-----------------------------------------------------


#	MOD

	**MOD(N, M) returns the remainder of N divided by M — functionally identical to the % operator, shown here as its own dedicated function topic.**

	SELECT MOD(1,2) M1, MOD(2,2) M2, MOD(3,2) M3, MOD(4,2) M4,
	   MOD(1,-2) M5, MOD(2,-2) M6, MOD(3,-2) M7, MOD(4,-2) M8,
	   MOD(17.1,2) M9, MOD(17.2,2) M10, MOD(17.3,2) M11, MOD(17.9,2) M12,
	   MOD(1,1.1) M13, MOD(2,1.2) M14, MOD(3,2.3) M15, MOD(4,2.8) M16,
	   MOD(17.1,3.1) M17, MOD(17.2,3.5) M18, MOD(17.3,7.5) M19, MOD(17.9,9) M20

		-------------------------------------------------------------------------------------------------------------------------------------------------------
		M1	M2	M3	M4	M5	M6	M7	M8	M9	M10	M11	M12	M13	M14	M15	M16	M17	M18	M19	M20
		-------------------------------------------------------------------------------------------------------------------------------------------------------
		1	0	1	0	1	0	1	0	1.1	1.2	1.3	1.9	1.0	0.8	0.7	1.2	1.6	3.2	2.3	8.9
		-------------------------------------------------------------------------------------------------------------------------------------------------------


#	POWER

	**POWER(x, y) (alias POW(x, y) ) raises x to the power y.**

	SELECT POWER(4,0) M1, POWER(4,1) M2, POWER(4,2) M3, POWER(4,4) M4,
	   POWER(4,0.5) M5, POWER(16,0.5) M6, POWER(4,0.75) M7, POWER(16,0.25) M8,
	   POWER(4,-1) M9, POWER(4,-2) M10, POWER(4,-4) M11, POWER(-4,1) M12, POWER(-4,2) M13, POWER(-4,-2) M14;
	   
		-------------------------------------------------------------------------------------------------------------------------------------------------------
		M1	M2	M3	M4	M5	M6	M7			M8	M9	M10		M11		M12	M13		M14
		-------------------------------------------------------------------------------------------------------------------------------------------------------
		1.0	4.0	16.0	256.0	2.0	4.0	2.8284271247461903	2.0	0.25	0.0625		0.00390625	-4.0	16.0		0.0625
		-------------------------------------------------------------------------------------------------------------------------------------------------------


#	SQRT

	**SQRT(x) returns the non-negative square root of x**

	SELECT SQRT(4) M1, SQRT(16) M2, SQRT(-64) M3, SQRT(0) M4, SQRT(POWER(18-2, 2) + POWER(72-6, 2)) M5;

		---------------------------------------------------
		M1	M2	M3	M4	M5
		---------------------------------------------------
		2.0	4.0	[NULL]	0.0	67.91170738539859
		---------------------------------------------------

#	RAND

	**RAND([seed]) returns a random floating-point value between 0 (inclusive) and 1 (exclusive). An optional integer seed makes the sequence reproducible.**

	SELECT RAND(), RAND(47), RAND(79), RAND(99), RAND(47), RAND(-66), RAND(-47), RAND(0), RAND(100) ORDER BY RAND();

	SELECT TRUNCATE(RAND(),5) M1, TRUNCATE(RAND(47),5) M2, TRUNCATE(RAND(79),4) M3, TRUNCATE(RAND(99),3) M4, TRUNCATE(RAND(47),5) M5, 
	   TRUNCATE(RAND(-66),5) M6, TRUNCATE(RAND(-47), 5) M7, TRUNCATE(RAND(0), 5) M8, TRUNCATE(RAND(100),4) M9 ORDER BY RAND();
	   
		---------------------------------------------------------------------------------------------------------------------------------------
		M1		M2		M3		M4		M5		M6		M7		M8		M9
		---------------------------------------------------------------------------------------------------------------------------------------
		0.83887	0.91382	0.9196		0.923		0.91382	0.64313	0.39661	0.15522	0.1735
		---------------------------------------------------------------------------------------------------------------------------------------


#	SIGN

	**SIGN(x) returns -1 if x is negative, 0 if x is zero, or 1 if x is positive.**

	SELECT SIGN(112), SIGN(-99), SIGN(0);

	------------------------------------------
	`SIGN(112)`	`SIGN(-99)`	`SIGN(0)`
	------------------------------------------
	 1		 -1		 0
	------------------------------------------


#	PI

	**PI() returns the mathematical constant π (pi), accurate to 7 decimal places by default**
	**(MySQL's internal double-precision value is more precise, but display truncates to 6 decimals unless cast).**

	SELECT PI() AS pi_value, ROUND(2 * PI() * 5.0, 2) AS circumference, CAST(PI() AS DECIMAL(20,15)) AS high_precision_pi, 180 * PI() degree_180, PI() = PI() AS always_equal

		---------------------------------------------------------------------------------------
		pi_value	circumference	high_precision_pi	degree_180	always_equal
		---------------------------------------------------------------------------------------
		3.141593	31.42		3.141592653589793	565.486678	1
		---------------------------------------------------------------------------------------


#	EXP

	**EXP(x) returns e (Euler's number, ≈2.71828) raised to the power x .**

		---------------------------------------------------------------------------------------------------------------------------------------
		`EXP(0)`	`EXP(1)`		`EXP(2)`		`EXP(-1)`		`EXP(0.1)`		`EXP(50)`
		---------------------------------------------------------------------------------------------------------------------------------------
		1.0		2.718281828459045	7.38905609893065	0.36787944117144233	1.1051709180756477	5184705528587072000000
		---------------------------------------------------------------------------------------------------------------------------------------


#	LOG

	**LOG(x) returns the natural logarithm (base e) of x by default; LOG(base, x) (two-argument form) returns the logarithm of x to an arbitrary specified base.**

	SELECT LOG(0), LOG(1), LOG(-1), LOG(2.718281828), LOG(2,2), LOG(4,2), LOG(64,4), LOG(4,64),  LOG(10, 10000);

		-------------------------------------------------------------------------------------------------------------------------------------------------------------
		`LOG(0)`	`LOG(1)`	`LOG(-1)`	`LOG(2.718281828)`	`LOG(2,2)`	`LOG(4,2)`	`LOG(64,4)`		`LOG(4,64)`	`LOG(10, 10000)`
		-------------------------------------------------------------------------------------------------------------------------------------------------------------
		[NULL]		 0.0		 [NULL]	 0.9999999998311266	 1.0		 0.5		 0.33333333333333337	 3.0		 4.0
		-------------------------------------------------------------------------------------------------------------------------------------------------------------


#	LOG10

	**LOG10(x) is a dedicated, slightly faster shorthand for LOG(10, x) — base-10 logarithm specifically.**

	SELECT LOG10(0.1), LOG10(0.15), LOG10(0.01), LOG10(0.001);

		-----------------------------------------------------------------------
		`LOG10(0.1)`	`LOG10(0.15)`		`LOG10(0.01)`	`LOG10(0.001)`
		-----------------------------------------------------------------------
		-1.0		-0.8239087409443188	-2.0		-3.0
		-----------------------------------------------------------------------


#	GREATEST

	**GREATEST(val1, val2, ..., valN) returns the LARGEST value among its arguments — operating across a ROW's columns/expressions, NOT across multiple table rows**
	**(unlike MAX() , which aggregates down a column).**

	SELECT GREATEST(1, 9, 4,8, 12), GREATEST(5000, 8200, 6100, 9400, 0, -1), GREATEST(5000, 8200, 6100, 9400, NULL, 0, -1), GREATEST(-2,-7, -1, -4, -0.9, -1.75)

		---------------------------------------------------------------------------------------------------------------------------------------------------------------------------
		`GREATEST(1, 9, 4,8, 12)`	`GREATEST(5000, 8200, 6100, 9400, 0, -1)`	`GREATEST(5000, 8200, 6100, 9400, NULL, 0, -1)`	`GREATEST(-2,-7, -1, -4, -0.9, -1.75)`
		---------------------------------------------------------------------------------------------------------------------------------------------------------------------------
		12				9400						[NULL]							-0.90
		---------------------------------------------------------------------------------------------------------------------------------------------------------------------------


#	LEAST

	**LEAST(val1, val2, ..., valN) returns the SMALLEST value among its arguments — the mirror image of GREATEST , with the same row-wise (not column-aggregate) behavior.**

	SELECT LEAST(1, 9, 4,8, 12), LEAST(5000, 8200, 6100, 9400, 0, -1), LEAST(5000, 8200, 6100, 9400, 0, -1, NULL), LEAST(-2,-7, -1, -4, -0.9, -1.75);

		----------------------------------------------------------------------------------------------------------------------------------------------------------
		`LEAST(1, 9, 4,8, 12)`	`LEAST(5000, 8200, 6100, 9400, 0, -1)`	`LEAST(5000, 8200, 6100, 9400, 0, -1, NULL)`	`LEAST(-2,-7, -1, -4, -0.9, -1.75)`
		----------------------------------------------------------------------------------------------------------------------------------------------------------
		1			-1						[NULL]						-7.00
		----------------------------------------------------------------------------------------------------------------------------------------------------------



# Date & Time Functions (NOW through LAST_DAY):

#	NOW

	**NOW() returns the current date and time as a DATETIME value, fixed at the moment the STATEMENT began executing (not re-evaluated per row).**

	SELECT NOW() AS current_datetime, NOW(3) AS with_milliseconds, NOW() = CURRENT_TIMESTAMP() AS are_equivalent;

		---------------------------------------------------------------
		current_datetime	with_milliseconds	are_equivalent
		---------------------------------------------------------------
		2026-08-14 17:07:47	2026-08-14 17:07:47.445	1
		---------------------------------------------------------------

#	CURRENT_DATE

	**This (usable with or without parentheses: CURRENT_DATE / CURRENT_DATE() ) returns today's date as a DATE value (no time component) — the ANSI-standard-named counterpart to CURDATE()**
	**We can use this CURRENT_DATE for columns default data while creating Table.**

	SELECT id FROM appointments WHERE scheduled_date BETWEEN CURRENT_DATE AND CURRENT_DATE + INTERVAL 7 DAY;

	SELECT NOW() AS full_datetime, CURRENT_DATE AS no_parens, CURRENT_DATE() AS with_parens;

		-----------------------------------------------------
		full_datetime		no_parens	with_parens
		-----------------------------------------------------
		2026-08-14 17:13:17	2026-08-14	2026-08-14
		-----------------------------------------------------

#	CURRENT_TIME

	**CURRENT_TIME ( CURRENT_TIME() ) returns the current time of day as a TIME value (no date component) — the ANSI-standard-named counterpart to CURTIME()**

	SELECT CURRENT_TIME AS no_parens, CURRENT_TIME() AS with_parens, CURRENT_TIME(2) AS time_2ms, CURRENT_TIME(3) AS time_3ms,  CONCAT(CURRENT_DATE, ' ', CURRENT_TIME) AS reconstructed;

		-----------------------------------------------------------------------------------
		no_parens	with_parens	time_2ms	time_3ms	reconstructed
		-----------------------------------------------------------------------------------
		19:05:56	19:05:56	19:05:56.25	19:05:56.255	2026-08-14 19:05:56
		-----------------------------------------------------------------------------------


#	CURDATE

	**CURDATE() is functionally identical to CURRENT_DATE() — MySQL's original, non-ANSI-standard name for the same function.**


	SELECT CURDATE() AS via_curdate, CURRENT_DATE AS via_current_date, 
		CURDATE() = CURRENT_DATE AS are_equal, 
		TIMESTAMPDIFF(YEAR, '1991-05-27', CURDATE()) AS age, 
		YEAR(CURDATE()) AS cur_year, MONTH(CURDATE()) as cur_month, 
		CURDATE() - INTERVAL 30 DAY as prev_30days, 
		CURDATE() + INTERVAL 20 DAY as future_20days, 
		DATEDIFF(CURDATE(), '1991-05-27') days_diff;
		
		----------------------------------------------------------------------------------------------------------------------------------------	
		via_curdate	via_current_date	are_equal	age	cur_year	cur_month	prev_30days	future_20days	days_diff
		----------------------------------------------------------------------------------------------------------------------------------------
		2026-08-14	2026-08-14		1		35	2026		8		2026-07-15	2026-09-03	12863
		----------------------------------------------------------------------------------------------------------------------------------------


#	CURTIME

	**CURTIME() is functionally identical to CURRENT_TIME() — the original MySQL-specific name.**

	SELECT CURTIME() AS via_curtime, 
		CURRENT_TIME AS via_current_time, 
		CURTIME() = CURRENT_TIME AS are_equal, 
		CURTIME(4) AS precise_time, 
		TIMEDIFF(CURTIME(), CURTIME() + 20) AS TIMEDIFF1, -- NOT SUGGESTED
		TIMEDIFF(CURTIME(), '18:00:00') TIMEDIFF2;

		-----------------------------------------------------------------------------------------------------
		via_curtime	via_current_time	are_equal	precise_time	TIMEDIFF1	TIMEDIFF2
		-----------------------------------------------------------------------------------------------------
		19:48:19	19:48:19		1		19:48:19.5337	-00:00:20	01:48:19
		-----------------------------------------------------------------------------------------------------


#	SYSDATE

	<!--
		SYSDATE() returns the current date and time, similar to NOW() — but with one crucial difference: SYSDATE() is evaluated 
		at the exact moment it is CALLED (per-row, if used in an expression evaluated per-row), while NOW() is fixed once at the start of statement execution.
	-->

	------------------------------------------------------------------------
	via_sysdate	via_now	with_millis
	------------------------------------------------------------------------
	2026-08-14 19:52:52	2026-08-14 19:52:52	2026-08-14 19:52:52.712
	------------------------------------------------------------------------


	CREATE TABLE events (id INT PRIMARY KEY, logged_at DATETIME DEFAULT (SYSDATE()));

	**O/P is ERROR 3767 (HY000): Function or expression 'sysdate()' cannot be used in the DEFAULT clause of `logged_at`**


	SELECT
	'Use NOW() for created_at/updated_at columns, batch timestamps, and anything replicated' AS guidance_1,
	'Use SYSDATE() only for genuine real-time instrumentation where per-call precision matters' AS guidance_2;

	--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
	guidance_1											guidance_2
	--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
	Use NOW() for created_at/updated_at columns, batch timestamps, and anything replicated	Use SYSDATE() only for genuine real-time instrumentation where per-call precision matters
	--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------


#	DATE_ADD

	**DATE_ADD(date, INTERVAL expr unit) adds a time interval to a date/datetime value.**

	SELECT DATE_ADD('2026-01-15', INTERVAL 14 DAY) AS estimated_delivery,
	DATE_ADD('2026-01-15', INTERVAL 1 MONTH) AS plus_one_month,
	DATE_ADD('2026-01-15', INTERVAL 1 YEAR) AS plus_one_year,
	DATE_ADD('2026-01-15', INTERVAL 6 HOUR) AS plus_six_hours,
	DATE_ADD('2026-01-15', INTERVAL -7 DAY) AS one_week_earlier,
	-- DATE_ADD with a compound interval (DAY_HOUR, combining days and hours in one interval): '1 4' DAY_HOUR adds 1 day and 4 hours in a single interval expression
	DATE_ADD('2026-01-15 00:00:00', INTERVAL '1 4' DAY_HOUR) AS one_day_4hours;

		-----------------------------------------------------------------------------------------------------------------------------
		estimated_delivery	plus_one_month	plus_one_year	plus_six_hours		one_week_earlier	one_day_4hours
		-----------------------------------------------------------------------------------------------------------------------------
		2026-01-29		2026-02-15	2027-01-15	2026-01-15 06:00:00	2026-01-08		2026-01-16 04:00:00
		-----------------------------------------------------------------------------------------------------------------------------

	SELECT DATE_ADD(CURDATE(), NULL) as diff_dateadd;	
	<!--
		SQL Error [1064] [42000]: You have an error in your SQL syntax; check the manual that corresponds to your MySQL server version for the 
		right syntax to use near 'NULL) as diff_dateadd LIMIT 0, 200' at line 1
	-->


#	DATE_SUB

	**DATE_SUB(date, INTERVAL expr unit) subtracts a time interval from a date/datetime value — the mirror image of DATE_ADD**

	SELECT DATE_SUB('2026-01-15', INTERVAL 14 DAY) AS estimated_delivery,
	DATE_SUB('2026-01-15', INTERVAL 1 MONTH) AS minus_one_month,
	DATE_SUB('2026-01-15', INTERVAL 1 YEAR) AS minus_one_year,
	DATE_SUB('2026-01-15', INTERVAL 6 HOUR) AS minus_six_hours,
	DATE_SUB('2026-01-15', INTERVAL -7 DAY) AS one_week_after,
	DATE_SUB('2026-01-15 00:00:00', INTERVAL '1 4' DAY_HOUR) AS one_day_4hours;

		---------------------------------------------------------------------------------------------------------------------------------
		estimated_delivery	minus_one_month		minus_one_year		minus_six_hours		one_week_after	one_day_4hours
		---------------------------------------------------------------------------------------------------------------------------------
		2026-01-01		2025-12-15		2025-01-15		2026-01-14 18:00:00		2026-01-22	2026-01-13 20:00:00
		---------------------------------------------------------------------------------------------------------------------------------



	SELECT id FROM page_visits WHERE visit_date >= DATE_SUB(CURDATE(), INTERVAL 30 DAY);
	
	SELECT id FROM session_logs WHERE last_active < DATE_SUB(NOW(), INTERVAL 90 DAY);
	
	SELECT DATE_SUB(CURDATE(), NULL) as diff_datesub;
	<!--
		SQL Error [1064] [42000]: You have an error in your SQL syntax; check the manual that corresponds to your MySQL server version for the 
		right syntax to use near 'NULL) as diff_datesub LIMIT 0, 200' at line 1
	-->
	
	
#	DATEDIFF

	**DATEDIFF(date1, date2) returns the number of whole days between two dates ( date1 - date2 ), ignoring any time-of-day component entirely.**

	SELECT DATEDIFF('2026-03-15', '2026-01-01') AS duration_days, 
	  DATEDIFF('2026-01-01', '2026-03-15') AS reversed,
	  TIMESTAMPDIFF(HOUR, '2026-07-24 23:59:00', '2026-07-25 00:01:00') AS hours_between, 
	  DATEDIFF('2026-07-25 00:01:00', '2026-07-24 23:59:00') AS calendar_days_between,
	  DATEDIFF(CURDATE(), '2020-03-15') AS days_as_customer, 
	  DATEDIFF(CURDATE(), NULL) as diff1, 
	  DATEDIFF(NULL, CURDATE()) as diff2, 
	  DATEDIFF(NULL, NULL) as diff3;


		--------------------------------------------------------------------------------------------------------------------------------------
		duration_days	reversed	hours_between	calendar_days_between	days_as_customer	diff1		diff2		diff3
		--------------------------------------------------------------------------------------------------------------------------------------
		73		-73		0		1			2347			[NULL]		[NULL]		[NULL]
		--------------------------------------------------------------------------------------------------------------------------------------


	<!--
		Only 2 minutes actually elapsed ( hours_between = 0 ), yet DATEDIFF reports 1 because it compares CALENDAR dates only, ignoring the time components — 
		a very common source of off-by-one confusion; TIMESTAMPDIFF (Topic 163) is usually the correct choice when true elapsed duration matters.
	-->



#	TIMESTAMPDIFF

	<!--
		TIMESTAMPDIFF(unit, datetime1, datetime2) returns the difference between two datetime values expressed in a SPECIFIC unit (YEAR, MONTH, DAY, HOUR, MINUTE, SECOND) — 
		far more flexible than DATEDIFF 's fixed "whole days" granularity, and correctly accounts for time-of-day (direct fix for Topic 162, Example 3's surprise).
	-->


	SELECT
	   TIMESTAMPDIFF(DAY, '2026-01-01 00:00:00', '2026-08-18 17:00:59') AS in_days,
	   TIMESTAMPDIFF(HOUR, '2026-01-01 00:00:00', '2026-08-18 17:00:59') AS in_hours,
	   TIMESTAMPDIFF(MONTH, '2026-01-01 00:00:00', '2026-08-18 17:00:59') AS in_months,
	   TIMESTAMPDIFF(YEAR, '1991-05-27', CURDATE()) AS accurate_age,
	   TIMESTAMPDIFF(MINUTE, '2026-08-18 17:00:59.000000', '2026-08-18 17:05:59.456789') AS res_minutes,
	   TIMESTAMPDIFF(SECOND, '2026-08-18 17:00:59.000000', '2026-08-18 17:05:59.456789') AS res_seconds;

		-------------------------------------------------------------------------------------------
		in_days	in_hours	in_months	accurate_age	res_minutes	res_seconds
		-------------------------------------------------------------------------------------------
		229		5513		7		35		5		300
		-------------------------------------------------------------------------------------------


#	TIMESTAMPADD

	<!--
		TIMESTAMPADD(unit, expr, datetime) adds an integer quantity of a specified unit to a datetime value — functionally similar to DATE_ADD ... INTERVAL , 
		but with the unit specified as a bare keyword argument rather than inside an INTERVAL clause.
	-->

	SELECT 
	   TIMESTAMPADD(DAY, 14, '2026-07-01') AS via_timestampadd,
	   DATE_ADD('2026-07-01', INTERVAL 14 DAY) AS via_date_add,
	   TIMESTAMPADD(WEEK, -1, '2026-07-01') AS one_week_earlier,
	   TIMESTAMPADD(QUARTER, 1, '2026-01-01') AS next_quarter,
	   TIMESTAMPADD(DAY, 14, '2026-07-01') AS shifted,
	   TIMESTAMPDIFF(DAY, '2026-07-01', TIMESTAMPADD(DAY, 14, '2026-07-01')) AS round_trip_diff;

		----------------------------------------------------------------------------------------------------------------
		via_timestampadd	via_date_add	one_week_earlier	next_quarter	shifted	round_trip_diff
		----------------------------------------------------------------------------------------------------------------
		2026-07-15		2026-07-15	2026-06-24		2026-04-01	2026-07-15	14
		----------------------------------------------------------------------------------------------------------------

#	LAST_DAY

	**LAST_DAY(date) returns the date of the LAST day of the month containing the given date — correctly accounting for varying month lengths and leap years.**

	SELECT 
	   LAST_DAY('2026-01-05') AS month_end,
	   LAST_DAY('2026-02-05') AS m_end2,
	   LAST_DAY('2027-02-03') AS m_end3,
	   LAST_DAY('2028-02-03') AS m_end4,
	   LAST_DAY('2029-02-03') AS m_end5,
	   LAST_DAY('2030-02-03') AS m_end6,
	   LAST_DAY('2026-03-03') AS m_end7,
	   LAST_DAY('2027-07-03') AS m_end8, 
	   LAST_DAY('2027-08-03') AS m_end9,
	   LAST_DAY(DATE_ADD('2026-01-31', INTERVAL 1 MONTH)) AS next_m_end,
	   DATE_ADD(LAST_DAY('2026-07-01'), INTERVAL 1 DAY) AS first_day_next_month
	   WHERE '2026-12-31' = LAST_DAY('2026-12-01');
		   
		-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
		month_end	m_end2		m_end3		m_end4		m_end5		m_end6		m_end7		m_end8		m_end9		next_m_end	first_day_next_month
		-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
		2026-01-31	2026-02-28	2027-02-28	2028-02-29	2029-02-28	2030-02-28	2026-03-31	2027-07-31	2027-08-31	2026-02-28	2026-08-01
		-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------

# Date & Time Functions

	**DAYNAME - **DAYNAME(date) returns the full weekday name (in the session's locale, English by default) for a given date.**

	**MONTHNAME - MONTHNAME(date) returns the full month name for a given date.**

	**YEAR - YEAR(date) extracts the 4-digit year component from a date/datetime value, returned as an integer.**

	**MONTH - MONTH(date) extracts the month component (1-12) from a date/datetime value.**

	**DAY - DAY(date) (alias DAYOFMONTH(date) ) extracts the day-of-month component (1-31) from a date/datetime value.**

	**HOUR - HOUR(time_or_datetime) extracts the hour component (0-23) from a time or datetime value.**

	**MINUTE - MINUTE(time_or_datetime) extracts the minute component (0-59) from a time or datetime value.**

	**SECOND - SECOND(time_or_datetime) extracts the seconds component (0-59) from a time or datetime value.**

	**QUARTER - QUARTER(date) returns the calendar quarter (1-4) a date falls in — a direct, cleaner alternative to the manual MONTH()**

	SELECT DAYNAME('2026-01-01') AS weekday, DAYNAME('2026-08-15') AS i_day, 
	  MONTHNAME('2026-01-01') AS m_name, MONTHNAME('2026-08-15') AS i_month, 
	  YEAR('2026-01-01') AS y_name, YEAR('2026-08-15') AS i_year,
	  MONTH('2026-01-01') AS mo, MONTH('2026-08-15') AS i_mo, MONTH(CURDATE()) c_mo,
	  DAY('2026-01-01') AS d_n1, DAY('2026-08-15') AS d_n2, DAYOFMONTH('2026-08-15') AS via_d_of_m,
	  HOUR('2026-07-24 08:15:00') AS h_v1, HOUR('2026-08-18 22:02:00') AS h_v2,
	  MINUTE('2026-07-24 08:15:00') AS m_v1, MINUTE('2026-08-18 22:02:00') AS m_v2,
	  SECOND('2026-07-24 08:15:01') AS s_v1, SECOND('2026-08-18 22:02:59') AS s_v2
	WHERE DAYNAME('2026-01-01') IN ('Thursday', 'Saturday', 'Sunday');

		----------------------------------------------------------------------------------------------------------------------------------------------------------------------
		weekday   i_day     m_name   i_month	y_name	i_year	mo  i_mo   c_mo   d_n1	d_n2	via_d_of_m   h_v1   h_v2   m_v1   m_v2   s_v1	 s_v2	q1	q2	q3	q4
		----------------------------------------------------------------------------------------------------------------------------------------------------------------------
		Thursday  Saturday  January  August	2026	2026	1   8	    8	   1	15	15	      8     22     15      2	   1	 59	1	2	3	4
		----------------------------------------------------------------------------------------------------------------------------------------------------------------------


	SELECT 
	  CASE DAYNAME('2026-08-15')
	    WHEN 'Saturday' THEN 'Sat'
	    WHEN 'Sunday' THEN 'Sun'
	    ELSE 'Weekday'
	    END AS day_type,
	  CASE
	    WHEN MONTH('2026-08-15') IN (1,2,3) THEN 'Q1'
	    WHEN MONTH('2026-08-15') IN (4,5,6) THEN 'Q2'
	    WHEN MONTH('2026-08-15') IN (7,8,9) THEN 'Q3'
	    ELSE 'Q4'
	    END AS quarter,
	  DAYNAME(NULL) AS weekday, 
	  MONTHNAME(NULL) AS m_name, 
	  YEAR(NULL) AS y_name, 
	  MONTH(NULL) AS mo, 
	  DAY(NULL) AS d_n1, DAYOFMONTH(NULL) AS via_d_of_m,
	  HOUR(NULL) AS h_v1, MINUTE(NULL) AS m_v1,
	  SECOND(NULL) AS s_v1,
	  QUARTER(NULL) AS q_v1
	WHERE DAYNAME('2026-01-01') IN ('Thursday', 'Saturday', 'Sunday');

		---------------------------------------------------------------------------------------------------------------------------
		day_type	quarter	weekday	m_name	y_name	mo	d_n1	via_d_of_m	h_v1	m_v1	s_v1	q_v1
		---------------------------------------------------------------------------------------------------------------------------
		Sat		Q3		[NULL]		[NULL]	[NULL]	[NULL]	[NULL]	[NULL]		[NULL]	[NULL]	[NULL]	[NULL]
		---------------------------------------------------------------------------------------------------------------------------



	SELECT YEAR(sale_date) AS yr, MONTH(sale_date) AS mo, SUM(amount) AS total
	  FROM sales GROUP BY yr, mo ORDER BY yr, mo;
------------------------

	**YEAR - the PERFORMANCE trap: wrapping an indexed column in YEAR() prevents the optimizer from using an index range scan (a common anti-pattern), and the correct fix**

	**Lets assume we have table large table(sales), indexed on sale_date**

	**Statement (the anti-pattern — index not usable for a range scan):**

	EXPLAIN SELECT * FROM sales WHERE YEAR(sale_date) = 2025;

	**Output:**
	+----+-------------+-------+------+---------------+------+---------+------+---------+-------------+
	| id | select_type | table | type | possible_keys | key  | key_len | ref  | rows    | Extra       |
	+----+-------------+-------+------+---------------+------+---------+------+---------+-------------+
	| 1  | SIMPLE      | sales | ALL  | NULL          | NULL | NULL    | NULL |500000   | Using where |
	+----+-------------+-------+------+---------------+------+---------+------+---------+-------------+

	**Statement (the fix — an equivalent range condition the optimizer CAN use with an index):**

	EXPLAIN SELECT * FROM sales WHERE sale_date >= '2025-01-01' AND sale_date < '2026-01-01';

	**Output:**

	+----+-------------+-------+-------+------------------+------------------+---------+------+-------+-------------+
	| id | select_type | table | type  | possible_keys    | key              | key_len | ref  | rows  | Extra       |
	+----+-------------+-------+-------+------------------+------------------+---------+------+-------+-------------+
	| 1  | SIMPLE      | sales | range | idx_sale_date    | idx_sale_date    | 4       | NULL | 45000 | Using where |
	+----+-------------+-------+-------+------------------+------------------+---------+------+-------+-------------+
	<!--
	Wrapping an indexed column in ANY function ( YEAR() , MONTH() , etc.) generally makes the column's index unusable for that
	condition, forcing a full table scan — rewriting as a plain range comparison lets the optimizer use the index directly.
	-->



**WEEK**
	<!--
		WEEK - WEEK(date [, mode]) returns the week number (0-53) for a date within its year. The optional mode argument controls whether weeks start on Sunday or Monday, 
		and how the first week of the year is defined — this is one of the most commonly misused date functions due to mode confusion.
	-->


	SELECT WEEK('2026-01-04') AS w_1, 
	   WEEK('2023-01-18') AS w_c_b, 
	   WEEK('2026-08-15') AS w_2, 
	   WEEK('2026-10-10') w_r_b , 
	   WEEK('2026-11-28') w_j_b, 
	   YEARWEEK('2026-07-22') AS year_week,
	   YEARWEEK('2026-08-18') AS year_week2,
	   YEARWEEK(CURDATE()) AS year_week3,
	   YEARWEEK('2026-08-18') = YEARWEEK(CURDATE()) AS is_same_week;

		-----------------------------------------------------------------------------------------------------
		w_1	w_c_b	w_2	w_r_b	w_j_b	year_week	year_week2	year_week3	is_same_week
		-----------------------------------------------------------------------------------------------------
		1	3	32	40	47	202629		202633		202633		1
		-----------------------------------------------------------------------------------------------------



	SELECT '2026-01-01' AS sale_date, WEEK('2026-01-01', 0) AS mode_0, WEEK('2026-01-01', 2) AS mode_2;

		---------------------------------
		sale_date	mode_0	mode_2
		---------------------------------
		2026-01-01	0	52
		---------------------------------


#	DATE_FORMAT

	<!--
		DATE_FORMAT(date, format) produces a custom-formatted string representation of a date/datetime, using a rich set of % - prefixed format specifiers 
		— the single most flexible date-display function in MySQL.
	-->
	___________________________________________________________________
	Specifier	Meaning				Example
	___________________________________________________________________
	 %Y 		4-digit year 				2026
	-------------------------------------------------------------------
	 %y 		2-digit year 				26
	-------------------------------------------------------------------
	 %m 		Month, 2-digit (01-12) 		08
	-------------------------------------------------------------------
	 %M 		Full month name 			August
	-------------------------------------------------------------------
	 %b 		Abbreviated month name 		Aug
	-------------------------------------------------------------------
	 %d 		Day of month, 2-digit 			01
	-------------------------------------------------------------------
	 %e 		Day of month, no leading zero 	1
	-------------------------------------------------------------------
	 %W 		Full weekday name 			Saturday
	-------------------------------------------------------------------
	 %a 		Abbreviated weekday name 		Sat
	-------------------------------------------------------------------
	 %H 		Hour, 24-hour, 2-digit 		14
	-------------------------------------------------------------------
	 %h 		Hour, 12-hour, 2-digit 		02
	-------------------------------------------------------------------
	 %i 		Minutes, 2-digit 			30
	-------------------------------------------------------------------
	 %s 		Seconds, 2-digit 			00
	-------------------------------------------------------------------
	 %p 		AM or PM 				PM
	____________________________________________________________________



	SELECT DATE_FORMAT('2026-08-01 14:30:00', '%Y-%m-%d') AS iso_style,
	   DATE_FORMAT('2026-08-01 14:30:00', '%m/%d/%Y') AS us_style,
	   DATE_FORMAT('2026-08-01 14:30:00', '%d-%m-%Y') AS european_style,
	   DATE_FORMAT('2026-08-01 14:30:00', '%W, %M %e, %Y at %h:%i %p') AS friendly,
	   DATE_FORMAT('2026-08-01 14:30:00', '%a %b %d %H:%i:%s %Y') AS log_style,
	   DATE_FORMAT('2026-08-15', '%Y-%m') AS month_key;
	   
		--------------------------------------------------------------------------------------------------------------------------------------
		iso_style	us_style	european_style		friendly				log_style			month_key
		--------------------------------------------------------------------------------------------------------------------------------------
		2026-08-01	08/01/2026	01-08-2026		Saturday, August 1, 2026 at 02:30 PM	Sat Aug 01 14:30:00 2026	2026-08
		--------------------------------------------------------------------------------------------------------------------------------------


#	STR_TO_DATE
	<!--
		STR_TO_DATE(str, format) is the inverse of DATE_FORMAT — 
		it PARSES a string into a proper DATE / DATETIME value according to a specified format, essential for importing dates in non-standard textual formats.
	-->
	SELECT STR_TO_DATE('07/24/2026', '%m/%d/%Y') AS parsed_date, 
	   STR_TO_DATE('24-Jul-2026 11:38 PM', '%d-%b-%Y %h:%i %p') AS parsed_date2, 
	   STR_TO_DATE('not-a-real-date', '%m/%d/%Y') AS parsed_date3,
	   STR_TO_DATE(DATE_FORMAT('2026-08-01 14:30:00', '%d/%m/%Y %H:%i'), '%d/%m/%Y %H:%i') AS round_trip;
	   
		-----------------------------------------------------------------------------------
		parsed_date	parsed_date2			parsed_date3	round_trip
		-----------------------------------------------------------------------------------
		2026-07-24	2026-07-24 23:38:00		[NULL]		2026-08-01 14:30:00
		-----------------------------------------------------------------------------------

	**We will see a warning like 'Incorrect datetime value: 'not-a-real-date' for function str_to_date'**


# Aggregate Functions

	<!--
		This part covers MySQL's aggregate functions — COUNT , SUM , AVG , MIN , MAX , GROUP_CONCAT , JSON_ARRAYAGG , JSON_OBJECTAGG — 
		and closes with two integrative topics tying aggregates to GROUP BY and HAVING — with several distinct runnable examples per function/topic.
	-->

#	COUNT

	**COUNT() counts rows, in three distinct forms: COUNT(*) , COUNT(column) , and COUNT(DISTINCT column) — each behaving differently.**

	SELECT COUNT(*) AS total_orders FROM orders;

	SELECT COUNT(discount_code) AS orders_with_discount FROM orders;

	SELECT COUNT(DISTINCT customer_id) AS unique_customers FROM orders;		**COUNT(DISTINCT column) — counts only UNIQUE non-NULL values:**

	SELECT COUNT(DISTINCT customer_id, status) AS unique_c_status FROM orders;	**COUNT(DISTINCT col1, col2) — counting unique COMBINATIONS across multiple columns**

	SELECT
	   COUNT(*) AS total,
	   COUNT(CASE WHEN status = 'delivered' THEN 1 END) AS delivered_count,
	   SUM(status = 'cancelled') AS cancelled_count
	FROM orders;									**COUNT combined with a conditional expression**

	SELECT COUNT(*) AS via_star, COUNT(1) AS via_one FROM orders;		**COUNT(star) vs. COUNT(1) — a common myth debunked(they perform n behave same in MySQL)**

	SELECT COUNT(1) AS total WHERE 1 = 999;					**O/P will be 0;**


#	SUM

	**SUM(expr) adds up all non-NULL values of a numeric expression across the group (or the whole result set if no GROUP BY is present).**

	SELECT SUM(qty) AS total_units FROM orders;

	SELECT SUM(qty * u_price) AS grand_total FROM orders;

	SELECT oid, SUM(qty * u_price) AS order_total FROM orders GROUP BY oid;

	SELECT SUM(CASE WHEN product = 'Widget' THEN qty ELSE 0 END) AS widget_units_only FROM orders;

	SELECT SUM(fee) AS total_all, SUM(DISTINCT fee) AS total_distinct_values FROM shipping_fees;
	<!--
		SUM(DISTINCT fee) sums only the unique fee VALUES ( 5.00 + 8.00 = 13.00 ), collapsing the duplicate 5.00 before adding — a niche but occasionally useful variant.
	-->

	SELECT SUM(1) AS total WHERE 1 = 999;						**O/P will be [NULL] instead of 0;**


#	AVG

	**AVG(expr) computes the arithmetic mean of non-NULL values.**

	CREATE TABLE emp_data (
		id INT PRIMARY KEY AUTO_INCREMENT,
		name VARCHAR(100),
		sal INT
	);

	INSERT INTO emp_data(name, sal) VALUES('e1', 5000), ('e2', 25000), ('e3', 55000), ('e4', NULL);


	SELECT AVG(sal) AS average_sal FROM emp_data;

	<!--
		Note: the average is (5000+25000+55000)/3 = 28333.3333 , NOT divided by 4 — AVG() automatically excludes the NULL row (e4's sal), 
		exactly like COUNT(column) 's NULL-exclusion behavior
	-->

	SELECT name, AVG(sal) AS avg_sal FROM emp_data GROUP BY name;

	SELECT
	   SUM(sal) / COUNT(*) AS wrong_average,
	   SUM(sal) / COUNT(sal) AS correct_manual_average,
	   AVG(sal) AS via_avg_function
	FROM emp_data;

		----------------------------------------------------------------------------
		wrong_average		correct_manual_average		via_avg_function
		----------------------------------------------------------------------------
		21250.0000		28333.3333			28333.3333
		----------------------------------------------------------------------------



	INSERT INTO emp_data(name, sal) VALUES('e5', 25000);

	SELECT AVG(sal) AS avg_all, AVG(DISTINCT sal) AS avg_distinct FROM emp_data;

		--------------------------------
		avg_all	avg_distinct
		--------------------------------
		27500.0000	28333.3333
		--------------------------------

	SELECT name, ROUND(AVG(sal), 1) AS avg_sal_clean FROM emp_data GROUP BY name;

	SELECT name, AVG(sal) AS avg_sal FROM emp_data
	GROUP BY name
	HAVING AVG(sal) > (SELECT AVG(sal) FROM emp_data);

		--------------------
		name	avg_sal
		--------------------
		e3	55000.0000
		--------------------


#	MIN

	**MIN(expr) returns the smallest value in a group — works on numbers, strings (lexicographic), and dates alike.**

	SELECT MIN(sal) AS least_sal FROM emp_data;

	SELECT MIN(name) AS alphabetically_first FROM emp_data;

	SELECT name, MIN(sal) AS least_in_sal FROM emp_data GROUP BY name;

	SELECT MIN(date_added) AS first_emp_added FROM emp_data;

	SELECT * FROM emp_data WHERE sal = (SELECT MIN(sal) FROM emp_data);


#	MAX

	**MAX(expr) returns the largest value in a group — the mirror image of MIN .**

	SELECT MAX(sal) AS least_sal FROM emp_data;

	SELECT MAX(name) AS alphabetically_first FROM emp_data;

	SELECT name, MAX(sal) AS least_in_sal FROM emp_data GROUP BY name;

	SELECT MAX(date_added) AS first_emp_added FROM emp_data;

	SELECT * FROM emp_data WHERE sal = (SELECT MAX(sal) FROM emp_data);


#	GROUP_CONCAT

	**GROUP_CONCAT(expr) concatenates values from multiple rows within a group into a single string, with rich options for separator, ordering, and deduplication.**

	CREATE TABLE employee_skills (
		id INT PRIMARY KEY AUTO_INCREMENT,
		employee VARCHAR(100),
		skill VARCHAR(100)
	);

	insert into employee_skills(employee, skill) 
	   values('Abhi', 'SQL'), ('Anil', 'JAVA'), ('Abhi', 'JAVA'), ('Abhi', 'ANGULAR'), 
	     ('Anil', 'REACT'), ('Anil', 'ANGULAR'), ('Abhi', 'DOT NET'), ('Abhi', 'SQL');

	SELECT * FROM employee_skills;
		------------------------------
		id	employee	skill
		------------------------------
		1	Abhi		SQL
		2	Anil		JAVA
		3	Abhi		JAVA
		4	Abhi		ANGULAR
		5	Anil		REACT
		6	Anil		ANGULAR
		7	Abhi		DOT NET
		8	Abhi		SQL
		------------------------------

	**Basic use with the default comma separator:**

	SELECT employee, GROUP_CONCAT(skill) AS skills FROM employee_skills GROUP BY employee;
		-------------------------------------------
		employee	skills
		-------------------------------------------
		Abhi		SQL,JAVA,ANGULAR,DOT NET,SQL
		Anil		JAVA,REACT,ANGULAR
		-------------------------------------------

	**GROUP_CONCAT with a CUSTOM separator (recap of CONCAT_WS-adjacent syntax):**

	SELECT employee, GROUP_CONCAT(skill SEPARATOR ' | ') AS skills FROM employee_skills GROUP BY employee;

		--------------------------------------------------
		employee	skills
		--------------------------------------------------
		Abhi		SQL | JAVA | ANGULAR | DOT NET | SQL 
		Anil		JAVA | REACT | ANGULAR
		--------------------------------------------------

	**GROUP_CONCAT(DISTINCT ...) — deduplicating repeated values (fixing Abhi's duplicate 'SQL' from Example 1)**

	SELECT employee, GROUP_CONCAT(DISTINCT skill) AS unique_skills FROM employee_skills GROUP BY employee;

		--------------------------------------------
		employee	unique_skills
		--------------------------------------------
		Abhi		ANGULAR,DOT NET,JAVA,SQL
		Anil		ANGULAR,JAVA,REACT
		--------------------------------------------

	**GROUP_CONCAT with an internal ORDER BY (controlling the order values appear WITHIN the concatenated string, independent of the outer query's ORDER BY):**

	SELECT employee, GROUP_CONCAT(DISTINCT skill ORDER BY skill DESC SEPARATOR ', ') AS skills_desc
	FROM employee_skills GROUP BY employee;

		------------------------------------------------
		employee	skills_desc
		------------------------------------------------
		Abhi		SQL, JAVA, DOT NET, ANGULAR
		Anil		REACT, JAVA, ANGULAR
		------------------------------------------------

	**GROUP_CONCAT hitting the group_concat_max_len truncation limit (an important operational gotcha):**

	SELECT @@SESSION.group_concat_max_len;	**Know the existing value**

	SET SESSION group_concat_max_len = 20;

	SELECT GROUP_CONCAT(skill SEPARATOR ', ') AS truncated_result FROM employee_skills;

		--------------------------
		truncated_result
		--------------------------
		SQL, JAVA, JAVA, ANG
		--------------------------
	**we will see some warnings like 'Row 4 was cut by GROUP_CONCAT()'**

	SHOW WARNINGS;

		----------------------------------------------------------
		`Level`	Code	Message
		----------------------------------------------------------
		Warning	1260	Row 4 was cut by GROUP_CONCAT()
		----------------------------------------------------------

	<!--
		The default group_concat_max_len is 1024 bytes — for genuinely long concatenated lists, this must be raised explicitly 
		( SET SESSION group_concat_max_len = 1000000; ) or results silently truncate.
	-->

	**GROUP_CONCAT combined with a JOIN to build a summary report (a very common real-world pattern — one row per parent, with a comma-separated list of children):**

	SELECT d.dept_name, GROUP_CONCAT(s.name ORDER BY s.name SEPARATOR ', ') AS team_members
	   FROM departments d JOIN staff s ON s.dept_id = d.dept_id
	   GROUP BY d.dept_name;



#	JSON_ARRAYAGG

	<!--
		JSON_ARRAYAGG(expr) aggregates values from multiple rows into a single native JSON array — a modern, structured alternative to GROUP_CONCAT 
		when the consumer (an application, an API response) expects real JSON rather than a delimited string.
	-->

	**Basic use, direct contrast with GROUP_CONCAT on the same data:**

	SELECT employee, JSON_ARRAYAGG(skill) AS skills_json, GROUP_CONCAT(skill) AS skills_csv
	   FROM employee_skills GROUP BY employee;

		-------------------------------------------------------------------------------------------------------   
		employee	skills_json						skills_csv
		-------------------------------------------------------------------------------------------------------
		Abhi		["SQL", "JAVA", "ANGULAR", "DOT NET", "SQL"]		SQL,JAVA,ANGULAR,DOT NET,SQL
		Anil		["JAVA", "REACT", "ANGULAR"]				JAVA,REACT,ANGULAR
		-------------------------------------------------------------------------------------------------------
		
		**JSON_ARRAYAGG produces a genuine JSON array type, while GROUP_CONCAT produces a plain string requiring manual parsing.**
		

	**JSON_ARRAYAGG with numeric values (preserves numeric JSON types, not strings):**

	SELECT JSON_ARRAYAGG(sal) AS amounts FROM emp_data GROUP BY sal;
		------------------
		amounts
		------------------
		[null]
		[5000]
		[25000, 25000]
		[55000]
		------------------


	**JSON_ARRAYAGG used to build a nested JSON structure for an API response (a realistic use case: one order with an array of line items):**

	SELECT employee, JSON_ARRAYAGG(JSON_OBJECT('e', employee, 's', skill)) AS items
	   FROM employee_skills GROUP BY employee;
	   
		-------------------------------------------------------------------------------------------------------------------------------------------------------------------
		employee	items
		-------------------------------------------------------------------------------------------------------------------------------------------------------------------
		Abhi		[{"e": "Abhi", "s": "SQL"}, {"e": "Abhi", "s": "JAVA"}, {"e": "Abhi", "s": "ANGULAR"}, {"e": "Abhi", "s": "DOT NET"}, {"e": "Abhi", "s": "SQL"}]
		Anil		[{"e": "Anil", "s": "JAVA"}, {"e": "Anil", "s": "REACT"}, {"e": "Anil", "s": "ANGULAR"}]
		-------------------------------------------------------------------------------------------------------------------------------------------------------------------

	**JSON_ARRAYAGG over an empty group (via LEFT JOIN) — returns a JSON array containing a single NULL,not an empty array (a subtle gotcha worth knowing):**

	SELECT d.dept_name, JSON_ARRAYAGG(s.name) AS team
	   FROM departments d LEFT JOIN staff s ON s.dept_id = d.dept_id
	   WHERE d.dept_id = 2
	   GROUP BY d.dept_name;					-- If there are no matching rows from staff table, then below is the response

		+-------------+------------+
		| dept_name   | team       |
		+-------------+------------+
		| Legal       | [null]     |
		+-------------+------------+
	<!--
		The LEFT JOIN produces one row with s.name = NULL , and JSON_ARRAYAGG faithfully includes that NULL as a JSON null element — 
		resulting in [null] , not [] — a detail worth guarding against in application code that expects an empty array for "no team members."
	-->


	SELECT skill,  JSON_ARRAYAGG(employee) AS s_obj FROM employee_skills group by skill;

		-------------------------------------
		skill		s_obj
		-------------------------------------
		ANGULAR	["Abhi", "Anil"]
		DOT NET	["Abhi"]
		JAVA		["Anil", "Abhi"]
		REACT		["Anil"]
		SQL		["Abhi", "Abhi"]
		-------------------------------------


#	JSON_OBJECTAGG

	**JSON_OBJECTAGG(key_expr, value_expr) aggregates rows into a single JSON object, using one column's values as keys and another's as values.**

	SELECT JSON_OBJECTAGG(employee, skill) AS s_obj FROM employee_skills;
	SELECT JSON_OBJECTAGG(employee, skill) AS s_obj FROM employee_skills group by employee;
	SELECT JSON_OBJECTAGG(employee, skill) AS s_obj FROM employee_skills group by skill;

	-----------------------------------		---------------------------		---------------------------------------------------
	s_obj						s_obj					s_obj
	-----------------------------------		---------------------------		---------------------------------------------------
	{"Abhi": "SQL", "Anil": "ANGULAR"}		{"Abhi": "SQL"}				{"Abhi": "ANGULAR", "Anil": "ANGULAR"}
	-----------------------------------		{"Anil": "ANGULAR"}			{"Abhi": "DOT NET"}
							---------------------------		{"Abhi": "JAVA", "Anil": "JAVA"}
												{"Anil": "REACT"}
												{"Abhi": "SQL"}
											---------------------------------------------------
											
											

	SELECT employee,  JSON_OBJECTAGG(employee, skill) AS s_obj FROM employee_skills;

	**Output**
	<!--
		SQL Error [1140] [42000]: In aggregated query without GROUP BY, expression #1 of SELECT list contains nonaggregated column 
		'cricket_universe.employee_skills.employee'; this is incompatible with sql_mode=only_full_group_by
	-->

	SELECT employee,  JSON_OBJECTAGG(employee, skill) AS s_obj FROM employee_skills group by employee;

		----------------------------------------
		employee	s_obj
		----------------------------------------
		Abhi		{"Abhi": "SQL"}
		Anil		{"Anil": "ANGULAR"}
		----------------------------------------

	SELECT skill,  JSON_OBJECTAGG(employee, skill) AS s_obj FROM employee_skills group by skill;

		------------------------------------------------------------
		skill		s_obj
		------------------------------------------------------------
		ANGULAR		{"Abhi": "ANGULAR", "Anil": "ANGULAR"}
		DOT NET		{"Abhi": "DOT NET"}
		JAVA		{"Abhi": "JAVA", "Anil": "JAVA"}
		REACT		{"Anil": "REACT"}
		SQL		{"Abhi": "SQL"}
		------------------------------------------------------------


	**JSON_OBJECTAGG with a NULL key — raises an error (unlike JSON_ARRAYAGG, which includes NULL elements — a key structural DIFF between the 2 aggregate FUNCS):**


	CREATE TABLE bad_settings(
		id_val			INT PRIMARY KEY AUTO_INCREMENT,
		setting_key		VARCHAR(100),
		setting_value		VARCHAR(500)
	);

	INSERT INTO bad_settings(setting_key, setting_value) VALUES(NULL, 'test_value');

	SELECT JSON_OBJECTAGG(setting_key, setting_value) FROM bad_settings;

	**OUTPUT is SQL Error [3158] [22001]: Data truncation: JSON documents may not contain NULL member names.**

	SHOW WARNINGS;

		-----------------------------------------------------------------------------
		`Level`	Code	Message
		-----------------------------------------------------------------------------
		Error		3158	JSON documents may not contain NULL member names.
		-----------------------------------------------------------------------------

	**JSON_OBJECTAGG with duplicate keys — the LAST value for a repeated key wins:**

	SELECT JSON_OBJECTAGG(employee, skill) AS s_obj FROM employee_skills;

		-------------------------------------
		s_obj
		-------------------------------------
		{"Abhi": "SQL", "Anil": "ANGULAR"}
		-------------------------------------

	**JSON_OBJECTAGG combined with JSON_ARRAYAGG for a nested "grouped object of arrays" structure (a realistic API-shaping pattern):**

	SELECT JSON_OBJECTAGG(employee, skills) AS team_skills FROM (
	   SELECT employee, JSON_ARRAYAGG(skill) AS skills FROM employee_skills GROUP BY employee
	) per_employee;

		-----------------------------------------------------------------------------------------------------
		team_skills
		-----------------------------------------------------------------------------------------------------
		{"Abhi": ["SQL", "JAVA", "ANGULAR", "DOT NET", "SQL"], "Anil": ["JAVA", "REACT", "ANGULAR"]}
		-----------------------------------------------------------------------------------------------------


#	Aggregate with GROUP BY

	**This topic ties together every aggregate function above with GROUP BY to demonstrate combined, realistic reporting patterns.**

	**Multiple different aggregates combined in ONE GROUP BY query (the standard "reporting row" pattern):**

	SELECT region,
	   COUNT(*) AS num_sales,
	   SUM(amount) AS total,
	   AVG(amount) AS average,
	   MIN(amount) AS smallest,
	   MAX(amount) AS largest,
	   GROUP_CONCAT(DISTINCT rep ORDER BY rep) AS reps
	FROM sales GROUP BY region;

	**GROUP BY on MULTIPLE columns (region AND rep together**

	SELECT region, rep, SUM(amount) AS rep_total FROM sales GROUP BY region, rep;

	**GROUP BY on a DATE expression (grouping by month)**

	SELECT DATE_FORMAT(sale_date, '%Y-%m') AS month, SUM(amount) AS monthly_total FROM sales GROUP BY month ORDER BY month;

	**GROUP BY WITH ROLLUP for a grand-total summary row**

	SELECT region, SUM(amount) AS total FROM sales GROUP BY region WITH ROLLUP;

	**the ONLY_FULL_GROUP_BY error surfacing with an ungrouped, non-aggregated column**

	SELECT region, rep, SUM(amount) FROM sales GROUP BY region;

	<!--
		ERROR 1055 (42000): 'shop.sales.rep' isn't in GROUP BY clause and contains nonaggregated column that is not functionally dependent on columns in GROUP BY clause.
	-->


#	Aggregate with HAVING

	**SAMPLE DATA**
		---------------------------------------------
		id 	region 	rep 	amount
		---------------------------------------------
		1 	West 		Alice 	1200.00
		2 	West 		Alice 	800.00
		3 	East 		Bob 	1500.00
		4 	West 		Carol 	2200.00
		---------------------------------------------


	**This topic ties every aggregate function to HAVING (fully introduced in Part 4C Topic 92) for filtering GROUPS after aggregation**

	SELECT region, SUM(amount) AS total FROM sales GROUP BY region HAVING SUM(amount) > 2000;

	SELECT region, COUNT(*) AS num_sales FROM sales GROUP BY region HAVING COUNT(*) >= 2;

	SELECT region, AVG(amount) AS avg_sale FROM sales
	   GROUP BY region
	   HAVING AVG(amount) > (SELECT AVG(amount) FROM sales);
	   
	**HAVING with MULTIPLE aggregate conditions combined with AND**

	SELECT region, COUNT(*) AS num_sales, SUM(amount) AS total
	   FROM sales GROUP BY region
	   HAVING COUNT(*) >= 2 AND SUM(amount) > 3000;
	   
	**HAVING referencing a SELECT-list alias (a MySQL-specific convenience not available in WHERE):**

	SELECT region, SUM(amount) AS region_total FROM sales GROUP BY region HAVING region_total > 2000;

	**HAVING with GROUP_CONCAT's result length (an unusual but valid HAVING target — filtering groups by how many distinct reps contributed)**

	SELECT region, GROUP_CONCAT(DISTINCT rep) AS reps
	   FROM sales GROUP BY region
	   HAVING COUNT(DISTINCT rep) > 1;
	   
	**WHERE and HAVING used TOGETHER in the same query (WHERE filters rows first, HAVING filters the resulting groups — recap of the execution-order lesson):**

	SELECT region, SUM(amount) AS total FROM sales
	   WHERE amount > 900
	   GROUP BY region
	   HAVING SUM(amount) > 1000;

	<!--   
		WHERE amount > 900 first excludes Alice's 800.00 row (row 2) BEFORE grouping/summing; West 's total is therefore 1200.00 + 2200.00 = 3400.00, 
		not the 4200.00 seen when no WHERE filter was applied (Example 1) — a direct, concrete illustration of WHERE acting 
		before aggregation and HAVING acting after, per the logical execution order established
	-->


# JOINS

<!--
	This part covers every join type MySQL supports — INNER JOIN , LEFT JOIN , RIGHT JOIN , CROSS JOIN , SELF JOIN, NATURAL JOIN — plus multi-table joins, 
	the USING vs. ON syntax choice, and how joins actually execute and get optimized — with several distinct runnable examples per topic.
-->

#	INNER JOIN

	**INNER JOIN returns only rows that have a matching row in BOTH tables — the most common and most restrictive join type.**

	SELECT c.name, o.id AS order_id, o.amount
	   FROM customers c
	   INNER JOIN orders o ON o.customer_id = c.id;
	   
	**the shorthand JOIN keyword (identical to INNER JOIN — MySQL treats bare JOIN as an inner join by default):**
	   
	SELECT c.name, o.amount FROM customers c JOIN orders o ON o.customer_id = c.id;

	**INNER JOIN with an additional WHERE filter (JOIN determines which rows CAN combine; WHERE further filters the combined result)**

	SELECT c.name, o.amount FROM customers c
	   INNER JOIN orders o ON o.customer_id = c.id
	   WHERE o.amount > 100;
	   
	SELECT c.name, COUNT(*) AS num_orders, SUM(o.amount) AS total_spent
	   FROM customers c INNER JOIN orders o ON o.customer_id = c.id 
	   GROUP BY c.name;

	**INNER JOIN with a NON-EQUALITY join condition (a "theta join" — not all joins compare with = )**

	SELECT o.id, o.amount, t.tier_name
	   FROM orders o
	   INNER JOIN price_tiers t ON o.amount BETWEEN t.min_amount AND t.max_amount;


#	LEFT JOIN

	**LEFT JOIN (alias LEFT OUTER JOIN ) returns ALL rows from the left table, plus matching rows from the right table — unmatched right-side columns come back as NULL.**

	LEFT JOIN (alias LEFT OUTER JOIN ) returns ALL rows from the left table, plus matching rows from the right table —
	unmatched right-side columns come back as NULL .
	**Sample Data - table: customers**
	---------------------
	id 	name
	---------------------
	1 	Alice
	2 	Bob
	3 	Carol
	---------------------

	**Sample Data - table: orders**
	---------------------------------
	id 	customer_id 	amount
	---------------------------------
	100 	1 		250.00
	101 	1 		75.00
	102 	2 		500.00
	---------------------------------

	**Basic LEFT JOIN, showing Carol (no orders) included with NULLs:**

	SELECT c.name, o.id AS order_id, o.amount
	   FROM customers c
	   LEFT JOIN orders o ON o.customer_id = c.id;
	   
	+--------+-------------+----------+
	| name   | order_id    | amount   |
	+--------+-------------+----------+
	| Alice  | 100         | 250.00   |
	| Alice  | 101         | 75.00    |
	| Bob    | 102         | 500.00   |
	| Carol  | NULL        | NULL     |
	+--------+-------------+----------+

	SELECT c.name 
	   FROM customers c
	   LEFT JOIN orders o ON o.customer_id = c.id
	   WHERE o.id IS NULL;
	   
	**This "anti-join" pattern (find rows in the left table with NO match in the right) is one of the most common practical uses of LEFT JOIN.**

	**LEFT JOIN combined with COALESCE to substitute a default for unmatched rows (COALESCE-across-a-join pattern):**

	SELECT c.name, COALESCE(SUM(o.amount), 0) AS total_spent
	FROM customers c LEFT JOIN orders o ON o.customer_id = c.id
	GROUP BY c.name;


	+--------+---------------+
	| name   | total_spent   |
	+--------+---------------+
	| Alice  | 325.00        |
	| Bob    | 500.00        |
	| Carol  | 0.00          |
	+--------+---------------+
	<!-- Without COALESCE , Carol's SUM(o.amount) would show NULL rather than 0.00 ("SUM over zero rows" behavior). -->


	**A critical gotcha: putting a right-table filter in WHERE instead of the ON clause silently converts a LEFT JOIN back into an INNER JOIN:**

	SELECT c.name, o.amount FROM customers c
	   LEFT JOIN orders o ON o.customer_id = c.id
	   WHERE o.amount > 100;


#	RIGHT JOIN

	**RIGHT JOIN (alias RIGHT OUTER JOIN ) returns ALL rows from the right table, plus matching rows from the left — the mirror image of LEFT JOIN.**

	SELECT c.name, o.id AS order_id, o.amount FROM customers c 
	   RIGHT JOIN orders o ON o.customer_id = c.id;

	**RIGHT JOIN used to find "orphaned" rows in the right table (an anti-join, mirroring Topic 189 Example 2):Statement:**

	SELECT o.id, o.customer_id FROM customers c 
	   RIGHT JOIN orders o ON o.customer_id = c.id 
	   WHERE c.id IS NULL;

	**RIGHT JOIN combined with GROUP BY:**

	SELECT c.name, COUNT(o.id) AS order_count
	   FROM customers c RIGHT JOIN orders o ON o.customer_id = c.id
	   GROUP BY c.name;
	   
	<!--
	    why most style guides prefer LEFT JOIN over RIGHT JOIN: readability when scanning a query top-to-bottom 
	    (a stylistic, not functional, point) — the SAME logic expressed both ways:
	-->


#	CROSS JOIN

	**CROSS JOIN returns the Cartesian product of two tables — EVERY row from the first table paired with EVERY row from the second, with no matching condition at all.**

	**Sample Data - table: sizes**
	---------------------
	 size
	---------------------
	 S
	 M
	 L
	---------------------

	**Sample Data - table: colors**
	-------------
	 color
	-------------
	 ORANGE
	 BLUE
	-------------


	**basic use, generating every size/color combination (the classic legitimate CROSS JOIN use case — building a product-variant matrix):**

	SELECT size, color FROM sizes CROSS JOIN colors;

	+--------+---------+
	| size   | color   |
	+--------+---------+
	| S      | ORANGE  |
	| S      | BLUE    |
	| M      | ORANGE  |
	| M      | BLUE    |
	| L      | ORANGE  |
	| L      | BLUE    |
	+--------+---------+

	**the OLD-STYLE comma-join syntax producing an ACCIDENTAL cross join (a classic bug when a JOIN condition is forgotten):**

	SELECT c.name, o.amount FROM customers c, orders o;

	<!--
	    3 customers × 3 orders = 9 rows — every customer incorrectly paired with every order. This is EXACTLY why the modern JOIN ... ON syntax is 
	    strongly preferred over comma-joins: forgetting the ON / WHERE link condition with comma-syntax silently produces a full cross join instead of raising an error.
	-->


	**CROSS JOIN used to generate a calendar/date-series scaffold (a common reporting technique — pairing every date with every category to ensure zero-value rows appear):**

	SELECT rd.dt, s.size, COUNT(o.id) AS orders_placed
	   FROM report_dates rd
	   CROSS JOIN sizes s
	   LEFT JOIN orders o ON 1=0		-- illustrative: real usage joins on matching date+size
	   GROUP BY rd.dt, s.size;

	**explicit CROSS JOIN with an ON clause — MySQL actually allows this, and it behaves identically to INNER JOIN (a syntax quirk worth knowing):**

	SELECT c.name, o.amount FROM customers c CROSS JOIN orders o ON o.customer_id = c.id;

	<!-- 
		When CROSS JOIN is given an ON condition, MySQL treats it exactly as an INNER JOIN — the keyword CROSS only 
		produces a true Cartesian product when NO condition is supplied at all.
	-->

	**The performance danger of an accidental cross join at scale (illustrative row-count math):**
	<!--
		A table with 10,000 customers cross-joined (accidentally, via a forgotten ON / WHERE ) against a table with 50,000 orders produces:
			10,000 × 50,000 = 500,000,000 rows

		Half a billion result rows from what was likely intended to be a simple few-thousand-row join — this is precisely the failure mode 
		the comma-join syntax (Example 2) makes easy to trigger by accident, and another reason to always use explicit JOIN ... ON .
	-->


#	SELF JOIN

	**A SELF JOIN joins a table to itself, using table aliases to distinguish the two "copies" — used whenever rows in a table relate to OTHER rows in that SAME table.**

	INSERT INTO employees(id, name, manager_id) 
	   VALUES (1, 'Alice', NULL), (2, 'Bob', 1), (3, 'Carol', 1), (4, 'Dave', 2);


	SELECT e.name AS employee, m.name AS manager
	   FROM employees e
	   LEFT JOIN employees m ON e.manager_id = m.id;
	   
	+------------+-----------+
	| employee   | manager   |
	+------------+-----------+
	| Alice      | NULL      |
	| Bob        | Alice     |
	| Carol      | Alice     |
	| Dave       | Bob       |
	+------------+-----------+
	   
	**SELF JOIN combined with GROUP BY to count DIRECT reports per manager:**

	SELECT m.name AS manager, COUNT(e.id) AS direct_reports
	   FROM employees m
	   LEFT JOIN employees e ON e.manager_id = m.id
	   GROUP BY m.name;
	   

	+-----------+-------------------+
	| manager   | direct_reports    |
	+-----------+-------------------+
	| Alice     | 2                 |
	| Bob       | 1                 |
	| Carol     | 0                 |
	| Dave      | 0                 |
	+-----------+-------------------+

	**SELF JOIN used to find pairs of employees with the SAME manager (siblings in the org chart, classic pairing pattern applied here):**

	SELECT e1.name AS employee1, e2.name AS employee2, e1.manager_id
	   FROM employees e1
	   JOIN employees e2 ON e1.manager_id = e2.manager_id AND e1.id < e2.id;
	   
	+-------------+-------------+---------------+
	| employee1   | employee2   | manager_id    |
	+-------------+-------------+---------------+
	| Bob         | Carol       |  1            |
	+-------------+-------------+---------------+

	<!-- 
		The e1.id < e2.id condition prevents both duplicate pairs (Bob-Carol AND Carol-Bob) and self-pairs (an employee "paired" with themselves) — a standard self-join idiom.
	-->


	**SELF JOIN to traverse TWO levels of hierarchy (finding an employee's manager's manager — a "grandmanager"):**

	SELECT e.name AS employee, m.name AS manager, gm.name AS grandmanager
	   FROM employees e
	   LEFT JOIN employees m ON e.manager_id = m.id
	   LEFT JOIN employees gm ON m.manager_id = gm.id;
	   
	+------------+-----------+-----------------+
	| employee   | manager   | grandmanager    |
	+------------+-----------+-----------------+
	| Alice      | NULL      | NULL            |
	| Bob        | Alice     | NULL            |
	| Carol      | Alice     | NULL            |
	| Dave       | Bob       | Alice           |
	+------------+-----------+-----------------+

	<!--
		Dave's manager is Bob, and Bob's manager is Alice — so Dave's "grandmanager" is correctly resolved to Alice via two 
		chained self-joins (for arbitrary-depth hierarchies, a recursive CTE is the more general solution, covered in a later part).
	--> 
	   

	**SELF JOIN to compare each product's price against every OTHER product (finding pairs where one is more than double the price of another):**

	INSERT INTO products(name, price) 
	   VALUES ('Widget', 9.99), ('Gizmo', 4.99), ('Gadget', 24.99);


	SELECT p1.name AS cheaper, p2.name AS pricier, p1.price, p2.price
	   FROM products p1
	   JOIN products p2 ON p2.price > p1.price * 2;
	   

	+-----------+-----------+-----------+-----------+
	| cheaper   | pricier   | price     | price     |
	+-----------+-----------+-----------+-----------+
	| Widget    | Gadget    | 9.99      | 24.99     |
	| Gizmo     | Gadget    | 4.99      | 24.99     |
	| Gizmo     | Widget    | 4.99      | 9.99      |
	+-----------+-----------+-----------+-----------+



#	NATURAL JOIN

	<!--
		NATURAL JOIN automatically joins two tables on ALL columns that share the SAME NAME in both — no explicit ON / USING clause needed, 
		but this implicitness is exactly why it's the most dangerous join type to use carelessly.
	-->

	**Basic NATURAL JOIN, matching automatically on the shared id column:**

	CREATE TABLE customers_list (
	    id INT PRIMARY KEY,
	    name VARCHAR(100) NOT NULL
	);


	CREATE TABLE orders_list (
	    order_id INT PRIMARY KEY,
	    id INT,
	    amount DECIMAL(6,2) NOT NULL
	);



	INSERT INTO customers_list(id, name) 
	   VALUES (1, 'Alice'), (2, 'Bob');

	INSERT INTO orders_list(order_id, id, amount) 
	   VALUES (100, 1, 250), (101, 3, 300);

	SELECT * FROM customers NATURAL JOIN orders;

	**It will result below**

	---------------------------------------------
	id	name	order_id	amount
	---------------------------------------------
	1	Alice	100		250.00
	---------------------------------------------

	<!--
		With a `NATURAL JOIN`, if we add a column with the same name to the `orders_list` table, the join will automatically use that column as part of the join condition.
		 For example, if both tables have `id` and `name` columns, the `NATURAL JOIN` will match records where **both `id` and `name` have the same values** in both tables.
		 
		Therefore, if the `name` value for an `id` in `orders_list` is different from `'Alice'` in the other table, that record will not match, and the query 
		may return an empty result (if no other records satisfy both conditions).
	-->


	**NATURAL LEFT JOIN (the outer-join variant, same auto-matching behavior, same danger):**

	SELECT * FROM customers_list NATURAL LEFT JOIN  orders_list;

	---------------------------------------------
	id	name	order_id	amount
	---------------------------------------------
	1	Alice	100		250.00
	2	Bob	[NULL]		[NULL]
	---------------------------------------------


	**the SAFER, explicit equivalent achieving the identical result, self-documenting and immune to accidental column-name collisions:**

	SELECT c.id, c.name, o.order_id, o.amount
	   FROM customers_list c LEFT JOIN orders_list o ON o.id = c.id;
	   
	**Verifying which columns NATURAL JOIN will actually match on, BEFORE running it**
	**(a defensive practice recommended whenever NATURAL JOIN must be used against unfamiliar tables):**

	SELECT c.column_name FROM information_schema.columns c
	   WHERE c.table_schema = 'shop' AND c.table_name = 'customers'
	   AND c.column_name IN (SELECT column_name FROM information_schema.columns WHERE table_schema='shop' AND table_name='orders');
	   
	+---------------+
	| column_name   |
	+---------------+
	|  id           |
	+---------------+

	<!--
	    Confirming id is the ONLY shared column name — this kind of check is exactly why most teams simply 
	    avoid NATURAL JOIN altogether and always write explicit ON / USING conditions instead.
	-->


#	JOIN using USING

	<!--
	    USING (column_list) is a shorthand for ON when the join columns have the IDENTICAL NAME in both tables — it also has one 
	    behavioral side effect ON does not: it de-duplicates the shared column in SELECT * output.
	    For USING to apply, the JOIN column must share a name; here we use a version of orders with a same-named column:
	-->

	**Basic USING, joining on the shared id column name:**

	SELECT * FROM customers JOIN orders_v2 USING (id);

	<!--Note there is only ONE id column in the output — USING automatically merges/de-duplicates the shared join column, unlike ON (contrast in Example 2).** -->

	**the SAME join via ON produces TWO separate id-like columns if selected explicitly (the key behavioral difference from USING):**

	SELECT c.id AS customer_id_col, o.id AS orders_id_col, c.name
	   FROM customers c JOIN orders_v2 o ON o.id = c.id;
	   
	**USING with MULTIPLE shared column names (a composite natural key join):**

	SELECT * FROM monthly_targets JOIN monthly_actuals USING (region, month);

	**USING with LEFT JOIN (works identically to ON in terms of outer-join semantics, still merges the shared column):**

	SELECT * FROM monthly_targets LEFT JOIN monthly_actuals USING (region, month);

	**USING requires an EXACT name match — using it when column names differ raises an error (the situation where ON becomes mandatory):**
	**Statement (fails — orders.customer_id doesn't share a name with customers.id ):**

	SELECT * FROM customers JOIN orders USING (id);
	**Output for the above is ERROR 1054 (42S22): Unknown column 'id' in 'from clause'**

	<!--
	    (Because the original orders table from Topic 188 has a customer_id column, not id — USING cannot bridge 
	    differently-named columns; ON o.customer_id = c.id is required instead, covered next.)
	-->


#	Join Execution

	EXPLAIN SELECT c.name, o.amount FROM customers_list c JOIN orders_list o ON o.id = c.id;

	------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
	id	select_type	table	partitions	type	possible_keys	key	key_len		ref		rows		filtered	Extra
	------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
	1	SIMPLE		o	[NULL]		ALL	[NULL]		[NULL]	[NULL]		[NULL]    	2		100.0		[NULL]
	1	SIMPLE		c 	[NULL]		ALL	PRIMARY		[NULL]  [NULL]		[NULL]    	2		50.0		Using where; Using join buffer (hash join)
	------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------


	**After adding Index in orders_list table**

	ALTER TABLE orders_list ADD INDEX idx_customer_id (id);


	EXPLAIN SELECT c.name, o.amount FROM customers_list c JOIN orders_list o ON o.id = c.id;
	
	------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
	id	select_type	table	partitions	type	possible_keys		key	key_len		ref		rows		filtered	Extra
	------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
	1	SIMPLE		o	[NULL]		ALL	idx_customer_id		[NULL]	[NULL]		[NULL]    	2		100.0		[NULL]
	1	SIMPLE		c 	[NULL]		ALL	PRIMARY			[NULL]  [NULL]		[NULL]    	2		50.0		Using where; Using join buffer (hash join)
	------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------



#	Join Optimization

	<!--

	Practical techniques for making joins fast, building directly on the execution mechanics from Topic 197.

	Example 1 — the single most important rule: always index your join columns (direct before/after comparison, recap of Topic 197 Example 2):

	Example 2 — matching data TYPES on both sides of a join (a mismatched type silently disables index usage — a subtle but common performance bug):

	Example 3 — reducing the row count BEFORE the join with a filtered subquery/derived table, when the filter is highly selective (helping the optimizer choose a cheaper driving table):

	Example 4 — using STRAIGHT_JOIN to force a specific join order when the optimizer's automatic choice is provably wrong (an escape hatch, used sparingly):

	Example 5 — using covering indexes to avoid extra row lookups entirely (an advanced technique — indexing ALL columns a join query needs, so MySQL never touches the underlying table rows):

	CREATE TABLE orders_covered (
	  id INT PRIMARY KEY,
	  customer_id INT,
	  amount DECIMAL(10,2),
	  INDEX idx_covering (customer_id, amount)
	);

	-->


# SUBQUERIES

	<!--
	    This part covers every subquery form MySQL supports — scalar subqueries, correlated subqueries, nested subqueries, EXISTS / NOT EXISTS,
	    ANY / ALL , derived tables, and Common Table Expressions (including recursive ones) — with several distinct runnable examples per topic.
	-->


#	Scalar Subquery & WHERE Subquery

	<!--
	    A scalar subquery returns exactly ONE row, ONE column — usable anywhere a single value is expected (SELECT list, WHERE, assignment). 
	    A WHERE subquery uses a subquery's result (scalar or a list) as part of a WHERE condition.
	-->

	**Example 1 — scalar subquery in the SELECT list:**

	SELECT name, salary, (SELECT AVG(salary) FROM employees) AS company_avg FROM employees;

	**Example 2 — scalar subquery in WHERE (finding above-average earners, recap comparison- operator patterns):**

	SELECT name, salary FROM employees WHERE salary > (SELECT AVG(salary) FROM employees);

	**Example 3 — a scalar subquery that returns MORE than one row — raises an error (a common runtime failure mode):**

	SELECT name FROM employees WHERE salary = (SELECT salary FROM employees WHERE department = 'Engineering');

	**Output will be if more than 1 record, then 'ERROR 1242 (21000): Subquery returns more than 1 row'**

	**Example 4 — a WHERE subquery using IN with a list-returning subquery (not scalar, but the most common "WHERE subquery" form):**

	SELECT name FROM employees WHERE id IN (SELECT customer_id FROM orders);

	**Example 5 — a scalar subquery used directly in an UPDATE's SET clause (assigning a computed value from another table):**

	ALTER TABLE employees ADD COLUMN dept_budget INT;

	UPDATE employees e
	   SET dept_budget = (SELECT budget FROM department_budgets d WHERE d.department = e.department)
	   WHERE department = 'Engineering';

	SELECT name, department, dept_budget FROM employees WHERE department = 'Engineering';

	**Example 6 — a scalar subquery with NO matching row returns NULL, not an error (important edge-case behavior):**

	SELECT name, (SELECT budget FROM department_budgets d WHERE d.department = e.department) AS budget
	   FROM employees e WHERE department = 'Marketing';


#	Correlated Subquery

	<!--
	    A correlated subquery references a column from the OUTER query, so it must be re-evaluated once PER ROW of the 
	    outer query — unlike an uncorrelated (independent) subquery, which runs exactly once.
	-->

	**Example 1 — basic correlated subquery (recap of earlier WHERE-clause correlated subquery):**

	SELECT e1.name, e1.department, e1.salary
	   FROM employees e1
	   WHERE e1.salary > (SELECT AVG(e2.salary) FROM employees e2 WHERE e2.department = e1.department);

	**Example 2 — correlated subquery in the SELECT list (a "per-row lookup" pattern, distinct from UNcorrelated scalar):**

	SELECT name,
	   (SELECT COUNT(*) FROM orders o WHERE o.customer_id = e.id) AS order_count
	FROM employees e;

	**Example 3 — correlated subquery combined with EXISTS (dedicated EXISTS coverage):**

	SELECT name FROM employees e WHERE EXISTS (SELECT 1 FROM orders o WHERE o.customer_id = e.id);

	**Example 4 — correlated subquery used in an UPDATE (updating each row based on a per-row lookup into another table):**

	ALTER TABLE employees ADD COLUMN total_ordered DECIMAL(10,2);

	UPDATE employees e
	   SET total_ordered = (SELECT COALESCE(SUM(amount), 0) FROM orders o WHERE o.customer_id = e.id);

	SELECT name, total_ordered FROM employees;

	**Example 5 — correlated subquery used in a DELETE (removing rows based on a per-row condition against another table — subquery-driven DELETE, now correlated):**

	DELETE FROM stale_carts sc WHERE NOT EXISTS (SELECT 1 FROM employees e WHERE e.id = sc.customer_id);

	SELECT * FROM stale_carts;


#	Nested Subquery

	**A nested subquery is a subquery containing ANOTHER subquery inside it — multiple levels of nesting used to express multi-step logic in a single statement.**

	**Example 1 — basic two-level nesting (finding employees in the department with the highest average salary):**

	SELECT name, department FROM employees
	   WHERE department = (
	      SELECT department FROM employees
	      GROUP BY department
	      ORDER BY AVG(salary) DESC
	      LIMIT 1
	);

	**The innermost query computes each department's average and picks the top one ( Engineering ); the outer query then filters employees belonging to that department.**


	**Example 2 — three-level nesting (finding employees who placed an order, where the order amount exceeds the average order amount of customers in the SAME department):**

	SELECT e.name FROM employees e
	    WHERE e.id IN (
	      SELECT o.customer_id FROM orders o
	      WHERE o.amount > (
	      SELECT AVG(o2.amount) FROM orders o2
	      JOIN employees e2 ON e2.id = o2.customer_id
	      WHERE e2.department = e.department
	    )
	);


	**Example 3 — nested subquery combining IN with NOT IN (finding employees NOT in departments that have placed no orders at all):**

	SELECT name FROM employees
	   WHERE department NOT IN (
	      SELECT department FROM employees WHERE id NOT IN (SELECT customer_id FROM orders)
	   );


	**Example 4 — nested subquery used to find the SECOND-highest salary (a classic interview-style query, using LIMIT/OFFSET inside a subquery):**

	SELECT MAX(salary) AS second_highest FROM employees WHERE salary < (SELECT MAX(salary) FROM employees);
	<!--
	    This nested approach (find the max salary BELOW the overall max) is a common alternative to ORDER BY ... LIMIT 1 OFFSET 1 , and — 
	    unlike LIMIT / OFFSET — correctly handles ties for first place without skipping a legitimately-distinct second value
	-->

	**Example 5 — deeply nested subquery used for a multi-condition eligibility check (a realistic "business rule" query):**

	SELECT name FROM employees e
	   WHERE salary > (SELECT AVG(salary) FROM employees)
	   AND department IN (
	       SELECT department FROM employees
	       WHERE id IN (SELECT customer_id FROM orders WHERE amount > 100)
	   );
   
   
#	EXISTS

	SELECT name FROM customers c 
	   WHERE EXISTS (
	   	SELECT 1 FROM orders o WHERE o.customer_id = c.id AND o.status = 'delivered'
	   );


	SELECT c.name FROM customers c
	    WHERE EXISTS (
		SELECT 1 FROM orders o
		WHERE o.customer_id = c.id
		GROUP BY o.customer_id
		HAVING COUNT(*) >= (SELECT min_orders FROM vip_thresholds)
	    );


	SELECT IF(EXISTS(SELECT 1 FROM customers WHERE id = 2), 'Valid customer', 'Invalid customer') AS check_result;

	SELECT o.id FROM orders o
	   GROUP BY o.id
	   HAVING EXISTS (SELECT 1 FROM order_items oi WHERE oi.order_id = o.id);
	   
	**EXISTS vs. JOIN+DISTINCT — proving EXISTS avoids duplicate outer rows when the inner table has multiple matches (a subtle but important correctness benefit):**

	**Statement (JOIN — produces a DUPLICATE row for Alice, since she has TWO matching orders):**

	SELECT c.name FROM customers c JOIN orders o ON o.customer_id = c.id;

	**Statement (EXISTS — correctly returns Alice ONCE, since EXISTS only checks presence, never multiplies rows):**

	SELECT c.name FROM customers c WHERE EXISTS (SELECT 1 FROM orders o WHERE o.customer_id = c.id);

	<!--
	     This duplication risk with plain JOIN (requiring an extra DISTINCT or GROUP BY to fix) is a key reason EXISTS 
	     is often preferred specifically for "does at least one related row exist" checks, 
	     as opposed to needing the related row's actual DATA (where a JOIN is the right tool).
	-->


#	NOT EXISTS

	SELECT name FROM customers c WHERE NOT EXISTS (SELECT 1 FROM orders o WHERE o.customer_id = c.id);

	SELECT c.name FROM customers c
	LEFT JOIN orders o ON o.customer_id = c.id
	WHERE o.id IS NULL;


	SELECT name FROM customers c
	WHERE NOT EXISTS (SELECT 1 FROM orders o WHERE o.customer_id = c.id AND o.status = 'delivered');


	SELECT oi.* FROM order_items oi WHERE NOT EXISTS (SELECT 1 FROM orders o WHERE o.id = oi.order_id);


	SELECT c.name FROM customers c
	WHERE NOT EXISTS (
	SELECT rp.product FROM required_products rp
	WHERE NOT EXISTS (
	SELECT 1 FROM customer_orders co WHERE co.customer_id = c.id AND co.product = rp.product
	)
	);

	<!--
	     This double- NOT EXISTS pattern reads as: "there is NO required product for which customer c has NO matching order" 
	     — i.e., the customer has ordered EVERY required product. Alice (customer id 1) ordered both Widget and Gadget; 
	     Bob (id 2) is missing Gadget and is correctly excluded.
	-->


#	ANY

	**Before Data:**

	----------------------------------------------------------
	id 	name 		price 		category
	----------------------------------------------------------
	1 	Widget 		9.99 		Hardware
	2 	Gadget 		19.99 		Electronics
	3 	Gizmo 		4.99 		Electronics
	4 	Doohickey 	29.99 		Hardware
	----------------------------------------------------------


	**Example 1 — basic use, > ANY (greater than AT LEAST ONE value — equivalent to being greater than the MINIMUM):**

	SELECT name, price FROM products
	    WHERE price > ANY (SELECT price FROM products WHERE category = 'Electronics');
	    
	+------------+---------+
	| name       | price   |
	+------------+---------+
	| Widget     | 9.99    |
	| Gadget     | 19.99   |
	| Doohickey  | 29.99   |
	+------------+---------+

	<!--
	    Electronics prices are 19.99 and 4.99 . > ANY (19.99, 4.99) means "greater than AT LEAST ONE of these" — true for 
	    anything greater than the smaller value ( 4.99 ); Gizmo itself ( 4.99 ) is excluded since it's not greater than either.
	-->

	**Example 2 — = ANY — functionally equivalent to IN:**

	SELECT name FROM products WHERE price = ANY (SELECT price FROM products WHERE category = 'Hardware');
	SELECT name FROM products WHERE price IN (SELECT price FROM products WHERE category = 'Hardware');

	**Output (both identical):**

	+------------+
	| name       |
	+------------+
	| Widget     |
	| Doohickey  |
	+------------+

	**Example 3 — < ANY (less than AT LEAST ONE value — equivalent to being less than the MAXIMUM):**

	SELECT name, price FROM products WHERE price < ANY (SELECT price FROM products WHERE category = 'Hardware');

	+---------+---------+
	| name    | price   |
	+---------+---------+
	| Widget  | 9.99    |
	| Gadget  | 19.99   |
	| Gizmo   | 4.99    |
	+---------+---------+
	<!--
	    Hardware prices are 9.99 and 29.99 . < ANY (9.99, 29.99) is true for anything less than the LARGER value ( 29.99 ) — 
	    including Widget itself, which is less than 29.99 even though not less than 9.99.
	-->


	**Example 4 — the equivalent, more readable rewrite using MIN/MAX directly (often clearer than ANY, and usually optimizes identically):**

	SELECT name, price FROM products
	    WHERE price > (SELECT MIN(price) FROM products WHERE category = 'Electronics');
	    
	+------------+---------+
	| name       | price   |
	+------------+---------+
	| Widget     | 9.99    |
	| Gadget     | 19.99   |
	| Doohickey  | 29.99   |
	+------------+---------+
	<!--
	    Identical result to Example 1 — > ANY (subquery) is logically equivalent to > (SELECT MIN(...) FROM subquery) , 
	    and many developers find the MIN / MAX rewrite more immediately readable than ANY.
	-->


	**Example 5 — ANY with an empty subquery result — always evaluates to FALSE (a documented edge case worth knowing):**

	SELECT name FROM products WHERE price > ANY (SELECT price FROM products WHERE category = 'Nonexistent');

	**Output is Empty set (0.00 sec)**
	<!--
	    When the subquery returns ZERO rows, > ANY (...) is FALSE for every outer row (there is nothing to be "greater than at least one of")
	     — contrast this with ALL 's opposite behavior on an empty set in Below Topic ALL, Example 5.
	-->


#	ALL

	**ALL compares a value against EVERY result of a subquery, returning TRUE only if the comparison holds for ALL of them.**


	**Example 1 — basic use, > ALL (greater than EVERY value — equivalent to being greater than the MAXIMUM):**

	SELECT name, price FROM products WHERE price > ALL (SELECT price FROM products WHERE category = 'Electronics');

	+------------+---------+
	| name       | price   |
	+------------+---------+
	| Doohickey  | 29.99   |
	+------------+---------+
	<!--
	    Electronics prices are 19.99 and 4.99 . > ALL (19.99, 4.99) requires being greater than BOTH — 
	    only Doohickey ( 29.99 ) qualifies; Widget ( 9.99 ) fails because it's not greater than 19.99.
	-->


	**Example 2 — <> ALL — functionally equivalent to NOT IN (with the SAME NULL-related danger established)**

	SELECT name FROM products WHERE price <> ALL (SELECT price FROM products WHERE category = 'Hardware');

	+---------+
	| name    |
	+---------+
	| Gadget  |
	| Gizmo   |
	+---------+
	<!--
	    Correctly excludes Widget and Doohickey (the Hardware-priced items) — but if the inner subquery could return a NULL price, 
	    this would suffer the exact same silent "always empty" trap as NOT IN — NOT EXISTS remains the safer choice whenever NULLs are a possibility.
	-->

	**Example 3 — the equivalent, more readable rewrite using MAX directly (recap of ANY/MIN parallel):**

	SELECT name, price FROM products WHERE price > (SELECT MAX(price) FROM products WHERE category = 'Electronics');

	+------------+---------+
	| name       | price   |
	+------------+---------+
	| Doohickey  | 29.99   |
	+------------+---------+
	<!-- Identical to Example 1 — > ALL (subquery) is logically equivalent to > (SELECT MAX(...) FROM subquery) . -->


	**Ex 4 — <= ALL (finding the item(s) that are less-than-or-equal to EVERY price in a category — effectively identifying the min):**

	SELECT name, price FROM products WHERE price <= ALL (SELECT price FROM products WHERE category = 'Electronics');

	+---------+---------+
	| name    | price   |
	+---------+---------+
	| Gizmo   | 4.99    |
	+---------+---------+
	<!--
	    Electronics prices are 19.99 and 4.99 . To satisfy <= ALL (...) , a row's price must be <= BOTH values — which means 
	    <= the SMALLER one ( 4.99 ). Only Gizmo (itself 4.99 , one of the Electronics rows) qualifies; Widget ( 9.99 ) fails 
	    because 9.99 is NOT <= 4.99 , even though it IS <= 19.99 — ALL requires satisfying every value in the set, not just one of them.
	-->


	**Ex 5 — ALL with an empty subquery result — always evaluates to TRUE (the exact OPPOSITE edge case from ANY's — counter-intuitive distinction):**

	SELECT name FROM products WHERE price > ALL (SELECT price FROM products WHERE category = 'Nonexistent');

	+------------+
	| name       |
	+------------+
	| Widget     |
	| Gadget     |
	| Gizmo      |
	| Doohickey  |
	+------------+

	<!--
	    When the subquery returns ZERO rows, > ALL (...) is vacuously TRUE for every outer row (there is no counter-example 
	    among zero items to violate the condition) — EVERY product is returned. This ANY-vs-ALL empty-set asymmetry 
	    is one of the most important, non-obvious subquery behaviors to internalize.
	-->


#	Derived Tables
	<!--
	    A derived table is a subquery used in the FROM clause, given an alias, and treated exactly like a real table for the 
	    rest of the query — it materializes an intermediate result set that the outer query can then join, filter, or aggregate further.
	-->


	SELECT c.name, totals.order_count, totals.total_spent
	  FROM customers c
	  JOIN (
	     SELECT customer_id, COUNT(*) AS order_count, SUM(amount) AS total_spent
	     FROM orders GROUP BY customer_id
	  ) totals ON totals.customer_id = c.id;



	SELECT o.* FROM orders o
	  JOIN (
	       SELECT customer_id, MAX(order_date) AS latest_date FROM orders GROUP BY customer_id
	     ) latest
	  ON o.customer_id = latest.customer_id AND o.order_date = latest.latest_date;



	SELECT category_summary.month, category_summary.total
	  FROM (
	     SELECT DATE_FORMAT(order_date, '%Y-%m') AS month, SUM(amount) AS total
	     FROM (SELECT * FROM orders WHERE amount > 50) filtered_orders
	     GROUP BY month
	  ) category_summary
	  WHERE category_summary.total > 100;


	**Example 4 — a derived table MUST have an alias — omitting it is a syntax error (a common beginner mistake):**

	SELECT * FROM (SELECT customer_id, SUM(amount) AS total FROM orders GROUP BY customer_id);

	**Output will be ERROR 1248 (42000): Every derived table must have its own alias**

	SELECT * FROM (SELECT customer_id, SUM(amount) AS total FROM orders GROUP BY customer_id) AS totals;


	**Example 5 — derived table vs. CTE — the SAME query rewritten both ways (previewing cleaner, more readable CTE alternative):**

	SELECT c.name, totals.total_spent
	   FROM customers c
	   JOIN (SELECT customer_id, SUM(amount) AS total_spent FROM orders GROUP BY customer_id) totals
	   ON totals.customer_id = c.id;
	<!--
	    (Identical result achievable via WITH totals AS (...) — which many find more readable when the 
	    derived logic is complex or reused multiple times in one query.)
	-->



#	Common Table Expressions (CTE)
	<!--
	    A CTE, introduced with WITH name AS (subquery) , defines a named, temporary result set that can be referenced 
	    later in the SAME statement — functionally similar to a derived table, but more readable, and able to be referenced 
	    MULTIPLE times without repeating the subquery text.
	-->


	WITH totals AS (
	   SELECT customer_id, SUM(amount) AS total_spent FROM orders GROUP BY customer_id
	)
	SELECT c.name, t.total_spent FROM customers c JOIN totals t ON t.customer_id = c.id;


	WITH order_totals AS (
	   SELECT customer_id, SUM(amount) AS total_spent FROM orders GROUP BY customer_id
	),
	high_value_customers AS (
	   SELECT customer_id FROM order_totals WHERE total_spent > 300
	)
	SELECT c.name FROM customers c JOIN high_value_customers h ON h.customer_id = c.id;


	**A CTE referenced MULTIPLE times in the same query (avoiding writing the same subquery text twice):**

	WITH order_totals AS (
	   SELECT customer_id, SUM(amount) AS total_spent FROM orders GROUP BY customer_id
	)
	SELECT
	  (SELECT AVG(total_spent) FROM order_totals) AS avg_spent,
	  (SELECT MAX(total_spent) FROM order_totals) AS max_spent,
	  (SELECT COUNT(*) FROM order_totals WHERE total_spent > 300) AS high_spenders;
	  
	  
	**Example 4 — a CTE used to simplify a deeply nested query (direct readability improvement over 3-level nested subquery):**

	WITH dept_avg AS (
	   SELECT e2.department, AVG(o2.amount) AS avg_order
	     FROM orders o2 JOIN employees e2 ON e2.id = o2.customer_id
	     GROUP BY e2.department
	)
	SELECT e.name FROM employees e
	  JOIN orders o ON o.customer_id = e.id
	  JOIN dept_avg d ON d.department = e.department
	  WHERE o.amount > d.avg_order;
	  

	**EX 5 — CTE used inside an UPDATE via a JOIN (CTEs work in DML statements too, not just SELECT):**

	WITH order_totals AS (
	   SELECT customer_id, SUM(amount) AS total_spent FROM orders GROUP BY customer_id
	)
	UPDATE customers c
	   JOIN order_totals t ON t.customer_id = c.id
	   SET c.name = CONCAT(c.name, ' (VIP)')
	   WHERE t.total_spent > 400;
	   SELECT * FROM customers;
	   
	   
#	Recursive CTE
	<!--
	    A recursive CTE ( WITH RECURSIVE ) repeatedly executes a query against its OWN growing result set — the standard MySQL 8.0+ 
	    solution for hierarchical/graph data (org charts, category trees, bill-of-materials) that SELF JOIN could only handle for a FIXED number of levels.
	-->

	**Before Data ( table: employees , hierarchical):**

	--------------------------------------------
	id 	name 		manager_id
	--------------------------------------------
	1 	Alice 		[NULL]
	2 	Bob 		1
	3 	Carol 		1
	4 	Dave 		2
	5 	Eve 		4
	--------------------------------------------

	**Example 1 — basic recursive CTE, walking the FULL management chain to arbitrary depth (solving the exact limitation flagged):**

	WITH RECURSIVE org_chart AS (
	   -- anchor member: the top of the hierarchy
	   SELECT id, name, manager_id, 1 AS level
	   FROM employees WHERE manager_id IS NULL
	   
	   UNION ALL
	   
	   -- recursive member: join back to the CTE itself
	   SELECT e.id, e.name, e.manager_id, oc.level + 1
	   FROM employees e
	   JOIN org_chart oc ON e.manager_id = oc.id
	)
	SELECT id, name, level FROM org_chart ORDER BY level, id;


	+----+---------+---------+
	| id | name    | level   |
	+----+---------+---------+
	| 1  | Alice   | 1       |
	| 2  | Bob     | 2       |
	| 3  | Carol   | 2       |
	| 4  | Dave    | 3       |
	| 5  | Eve     | 4       |
	+----+---------+---------+

	<!--
	    Unlike the two fixed self-joins (which could only resolve exactly two levels — manager and grandmanager), this recursive CTE 
	    correctly resolves ALL FOUR levels down to Eve, and would work identically for a hierarchy 20 levels deep with no additional query changes.
	-->


	**Recursive CTE building a readable INDENTED hierarchy display combining recursion with string functions, recap of SPACE-based indentation):**
		

	WITH RECURSIVE org_chart AS (
	   SELECT id, name, manager_id, 0 AS depth
	   FROM employees WHERE manager_id IS NULL
	   
	   UNION ALL
	   
	   SELECT e.id, e.name, e.manager_id, oc.depth + 1
	   FROM employees e JOIN org_chart oc ON e.manager_id = oc.id
	)
	SELECT CONCAT(SPACE(depth * 4), name) AS org_tree FROM org_chart ORDER BY depth, id;


	+------------------------+
	| org_tree               |
	+------------------------+
	| Alice                  |
	|    Bob                 |
	|    Carol               |
	|       Dave             |
	|          Eve           |
	+------------------------+


	**Example 3 — recursive CTE generating a NUMBER SEQUENCE (a common non-hierarchical use — no source table needed at all):**

	WITH RECURSIVE numbers AS (
	   SELECT 1 AS n
	   
	   UNION ALL
	   
	   SELECT n + 1 FROM numbers WHERE n < 10
	)
	SELECT n FROM numbers;

	+----+
	| n  |
	+----+
	| 1  |
	| 2  |
	| 3  |
	| 4  |
	| 5  |
	| 6  |
	| 7  |
	| 8  |
	| 9  |
	| 10 |
	+----+
	<!--
	    Starting from the anchor n = 1 , each recursive step adds 1 until the WHERE n < 10 condition in the recursive member stops 
	    producing new rows — a classic technique for generating a date range, sequence, or calendar scaffold without a physical numbers table.
	-->


	**Recursive CTE computing the TOTAL cost of a bill-of-materials (BOM) tree — summing quantities across multiple levels of sub-components:**

	**Before Data ( table: components ):**

	------------------------------------------------------------------
	part_id 	parent_id 	name 		qty_per_parent
	------------------------------------------------------------------
	1 		[NULL] 		Bicycle 	1
	2 		1 		Frame 		1
	3 		1 		Wheel 		2
	4 		3 		Spoke 		20
	------------------------------------------------------------------


	WITH RECURSIVE bom AS (
	   SELECT part_id, parent_id, name, qty_per_parent, CAST(qty_per_parent AS DECIMAL(10,2)) AS total_qty
	   FROM components WHERE parent_id = 1
	   
	   UNION ALL
	   
	   SELECT c.part_id, c.parent_id, c.name, c.qty_per_parent, bom.total_qty * c.qty_per_parent
	   FROM components c JOIN bom ON c.parent_id = bom.part_id
	)
	SELECT name, total_qty FROM bom;


	+---------+--------------+
	| name    | total_qty    |
	+---------+--------------+
	| Frame   |      1.00    | 
	| Wheel   |      2.00    |
	| Spoke   |     40.00    |
	+---------+--------------+
	<!--
	    A Bicycle needs 1 Frame, 2 Wheels, and — because each Wheel needs 20 Spokes and there are 2 Wheels — 2 × 20 = 40 
	    Spokes total; the recursive CTE correctly propagates the multiplied quantity down through each level.
	-->


	**Guarding against INFINITE recursion (a cyclic data error, and MySQL's built-in safety limit):**

	**Before Data ( table: employees , with an accidental CYCLE — Bob incorrectly set as his own manager's manager):**

	----------------------------------------
	id 	name 		manager_id
	----------------------------------------
	1 	Alice 		2
	2 	Bob 		1
	----------------------------------------


	WITH RECURSIVE org_chart AS (
	   SELECT id, name, manager_id, 1 AS level FROM employees WHERE id = 1
	   
	   UNION ALL
	   
	   SELECT e.id, e.name, e.manager_id, oc.level + 1
	       FROM employees e JOIN org_chart oc ON e.manager_id = oc.id
	)
	SELECT * FROM org_chart;


	**Output will be ERROR 3636 (HY000): Recursive query aborted after 1001 iterations. Try increasing @@cte_max_recursion_depth to a larger value**

	<!--
	    MySQL's cte_max_recursion_depth (default 1000) protects against exactly this kind of accidental infinite loop from cyclic data — 
	    the fix is correcting the underlying data integrity issue (Alice and Bob cannot legitimately be each other's manager), not simply raising the limit.
	-->



# WINDOW FUNCTIONS

	**PREVIOUS DATA**

	select * from Employee e;

	----------------------------------------------------------------------------------------
	employee_id	employee_name	manager_id	department_id	salary		age
	----------------------------------------------------------------------------------------
	101		John		[NULL]		1		90000.00	40
	102		Alice		101		1		75000.00	32
	103		Bob		101		1		70000.00	30
	104		David		101		2		65000.00	35
	105		Emma		104		2		60000.00	28
	106		Mike	 	[NULL]		3		85000.00	38
	107		Sophia		106		3		72000.00	31
	108		Daniel		106		3		68000.00	29
	109		Olivia		101		4		55000.00	26
	110		James		101		1		50000.00	24
	111		Robert		[NULL]		5		80000.00	42
	112		Grace		[NULL]		[NULL]		45000.00	25
	113		Abhi		101		1		90000.00	35
	114		Anil		101		3		85000.00	34
	----------------------------------------------------------------------------------------




#	ROW_NUMBER, RANK, DENSE_RANK

	SELECT 
	   e.employee_name as EMP, e.department_id DID, e.salary as SAL,
	   ROW_NUMBER() OVER ( ORDER BY salary DESC ) RNO_SAL,
	   ROW_NUMBER() OVER ( PARTITION BY department_id ORDER BY salary DESC ) RNO_P_SAL,
	   RANK() OVER ( ORDER BY Salary DESC) AS R_SAL,
	   RANK() OVER ( PARTITION BY department_id ORDER BY Salary DESC) AS R_P_SAL,
	   DENSE_RANK() OVER ( ORDER BY Salary DESC ) AS DR_SAL,
	   DENSE_RANK() OVER ( PARTITION BY department_id ORDER BY Salary DESC ) AS DR_P_SAL,
	   RANK() OVER w AS R_W,
	   DENSE_RANK() OVER w AS D_W

	FROM Employee e 
	WINDOW w AS (
	    PARTITION BY department_id
	    ORDER BY salary DESC
	)
	ORDER BY salary DESC;
		
		
	**OUTPUT will be**

	-----------------------------------------------------------------------------------------------------------------------------------------------------------
	EMP		DID		SAL		RNO_S		RNo_PS		R_S		R_P_S		DR_S		DR_P_S		R_W	D_W
	-----------------------------------------------------------------------------------------------------------------------------------------------------------
	John		1		90000.00	1		1		1		1		1		1		1	1
	Abhi		1		90000.00	2		2		1		1		1		1		1	1
	Mike		3		85000.00	3		1		3		1		2		1		1	1
	Anil		3		85000.00	4		2		3		1		2		1		1	1
	Robert		5		80000.00	5		1		5		1		3		1		1	1
	Alice		1		75000.00	6		3		6		3		4		2		3	2
	Sophia		3		72000.00	7		3		7		3		5		2		3	2
	Bob		1		70000.00	8		4		8		4		6		3		4	3
	Daniel		3		68000.00	9		4		9		4		7		3		4	3
	David		2		65000.00	10		1		10		1		8		1		1	1
	Emma		2		60000.00	11		2		11		2		9		2		2	2
	Olivia		4		55000.00	12		1		12		1		10		1		1	1
	James		1		50000.00	13		5		13		5		11		4		5	4
	Grace		[NULL]		45000.00	14		1		14		1		12		1		1	1
	-----------------------------------------------------------------------------------------------------------------------------------------------------------



#	LEAD, LAG

	SELECT 
	   ENAME, IFNULL(DID, '***') DID, IFNULL(SAL, '***') SAL,
	   IFNULL(LEAD_SAL, '***') LdS,
	   IFNULL(LEAD_P_SAL, '***') LdPS,
	   IFNULL(LEAD_OCCURANCE_SAL, '***') LdOS,
	   IFNULL(LEAD_DEFAULT_SAL, '***') LdDS,
	   IFNULL(LAG_SAL, '***') L_S,
	   IFNULL(LAG_P_SAL, '***') L_P_S,
	   IFNULL(LAG_OCCURANCE_SAL, '***') L_O_S,
	   IFNULL(LAG_DEFAULT_SAL, '***') L_D_S,
	   grp1 AS gr1, grp2 AS gr2

	FROM (
	      SELECT 
	      e.employee_name as ENAME, e.department_id DID, e.salary as SAL,
	      LEAD(salary) OVER(ORDER BY salary DESC) AS LEAD_SAL,
	      LEAD(salary) OVER( PARTITION BY department_id ORDER BY salary DESC) AS LEAD_P_SAL,
	      LEAD(salary, 3) OVER(ORDER BY salary DESC) AS LEAD_OCCURANCE_SAL,
	      LEAD(salary,2, -1) OVER(ORDER BY salary DESC) AS LEAD_DEFAULT_SAL,

	      LAG(salary) OVER(ORDER BY salary DESC) AS LAG_SAL,
	      LAG(salary) OVER(PARTITION BY department_id ORDER BY salary DESC) AS LAG_P_SAL,
	      LAG(salary, 3) OVER(ORDER BY salary DESC) AS LAG_OCCURANCE_SAL,
	      LAG(salary,2, -1) OVER(ORDER BY salary DESC) AS LAG_DEFAULT_SAL,

	      -- NTILE is divide the rows into groups based on number which will tell how many groups.
	      NTILE(4) OVER(ORDER BY salary DESC) AS grp1,
	      NTILE(7) OVER( ORDER BY salary DESC) AS grp2

	      FROM Employee e
	      ORDER BY salary DESC
	) E;



	**OUTPUT will be**

	---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
	ENAME		DID	SAL		LdS		LdPS		LdOS		LdDS		L_S		L_P_S		L_O_S		L_D_S		gr1	gr2
	---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
	John		1	90000.00	90000.00	90000.00	85000.00	85000.00	***		***		***		-1.00		1	1
	Abhi		1	90000.00	85000.00	75000.00	80000.00	85000.00	90000.00	90000.00	***		-1.00		1	1
	Mike		3	85000.00	85000.00	85000.00	75000.00	80000.00	90000.00	***		***		90000.00	1	2
	Anil		3	85000.00	80000.00	72000.00	72000.00	75000.00	85000.00	85000.00	90000.00	90000.00	1	2
	Robert		5	80000.00	75000.00	***		70000.00	72000.00	85000.00	***		90000.00	85000.00	2	3	
	Alice		1	75000.00	72000.00	70000.00	68000.00	70000.00	80000.00	90000.00	85000.00	85000.00	2	3
	Sophia		3	72000.00	70000.00	68000.00	65000.00	68000.00	75000.00	85000.00	85000.00	80000.00	2	4
	Bob		1	70000.00	68000.00	50000.00	60000.00	65000.00	72000.00	75000.00	80000.00	75000.00	2	4
	Daniel		3	68000.00	65000.00	***		55000.00	60000.00	70000.00	72000.00	75000.00	72000.00	3	5
	David		2	65000.00	60000.00	60000.00	50000.00	55000.00	68000.00	***		72000.00	70000.00	3	5
	Emma		2	60000.00	55000.00	***		45000.00	50000.00	65000.00	65000.00	70000.00	68000.00	3	6
	Olivia		4	55000.00	50000.00	***		***		45000.00	60000.00	***		68000.00	65000.00	4	6
	James		1	50000.00	45000.00	***		***		-1.00		55000.00	70000.00	65000.00	60000.00	4	7
	Grace		***	45000.00	***		***		***		-1.00		50000.00	***		60000.00	55000.00	4	7
	---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------



#	FIRST_VALUE, LAST_VALUE

	SELECT 
	   ENAME, IFNULL(DID, '***') DID, IFNULL(SAL, '***') SAL,
	   IFNULL(fst_sal, '***') FST_S,
	   IFNULL(LOW_SAL_EMP, '***') LOW_S,
	   IFNULL(fst_p_sal, '***') F_P_S,
	   IFNULL(L_VAL, '***') L_VAL,
	   IFNULL(L_VAL_PART, '***') L_V_P,
	   IFNULL(L_V_ASC, '***') L_V_A,
	   IFNULL(L_V_DESC, '***') L_V_D

	FROM (
	      SELECT 
	      e.employee_name as ENAME, e.department_id DID, e.salary as SAL,
	      -- FIRST_VALUE() Returns the first value in the ordered window.

	      FIRST_VALUE(employee_name) OVER( ORDER BY salary DESC ) fst_sal,
	      FIRST_VALUE(employee_name) OVER( ORDER BY salary ASC ) AS LOW_SAL_EMP,
	      FIRST_VALUE(employee_name) OVER( PARTITION BY department_id ORDER BY salary DESC ) fst_p_sal,

	      LAST_VALUE(employee_name) OVER( ORDER BY salary ASC ) AS L_VAL, 
	      LAST_VALUE(employee_name) OVER( PARTITION BY department_id ORDER BY salary ASC) AS L_VAL_PART,
	      LAST_VALUE(employee_name) OVER( ORDER BY salary ASC ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING) AS L_V_ASC,
	      LAST_VALUE(employee_name) OVER( ORDER BY salary DESC ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING) AS L_V_DESC

	      FROM Employee e
	      ORDER BY salary DESC
	) E;


	**OUTPUT will be**

	------------------------------------------------------------------------------------------------------------------------------------------------
	ENAME		DID	SAL		FST_S		LOW_S		F_P_S		L_VAL		L_V_P		L_V_A		L_V_D
	------------------------------------------------------------------------------------------------------------------------------------------------
	John		1	90000.00	John		Grace		John		Abhi		Abhi		Abhi		Grace
	Abhi		1	90000.00	John		Grace		John		Abhi		Abhi		Abhi		Grace
	Mike		3	85000.00	John		Grace		Mike		Anil		Anil		Abhi		Grace
	Anil		3	85000.00	John		Grace		Mike		Anil		Anil		Abhi		Grace
	Robert		5	80000.00	John		Grace		Robert		Robert		Robert		Abhi		Grace
	Alice		1	75000.00	John		Grace		John		Alice		Alice		Abhi		Grace
	Sophia		3	72000.00	John		Grace		Mike		Sophia		Sophia		Abhi		Grace
	Bob		1	70000.00	John		Grace		John		Bob		Bob		Abhi		Grace
	Daniel		3	68000.00	John		Grace		Mike		Daniel		Daniel		Abhi		Grace
	David		2	65000.00	John		Grace		David		David		David		Abhi		Grace
	Emma		2	60000.00	John		Grace		David		Emma		Emma		Abhi		Grace
	Olivia		4	55000.00	John		Grace		Olivia		Olivia		Olivia		Abhi		Grace
	James		1	50000.00	John		Grace		John		James		James		Abhi		Grace
	Grace		***	45000.00	John		Grace		Grace		Grace		Grace		Abhi		Grace
	------------------------------------------------------------------------------------------------------------------------------------------------



#	LAST_VALUE few more scenarios

	SELECT 
	  ENAME, IFNULL(DID, '***') DID, IFNULL(SAL, '***') SAL,
	  IFNULL(L_V_UP_CR, '***') L_V_UP_CR,
	  IFNULL(L_V_2P_UF, '***') L_V_2P_UF,
	  IFNULL(L_V_2P_CR, '***') L_V_2P_CR,
	  IFNULL(L_V_2P_CR_P, '***') L_V_2P_CR_P,
	  IFNULL(L_V_CP_CR, '***') L_V_CP_CR,
	  IFNULL(L_V_3P_2F, '***') L_V_3P_2F,
	  IFNULL(L_V_CR_4F, '***') L_V_CR_4F,
	  IFNULL(L_V_CR_UF, '***') L_V_CR_UF

	FROM (
	    SELECT 
	    e.employee_name as ENAME, e.department_id DID, e.salary as SAL,
	    LAST_VALUE(employee_name) OVER( ORDER BY salary DESC ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW) AS L_V_UP_CR,
	    LAST_VALUE(employee_name) OVER( ORDER BY salary DESC ROWS BETWEEN 2 PRECEDING AND UNBOUNDED FOLLOWING) AS L_V_2P_UF,
	    LAST_VALUE(employee_name) OVER( ORDER BY salary DESC ROWS BETWEEN 2 PRECEDING AND CURRENT ROW) AS L_V_2P_CR,
	    LAST_VALUE(employee_name) OVER( PARTITION BY department_id ORDER BY salary DESC ROWS BETWEEN 2 PRECEDING AND CURRENT ROW) AS L_V_2P_CR_P,
	    LAST_VALUE(employee_name) OVER( ORDER BY salary DESC ROWS BETWEEN CURRENT ROW AND CURRENT ROW) AS L_V_CP_CR,
	    LAST_VALUE(employee_name) OVER( ORDER BY salary DESC ROWS BETWEEN 3 PRECEDING AND 2 FOLLOWING) AS L_V_3P_2F,
	    LAST_VALUE(employee_name) OVER( ORDER BY salary DESC ROWS BETWEEN CURRENT ROW AND 4 FOLLOWING) AS L_V_CR_4F,
	    LAST_VALUE(employee_name) OVER( ORDER BY salary DESC ROWS BETWEEN CURRENT ROW AND UNBOUNDED FOLLOWING) AS L_V_CR_UF
		
	    FROM Employee e
	    ORDER BY salary DESC
	) E;


	**OUTPUT will be**

	---------------------------------------------------------------------------------------------------------------------------------------------------------------
	ENAME		DID	SAL		L_V_UP_CR	L_V_2P_UF	L_V_2P_CR	L_V_2P_CR_P	L_V_CP_CR	L_V_3P_2F	L_V_CR_4F	L_V_CR_UF
	---------------------------------------------------------------------------------------------------------------------------------------------------------------
	John		1	90000.00	John		Grace		John		John		John		Mike		Robert		Grace
	Abhi		1	90000.00	Abhi		Grace		Abhi		Abhi		Abhi		Anil		Alice		Grace
	Mike		3	85000.00	Mike		Grace		Mike		Mike		Mike		Robert		Sophia		Grace
	Anil		3	85000.00	Anil		Grace		Anil		Anil		Anil		Alice		Bob		Grace
	Robert		5	80000.00	Robert		Grace		Robert		Robert		Robert		Sophia		Daniel		Grace
	Alice		1	75000.00	Alice		Grace		Alice		Alice		Alice		Bob		David		Grace
	Sophia		3	72000.00	Sophia		Grace		Sophia		Sophia		Sophia		Daniel		Emma		Grace
	Bob		1	70000.00	Bob		Grace		Bob		Bob		Bob		David		Olivia		Grace
	Daniel		3	68000.00	Daniel		Grace		Daniel		Daniel		Daniel		Emma		James		Grace
	David		2	65000.00	David		Grace		David		David		David		Olivia		Grace		Grace
	Emma		2	60000.00	Emma		Grace		Emma		Emma		Emma		James		Grace		Grace
	Olivia		4	55000.00	Olivia		Grace		Olivia		Olivia		Olivia		Grace		Grace		Grace
	James		1	50000.00	James		Grace		James		James		James		Grace		Grace		Grace
	Grace		***	45000.00	Grace		Grace		Grace		Grace		Grace		Grace		Grace		Grace
	---------------------------------------------------------------------------------------------------------------------------------------------------------------


#	AVG, COUNT, SUM

	SELECT 
	   ENAME, IFNULL(DID, '***') DID, IFNULL(SAL, '***') SAL,
	   IFNULL(AVG_P, '***') AVG_P,
	   IFNULL(AVG_P_O, '***') A_P_O,
	   IFNULL(AVG_UP_UF, '***') A_UPUF,
	   IFNULL(COUNT_P, '***') C_P,
	   IFNULL(COUNT_P_O, '***') C_P_O,
	   IFNULL(COUNT_UP_UF, '***') C_UPUF,
	   IFNULL(SUM_P, '***') S_P,
	   IFNULL(SUM_P_O, '***') S_P_O,
	   IFNULL(SUM_UP_UF, '***') S_UPUF

	FROM (
	      SELECT 
	      e.employee_name as ENAME, e.department_id DID, e.salary as SAL,
	      -- ABOVE SAME LOGICS OF LAST_VALUE
	      AVG(salary) OVER( PARTITION BY department_id) AS AVG_P,
	      AVG(salary) OVER( PARTITION BY department_id ORDER BY salary DESC) AS AVG_P_O,
	      AVG(salary) OVER( ORDER BY salary DESC ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING) AS AVG_UP_UF,

	      COUNT(salary) OVER( PARTITION BY department_id) AS COUNT_P,
	      COUNT(salary) OVER( PARTITION BY department_id ORDER BY salary DESC) AS COUNT_P_O,
	      COUNT(salary) OVER( ORDER BY salary DESC ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING) AS COUNT_UP_UF,

	      SUM(salary) OVER( PARTITION BY department_id) AS SUM_P,
	      SUM(salary) OVER( PARTITION BY department_id ORDER BY salary DESC) AS SUM_P_O,
	      SUM(salary) OVER( ORDER BY salary DESC ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING) AS SUM_UP_UF
		
	      FROM Employee e
	      ORDER BY salary DESC
	) E;



	**OUTPUT will be**

	-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
	ENAME		DID	SAL		AVG_P		A_P_O		A_UPUF		C_P		C_P_O		C_UPUF		S_P		S_P_O		S_UPUF
	-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
	John		1	90000.00	75000.000000	90000.000000	70714.285714	5		2		14		375000.00	180000.00	990000.00
	Abhi		1	90000.00	75000.000000	90000.000000	70714.285714	5		2		14		375000.00	180000.00	990000.00
	Mike		3	85000.00	77500.000000	85000.000000	70714.285714	4		2		14		310000.00	170000.00	990000.00
	Anil		3	85000.00	77500.000000	85000.000000	70714.285714	4		2		14		310000.00	170000.00	990000.00
	Robert		5	80000.00	80000.000000	80000.000000	70714.285714	1		1		14		80000.00	80000.00	990000.00
	Alice		1	75000.00	75000.000000	85000.000000	70714.285714	5		3		14		375000.00	255000.00	990000.00
	Sophia		3	72000.00	77500.000000	80666.666667	70714.285714	4		3		14		310000.00	242000.00	990000.00
	Bob		1	70000.00	75000.000000	81250.000000	70714.285714	5		4		14		375000.00	325000.00	990000.00
	Daniel		3	68000.00	77500.000000	77500.000000	70714.285714	4		4		14		310000.00	310000.00	990000.00
	David		2	65000.00	62500.000000	65000.000000	70714.285714	2		1		14		125000.00	65000.00	990000.00
	Emma		2	60000.00	62500.000000	62500.000000	70714.285714	2		2		14		125000.00	125000.00	990000.00
	Olivia		4	55000.00	55000.000000	55000.000000	70714.285714	1		1		14		55000.00	55000.00	990000.00
	James		1	50000.00	75000.000000	75000.000000	70714.285714	5		5		14		375000.00	375000.00	990000.00
	Grace		***	45000.00	45000.000000	45000.000000	70714.285714	1		1		14		45000.00	45000.00	990000.00
	--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------


#	MAX, MIN, NTH_VALUE

	SELECT 
	   ENAME, IFNULL(DID, '***') DID, IFNULL(SAL, '***') SAL,
	   IFNULL(MAX_P, '***') X_P,
	   IFNULL(MAX_P_O, '***') X_P_O,
	   IFNULL(MAX_UP_UF, '***') X_UPUF,
	   IFNULL(MIN_P, '***') MIN_P,
	   IFNULL(MIN_P_O, '***') MN_P_O,
	   IFNULL(MIN_UP_UF, '***') MN_UPF,
	   IFNULL(1st_high, '***') fst_s,
	   IFNULL(3rd_high, '***') thrd_s,
	   IFNULL(9th_high, '***') ninth_s

	FROM (
	      SELECT 
	      e.employee_name as ENAME, e.department_id DID, e.salary as SAL,
	      -- ABOVE SAME LOGICS OF LAST_VALUE
	      MAX(salary) OVER( PARTITION BY department_id) AS MAX_P,
	      MAX(salary) OVER( PARTITION BY department_id ORDER BY salary DESC) AS MAX_P_O,
	      MAX(salary) OVER( ORDER BY salary DESC ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING) AS MAX_UP_UF,

	      MIN(salary) OVER( PARTITION BY department_id) AS MIN_P,
	      MIN(salary) OVER( PARTITION BY department_id ORDER BY salary DESC) AS MIN_P_O,
	      MIN(salary) OVER( ORDER BY salary DESC ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING) AS MIN_UP_UF,

	      -- NTH_VALUE() : Returns the Nth value from the current window frame. 
	      -- NTH_VALUE(column, 1 or 2 or 3 etc) → First value, Second value, Third value etc

	      NTH_VALUE(salary,1) OVER( ORDER BY salary DESC ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING) AS 1st_high,
	      NTH_VALUE(salary,3) OVER( ORDER BY salary DESC ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING) AS 3rd_high,
	      NTH_VALUE(salary,9) OVER( ORDER BY salary DESC ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING) AS 9th_high
		
	      FROM Employee e
	      ORDER BY salary DESC
	) E;


	**OUTPUT will be**

	--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
	ENAME		DID	SAL		X_P		X_P_O		X_UPUF		MIN_P		MN_P_O		MN_UPF		fst_s		thrd_s		ninth_s
	--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
	John		1	90000.00	90000.00	90000.00	90000.00	50000.00	90000.00	45000.00	90000.00	85000.00	68000.00
	Abhi		1	90000.00	90000.00	90000.00	90000.00	50000.00	90000.00	45000.00	90000.00	85000.00	68000.00
	Mike		3	85000.00	85000.00	85000.00	90000.00	68000.00	85000.00	45000.00	90000.00	85000.00	68000.00
	Anil		3	85000.00	85000.00	85000.00	90000.00	68000.00	85000.00	45000.00	90000.00	85000.00	68000.00
	Robert		5	80000.00	80000.00	80000.00	90000.00	80000.00	80000.00	45000.00	90000.00	85000.00	68000.00
	Alice		1	75000.00	90000.00	90000.00	90000.00	50000.00	75000.00	45000.00	90000.00	85000.00	68000.00
	Sophia		3	72000.00	85000.00	85000.00	90000.00	68000.00	72000.00	45000.00	90000.00	85000.00	68000.00
	Bob		1	70000.00	90000.00	90000.00	90000.00	50000.00	70000.00	45000.00	90000.00	85000.00	68000.00
	Daniel		3	68000.00	85000.00	85000.00	90000.00	68000.00	68000.00	45000.00	90000.00	85000.00	68000.00
	David		2	65000.00	65000.00	65000.00	90000.00	60000.00	65000.00	45000.00	90000.00	85000.00	68000.00
	Emma		2	60000.00	65000.00	65000.00	90000.00	60000.00	60000.00	45000.00	90000.00	85000.00	68000.00
	Olivia		4	55000.00	55000.00	55000.00	90000.00	55000.00	55000.00	45000.00	90000.00	85000.00	68000.00
	James		1	50000.00	90000.00	90000.00	90000.00	50000.00	50000.00	45000.00	90000.00	85000.00	68000.00
	Grace		***	45000.00	45000.00	45000.00	90000.00	45000.00	45000.00	45000.00	90000.00	85000.00	68000.00
	--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------


#	PERCENT_RANK, CUME_DIST

	SELECT 
	   ENAME, IFNULL(DID, '***') DID, IFNULL(SAL, '***') SAL,
	   IFNULL(RankNo, '***') RankNo,
	   IFNULL(PercentRank_NO_OVER, '***') PR_N_O,
	   IFNULL(PR_P, '***') PR_P,
	   IFNULL(PR_O, '***') PR_O,
	   IFNULL(PR_P_O, '***') PR_P_O,
	   IFNULL(CD_ASC, '***') CD_A,
	   IFNULL(CD_DESC, '***') CD_D
	FROM (
	      SELECT 
	      e.employee_name as ENAME, e.department_id DID, e.salary as SAL,
	      -- PERCENT_RANK() : Returns the relative rank of a row between 0 and 1.

	      RANK() OVER(ORDER BY salary DESC) AS RankNo,
	      PERCENT_RANK() OVER() AS PercentRank_NO_OVER,
	      PERCENT_RANK() OVER(PARTITION BY department_id) AS PR_P,
	      PERCENT_RANK() OVER(ORDER BY salary DESC) AS PR_O,
	      PERCENT_RANK() OVER(PARTITION BY department_id ORDER BY salary DESC) AS PR_P_O,

	      -- CUME_DIST() : Returns the cumulative distribution.
	      CUME_DIST() OVER( ORDER BY salary ASC ) CD_ASC,
	      CUME_DIST() OVER( ORDER BY salary DESC ) CD_DESC
		
	      FROM Employee e
	      ORDER BY salary DESC
	) E;

	**OUTPUT will be**

	-----------------------------------------------------------------------------------------------------------------------------------------------------------------------
	ENAME		DID	SAL		RankNo	PR_N_O		PR_P	PR_O			PR_P_O			CD_A			CD_D
	-----------------------------------------------------------------------------------------------------------------------------------------------------------------------
	John		1	90000.00	1	0		0	0			0			1			0.14285714285714285
	Abhi		1	90000.00	1	0		0	0			0			1			0.14285714285714285
	Mike		3	85000.00	3	0		0	0.15384615384615385	0			0.8571428571428571	0.2857142857142857
	Anil		3	85000.00	3	0		0	0.15384615384615385	0			0.8571428571428571	0.2857142857142857
	Robert		5	80000.00	5	0		0	0.3076923076923077	0			0.7142857142857143	0.35714285714285715
	Alice		1	75000.00	6	0		0	0.38461538461538464	0.5			0.6428571428571429	0.42857142857142855
	Sophia		3	72000.00	7	0		0	0.46153846153846156	0.6666666666666666	0.5714285714285714	0.5
	Bob		1	70000.00	8	0		0	0.5384615384615384	0.75			0.5			0.5714285714285714
	Daniel		3	68000.00	9	0		0	0.6153846153846154	1			0.42857142857142855	0.6428571428571429
	David		2	65000.00	10	0		0	0.6923076923076923	0			0.35714285714285715	0.7142857142857143
	Emma		2	60000.00	11	0		0	0.7692307692307693	1			0.2857142857142857	0.7857142857142857
	Olivia		4	55000.00	12	0		0	0.8461538461538461	0			0.21428571428571427	0.8571428571428571
	James		1	50000.00	13	0		0	0.9230769230769231	1			0.14285714285714285	0.9285714285714286
	Grace		***	45000.00	14	0		0	1			0			0.07142857142857142	1
	------------------------------------------------------------------------------------------------------------------------------------------------------------------------


#	**FULL QUERY IS BELOW**

	SELECT e.employee_name as ENAME, e.department_id DID, e.salary as SAL,
	   ROW_NUMBER() OVER ( ORDER BY salary DESC ) RNO_SAL,
	   ROW_NUMBER() OVER ( PARTITION BY department_id ORDER BY salary DESC ) RNO_PART_SAL,
	   RANK() OVER ( ORDER BY Salary DESC) AS Rank_SAL,
	   RANK() OVER ( PARTITION BY department_id ORDER BY Salary DESC) AS Rank_PART_SAL,
	   DENSE_RANK() OVER ( ORDER BY Salary DESC ) AS DENSERank_SAL,
	   DENSE_RANK() OVER ( PARTITION BY department_id ORDER BY Salary DESC ) AS DenseR_PART_SAL,
	   LEAD(salary) OVER(ORDER BY salary DESC) AS LEAD_SAL,
	   LEAD(salary) OVER( PARTITION BY department_id ORDER BY salary DESC) AS LEAD_P_SAL,
	   LEAD(salary, 3) OVER(ORDER BY salary DESC) AS LEAD_OCCURANCE_SAL,
	   LEAD(salary,2, -1) OVER(ORDER BY salary DESC) AS LEAD_DEFAULT_SAL,
	   LAG(salary) OVER(ORDER BY salary DESC) AS LAG_SAL,
	   LAG(salary) OVER( PARTITION BY department_id ORDER BY salary DESC) AS LAG_P_SAL,
	   LAG(salary, 3) OVER(ORDER BY salary DESC) AS LAG_OCCURANCE_SAL,
	   LAG(salary,2, -1) OVER(ORDER BY salary DESC) AS LAG_DEFAULT_SAL,
	   
	   -- NTILE is divide the rows into groups based on number which will tell how many groups.
	   NTILE(4) OVER(ORDER BY salary DESC) AS grp1,
	   NTILE(7) OVER( ORDER BY salary DESC) AS grp2,
	   
	   -- FIRST_VALUE() Returns the first value in the ordered window.
	   FIRST_VALUE(employee_name) OVER( ORDER BY salary DESC ) fst_sal,
	   FIRST_VALUE(employee_name) OVER( ORDER BY salary ASC ) AS LOW_SAL_EMP,
	   FIRST_VALUE(employee_name) OVER( PARTITION BY department_id ORDER BY salary DESC ) fst_p_sal,
	   
	   LAST_VALUE(employee_name) OVER( ORDER BY salary ASC ) AS L_VAL, 
	   LAST_VALUE(employee_name) OVER( PARTITION BY department_id ORDER BY salary ASC) AS L_VAL_PART,
	   LAST_VALUE(employee_name) OVER( ORDER BY salary ASC ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING) AS L_V_ASC,
	   LAST_VALUE(employee_name) OVER( ORDER BY salary DESC ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING) AS L_V_DESC,
	   LAST_VALUE(employee_name) OVER( ORDER BY salary DESC ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW) AS L_V_UP_CR,
	   LAST_VALUE(employee_name) OVER( ORDER BY salary DESC ROWS BETWEEN 2 PRECEDING AND UNBOUNDED FOLLOWING) AS L_V_2P_UF,
	   LAST_VALUE(employee_name) OVER( ORDER BY salary DESC ROWS BETWEEN 2 PRECEDING AND CURRENT ROW) AS L_V_2P_CR,
	   LAST_VALUE(employee_name) OVER( PARTITION BY department_id ORDER BY salary DESC ROWS BETWEEN 2 PRECEDING AND CURRENT ROW) AS L_V_2P_CR_PART,
	   LAST_VALUE(employee_name) OVER( ORDER BY salary DESC ROWS BETWEEN CURRENT ROW AND CURRENT ROW) AS L_V_CP_CR,
	   LAST_VALUE(employee_name) OVER( ORDER BY salary DESC ROWS BETWEEN 3 PRECEDING AND 2 FOLLOWING) AS L_V_3P_2F,
	   LAST_VALUE(employee_name) OVER( ORDER BY salary DESC ROWS BETWEEN CURRENT ROW AND 4 FOLLOWING) AS L_V_CR_4F,
	   LAST_VALUE(employee_name) OVER( ORDER BY salary DESC ROWS BETWEEN CURRENT ROW AND UNBOUNDED FOLLOWING) AS L_V_CR_UF,
	   
	   -- ABOVE SAME LOGICS OF LAST_VALUE TO BELOW
	   AVG(salary) OVER( PARTITION BY department_id) AS AVG_P,
	   AVG(salary) OVER( PARTITION BY department_id ORDER BY salary DESC) AS AVG_P_O,
	   AVG(salary) OVER( ORDER BY salary DESC ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING) AS AVG_UP_UF,
	   COUNT(salary) OVER( PARTITION BY department_id) AS COUNT_P,
	   COUNT(salary) OVER( PARTITION BY department_id ORDER BY salary DESC) AS COUNT_P_O,
	   COUNT(salary) OVER( ORDER BY salary DESC ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING) AS COUNT_UP_UF,
	   MAX(salary) OVER( PARTITION BY department_id) AS MAX_P,
	   MAX(salary) OVER( PARTITION BY department_id ORDER BY salary DESC) AS MAX_P_O,
	   MAX(salary) OVER( ORDER BY salary DESC ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING) AS MAX_UP_UF,
	   MIN(salary) OVER( PARTITION BY department_id) AS MIN_P,
	   MIN(salary) OVER( PARTITION BY department_id ORDER BY salary DESC) AS MIN_P_O,
	   MIN(salary) OVER( ORDER BY salary DESC ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING) AS MIN_UP_UF,
	   SUM(salary) OVER( PARTITION BY department_id) AS SUM_P,
	   SUM(salary) OVER( PARTITION BY department_id ORDER BY salary DESC) AS SUM_P_O,
	   SUM(salary) OVER( ORDER BY salary DESC ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING) AS SUM_UP_UF,
	   
	   -- PERCENT_RANK() : Returns the relative rank of a row between 0 and 1.
	   -- CUME_DIST() : Returns the cumulative distribution.
	   RANK() OVER(ORDER BY salary DESC) AS RankNo,
	   PERCENT_RANK() OVER() AS PercentRank_NO_OVER,
	   PERCENT_RANK() OVER(PARTITION BY department_id) AS PR_P,
	   PERCENT_RANK() OVER(ORDER BY salary DESC) AS PR_O,
	   PERCENT_RANK() OVER(PARTITION BY department_id ORDER BY salary DESC) AS PR_P_O,
	   CUME_DIST() OVER( ORDER BY salary ASC ) c,
	   CUME_DIST() OVER( ORDER BY salary DESC ) c1,
	   
	   -- NTH_VALUE() : Returns the Nth value from the current window frame. NTH_VALUE(column, 1 or 2 or 3 etc) → First value, Second value, Third value etc.
	   NTH_VALUE(salary,1) OVER( ORDER BY salary DESC ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING) AS 1st_high,
	   NTH_VALUE(salary,3) OVER( ORDER BY salary DESC ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING) AS 3rd_high,
	   NTH_VALUE(salary,9) OVER( ORDER BY salary DESC ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING) AS 9th_high,
	   
	   RANK() OVER w AS R_W,  DENSE_RANK() OVER w AS D_W
	FROM Employee e 
	WINDOW w AS (
	   PARTITION BY department_id
	   ORDER BY salary DESC
	)
	ORDER BY salary DESC;
