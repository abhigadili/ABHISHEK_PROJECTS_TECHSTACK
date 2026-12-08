# CREATE DATABASE
	CREATE DATABASE shop;
	CREATE DATABASE IF NOT EXISTS shop;
	CREATE DATABASE shop_intl CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci;

	CREATE SCHEMA reporting;

	SELECT schema_name, default_character_set_name, default_collation_name FROM information_schema.schemata WHERE schema_name = 'shop_intl';

	+-------------+-----------------------------+--------------------------+
	| schema_name | default_character_set_name | default_collation_name 	  |
	+-------------+-----------------------------+--------------------------+
	| shop_intl   | utf8mb4 		     | utf8mb4_0900_ai_ci 	  |
	+-------------+-----------------------------+--------------------------+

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

#	# since no rename for Db, we can do belo only
	CREATE DATABASE shop_v2 CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci;
	RENAME TABLE shop.customers TO shop_v2.customers, shop.orders TO shop_v2.orders;
	DROP DATABASE shop;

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

	+------------+---------------+------+-----+---------+-----------------+
	| Field     | Type		| Null | Key | Default | Extra 	 |
	+------------+---------------+------+-----+---------+-----------------+
	| id        | int		| NO   | PRI | NULL 	|auto_increment |
	| full_name | varchar(150) 	| NO   |     | NULL 	|		 |
	| salary    | decimal(12,2) 	| NO   |     | NULL 	|		 |
	+------------+---------------+------+-----+---------+-----------------+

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
	| email	| varchar(150)	| YES  | UNI	|NULL		|			|
	+--------------+---------------+------+-------+---------------+----------------------+

	**Describing a single column instead of the whole table:**
	DESCRIBE customers email;

	**Output:**
	+--------------+---------------+------+-------+---------------+----------------------+
	| Field 	| Type  	| Null | Key 	| Default 	| Extra 		|
	+--------------+---------------+------+-------+---------------+----------------------+
	| email	| varchar(150)	| YES  | UNI	|NULL		|			|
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

	+-------------------------------------------------------------------------------------------------------------+
	ActualDate	yr	mo	weekday	monthName	dayofMonth	dayOfWeek	dayVal	quarterVal
	+-------------------------------------------------------------------------------------------------------------+
	2019-03-15	2019	3	Friday		March		15		6		15	1
	+-------------------------------------------------------------------------------------------------------------+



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
	id	subject		created_at			updated_at
	-------------------------------------------------------------------------------------
	1	Cannot log in		2026-08-04 23:00:27		2026-08-04 23:00:27
	-------------------------------------------------------------------------------------

	UPDATE tickets SET subject = 'Cannot log in - resolved' WHERE id = 1;
	SELECT * FROM tickets;

#	# Output is like 

	-------------------------------------------------------------------------------------------
	id	subject			created_at			updated_at
	-------------------------------------------------------------------------------------------
	1	Cannot log in - resolved	2026-08-04 23:00:27		2026-08-04 23:01:39
	-------------------------------------------------------------------------------------------

	SET time_zone = '+00:00';

	SELECT * FROM tickets;

#	# Output is like 

	-------------------------------------------------------------------------------------------
	id	subject			created_at			updated_at
	-------------------------------------------------------------------------------------------
	1	Cannot log in - resolved	2026-08-04 17:30:27		2026-08-04 17:31:39
	-------------------------------------------------------------------------------------------

#	# Output is like 

	SET time_zone = '+05:30';

	SELECT * FROM tickets;

	-------------------------------------------------------------------------------------------
	id	subject			created_at			updated_at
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
	| 2026-07-25 04:25:00 | 1785032100 | 2026-07-25 04:25:00 |
	+---------------------+------------+---------------------+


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





































**ALL DATE TIME FUNCTIONS**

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
	    
	| ColumnName          | Value               |
	| ------------------- | ------------------- |
	| NOW()               | 2026-08-04 21:55:32 |
	| CURRENT_TIMESTAMP() | 2026-08-04 21:55:32 |
	| CURRENT_DATE()      | 2026-08-04          |
	| CURDATE()           | 2026-08-04          |
	| CURRENT_TIME()      | 21:55:32            |
	| CURTIME()           | 21:55:32            |
	| LOCALTIME()         | 2026-08-04 21:55:32 |
	| LOCALTIMESTAMP()    | 2026-08-04 21:55:32 |
	| SYSDATE()           | 2026-08-04 21:55:32 |
	| DATE(NOW())         | 2026-08-04          |
	| TIME(NOW())         | 21:55:32            |
	| YEAR(NOW())         | 2026                |
	| MONTH(NOW())        | 8                   |
	| MONTHNAME(NOW())    | August              |
	| DAY(NOW())          | 4                   |
	| DAYOFMONTH(NOW())   | 4                   |
	| DAYOFWEEK(NOW())    | 3                   |
	| DAYOFYEAR(NOW())    | 216                 |
	| DAYNAME(NOW())      | Tuesday             |
	| WEEKDAY(NOW())      | 1                   |
	| WEEK(NOW())         | 31                  |
	| WEEKOFYEAR(NOW())   | 31                  |
	| YEARWEEK(NOW())     | 202631              |
	| QUARTER(NOW())      | 3                   |
	| HOUR(NOW())         | 21                  |
	| MINUTE(NOW())       | 55                  |
	| SECOND(NOW())       | 32                  |
	| MICROSECOND(NOW())  | 000000              |



























