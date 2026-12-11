# MySQL – Complete Interview Guide (Basics to Administration and Functions)

**Date:** 10 December 2026 &nbsp;|&nbsp; **Source outline:** `promptdo-10122026ms.md` &nbsp;|&nbsp; **Every output produced on:** MySQL 8.0.42 (Ubuntu)

This guide covers **403 topics** from your outline in the same order. For each topic you get **7+ lines of description**, the **syntax**, the **existing output / data before** the example, a **runnable example** and its **real output**, and extra notes where something is deprecated, non-deterministic or deliberately failing.

## 1. How to read this guide

| Block | Meaning |
|---|---|
| 📖 Description | What it does, rules, edge cases, interview gotchas |
| 🧩 Syntax | Exact call forms |
| 📥 Existing Output – Before | The data / state before the example runs |
| ▶️ Example / 📤 Output | Runnable code and the output captured when it was actually run |
| ⚠️ | Not executed here, or fails on purpose |

**What was and was not executed.** All SQL, shell and administration examples were run against a private MySQL 8.0.42 server (data directory and port isolated from any other instance). Java (JDBC), Node.js (mysql2), Python (PyMySQL) and .NET (MySqlConnector) were run for real. **PHP was not run** because PHP is not installed here; its output is marked *expected*. Operating-system service commands (`systemctl start/stop/restart mysql`) were not run for the same reason (private test server, not a system service); the checks around them were.

**Notes on your outline.** In your outline Section 16 and 17 titles were swapped (CSV import/export was listed under "User-defined variables" and the other way round); they are filed under their correct titles here. "STDEV" is not a MySQL function name (see its topic). Topics are identical to the outline; nothing was skipped.

## 2. Sample data used by the table examples

Each example starts from a freshly created sample database `fn`:

```text
dept       10 IT | 20 HR | 30 Sales | 40 Finance
emp        7 rows: emp_id, name, dept_id, salary, hire_date,
           manager_id, email, bonus
           (Grace has no dept; bonus is NULL for Bob, David, Frank, Grace)
customers  Asha, Ravi, Meena, Kiran  (customer_id, name, city)
orders     6 rows: order_id, customer_id, amount, order_date, status
           (order 106 has an unknown customer 9)
sales      6 rows: id, region, amount, sale_date  (East/West/North)
```


## 3. Contents

**MySQL Basics** (106 topics)  
*Section 1. Querying data:* [SELECT … FROM](#t1), [SELECT – (without FROM, expressions & constants)](#t2)  
*Section 2. Sorting data:* [ORDER BY](#t3)  
*Section 3. Filtering data:* [WHERE](#t4), [SELECT DISTINCT](#t5), [AND](#t6), [OR](#t7), [IN](#t8), [NOT IN](#t9), [BETWEEN](#t10), [LIKE](#t11), [LIMIT](#t12), [IS NULL](#t13)  
*Section 4. Joining tables:* [Table & Column Aliases](#t14), [Joins (overview)](#t15), [INNER JOIN](#t16), [LEFT JOIN](#t17), [RIGHT JOIN](#t18), [Self-join](#t19), [CROSS JOIN](#t20)  
*Section 5. Grouping data:* [GROUP BY](#t21), [HAVING](#t22), [HAVING COUNT](#t23), [ROLLUP](#t24)  
*Section 6. Subqueries:* [Subquery](#t25), [Derived table](#t26), [EXISTS](#t27)  
*Section 7. Set operators:* [UNION](#t28), [EXCEPT](#t29), [INTERSECT](#t30)  
*Section 8. Managing databases:* [Selecting a database (USE)](#t31), [CREATE DATABASE](#t32), [DROP DATABASE](#t33)  
*Section 9. Working with tables:* [MySQL storage engines](#t34), [CREATE TABLE](#t35), [MySQL data types (overview)](#t36), [AUTO_INCREMENT](#t37), [ALTER TABLE](#t38), [Renaming tables](#t39), [Removing a column from a table](#t40), [Adding a new column to a table](#t41), [DROP TABLE](#t42), [Temporary tables](#t43), [TRUNCATE TABLE](#t44), [Generated columns](#t45)  
*Section 10. MySQL constraints:* [Primary key](#t46), [Foreign key](#t47), [Disable foreign key checks](#t48), [NOT NULL](#t49), [UNIQUE constraint](#t50), [CHECK constraint](#t51), [DEFAULT](#t52)  
*Section 11. MySQL data types:* [BIT](#t53), [INT](#t54), [BOOLEAN](#t55), [DECIMAL](#t56), [CHAR](#t57), [VARCHAR](#t58), [TEXT](#t59), [DATETIME](#t60), [TIMESTAMP](#t61), [DATE](#t62), [TIME](#t63), [BINARY](#t64), [VARBINARY](#t65), [BLOB](#t66), [ENUM](#t67), [JSON](#t68), [MySQL UUID Smackdown: UUID vs. INT for Primary Key](#t69)  
*Section 12. Modifying data in MySQL:* [INSERT](#t70), [INSERT Multiple Rows](#t71), [INSERT INTO SELECT](#t72), [INSERT IGNORE](#t73), [Insert datetime values](#t74), [Insert date values](#t75), [UPDATE](#t76), [UPDATE JOIN](#t77), [DELETE](#t78), [ON DELETE CASCADE](#t79), [DELETE JOIN](#t80), [REPLACE](#t81)  
*Section 13. Common Table Expressions:* [Common Table Expression (CTE)](#t82), [Recursive CTE](#t83)  
*Section 14. MySQL Locking:* [Table locking](#t84)  
*Section 15. MySQL globalization:* [Character Set](#t85), [Collation](#t86)  
*Section 16. MySQL import & export CSV:* [Import CSV File Into MySQL Table](#t87), [Export MySQL Table to CSV](#t88)  
*Section 17. User-defined variables:* [User-defined Variables](#t89), [SELECT INTO Variable](#t90)  
*Section 18. Advanced techniques:* [Natural sorting](#t91), [Get Row Count in MySQL](#t92), [Compare Two Tables](#t93), [Find Duplicate Values](#t94), [Delete Duplicate Rows](#t95), [Copy Tables](#t96), [Compare Successive Rows within the same table](#t97), [Select Random Records](#t98), [Select The nth Highest Record](#t99), [Reset Auto Increment Values](#t100), [MySQL Comments](#t101), [MySQL NULL](#t102), [Map NULL to Meaningful Values](#t103), [Managing Hierarchical Data in MySQL Using the Adjacency List Model](#t104), [MySQL Interval](#t105), [MySQL commands (client commands)](#t106)  

**MySQL Stored Procedures** (27 topics)  
*Section 1. Basic MySQL stored procedures:* [Introduction to MySQL stored procedures](#t107), [Changing the default delimiter](#t108), [Creating new stored procedures](#t109), [Removing stored procedures](#t110), [Variables](#t111), [Parameters](#t112), [Altering stored procedure](#t113), [Listing stored procedures](#t114)  
*Section 2. Conditional statements:* [IF statement](#t115), [CASE statement](#t116)  
*Section 3. Loops:* [LOOP](#t117), [WHILE Loop](#t118), [REPEAT Loop](#t119), [LEAVE statement](#t120)  
*Section 4. Error handling:* [Show Warnings](#t121), [Show Errors](#t122), [DECLARE … HANDLER](#t123), [DECLARE … CONDITION](#t124), [SIGNAL](#t125), [RESIGNAL](#t126)  
*Section 5. Cursors:* [Cursors](#t127), [Prepared Statements](#t128)  
*Section 6. Stored functions:* [Creating a stored function](#t129), [Removing a stored function](#t130), [Listing stored functions](#t131)  
*Section 7. Stored program security:* [Stored object access control](#t132)  
*Section 8. Transactions:* [Transactions](#t133)  

**MySQL Triggers** (13 topics)  
*Concepts:* [What is a Trigger](#t134), [Advantages of triggers](#t135), [Disadvantages of triggers](#t136)  
*Managing MySQL triggers:* [Create triggers](#t137), [Drop triggers](#t138), [Create a BEFORE INSERT trigger](#t139), [Create an AFTER INSERT trigger](#t140), [Create a BEFORE UPDATE trigger](#t141), [Create an AFTER UPDATE trigger](#t142), [Create a BEFORE DELETE trigger](#t143), [Create an AFTER DELETE trigger](#t144), [Create multiple triggers for a table that has the same event and timing](#t145), [Show triggers](#t146)  

**MySQL Views** (11 topics)  
*Introduction:* [Introduction to MySQL Views](#t147), [Advantages of MySQL Views](#t148)  
*Managing views in MySQL:* [Create views](#t149), [Understand view processing algorithms](#t150), [Create updatable views](#t151), [WITH CHECK OPTION](#t152), [LOCAL & CASCADED and WITH CHECK OPTION](#t153), [Show views](#t154), [Show create view](#t155), [Rename views](#t156), [Drop views](#t157)  

**MySQL Index** (13 topics)  
*Section 1. Creating and managing MySQL indexes:* [Creating indexes](#t158), [Removing indexes](#t159), [Listing table indexes](#t160)  
*Section 2. MySQL index types:* [Unique indexes](#t161), [Prefix indexes](#t162), [Invisible indexes](#t163), [Descending indexes](#t164), [Composite indexes](#t165), [Clustered indexes](#t166), [Index cardinality](#t167), [Functional index](#t168)  
*Section 3. MySQL index hints:* [USE INDEX hint](#t169), [FORCE INDEX hint](#t170)  

**MySQL Programming Interfaces** (5 topics)  
*Language connectors:* [PHP MySQL Tutorial](#t171), [MySQL Node.js](#t172), [MySQL JDBC](#t173), [Python MySQL](#t174), [DotNet MySQL](#t175)  

**MySQL Administration** (63 topics)  
*Section 1. Exploring MySQL Server:* [MySQL Architecture](#t176), [mysqld](#t177), [Start MySQL Server](#t178), [Stop MySQL Server](#t179), [Restart MySQL Server](#t180), [MySQL configuration file](#t181), [MySQL Data Directory](#t182), [Customizing MySQL prompt](#t183)  
*Section 2. System variables:* [Global variables](#t184), [Session variables](#t185), [Display MySQL version](#t186)  
*Section 3. MySQL storage engines:* [Storage Engines](#t187), [InnoDB](#t188), [MyISAM](#t189), [MERGE](#t190), [ARCHIVE](#t191), [BLACKHOLE](#t192), [MEMORY](#t193), [CSV](#t194)  
*Section 4. InnoDB storage engine configuration:* [InnoDB Architecture](#t195), [innodb_buffer_pool_size](#t196), [innodb_buffer_pool_instances](#t197), [innodb_buffer_pool_chunk_size](#t198), [innodb_flush_method](#t199), [innodb_dedicated_server](#t200)  
*Section 5. MySQL server logs:* [Binary Logs](#t201), [Disable Binary Logs](#t202), [Slow Query Logs](#t203)  
*Section 6. Authentication & authorizations:* [Create Users](#t204), [Grant Privileges](#t205), [Revoke Privileges](#t206), [Manage Roles](#t207), [Show Granted Privileges](#t208), [Drop users](#t209), [Change password](#t210), [Show Users](#t211), [Rename users](#t212), [Lock user accounts](#t213), [Unlock user accounts](#t214), [mysql_config_editor](#t215)  
*Section 7. Show commands:* [Show Databases](#t216), [Show Tables](#t217), [Show Columns](#t218), [Show Processlist](#t219)  
*Section 8. MySQL backup & restore:* [MySQL Backup](#t220), [Back up and restore a database](#t221), [Back up and restore all databases](#t222), [Back up one or more tables](#t223), [Restore from a dump file](#t224), [Perform a Point-in-time Recovery](#t225)  
*Section 9. Table maintenance:* [Check tables](#t226), [Analyze tables](#t227), [Repair tables](#t228), [Optimize tables](#t229), [mysqlcheck](#t230)  
*Section 10. Using mysqladmin tool:* [mysqladmin](#t231), [Create a new database](#t232), [Drop a database](#t233), [Change user's password](#t234)  
*Section 11. Other MySQL administration tasks:* [Execute SQL files](#t235), [Load Timezone Data](#t236), [Kill a process in MySQL](#t237), [MySQL port](#t238)  

**MySQL Functions** (165 topics)  
*MySQL Aggregate Functions › Introduction to aggregate functions:* [AVG()](#t239), [BIT_AND()](#t240), [BIT_OR()](#t241), [BIT_XOR()](#t242), [COUNT()](#t243), [COUNT(DISTINCT)](#t244), [COUNT(IF)](#t245), [GROUP_CONCAT()](#t246), [JSON_ARRAYAGG()](#t247), [JSON_OBJECTAGG()](#t248), [MAX()](#t249), [MIN()](#t250), [STDEV()](#t251), [STDDEV_POP()](#t252), [STDDEV_SAMP()](#t253), [SUM()](#t254), [SUM(IF)](#t255), [VAR_POP()](#t256), [VAR_SAMP()](#t257), [VARIANCE()](#t258)  
*MySQL Comparison Functions › Comparison functions:* [COALESCE()](#t259), [GREATEST()](#t260), [LEAST()](#t261), [ISNULL()](#t262)  
*MySQL Control Flow Functions and Expressions › Control flow:* [CASE](#t263), [IF()](#t264), [IFNULL()](#t265), [NULLIF()](#t266)  
*MySQL Date Functions › Section 1. Getting the current date & time:* [CURDATE()](#t267), [CURRENT_TIME](#t268), [NOW()](#t269), [SYSDATE()](#t270), [UTC_TIMESTAMP()](#t271), [UTC_DATE()](#t272), [UTC_TIME()](#t273)  
*MySQL Date Functions › Section 2. Calculating date and time:* [ADDTIME()](#t274), [DATE_ADD()](#t275), [DATE_SUB()](#t276), [DATEDIFF()](#t277), [TIMEDIFF()](#t278), [TIMESTAMPADD()](#t279), [TIMESTAMPDIFF()](#t280), [TIME_TO_SEC()](#t281), [TO_DAYS()](#t282)  
*MySQL Date Functions › Section 3. Converting functions:* [CONVERT_TZ()](#t283), [FROM_DAYS()](#t284), [STR_TO_DATE()](#t285), [FROM_UNIXTIME()](#t286), [UNIX_TIMESTAMP()](#t287)  
*MySQL Date Functions › Section 4. Formatting date & time functions:* [DATE_FORMAT()](#t288), [TIME_FORMAT()](#t289), [GET_FORMAT()](#t290)  
*MySQL Date Functions › Section 5. Extracting date & time functions:* [DATE()](#t291), [EXTRACT()](#t292), [YEAR()](#t293), [YEARWEEK()](#t294), [QUARTER()](#t295), [MONTH()](#t296), [WEEK()](#t297), [WEEKDAY()](#t298), [WEEKOFYEAR()](#t299), [DAY()](#t300), [DAYOFYEAR()](#t301), [DAYOFWEEK()](#t302), [HOUR()](#t303), [MINUTE()](#t304), [SECOND()](#t305), [LAST_DAY()](#t306)  
*MySQL Date Functions › Section 6. Getting month & day names:* [DAYNAME()](#t307), [MONTHNAME()](#t308)  
*MySQL Date Functions › Section 7. Creating date & time functions:* [MAKEDATE()](#t309), [MAKETIME()](#t310)  
*MySQL Date Functions › Section 8. Handling period functions:* [PERIOD_ADD()](#t311), [PERIOD_DIFF()](#t312)  
*MySQL String Functions › Concatenation functions:* [CONCAT()](#t313), [CONCAT_WS()](#t314)  
*MySQL String Functions › Substring functions:* [SUBSTRING()](#t315), [SUBSTRING_INDEX()](#t316), [LEFT()](#t317), [RIGHT()](#t318), [MID()](#t319)  
*MySQL String Functions › Searching and locating functions:* [LOCATE()](#t320), [POSITION()](#t321), [INSTR()](#t322), [FIND_IN_SET()](#t323)  
*MySQL String Functions › Case conversion functions:* [UPPER()](#t324), [LOWER()](#t325)  
*MySQL String Functions › Character manipulation functions:* [REPLACE()](#t326), [TRIM()](#t327), [LTRIM()](#t328), [RTRIM()](#t329), [REPEAT()](#t330), [REVERSE()](#t331), [INSERT()](#t332), [FORMAT()](#t333)  
*MySQL String Functions › Whitespace functions:* [SPACE()](#t334), [ASCII()](#t335), [CHAR()](#t336)  
*MySQL String Functions › Length and count functions:* [LENGTH()](#t337), [CHAR_LENGTH()](#t338), [OCTET_LENGTH()](#t339), [BIT_LENGTH()](#t340), [CHARACTER_LENGTH()](#t341), [BIT_COUNT()](#t342), [STRCMP()](#t343)  
*MySQL String Functions › Padding string functions:* [LPAD()](#t344), [RPAD()](#t345)  
*MySQL Regular Expressions › Regular expression functions:* [REGEXP](#t346), [REGEXP_INSTR()](#t347), [REGEXP_LIKE()](#t348), [REGEXP_REPLACE()](#t349), [REGEXP_SUBSTR()](#t350), [RLIKE](#t351)  
*MySQL Regular Expressions › Regular expression syntax:* [Literals](#t352), [Character classes](#t353), [\d](#t354), [\w](#t355), [\s](#t356), [Anchors](#t357), [Quantifier *](#t358), [Quantifier +](#t359), [Quantifier ?](#t360), [Quantifier {n}](#t361), [Quantifier {n,}](#t362), [Quantifier {n,m}](#t363)  
*MySQL Window Functions › Window functions:* [CUME_DIST()](#t364), [DENSE_RANK()](#t365), [FIRST_VALUE()](#t366), [LAG()](#t367), [LAST_VALUE()](#t368), [LEAD()](#t369), [NTH_VALUE()](#t370), [NTILE()](#t371), [PERCENT_RANK()](#t372), [RANK()](#t373), [ROW_NUMBER()](#t374)  
*MySQL Math Functions › Math functions:* [ABS()](#t375), [CEIL()](#t376), [FLOOR()](#t377), [MOD()](#t378), [ROUND()](#t379), [TRUNCATE()](#t380), [ACOS()](#t381), [ASIN()](#t382), [ATAN()](#t383), [ATAN2()](#t384), [CONV()](#t385), [COS()](#t386), [COT()](#t387), [CRC32()](#t388), [DEGREES()](#t389), [EXP()](#t390), [LN()](#t391), [LOG()](#t392), [LOG10()](#t393), [LOG2()](#t394), [PI()](#t395), [POW()](#t396), [POWER()](#t397), [RADIANS()](#t398), [RAND()](#t399), [SIGN()](#t400), [SIN()](#t401), [SQRT()](#t402), [TAN()](#t403)  


## 4. MySQL Basics


#### Section 1. Querying data


<a id="t1"></a>
### 1. SELECT … FROM

**Group:** MySQL Basics › Section 1. Querying data

**📖 Description**

- SELECT is the statement that reads data; FROM names the table (or tables) to read from.
- The select list can be \* (all columns), column names, expressions or function calls.
- A column alias (AS) renames a column in the output only, it does not change the table.
- A SELECT without FROM is legal and evaluates expressions, e.g. SELECT 1+1 or SELECT NOW().
- Rows come back in no guaranteed order unless you add ORDER BY.
- Avoid SELECT \* in production code: it reads unneeded columns, breaks when columns change and blocks covering-index use.
- Logical processing order is FROM → WHERE → GROUP BY → HAVING → SELECT → DISTINCT → ORDER BY → LIMIT.

**🧩 Syntax**

```sql
SELECT select_list FROM table_name;
SELECT expr [AS alias], ... FROM table_name;
```

**📥 Existing Output – Before**

Table data / query result before the example:

```sql
SELECT * FROM dept;
```

```text
+---------+-----------+
| dept_id | dept_name |
+---------+-----------+
|      10 | IT        |
|      20 | HR        |
|      30 | Sales     |
|      40 | Finance   |
+---------+-----------+
```

**▶️ Example**

```sql
SELECT * FROM emp LIMIT 3;
SELECT name, salary, salary*12 AS yearly FROM emp WHERE emp_id <= 3;
SELECT 1+1 AS two, 'hello' AS txt;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+--------+-------+---------+----------+------------+------------+----------------+-------+
| emp_id | name  | dept_id | salary   | hire_date  | manager_id | email          | bonus |
+--------+-------+---------+----------+------------+------------+----------------+-------+
|      1 | Alice |      10 | 90000.50 | 2020-01-15 |       NULL | alice@corp.com |  5000 |
|      2 | Bob   |      10 | 75000.00 | 2021-03-10 |          1 | bob@corp.com   |  NULL |
|      3 | Carol |      20 | 60000.75 | 2019-07-01 |          1 | carol@corp.com |  2000 |
+--------+-------+---------+----------+------------+------------+----------------+-------+
+-------+----------+------------+
| name  | salary   | yearly     |
+-------+----------+------------+
| Alice | 90000.50 | 1080006.00 |
| Bob   | 75000.00 |  900000.00 |
| Carol | 60000.75 |  720009.00 |
+-------+----------+------------+
+-----+-------+
| two | txt   |
+-----+-------+
|   2 | hello |
+-----+-------+
```


<a id="t2"></a>
### 2. SELECT – (without FROM, expressions & constants)

**Group:** MySQL Basics › Section 1. Querying data

**📖 Description**

- SELECT can be used as a calculator or to test functions without touching any table.
- Any expression is allowed: arithmetic, string functions, date functions, CASE, sub-queries.
- A literal such as 'text' or 42 simply becomes a one-row result set.
- Aliases give readable column titles; quote them with backticks if they contain spaces.
- DUAL is an optional dummy table name (SELECT 1 FROM DUAL) kept for Oracle compatibility.
- Combine with variables (@x) to inspect session state.
- Very useful in interviews to prove how a function or operator behaves in one line.

**🧩 Syntax**

```sql
SELECT expression [, expression ...];
SELECT expr FROM DUAL;
```

**📥 Existing Output – Before**

> Nothing to read – the query needs no table.

**▶️ Example**

```sql
SELECT 10/4 AS divide, 10 DIV 4 AS int_div, 10 MOD 4 AS rem, CONCAT('My','SQL') AS txt, CURDATE() > '2000-01-01' AS is_true;
SELECT 'a b' AS `my alias`, 5 FROM DUAL;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+--------+---------+------+-------+---------+
| divide | int_div | rem  | txt   | is_true |
+--------+---------+------+-------+---------+
| 2.5000 |       2 |    2 | MySQL |       1 |
+--------+---------+------+-------+---------+
+----------+---+
| my alias | 5 |
+----------+---+
| a b      | 5 |
+----------+---+
```

*🔁 Non-deterministic – the value you see will differ on every run.*


#### Section 2. Sorting data


<a id="t3"></a>
### 3. ORDER BY

**Group:** MySQL Basics › Section 2. Sorting data

**📖 Description**

- ORDER BY sorts the result set by one or more columns, expressions or column positions.
- Default direction is ASC (smallest first); add DESC for largest first.
- With several keys, later keys break ties of earlier ones: ORDER BY dept_id, salary DESC.
- NULL values sort first in ASC and last in DESC in MySQL.
- You can sort by an alias, by an expression, or by position number (ORDER BY 2), though positions are fragile.
- FIELD() or CASE gives custom orders (e.g. 'High','Medium','Low').
- Sorting large sets without a supporting index causes a filesort, which is slow; ORDER BY … LIMIT can use an index to stop early.

**🧩 Syntax**

```sql
SELECT cols FROM t ORDER BY col1 [ASC|DESC], col2 [ASC|DESC];
```

**📥 Existing Output – Before**

Table data / query result before the example:

```sql
SELECT emp_id, name, dept_id, salary FROM emp;
```

```text
+--------+-------+---------+----------+
| emp_id | name  | dept_id | salary   |
+--------+-------+---------+----------+
|      1 | Alice |      10 | 90000.50 |
|      2 | Bob   |      10 | 75000.00 |
|      3 | Carol |      20 | 60000.75 |
|      4 | David |      20 | 60000.75 |
|      5 | Eve   |      30 | 50000.00 |
|      6 | Frank |      30 | 45000.25 |
|      7 | Grace |    NULL | 55000.00 |
+--------+-------+---------+----------+
```

**▶️ Example**

```sql
SELECT name, dept_id, salary FROM emp ORDER BY dept_id, salary DESC;
SELECT name, bonus FROM emp ORDER BY bonus DESC;
SELECT name, dept_id FROM emp ORDER BY FIELD(dept_id,30,20,10), name;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+-------+---------+----------+
| name  | dept_id | salary   |
+-------+---------+----------+
| Grace |    NULL | 55000.00 |
| Alice |      10 | 90000.50 |
| Bob   |      10 | 75000.00 |
| Carol |      20 | 60000.75 |
| David |      20 | 60000.75 |
| Eve   |      30 | 50000.00 |
| Frank |      30 | 45000.25 |
+-------+---------+----------+
+-------+-------+
| name  | bonus |
+-------+-------+
| Alice |  5000 |
| Carol |  2000 |
| Eve   |  1000 |
| Bob   |  NULL |
| David |  NULL |
| Frank |  NULL |
| Grace |  NULL |
+-------+-------+
+-------+---------+
| name  | dept_id |
+-------+---------+
| Grace |    NULL |
| Eve   |      30 |
| Frank |      30 |
| Carol |      20 |
| David |      20 |
| Alice |      10 |
| Bob   |      10 |
+-------+---------+
```


#### Section 3. Filtering data


<a id="t4"></a>
### 4. WHERE

**Group:** MySQL Basics › Section 3. Filtering data

**📖 Description**

- WHERE filters rows before grouping: only rows for which the condition is TRUE are returned.
- Conditions use comparison operators (=, &lt;&gt;, !=, &lt;, &lt;=, &gt;, &gt;=), logical AND/OR/NOT, IN, BETWEEN, LIKE, IS NULL.
- A condition evaluating to NULL (unknown) is treated as not true, so the row is dropped.
- Comparing with NULL using = never works; use IS NULL / IS NOT NULL or the null-safe operator &lt;=&gt;.
- WHERE cannot use aggregate functions (use HAVING) or select-list aliases (use a subquery/CTE).
- Wrapping an indexed column in a function (WHERE YEAR(d)=2024) defeats the index; compare against ranges instead.
- WHERE is also used by UPDATE and DELETE – always test it with a SELECT first.

**🧩 Syntax**

```sql
SELECT cols FROM t WHERE condition;
```

**📥 Existing Output – Before**

Table data / query result before the example:

```sql
SELECT emp_id, name, dept_id, salary FROM emp;
```

```text
+--------+-------+---------+----------+
| emp_id | name  | dept_id | salary   |
+--------+-------+---------+----------+
|      1 | Alice |      10 | 90000.50 |
|      2 | Bob   |      10 | 75000.00 |
|      3 | Carol |      20 | 60000.75 |
|      4 | David |      20 | 60000.75 |
|      5 | Eve   |      30 | 50000.00 |
|      6 | Frank |      30 | 45000.25 |
|      7 | Grace |    NULL | 55000.00 |
+--------+-------+---------+----------+
```

**▶️ Example**

```sql
SELECT name, salary FROM emp WHERE salary > 60000;
SELECT name FROM emp WHERE dept_id = 10 AND salary >= 80000;
SELECT name FROM emp WHERE bonus = NULL;
SELECT name FROM emp WHERE bonus IS NULL;
SELECT NULL <=> NULL AS null_safe_equal, NULL = NULL AS plain_equal;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+-------+----------+
| name  | salary   |
+-------+----------+
| Alice | 90000.50 |
| Bob   | 75000.00 |
| Carol | 60000.75 |
| David | 60000.75 |
+-------+----------+
+-------+
| name  |
+-------+
| Alice |
+-------+
+-------+
| name  |
+-------+
| Bob   |
| David |
| Frank |
| Grace |
+-------+
+-----------------+-------------+
| null_safe_equal | plain_equal |
+-----------------+-------------+
|               1 |        NULL |
+-----------------+-------------+
```


<a id="t5"></a>
### 5. SELECT DISTINCT

**Group:** MySQL Basics › Section 3. Filtering data

**📖 Description**

- DISTINCT removes duplicate rows from the result: two rows are duplicates when all selected columns are equal.
- It applies to the whole select list, not just the first column.
- NULLs are treated as equal to each other, so only one NULL row survives.
- COUNT(DISTINCT col) counts unique non-NULL values without removing rows from the output.
- DISTINCT forces a sort or temporary table internally, so use it deliberately, not to hide a bad JOIN.
- GROUP BY can produce the same result and is often equivalent in performance.
- DISTINCT with ORDER BY on a non-selected column is an error in strict mode.

**🧩 Syntax**

```sql
SELECT DISTINCT col1 [, col2 ...] FROM t;
SELECT COUNT(DISTINCT col) FROM t;
```

**📥 Existing Output – Before**

Table data / query result before the example:

```sql
SELECT dept_id FROM emp ORDER BY dept_id;
```

```text
+---------+
| dept_id |
+---------+
|    NULL |
|      10 |
|      10 |
|      20 |
|      20 |
|      30 |
|      30 |
+---------+
```

**▶️ Example**

```sql
SELECT DISTINCT dept_id FROM emp;
SELECT DISTINCT city FROM customers ORDER BY city;
SELECT COUNT(dept_id) AS non_null, COUNT(DISTINCT dept_id) AS unique_depts FROM emp;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+---------+
| dept_id |
+---------+
|      10 |
|      20 |
|      30 |
|    NULL |
+---------+
+--------+
| city   |
+--------+
| Delhi  |
| Mumbai |
| Pune   |
+--------+
+----------+--------------+
| non_null | unique_depts |
+----------+--------------+
|        6 |            3 |
+----------+--------------+
```


<a id="t6"></a>
### 6. AND

**Group:** MySQL Basics › Section 3. Filtering data

**📖 Description**

- AND returns TRUE only when both conditions are TRUE.
- If either side is FALSE the result is FALSE; if one side is NULL and the other TRUE the result is NULL (unknown).
- AND has higher precedence than OR, so a OR b AND c means a OR (b AND c). Use parentheses.
- Multiple AND conditions are evaluated left to right but the optimizer may reorder them.
- Good for narrowing results, such as range checks combined with equality.
- Putting selective, indexed conditions in AND lets MySQL use a composite index.
- The symbol && is accepted but AND is standard and recommended.

**🧩 Syntax**

```sql
condition1 AND condition2
```

**📥 Existing Output – Before**

Table data / query result before the example:

```sql
SELECT emp_id, name, dept_id, salary FROM emp;
```

```text
+--------+-------+---------+----------+
| emp_id | name  | dept_id | salary   |
+--------+-------+---------+----------+
|      1 | Alice |      10 | 90000.50 |
|      2 | Bob   |      10 | 75000.00 |
|      3 | Carol |      20 | 60000.75 |
|      4 | David |      20 | 60000.75 |
|      5 | Eve   |      30 | 50000.00 |
|      6 | Frank |      30 | 45000.25 |
|      7 | Grace |    NULL | 55000.00 |
+--------+-------+---------+----------+
```

**▶️ Example**

```sql
SELECT name, dept_id, salary FROM emp WHERE dept_id = 20 AND salary > 60000.50;
SELECT TRUE AND NULL AS t_and_null, FALSE AND NULL AS f_and_null;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+-------+---------+----------+
| name  | dept_id | salary   |
+-------+---------+----------+
| Carol |      20 | 60000.75 |
| David |      20 | 60000.75 |
+-------+---------+----------+
+------------+------------+
| t_and_null | f_and_null |
+------------+------------+
|       NULL |          0 |
+------------+------------+
```


<a id="t7"></a>
### 7. OR

**Group:** MySQL Basics › Section 3. Filtering data

**📖 Description**

- OR returns TRUE when at least one condition is TRUE.
- TRUE OR NULL is TRUE; FALSE OR NULL is NULL.
- OR has lower precedence than AND – always add parentheses when mixing them.
- OR conditions on different columns often prevent index use; consider UNION or IN for the same column.
- Many OR comparisons on one column are better written with IN (...).
- The symbol
- means OR only if the PIPES_AS_CONCAT SQL mode is off (default), so avoid it.
- Typical use: match any of several alternatives.

**🧩 Syntax**

```sql
condition1 OR condition2
```

**📥 Existing Output – Before**

Table data / query result before the example:

```sql
SELECT emp_id, name, dept_id, salary FROM emp;
```

```text
+--------+-------+---------+----------+
| emp_id | name  | dept_id | salary   |
+--------+-------+---------+----------+
|      1 | Alice |      10 | 90000.50 |
|      2 | Bob   |      10 | 75000.00 |
|      3 | Carol |      20 | 60000.75 |
|      4 | David |      20 | 60000.75 |
|      5 | Eve   |      30 | 50000.00 |
|      6 | Frank |      30 | 45000.25 |
|      7 | Grace |    NULL | 55000.00 |
+--------+-------+---------+----------+
```

**▶️ Example**

```sql
SELECT name, dept_id FROM emp WHERE dept_id = 10 OR salary < 50000;
SELECT name FROM emp WHERE dept_id = 10 OR dept_id = 20 AND salary > 70000;
SELECT name FROM emp WHERE (dept_id = 10 OR dept_id = 20) AND salary > 70000;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+-------+---------+
| name  | dept_id |
+-------+---------+
| Alice |      10 |
| Bob   |      10 |
| Frank |      30 |
+-------+---------+
+-------+
| name  |
+-------+
| Alice |
| Bob   |
+-------+
+-------+
| name  |
+-------+
| Alice |
| Bob   |
+-------+
```


<a id="t8"></a>
### 8. IN

**Group:** MySQL Basics › Section 3. Filtering data

**📖 Description**

- IN tests whether a value equals any value in a list or in a sub-query result.
- It is shorthand for several OR equality tests: col IN (1,2,3) ≡ col=1 OR col=2 OR col=3.
- The list can hold literals or come from SELECT (a subquery).
- IN with a list is efficient and can use an index on the column.
- If the list contains NULL, comparisons can become unknown, which matters for NOT IN.
- Long lists (thousands of values) are better placed in a temporary table and JOINed.
- Row constructors are supported: (a,b) IN ((1,2),(3,4)).

**🧩 Syntax**

```sql
expr IN (value1, value2, ...)
expr IN (SELECT col FROM t2)
```

**📥 Existing Output – Before**

Table data / query result before the example:

```sql
SELECT customer_id, name, city FROM customers;
```

```text
+-------------+-------+--------+
| customer_id | name  | city   |
+-------------+-------+--------+
|           1 | Asha  | Pune   |
|           2 | Ravi  | Mumbai |
|           3 | Meena | Pune   |
|           4 | Kiran | Delhi  |
+-------------+-------+--------+
```

**▶️ Example**

```sql
SELECT name, city FROM customers WHERE city IN ('Pune','Delhi');
SELECT name FROM customers WHERE customer_id IN (SELECT customer_id FROM orders WHERE status='shipped');
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+-------+-------+
| name  | city  |
+-------+-------+
| Asha  | Pune  |
| Meena | Pune  |
| Kiran | Delhi |
+-------+-------+
+------+
| name |
+------+
| Asha |
| Ravi |
+------+
```


<a id="t9"></a>
### 9. NOT IN

**Group:** MySQL Basics › Section 3. Filtering data

**📖 Description**

- NOT IN returns rows whose value is not equal to any value in the list or subquery.
- DANGER: if the list contains even one NULL, NOT IN never returns TRUE (it yields NULL), so you get zero rows.
- With subqueries, either filter NULLs (WHERE col IS NOT NULL) or use NOT EXISTS / LEFT JOIN … IS NULL instead.
- NOT IN with a literal list is fine when you know there are no NULLs.
- It is the logical negation of IN.
- Interview classic: explain why NOT IN returns an empty result when the subquery has NULLs.
- NOT EXISTS is NULL-safe and usually the better anti-join.

**🧩 Syntax**

```sql
expr NOT IN (value1, value2, ...)
```

**📥 Existing Output – Before**

Table data / query result before the example:

```sql
SELECT customer_id, name FROM customers;
```

```text
+-------------+-------+
| customer_id | name  |
+-------------+-------+
|           1 | Asha  |
|           2 | Ravi  |
|           3 | Meena |
|           4 | Kiran |
+-------------+-------+
```

**▶️ Example**

```sql
SELECT name FROM customers WHERE city NOT IN ('Pune','Delhi');
SELECT name FROM customers WHERE customer_id NOT IN (SELECT customer_id FROM orders);
SELECT name FROM customers WHERE customer_id NOT IN (SELECT manager_id FROM emp);
SELECT name FROM customers c WHERE NOT EXISTS (SELECT 1 FROM orders o WHERE o.customer_id=c.customer_id);
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+------+
| name |
+------+
| Ravi |
+------+
+-------+
| name  |
+-------+
| Kiran |
+-------+
+-------+
| name  |
+-------+
| Kiran |
+-------+
```


<a id="t10"></a>
### 10. BETWEEN

**Group:** MySQL Basics › Section 3. Filtering data

**📖 Description**

- BETWEEN low AND high tests whether a value lies in a range, boundaries included.
- It is equivalent to value &gt;= low AND value &lt;= high.
- Works for numbers, dates and strings (string comparison is by collation).
- NOT BETWEEN excludes the range.
- Always put the smaller value first; BETWEEN 10 AND 5 returns nothing.
- For DATETIME columns, BETWEEN '2024-01-01' AND '2024-01-31' misses times after midnight of Jan 31 – use &gt;= and &lt; next day.
- Good for date ranges when the column is a pure DATE.

**🧩 Syntax**

```sql
expr BETWEEN low AND high
expr NOT BETWEEN low AND high
```

**📥 Existing Output – Before**

Table data / query result before the example:

```sql
SELECT order_id, amount, order_date FROM orders;
```

```text
+----------+--------+------------+
| order_id | amount | order_date |
+----------+--------+------------+
|      101 | 500.00 | 2024-01-10 |
|      102 | 300.00 | 2024-02-15 |
|      103 | 700.00 | 2024-02-20 |
|      104 | 150.00 | 2024-03-05 |
|      105 | 250.00 | 2024-03-18 |
|      106 |  99.00 | 2024-03-20 |
+----------+--------+------------+
```

**▶️ Example**

```sql
SELECT order_id, amount FROM orders WHERE amount BETWEEN 250 AND 500;
SELECT order_id, order_date FROM orders WHERE order_date BETWEEN '2024-02-01' AND '2024-02-29';
SELECT order_id, amount FROM orders WHERE amount NOT BETWEEN 250 AND 500;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+----------+--------+
| order_id | amount |
+----------+--------+
|      101 | 500.00 |
|      102 | 300.00 |
|      105 | 250.00 |
+----------+--------+
+----------+------------+
| order_id | order_date |
+----------+------------+
|      102 | 2024-02-15 |
|      103 | 2024-02-20 |
+----------+------------+
+----------+--------+
| order_id | amount |
+----------+--------+
|      103 | 700.00 |
|      104 | 150.00 |
|      106 |  99.00 |
+----------+--------+
```


<a id="t11"></a>
### 11. LIKE

**Group:** MySQL Basics › Section 3. Filtering data

**📖 Description**

- LIKE matches text against a pattern using two wildcards.
- % matches any number of characters (including none); _ matches exactly one character.
- Use ESCAPE (default backslash) to match a literal % or _: LIKE '50\\%'.
- Matching is case-insensitive with the default _ci collations; add BINARY or a _bin/_cs collation for case-sensitive search.
- A pattern starting with a literal prefix ('Al%') can use an index; a leading wildcard ('%ce') cannot.
- For complex patterns use REGEXP; for large text searches use FULLTEXT.
- NOT LIKE negates the test; NULL LIKE anything is NULL.

**🧩 Syntax**

```sql
expr LIKE 'pattern' [ESCAPE 'c']
```

**📥 Existing Output – Before**

Table data / query result before the example:

```sql
SELECT emp_id, name, email FROM emp;
```

```text
+--------+-------+----------------+
| emp_id | name  | email          |
+--------+-------+----------------+
|      1 | Alice | alice@corp.com |
|      2 | Bob   | bob@corp.com   |
|      3 | Carol | carol@corp.com |
|      4 | David | david@corp.com |
|      5 | Eve   | eve@corp.com   |
|      6 | Frank | frank@corp.com |
|      7 | Grace | grace@corp.com |
+--------+-------+----------------+
```

**▶️ Example**

```sql
SELECT name FROM emp WHERE name LIKE 'A%';
SELECT name FROM emp WHERE name LIKE '%a';
SELECT name FROM emp WHERE name LIKE '_ob';
SELECT name FROM emp WHERE name LIKE '%ra%';
SELECT 'Alice' LIKE 'alice' AS ci_match, 'Alice' LIKE BINARY 'alice' AS binary_match, '50%' LIKE '50\%' AS escaped_pct;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+-------+
| name  |
+-------+
| Alice |
+-------+
+------+
| name |
+------+
| Bob  |
+------+
+-------+
| name  |
+-------+
| Frank |
| Grace |
+-------+
+----------+--------------+-------------+
| ci_match | binary_match | escaped_pct |
+----------+--------------+-------------+
|        1 |            0 |           1 |
+----------+--------------+-------------+
```


<a id="t12"></a>
### 12. LIMIT

**Group:** MySQL Basics › Section 3. Filtering data

**📖 Description**

- LIMIT restricts the number of rows returned; OFFSET skips rows first.
- LIMIT n gives the first n rows; LIMIT offset, n (or LIMIT n OFFSET offset) skips offset rows then returns n.
- It is applied last, after ORDER BY, so combine them to get top-N results.
- Without ORDER BY, which rows you get is undefined.
- Large offsets are slow (MySQL still reads and discards the skipped rows) – use keyset pagination (WHERE id &gt; last_id) for deep pages.
- Pagination formula: OFFSET = (page-1)\*page_size.
- Inside subqueries LIMIT is not allowed with IN/ALL/ANY/SOME, but is fine in derived tables.

**🧩 Syntax**

```sql
SELECT cols FROM t ORDER BY col LIMIT n;
SELECT cols FROM t ORDER BY col LIMIT offset, n;
SELECT cols FROM t ORDER BY col LIMIT n OFFSET offset;
```

**📥 Existing Output – Before**

Table data / query result before the example:

```sql
SELECT emp_id, name, salary FROM emp ORDER BY salary DESC;
```

```text
+--------+-------+----------+
| emp_id | name  | salary   |
+--------+-------+----------+
|      1 | Alice | 90000.50 |
|      2 | Bob   | 75000.00 |
|      3 | Carol | 60000.75 |
|      4 | David | 60000.75 |
|      7 | Grace | 55000.00 |
|      5 | Eve   | 50000.00 |
|      6 | Frank | 45000.25 |
+--------+-------+----------+
```

**▶️ Example**

```sql
SELECT name, salary FROM emp ORDER BY salary DESC LIMIT 3;
SELECT name, salary FROM emp ORDER BY salary DESC LIMIT 3 OFFSET 3;
SELECT emp_id, name FROM emp WHERE emp_id > 3 ORDER BY emp_id LIMIT 2;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+-------+----------+
| name  | salary   |
+-------+----------+
| Alice | 90000.50 |
| Bob   | 75000.00 |
| Carol | 60000.75 |
+-------+----------+
+-------+----------+
| name  | salary   |
+-------+----------+
| David | 60000.75 |
| Grace | 55000.00 |
| Eve   | 50000.00 |
+-------+----------+
+--------+-------+
| emp_id | name  |
+--------+-------+
|      4 | David |
|      5 | Eve   |
+--------+-------+
```


<a id="t13"></a>
### 13. IS NULL

**Group:** MySQL Basics › Section 3. Filtering data

**📖 Description**

- NULL means unknown or missing – it is not zero and not an empty string.
- Any comparison with NULL using =, &lt;&gt;, &lt; etc. yields NULL, never TRUE, so use IS NULL and IS NOT NULL.
- &lt;=&gt; is the NULL-safe equality operator: NULL &lt;=&gt; NULL is 1.
- COUNT(col) ignores NULLs while COUNT(\*) counts them.
- Aggregate functions like SUM/AVG skip NULLs; arithmetic with NULL gives NULL.
- ISNULL(x), IFNULL(x,y) and COALESCE help to replace NULLs.
- Sorting: NULLs come first in ASC order.

**🧩 Syntax**

```sql
expr IS NULL
expr IS NOT NULL
```

**📥 Existing Output – Before**

Table data / query result before the example:

```sql
SELECT emp_id, name, bonus FROM emp;
```

```text
+--------+-------+-------+
| emp_id | name  | bonus |
+--------+-------+-------+
|      1 | Alice |  5000 |
|      2 | Bob   |  NULL |
|      3 | Carol |  2000 |
|      4 | David |  NULL |
|      5 | Eve   |  1000 |
|      6 | Frank |  NULL |
|      7 | Grace |  NULL |
+--------+-------+-------+
```

**▶️ Example**

```sql
SELECT name FROM emp WHERE bonus IS NULL;
SELECT name, bonus FROM emp WHERE bonus IS NOT NULL;
SELECT COUNT(*) AS rows_total, COUNT(bonus) AS bonus_not_null, AVG(bonus) AS avg_bonus FROM emp;
SELECT 5 + NULL AS arithmetic, NULL = NULL AS equals, NULL IS NULL AS is_null;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+-------+
| name  |
+-------+
| Bob   |
| David |
| Frank |
| Grace |
+-------+
+-------+-------+
| name  | bonus |
+-------+-------+
| Alice |  5000 |
| Carol |  2000 |
| Eve   |  1000 |
+-------+-------+
+------------+----------------+-----------+
| rows_total | bonus_not_null | avg_bonus |
+------------+----------------+-----------+
|          7 |              3 | 2666.6667 |
+------------+----------------+-----------+
+------------+--------+---------+
| arithmetic | equals | is_null |
+------------+--------+---------+
|       NULL |   NULL |       1 |
+------------+--------+---------+
```


#### Section 4. Joining tables


<a id="t14"></a>
### 14. Table & Column Aliases

**Group:** MySQL Basics › Section 4. Joining tables

**📖 Description**

- An alias is a temporary name for a column or table that exists only for the duration of the query.
- Column alias: expr AS name – improves readable output and lets ORDER BY use the name.
- Table alias: FROM emp AS e (AS is optional) shortens queries and is mandatory for self-joins.
- Aliases cannot be used in WHERE (evaluated earlier) but can be used in ORDER BY, GROUP BY and HAVING in MySQL.
- Quote aliases with spaces using backticks or quotes.
- A derived table (subquery in FROM) must have an alias.
- Qualify ambiguous columns with the alias (e.dept_id) to avoid error 1052.

**🧩 Syntax**

```sql
SELECT col AS alias FROM table AS t;
SELECT t.col FROM table t;
```

**📥 Existing Output – Before**

Table data / query result before the example:

```sql
SELECT * FROM dept;
```

```text
+---------+-----------+
| dept_id | dept_name |
+---------+-----------+
|      10 | IT        |
|      20 | HR        |
|      30 | Sales     |
|      40 | Finance   |
+---------+-----------+
```

**▶️ Example**

```sql
SELECT e.name AS employee, d.dept_name AS `department name` FROM emp AS e JOIN dept d ON e.dept_id = d.dept_id ORDER BY employee LIMIT 3;
SELECT salary*12 AS yearly FROM emp ORDER BY yearly DESC LIMIT 2;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+----------+-----------------+
| employee | department name |
+----------+-----------------+
| Alice    | IT              |
| Bob      | IT              |
| Carol    | HR              |
+----------+-----------------+
+------------+
| yearly     |
+------------+
| 1080006.00 |
|  900000.00 |
+------------+
```


<a id="t15"></a>
### 15. Joins (overview)

**Group:** MySQL Basics › Section 4. Joining tables

**📖 Description**

- A join combines rows from two or more tables based on a related column, usually a foreign key.
- Types: INNER JOIN (matches only), LEFT JOIN (all left rows), RIGHT JOIN (all right rows), CROSS JOIN (every combination), self-join (table to itself).
- MySQL has no FULL OUTER JOIN; emulate it with LEFT JOIN UNION RIGHT JOIN.
- The ON clause defines how rows match; USING(col) is a shortcut when both columns have the same name.
- NATURAL JOIN auto-joins on all same-named columns – risky, avoid it.
- Join columns should be indexed (foreign keys are indexed automatically by InnoDB).
- Always check row counts after a join: duplicates usually signal a wrong join condition.

**🧩 Syntax**

```sql
SELECT ... FROM t1 [INNER|LEFT|RIGHT|CROSS] JOIN t2 ON t1.col = t2.col;
SELECT ... FROM t1 JOIN t2 USING (col);
```

**📥 Existing Output – Before**

Table data / query result before the example:

```sql
SELECT * FROM customers; SELECT * FROM orders;
```

```text
+-------------+-------+--------+
| customer_id | name  | city   |
+-------------+-------+--------+
|           1 | Asha  | Pune   |
|           2 | Ravi  | Mumbai |
|           3 | Meena | Pune   |
|           4 | Kiran | Delhi  |
+-------------+-------+--------+
+----------+-------------+--------+------------+-----------+
| order_id | customer_id | amount | order_date | status    |
+----------+-------------+--------+------------+-----------+
|      101 |           1 | 500.00 | 2024-01-10 | shipped   |
|      102 |           1 | 300.00 | 2024-02-15 | shipped   |
|      103 |           2 | 700.00 | 2024-02-20 | pending   |
|      104 |           3 | 150.00 | 2024-03-05 | cancelled |
|      105 |           2 | 250.00 | 2024-03-18 | shipped   |
|      106 |           9 |  99.00 | 2024-03-20 | pending   |
+----------+-------------+--------+------------+-----------+
```

**▶️ Example**

```sql
SELECT c.name, o.order_id, o.amount FROM customers c JOIN orders o ON o.customer_id = c.customer_id ORDER BY o.order_id;
SELECT c.name, o.order_id FROM customers c JOIN orders o USING (customer_id) WHERE o.status='shipped';
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+-------+----------+--------+
| name  | order_id | amount |
+-------+----------+--------+
| Asha  |      101 | 500.00 |
| Asha  |      102 | 300.00 |
| Ravi  |      103 | 700.00 |
| Meena |      104 | 150.00 |
| Ravi  |      105 | 250.00 |
+-------+----------+--------+
+------+----------+
| name | order_id |
+------+----------+
| Asha |      101 |
| Asha |      102 |
| Ravi |      105 |
+------+----------+
```


<a id="t16"></a>
### 16. INNER JOIN

**Group:** MySQL Basics › Section 4. Joining tables

**📖 Description**

- INNER JOIN returns only rows that have a match in both tables.
- Rows without a partner in the other table are dropped, which can silently hide data.
- JOIN alone means INNER JOIN in MySQL.
- ON holds the join condition; WHERE adds extra filters (for inner joins both behave the same).
- Joining many tables: each additional JOIN adds an ON.
- Row count of the result = number of matching pairs (one-to-many gives one row per child).
- Order-106 has an unknown customer 9 and customer Kiran has no orders – both vanish here.

**🧩 Syntax**

```sql
SELECT cols FROM t1 INNER JOIN t2 ON t1.key = t2.key;
```

**📥 Existing Output – Before**

Table data / query result before the example:

```sql
SELECT order_id, customer_id FROM orders;
```

```text
+----------+-------------+
| order_id | customer_id |
+----------+-------------+
|      101 |           1 |
|      102 |           1 |
|      103 |           2 |
|      104 |           3 |
|      105 |           2 |
|      106 |           9 |
+----------+-------------+
```

**▶️ Example**

```sql
SELECT c.customer_id, c.name, o.order_id, o.amount FROM customers c INNER JOIN orders o ON c.customer_id = o.customer_id ORDER BY c.customer_id, o.order_id;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+-------------+-------+----------+--------+
| customer_id | name  | order_id | amount |
+-------------+-------+----------+--------+
|           1 | Asha  |      101 | 500.00 |
|           1 | Asha  |      102 | 300.00 |
|           2 | Ravi  |      103 | 700.00 |
|           2 | Ravi  |      105 | 250.00 |
|           3 | Meena |      104 | 150.00 |
+-------------+-------+----------+--------+
```


<a id="t17"></a>
### 17. LEFT JOIN

**Group:** MySQL Basics › Section 4. Joining tables

**📖 Description**

- LEFT JOIN returns every row from the left table plus matching rows from the right.
- Where there is no match, the right-side columns are NULL.
- Add WHERE right.key IS NULL to find left rows with NO match (an anti-join).
- Put filters on the right table in ON, not WHERE, otherwise the LEFT JOIN turns into an INNER JOIN.
- LEFT OUTER JOIN and LEFT JOIN are the same.
- Use it to list all customers including those who never ordered.
- COUNT(right.col) counts only matched rows, COUNT(\*) counts the NULL row too.

**🧩 Syntax**

```sql
SELECT cols FROM t1 LEFT [OUTER] JOIN t2 ON t1.key = t2.key;
```

**📥 Existing Output – Before**

Table data / query result before the example:

```sql
SELECT * FROM customers;
```

```text
+-------------+-------+--------+
| customer_id | name  | city   |
+-------------+-------+--------+
|           1 | Asha  | Pune   |
|           2 | Ravi  | Mumbai |
|           3 | Meena | Pune   |
|           4 | Kiran | Delhi  |
+-------------+-------+--------+
```

**▶️ Example**

```sql
SELECT c.name, o.order_id, o.amount FROM customers c LEFT JOIN orders o ON c.customer_id = o.customer_id ORDER BY c.customer_id, o.order_id;
SELECT c.name FROM customers c LEFT JOIN orders o ON c.customer_id = o.customer_id WHERE o.order_id IS NULL;
SELECT c.name, COUNT(o.order_id) AS orders_cnt FROM customers c LEFT JOIN orders o ON c.customer_id = o.customer_id GROUP BY c.customer_id, c.name;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+-------+----------+--------+
| name  | order_id | amount |
+-------+----------+--------+
| Asha  |      101 | 500.00 |
| Asha  |      102 | 300.00 |
| Ravi  |      103 | 700.00 |
| Ravi  |      105 | 250.00 |
| Meena |      104 | 150.00 |
| Kiran |     NULL |   NULL |
+-------+----------+--------+
+-------+
| name  |
+-------+
| Kiran |
+-------+
+-------+------------+
| name  | orders_cnt |
+-------+------------+
| Asha  |          2 |
| Ravi  |          2 |
| Meena |          1 |
| Kiran |          0 |
+-------+------------+
```


<a id="t18"></a>
### 18. RIGHT JOIN

**Group:** MySQL Basics › Section 4. Joining tables

**📖 Description**

- RIGHT JOIN keeps every row of the right table and fills left columns with NULL when there is no match.
- It is the mirror image of LEFT JOIN: A RIGHT JOIN B = B LEFT JOIN A.
- Most teams prefer LEFT JOIN only, by swapping table order, for readability.
- Useful to find right-table rows without partners (orphans) with IS NULL on the left key.
- Here it exposes order 106 whose customer id 9 does not exist.
- RIGHT OUTER JOIN is identical to RIGHT JOIN.
- In MySQL a FULL OUTER JOIN is emulated by LEFT JOIN UNION RIGHT JOIN.

**🧩 Syntax**

```sql
SELECT cols FROM t1 RIGHT [OUTER] JOIN t2 ON t1.key = t2.key;
```

**📥 Existing Output – Before**

Table data / query result before the example:

```sql
SELECT order_id, customer_id FROM orders;
```

```text
+----------+-------------+
| order_id | customer_id |
+----------+-------------+
|      101 |           1 |
|      102 |           1 |
|      103 |           2 |
|      104 |           3 |
|      105 |           2 |
|      106 |           9 |
+----------+-------------+
```

**▶️ Example**

```sql
SELECT c.name, o.order_id, o.customer_id FROM customers c RIGHT JOIN orders o ON c.customer_id = o.customer_id ORDER BY o.order_id;
SELECT o.order_id FROM customers c RIGHT JOIN orders o ON c.customer_id = o.customer_id WHERE c.customer_id IS NULL;
SELECT c.customer_id, o.order_id FROM customers c LEFT JOIN orders o ON c.customer_id=o.customer_id UNION SELECT c.customer_id, o.order_id FROM customers c RIGHT JOIN orders o ON c.customer_id=o.customer_id;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+-------+----------+-------------+
| name  | order_id | customer_id |
+-------+----------+-------------+
| Asha  |      101 |           1 |
| Asha  |      102 |           1 |
| Ravi  |      103 |           2 |
| Meena |      104 |           3 |
| Ravi  |      105 |           2 |
| NULL  |      106 |           9 |
+-------+----------+-------------+
+----------+
| order_id |
+----------+
|      106 |
+----------+
+-------------+----------+
| customer_id | order_id |
+-------------+----------+
|           1 |      102 |
|           1 |      101 |
|           2 |      105 |
|           2 |      103 |
|           3 |      104 |
|           4 |     NULL |
|        NULL |      106 |
+-------------+----------+
```


<a id="t19"></a>
### 19. Self-join

**Group:** MySQL Basics › Section 4. Joining tables

**📖 Description**

- A self-join joins a table to itself, using two different aliases to treat it as two tables.
- Typical for hierarchies where a row points to another row of the same table, e.g. employee → manager.
- One alias plays the child role, the other the parent role.
- Use LEFT JOIN so rows without a parent (the CEO) are not lost.
- Can also compare rows of the same table, e.g. employees with the same salary.
- Remember the ON condition must differentiate the two copies, otherwise rows pair with themselves.
- Aliases are mandatory – otherwise MySQL cannot tell which copy a column belongs to.

**🧩 Syntax**

```sql
SELECT a.col, b.col FROM t a JOIN t b ON a.parent_id = b.id;
```

**📥 Existing Output – Before**

Table data / query result before the example:

```sql
SELECT emp_id, name, manager_id FROM emp;
```

```text
+--------+-------+------------+
| emp_id | name  | manager_id |
+--------+-------+------------+
|      1 | Alice |       NULL |
|      2 | Bob   |          1 |
|      3 | Carol |          1 |
|      4 | David |          3 |
|      5 | Eve   |          1 |
|      6 | Frank |          5 |
|      7 | Grace |          1 |
+--------+-------+------------+
```

**▶️ Example**

```sql
SELECT e.name AS employee, m.name AS manager FROM emp e LEFT JOIN emp m ON e.manager_id = m.emp_id ORDER BY e.emp_id;
SELECT a.name, b.name AS same_salary_as FROM emp a JOIN emp b ON a.salary = b.salary AND a.emp_id < b.emp_id;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+----------+---------+
| employee | manager |
+----------+---------+
| Alice    | NULL    |
| Bob      | Alice   |
| Carol    | Alice   |
| David    | Carol   |
| Eve      | Alice   |
| Frank    | Eve     |
| Grace    | Alice   |
+----------+---------+
+-------+----------------+
| name  | same_salary_as |
+-------+----------------+
| Carol | David          |
+-------+----------------+
```


<a id="t20"></a>
### 20. CROSS JOIN

**Group:** MySQL Basics › Section 4. Joining tables

**📖 Description**

- CROSS JOIN returns the Cartesian product: every row of the first table paired with every row of the second.
- Rows returned = rows(t1) × rows(t2); no ON condition is needed.
- Useful for generating combinations, calendars, test data or all size/colour pairs.
- In MySQL an INNER JOIN without ON behaves like a CROSS JOIN.
- Accidental cross joins (a missing ON) explode row counts – a common performance bug.
- Can be combined with WHERE to turn it into an inner join (old comma syntax).
- Use with small tables or a numbers table.

**🧩 Syntax**

```sql
SELECT cols FROM t1 CROSS JOIN t2;
SELECT cols FROM t1, t2;
```

**📥 Existing Output – Before**

Table data / query result before the example:

```sql
SELECT COUNT(*) AS depts FROM dept; SELECT COUNT(*) AS customers FROM customers;
```

```text
+-------+
| depts |
+-------+
|     4 |
+-------+
+-----------+
| customers |
+-----------+
|         4 |
+-----------+
```

**▶️ Example**

```sql
SELECT d.dept_name, c.name FROM dept d CROSS JOIN customers c ORDER BY d.dept_id, c.customer_id LIMIT 6;
SELECT COUNT(*) AS total_pairs FROM dept CROSS JOIN customers;
SELECT s.size, c.colour FROM (SELECT 'S' size UNION SELECT 'M' UNION SELECT 'L') s CROSS JOIN (SELECT 'red' colour UNION SELECT 'blue') c ORDER BY 1,2;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+-----------+-------+
| dept_name | name  |
+-----------+-------+
| IT        | Asha  |
| IT        | Ravi  |
| IT        | Meena |
| IT        | Kiran |
| HR        | Asha  |
| HR        | Ravi  |
+-----------+-------+
+-------------+
| total_pairs |
+-------------+
|          16 |
+-------------+
+------+--------+
| size | colour |
+------+--------+
| L    | blue   |
| L    | red    |
| M    | blue   |
| M    | red    |
| S    | blue   |
| S    | red    |
+------+--------+
```


#### Section 5. Grouping data


<a id="t21"></a>
### 21. GROUP BY

**Group:** MySQL Basics › Section 5. Grouping data

**📖 Description**

- GROUP BY collapses rows that share the same values in the grouping columns into one summary row per group.
- Aggregate functions (COUNT, SUM, AVG, MIN, MAX) then calculate per group.
- Every non-aggregated column in the SELECT list must appear in GROUP BY (ONLY_FULL_GROUP_BY mode, default in 8.0) or be functionally dependent on it.
- NULLs form a single group.
- WHERE filters rows before grouping; HAVING filters groups after.
- You can group by expressions (YEAR(date)) and by several columns.
- ORDER BY after GROUP BY sorts the summary rows; MySQL 8 no longer sorts groups implicitly.

**🧩 Syntax**

```sql
SELECT col, AGG(col2) FROM t GROUP BY col;
```

**📥 Existing Output – Before**

Table data / query result before the example:

```sql
SELECT region, amount FROM sales;
```

```text
+--------+--------+
| region | amount |
+--------+--------+
| East   |    100 |
| East   |    250 |
| West   |    300 |
| West   |    150 |
| East   |    400 |
| North  |     50 |
+--------+--------+
```

**▶️ Example**

```sql
SELECT region, COUNT(*) AS cnt, SUM(amount) AS total, AVG(amount) AS avg_amt, MAX(amount) AS biggest FROM sales GROUP BY region ORDER BY total DESC;
SELECT YEAR(sale_date) y, MONTH(sale_date) m, SUM(amount) total FROM sales GROUP BY y, m ORDER BY y, m;
SELECT dept_id, COUNT(*) AS head_count FROM emp GROUP BY dept_id;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+--------+-----+-------+----------+---------+
| region | cnt | total | avg_amt  | biggest |
+--------+-----+-------+----------+---------+
| East   |   3 |   750 | 250.0000 |     400 |
| West   |   2 |   450 | 225.0000 |     300 |
| North  |   1 |    50 |  50.0000 |      50 |
+--------+-----+-------+----------+---------+
+------+------+-------+
| y    | m    | total |
+------+------+-------+
| 2024 |    1 |   350 |
| 2024 |    2 |   450 |
| 2024 |    3 |   450 |
+------+------+-------+
+---------+------------+
| dept_id | head_count |
+---------+------------+
|      10 |          2 |
|      20 |          2 |
|      30 |          2 |
|    NULL |          1 |
+---------+------------+
```


<a id="t22"></a>
### 22. HAVING

**Group:** MySQL Basics › Section 5. Grouping data

**📖 Description**

- HAVING filters groups after aggregation, just as WHERE filters rows before it.
- It may reference aggregate functions (HAVING SUM(x) &gt; 100) which WHERE cannot.
- MySQL also lets HAVING use select-list aliases.
- Conditions that don't involve aggregates belong in WHERE – they filter earlier and run faster.
- HAVING without GROUP BY treats the whole result as one group.
- Execution order: WHERE → GROUP BY → HAVING → SELECT → ORDER BY.
- Use it for questions such as 'regions with total sales above 300'.

**🧩 Syntax**

```sql
SELECT col, AGG(x) FROM t GROUP BY col HAVING AGG(x) condition;
```

**📥 Existing Output – Before**

Table data / query result before the example:

```sql
SELECT region, SUM(amount) total FROM sales GROUP BY region;
```

```text
+--------+-------+
| region | total |
+--------+-------+
| East   |   750 |
| West   |   450 |
| North  |    50 |
+--------+-------+
```

**▶️ Example**

```sql
SELECT region, SUM(amount) AS total FROM sales GROUP BY region HAVING total > 300;
SELECT region, SUM(amount) AS total FROM sales WHERE sale_date >= '2024-02-01' GROUP BY region HAVING SUM(amount) >= 300;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+--------+-------+
| region | total |
+--------+-------+
| East   |   750 |
| West   |   450 |
+--------+-------+
+--------+-------+
| region | total |
+--------+-------+
| West   |   450 |
| East   |   400 |
+--------+-------+
```


<a id="t23"></a>
### 23. HAVING COUNT

**Group:** MySQL Basics › Section 5. Grouping data

**📖 Description**

- HAVING COUNT(\*) filters groups by how many rows they contain.
- It is the standard way to find duplicates (groups with COUNT(\*) &gt; 1).
- Also answers 'customers with at least N orders' or 'departments with more than 1 employee'.
- COUNT(DISTINCT col) inside HAVING counts unique values per group.
- Combine with GROUP BY on one or several columns.
- The condition is checked after all rows of a group are counted.
- Add ORDER BY COUNT(\*) DESC to see the worst offenders first.

**🧩 Syntax**

```sql
... GROUP BY col HAVING COUNT(*) > n;
```

**📥 Existing Output – Before**

Table data / query result before the example:

```sql
SELECT dept_id, COUNT(*) cnt FROM emp GROUP BY dept_id;
```

```text
+---------+-----+
| dept_id | cnt |
+---------+-----+
|      10 |   2 |
|      20 |   2 |
|      30 |   2 |
|    NULL |   1 |
+---------+-----+
```

**▶️ Example**

```sql
SELECT dept_id, COUNT(*) AS cnt FROM emp GROUP BY dept_id HAVING COUNT(*) > 1;
SELECT customer_id, COUNT(*) AS orders_cnt FROM orders GROUP BY customer_id HAVING COUNT(*) >= 2;
SELECT salary, COUNT(*) AS same_salary FROM emp GROUP BY salary HAVING COUNT(*) > 1;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+---------+-----+
| dept_id | cnt |
+---------+-----+
|      10 |   2 |
|      20 |   2 |
|      30 |   2 |
+---------+-----+
+-------------+------------+
| customer_id | orders_cnt |
+-------------+------------+
|           1 |          2 |
|           2 |          2 |
+-------------+------------+
+----------+-------------+
| salary   | same_salary |
+----------+-------------+
| 60000.75 |           2 |
+----------+-------------+
```


<a id="t24"></a>
### 24. ROLLUP

**Group:** MySQL Basics › Section 5. Grouping data

**📖 Description**

- WITH ROLLUP adds subtotal and grand-total rows to a GROUP BY result.
- For GROUP BY a, b it produces rows for (a,b), subtotal (a, NULL) and a grand total (NULL, NULL).
- The NULLs in the extra rows mean 'all values'; use GROUPING() to tell them from real NULLs.
- Great for reports without writing several queries and UNIONs.
- In MySQL 8 you cannot combine WITH ROLLUP with ORDER BY on the same query level; wrap it in a derived table.
- The column order in GROUP BY decides which subtotals appear.
- Needs the aggregated columns, not DISTINCT.

**🧩 Syntax**

```sql
SELECT a, b, AGG(x) FROM t GROUP BY a, b WITH ROLLUP;
GROUPING(col)
```

**📥 Existing Output – Before**

Table data / query result before the example:

```sql
SELECT region, sale_date, amount FROM sales ORDER BY region;
```

```text
+--------+------------+--------+
| region | sale_date  | amount |
+--------+------------+--------+
| East   | 2024-01-05 |    100 |
| East   | 2024-01-20 |    250 |
| East   | 2024-03-02 |    400 |
| North  | 2024-03-15 |     50 |
| West   | 2024-02-11 |    300 |
| West   | 2024-02-25 |    150 |
+--------+------------+--------+
```

**▶️ Example**

```sql
SELECT region, SUM(amount) AS total FROM sales GROUP BY region WITH ROLLUP;
SELECT IF(GROUPING(region),'ALL REGIONS',region) AS region, IF(GROUPING(m),'ALL MONTHS',m) AS month, SUM(amount) AS total FROM (SELECT region, MONTH(sale_date) AS m, amount FROM sales) x GROUP BY region, m WITH ROLLUP;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+--------+-------+
| region | total |
+--------+-------+
| East   |   750 |
| North  |    50 |
| West   |   450 |
| NULL   |  1250 |
+--------+-------+
+-------------+------------+-------+
| region      | month      | total |
+-------------+------------+-------+
| East        | 1          |   350 |
| East        | 3          |   400 |
| East        | ALL MONTHS |   750 |
| North       | 3          |    50 |
| North       | ALL MONTHS |    50 |
| West        | 2          |   450 |
| West        | ALL MONTHS |   450 |
| ALL REGIONS | ALL MONTHS |  1250 |
+-------------+------------+-------+
```


#### Section 6. Subqueries


<a id="t25"></a>
### 25. Subquery

**Group:** MySQL Basics › Section 6. Subqueries

**📖 Description**

- A subquery is a SELECT nested inside another statement, written in parentheses.
- Scalar subquery returns one value and can be used wherever an expression is allowed.
- Column subquery returns one column and is used with IN, ANY, ALL.
- Row/table subqueries return several columns or rows (derived tables, EXISTS).
- Correlated subqueries refer to columns of the outer query and run once per outer row, which can be slow; often a JOIN is faster.
- Subqueries can appear in SELECT, FROM, WHERE, HAVING and in UPDATE/DELETE.
- A scalar subquery returning more than one row raises error 1242.

**🧩 Syntax**

```sql
SELECT ... WHERE col op (SELECT ...);
SELECT (SELECT ...) AS x FROM t;
```

**📥 Existing Output – Before**

Table data / query result before the example:

```sql
SELECT emp_id, name, dept_id, salary FROM emp ORDER BY salary DESC;
```

```text
+--------+-------+---------+----------+
| emp_id | name  | dept_id | salary   |
+--------+-------+---------+----------+
|      1 | Alice |      10 | 90000.50 |
|      2 | Bob   |      10 | 75000.00 |
|      3 | Carol |      20 | 60000.75 |
|      4 | David |      20 | 60000.75 |
|      7 | Grace |    NULL | 55000.00 |
|      5 | Eve   |      30 | 50000.00 |
|      6 | Frank |      30 | 45000.25 |
+--------+-------+---------+----------+
```

**▶️ Example**

```sql
SELECT name, salary FROM emp WHERE salary > (SELECT AVG(salary) FROM emp);
SELECT name, salary, (SELECT MAX(salary) FROM emp) - salary AS gap_to_top FROM emp ORDER BY gap_to_top LIMIT 3;
SELECT name FROM emp e WHERE salary = (SELECT MAX(salary) FROM emp WHERE dept_id = e.dept_id);
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+-------+----------+
| name  | salary   |
+-------+----------+
| Alice | 90000.50 |
| Bob   | 75000.00 |
+-------+----------+
+-------+----------+------------+
| name  | salary   | gap_to_top |
+-------+----------+------------+
| Alice | 90000.50 |       0.00 |
| Bob   | 75000.00 |   15000.50 |
| Carol | 60000.75 |   29999.75 |
+-------+----------+------------+
+-------+
| name  |
+-------+
| Alice |
| Carol |
| David |
| Eve   |
+-------+
```


<a id="t26"></a>
### 26. Derived table

**Group:** MySQL Basics › Section 6. Subqueries

**📖 Description**

- A derived table is a subquery in the FROM clause that behaves like a temporary table for that query only.
- It must have an alias.
- Useful to aggregate first and then join or filter the aggregate (top-N per group, averages of averages).
- MySQL 8 can merge simple derived tables into the outer query, so they are not always materialized.
- In MySQL 8.0.14+ a derived table may be LATERAL and refer to preceding tables in FROM.
- A CTE (WITH) expresses the same idea more readably and can be reused.
- Column names come from the inner select list or an alias list.

**🧩 Syntax**

```sql
SELECT ... FROM (SELECT ...) AS alias;
```

**📥 Existing Output – Before**

Table data / query result before the example:

```sql
SELECT dept_id, ROUND(AVG(salary),2) avg_sal FROM emp GROUP BY dept_id;
```

```text
+---------+----------+
| dept_id | avg_sal  |
+---------+----------+
|      10 | 82500.25 |
|      20 | 60000.75 |
|      30 | 47500.13 |
|    NULL | 55000.00 |
+---------+----------+
```

**▶️ Example**

```sql
SELECT d.dept_name, x.avg_sal FROM (SELECT dept_id, AVG(salary) AS avg_sal FROM emp GROUP BY dept_id) AS x JOIN dept d ON d.dept_id = x.dept_id WHERE x.avg_sal > 55000;
SELECT MAX(avg_sal) AS highest_dept_avg FROM (SELECT AVG(salary) AS avg_sal FROM emp GROUP BY dept_id) t;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+-----------+--------------+
| dept_name | avg_sal      |
+-----------+--------------+
| IT        | 82500.250000 |
| HR        | 60000.750000 |
+-----------+--------------+
+------------------+
| highest_dept_avg |
+------------------+
|     82500.250000 |
+------------------+
```


<a id="t27"></a>
### 27. EXISTS

**Group:** MySQL Basics › Section 6. Subqueries

**📖 Description**

- EXISTS tests whether a subquery returns at least one row; it returns TRUE or FALSE.
- The subquery's select list is irrelevant (SELECT 1 is customary) – only row existence counts.
- NOT EXISTS finds rows with no related rows and, unlike NOT IN, is not fooled by NULLs.
- Usually correlated: the subquery refers to the outer row.
- It stops at the first match, so it is efficient for 'has any' questions on large child tables.
- EXISTS can often replace DISTINCT + JOIN or IN.
- Can also be used with UPDATE/DELETE to restrict rows.

**🧩 Syntax**

```sql
WHERE [NOT] EXISTS (SELECT 1 FROM t2 WHERE t2.key = t1.key)
```

**📥 Existing Output – Before**

Table data / query result before the example:

```sql
SELECT customer_id, name FROM customers;
```

```text
+-------------+-------+
| customer_id | name  |
+-------------+-------+
|           1 | Asha  |
|           2 | Ravi  |
|           3 | Meena |
|           4 | Kiran |
+-------------+-------+
```

**▶️ Example**

```sql
SELECT name FROM customers c WHERE EXISTS (SELECT 1 FROM orders o WHERE o.customer_id = c.customer_id AND o.status='shipped');
SELECT name FROM customers c WHERE NOT EXISTS (SELECT 1 FROM orders o WHERE o.customer_id = c.customer_id);
SELECT EXISTS (SELECT 1 FROM orders WHERE amount > 1000) AS any_big_order;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+------+
| name |
+------+
| Asha |
| Ravi |
+------+
+-------+
| name  |
+-------+
| Kiran |
+-------+
+---------------+
| any_big_order |
+---------------+
|             0 |
+---------------+
```


#### Section 7. Set operators


<a id="t28"></a>
### 28. UNION

**Group:** MySQL Basics › Section 7. Set operators

**📖 Description**

- UNION combines the result sets of two or more SELECTs into one.
- Every SELECT must return the same number of columns with compatible types; column names come from the first SELECT.
- UNION removes duplicate rows (it sorts/hashes to do so); UNION ALL keeps duplicates and is faster.
- ORDER BY and LIMIT at the end apply to the whole union; wrap individual selects in parentheses to limit them separately.
- Handy for merging similar tables (archive + current) and for emulating FULL OUTER JOIN.
- Add a literal column to show the source of each row.
- Use UNION ALL when you know rows are distinct.

**🧩 Syntax**

```sql
SELECT ... UNION [ALL|DISTINCT] SELECT ...;
```

**📥 Existing Output – Before**

Table data / query result before the example:

```sql
SELECT 'customers' AS src, city FROM customers;
```

```text
+-----------+--------+
| src       | city   |
+-----------+--------+
| customers | Pune   |
| customers | Mumbai |
| customers | Pune   |
| customers | Delhi  |
+-----------+--------+
```

**▶️ Example**

```sql
SELECT city FROM customers UNION SELECT dept_name FROM dept ORDER BY 1;
SELECT city AS value, 'customer city' AS source FROM customers UNION ALL SELECT dept_name, 'department' FROM dept ORDER BY source, value;
(SELECT name, salary FROM emp ORDER BY salary DESC LIMIT 1) UNION ALL (SELECT name, salary FROM emp ORDER BY salary LIMIT 1);
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+---------+
| city    |
+---------+
| Delhi   |
| Finance |
| HR      |
| IT      |
| Mumbai  |
| Pune    |
| Sales   |
+---------+
+---------+---------------+
| value   | source        |
+---------+---------------+
| Delhi   | customer city |
| Mumbai  | customer city |
| Pune    | customer city |
| Pune    | customer city |
| Finance | department    |
| HR      | department    |
| IT      | department    |
| Sales   | department    |
+---------+---------------+
+-------+----------+
| name  | salary   |
+-------+----------+
| Alice | 90000.50 |
| Frank | 45000.25 |
+-------+----------+
```


<a id="t29"></a>
### 29. EXCEPT

**Group:** MySQL Basics › Section 7. Set operators

**📖 Description**

- EXCEPT returns rows from the first query that do not appear in the second (set difference).
- Available in MySQL 8.0.31 and later.
- Duplicates are removed by default (EXCEPT DISTINCT); EXCEPT ALL keeps multiplicity.
- Both queries need the same number of compatible columns.
- Equivalent to a NOT EXISTS / LEFT JOIN … IS NULL anti-join but easier to read and NULL-safe (NULLs compare equal in set operations).
- Order matters: A EXCEPT B ≠ B EXCEPT A.
- On older versions use NOT IN, NOT EXISTS or LEFT JOIN.

**🧩 Syntax**

```sql
SELECT ... EXCEPT [ALL|DISTINCT] SELECT ...;
```

**📥 Existing Output – Before**

Table data / query result before the example:

```sql
SELECT customer_id FROM customers; SELECT DISTINCT customer_id FROM orders;
```

```text
+-------------+
| customer_id |
+-------------+
|           1 |
|           2 |
|           3 |
|           4 |
+-------------+
+-------------+
| customer_id |
+-------------+
|           1 |
|           2 |
|           3 |
|           9 |
+-------------+
```

**▶️ Example**

```sql
SELECT customer_id FROM customers EXCEPT SELECT customer_id FROM orders;
SELECT customer_id FROM orders EXCEPT SELECT customer_id FROM customers;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+-------------+
| customer_id |
+-------------+
|           4 |
+-------------+
+-------------+
| customer_id |
+-------------+
|           9 |
+-------------+
```


<a id="t30"></a>
### 30. INTERSECT

**Group:** MySQL Basics › Section 7. Set operators

**📖 Description**

- INTERSECT returns only the rows present in both result sets.
- Available since MySQL 8.0.31; INTERSECT DISTINCT is the default, INTERSECT ALL keeps duplicates.
- The two queries must have the same number of columns with compatible types.
- Equivalent to an INNER JOIN / EXISTS on all selected columns.
- NULLs are treated as equal inside set operators.
- Precedence: INTERSECT binds tighter than UNION and EXCEPT.
- Use it to find common keys, such as customers who both ordered and exist in the master table.

**🧩 Syntax**

```sql
SELECT ... INTERSECT [ALL|DISTINCT] SELECT ...;
```

**📥 Existing Output – Before**

Table data / query result before the example:

```sql
SELECT customer_id FROM customers; SELECT DISTINCT customer_id FROM orders;
```

```text
+-------------+
| customer_id |
+-------------+
|           1 |
|           2 |
|           3 |
|           4 |
+-------------+
+-------------+
| customer_id |
+-------------+
|           1 |
|           2 |
|           3 |
|           9 |
+-------------+
```

**▶️ Example**

```sql
SELECT customer_id FROM customers INTERSECT SELECT customer_id FROM orders;
SELECT dept_id FROM emp INTERSECT SELECT dept_id FROM dept ORDER BY dept_id;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+-------------+
| customer_id |
+-------------+
|           1 |
|           2 |
|           3 |
+-------------+
+---------+
| dept_id |
+---------+
|      10 |
|      20 |
|      30 |
+---------+
```


#### Section 8. Managing databases


<a id="t31"></a>
### 31. Selecting a database (USE)

**Group:** MySQL Basics › Section 8. Managing databases

**📖 Description**

- USE db_name makes a database the default for the current session.
- After USE, unqualified table names refer to that database; you can still write db.table to reach others.
- DATABASE() or SCHEMA() returns the current default database (NULL if none).
- The client option mysql -D db or the connection URL can select it at connect time.
- SHOW DATABASES lists the databases you may see; information_schema.schemata has more detail.
- Database names map to directories on disk, so on Linux they are case-sensitive (lower_case_table_names).
- Using a database you have no privileges on gives ERROR 1044/1049.

**🧩 Syntax**

```sql
USE db_name;
SELECT DATABASE();
SHOW DATABASES [LIKE 'pattern'];
```

**📥 Existing Output – Before**

Table data / query result before the example:

```sql
SELECT DATABASE() AS current_db;
```

```text
+------------+
| current_db |
+------------+
| fn         |
+------------+
```

**▶️ Example**

```sql
CREATE DATABASE IF NOT EXISTS shop_demo;
USE shop_demo;
SELECT DATABASE() AS now_using;
SHOW DATABASES LIKE 'shop%';
SELECT COUNT(*) AS fn_emp FROM fn.emp;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+-----------+
| now_using |
+-----------+
| shop_demo |
+-----------+
+------------------+
| Database (shop%) |
+------------------+
| shop_demo        |
+------------------+
+--------+
| fn_emp |
+--------+
|      7 |
+--------+
```


<a id="t32"></a>
### 32. CREATE DATABASE

**Group:** MySQL Basics › Section 8. Managing databases

**📖 Description**

- CREATE DATABASE (or CREATE SCHEMA) creates a new empty database.
- IF NOT EXISTS avoids an error when it already exists.
- CHARACTER SET and COLLATE set the defaults for tables created inside it.
- Use utf8mb4 (the default in 8.0) to store all Unicode including emoji.
- It creates a directory under the data directory; the account needs the CREATE privilege.
- Schema and database are synonyms in MySQL.
- Check the result with SHOW CREATE DATABASE.

**🧩 Syntax**

```sql
CREATE DATABASE [IF NOT EXISTS] db_name [CHARACTER SET cs] [COLLATE coll];
```

**📥 Existing Output – Before**

Table data / query result before the example:

```sql
SHOW DATABASES LIKE 'shop%';
```

```text
(no rows)
```

**▶️ Example**

```sql
CREATE DATABASE shop_demo CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci;
CREATE DATABASE IF NOT EXISTS shop_demo;
SHOW CREATE DATABASE shop_demo;
SHOW DATABASES LIKE 'shop%';
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+-----------+-------------------------------------------------------------------------------------------------------------------------------------+
| Database  | Create Database                                                                                                                     |
+-----------+-------------------------------------------------------------------------------------------------------------------------------------+
| shop_demo | CREATE DATABASE `shop_demo` /*!40100 DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci */ /*!80016 DEFAULT ENCRYPTION='N' */ |
+-----------+-------------------------------------------------------------------------------------------------------------------------------------+
+------------------+
| Database (shop%) |
+------------------+
| shop_demo        |
+------------------+
```


<a id="t33"></a>
### 33. DROP DATABASE

**Group:** MySQL Basics › Section 8. Managing databases

**📖 Description**

- DROP DATABASE deletes a database and ALL its tables, views, routines and data – irreversibly.
- IF EXISTS suppresses the error when it does not exist.
- It cannot be rolled back (DDL causes an implicit commit).
- Check the target with SELECT DATABASE() before running it.
- Requires the DROP privilege on the database.
- Use backups (mysqldump) before dropping anything important.
- DROP SCHEMA is the same statement.

**🧩 Syntax**

```sql
DROP DATABASE [IF EXISTS] db_name;
```

**📥 Existing Output – Before**

Table data / query result before the example:

```sql
CREATE DATABASE scratch_db; SHOW DATABASES LIKE 'scratch%';
```

```text
+---------------------+
| Database (scratch%) |
+---------------------+
| scratch_db          |
+---------------------+
```

**▶️ Example**

```sql
DROP DATABASE scratch_db;
DROP DATABASE IF EXISTS scratch_db;
SHOW DATABASES LIKE 'scratch%';
DROP DATABASE nonexistent_db;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
ERROR 1008 (HY000) at line 4: Can't drop database 'nonexistent_db'; database doesn't exist
```

> ⚠️ This example contains statements that **fail on purpose**; the `ERROR …` lines in the output are real server messages and are part of the lesson.


#### Section 9. Working with tables


<a id="t34"></a>
### 34. MySQL storage engines

**Group:** MySQL Basics › Section 9. Working with tables

**📖 Description**

- A storage engine is the component that stores, indexes and retrieves a table's data.
- InnoDB is the default: transactions (ACID), row-level locking, foreign keys, crash recovery.
- MyISAM is older: table locks, no transactions, no foreign keys; avoid for new work.
- MEMORY keeps data in RAM (lost on restart), CSV stores plain files, ARCHIVE compresses insert-only data, BLACKHOLE discards writes, MERGE unions MyISAM tables.
- Choose per table with ENGINE=...; mixing engines in one transaction is unsafe.
- SHOW ENGINES lists what is available and which supports transactions.
- Almost every interview answer is: use InnoDB.

**🧩 Syntax**

```sql
CREATE TABLE t (...) ENGINE=InnoDB;
SHOW ENGINES;
ALTER TABLE t ENGINE=InnoDB;
```

**📥 Existing Output – Before**

Table data / query result before the example:

```sql
SELECT @@default_storage_engine AS default_engine;
```

```text
+----------------+
| default_engine |
+----------------+
| InnoDB         |
+----------------+
```

**▶️ Example**

```sql
SELECT ENGINE, SUPPORT, TRANSACTIONS, XA, SAVEPOINTS FROM information_schema.ENGINES ORDER BY ENGINE;
CREATE TABLE t_inno (id INT) ENGINE=InnoDB;
CREATE TABLE t_mem (id INT) ENGINE=MEMORY;
SELECT TABLE_NAME, ENGINE FROM information_schema.TABLES WHERE TABLE_SCHEMA='fn' AND TABLE_NAME LIKE 't\_%';
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+--------------------+---------+--------------+------+------------+
| ENGINE             | SUPPORT | TRANSACTIONS | XA   | SAVEPOINTS |
+--------------------+---------+--------------+------+------------+
| ARCHIVE            | YES     | NO           | NO   | NO         |
| BLACKHOLE          | YES     | NO           | NO   | NO         |
| CSV                | YES     | NO           | NO   | NO         |
| FEDERATED          | NO      | NULL         | NULL | NULL       |
| InnoDB             | DEFAULT | YES          | YES  | YES        |
| MEMORY             | YES     | NO           | NO   | NO         |
| MRG_MYISAM         | YES     | NO           | NO   | NO         |
| MyISAM             | YES     | NO           | NO   | NO         |
| PERFORMANCE_SCHEMA | YES     | NO           | NO   | NO         |
+--------------------+---------+--------------+------+------------+
+------------+--------+
| TABLE_NAME | ENGINE |
+------------+--------+
| t_inno     | InnoDB |
| t_mem      | MEMORY |
+------------+--------+
```


<a id="t35"></a>
### 35. CREATE TABLE

**Group:** MySQL Basics › Section 9. Working with tables

**📖 Description**

- CREATE TABLE defines a new table: column names, data types, constraints and options.
- Each column has a name, a type and optional attributes (NOT NULL, DEFAULT, AUTO_INCREMENT, UNIQUE, PRIMARY KEY, COMMENT).
- Table-level constraints (PRIMARY KEY, FOREIGN KEY, UNIQUE, CHECK, INDEX) can be listed after the columns.
- IF NOT EXISTS avoids an error if the table exists.
- CREATE TABLE new LIKE old copies the structure; CREATE TABLE new AS SELECT … copies structure and data (without keys).
- ENGINE, CHARSET, COLLATE and COMMENT are table options.
- SHOW CREATE TABLE shows the exact DDL MySQL stored.

**🧩 Syntax**

```sql
CREATE TABLE [IF NOT EXISTS] t (
  col type [constraints], ...,
  [table constraints]
) ENGINE=InnoDB;
```

**📥 Existing Output – Before**

> Nothing exists yet – we create the table.

**▶️ Example**

```sql
CREATE TABLE product (
  product_id INT AUTO_INCREMENT PRIMARY KEY,
  sku VARCHAR(20) NOT NULL UNIQUE,
  name VARCHAR(50) NOT NULL,
  price DECIMAL(8,2) NOT NULL DEFAULT 0.00,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB COMMENT='Product master';
DESCRIBE product;
CREATE TABLE emp_copy LIKE emp;
CREATE TABLE emp_high AS SELECT * FROM emp WHERE salary > 60000;
SELECT COUNT(*) AS rows_in_emp_high FROM emp_high;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+------------+--------------+------+-----+-------------------+-------------------+
| Field      | Type         | Null | Key | Default           | Extra             |
+------------+--------------+------+-----+-------------------+-------------------+
| product_id | int          | NO   | PRI | NULL              | auto_increment    |
| sku        | varchar(20)  | NO   | UNI | NULL              |                   |
| name       | varchar(50)  | NO   |     | NULL              |                   |
| price      | decimal(8,2) | NO   |     | 0.00              |                   |
| created_at | timestamp    | YES  |     | CURRENT_TIMESTAMP | DEFAULT_GENERATED |
+------------+--------------+------+-----+-------------------+-------------------+
+------------------+
| rows_in_emp_high |
+------------------+
|                4 |
+------------------+
```


<a id="t36"></a>
### 36. MySQL data types (overview)

**Group:** MySQL Basics › Section 9. Working with tables

**📖 Description**

- Choosing the smallest suitable type saves memory, disk and index space.
- Numeric: TINYINT, SMALLINT, MEDIUMINT, INT, BIGINT, DECIMAL(p,s), FLOAT, DOUBLE, BIT, BOOLEAN.
- String: CHAR, VARCHAR, TEXT family, BINARY, VARBINARY, BLOB family, ENUM, SET.
- Date/time: DATE, TIME, DATETIME, TIMESTAMP, YEAR.
- Other: JSON, spatial types (POINT, POLYGON…).
- Use DECIMAL for money, never FLOAT/DOUBLE; use DATETIME/TIMESTAMP for moments, not strings.
- Details for each type follow in Section 11.

**🧩 Syntax**

```sql
INT | BIGINT | DECIMAL(10,2) | VARCHAR(n) | TEXT | DATE | DATETIME | TIMESTAMP | JSON | ENUM('a','b') ...
```

**📥 Existing Output – Before**

> —

**▶️ Example**

```sql
CREATE TABLE type_demo (a TINYINT, b INT, c BIGINT, d DECIMAL(8,2), e FLOAT, f VARCHAR(10), g CHAR(3), h TEXT, i DATE, j DATETIME, k TIMESTAMP NULL, l JSON, m ENUM('S','M','L'));
SELECT COLUMN_NAME, COLUMN_TYPE FROM information_schema.COLUMNS WHERE TABLE_SCHEMA='fn' AND TABLE_NAME='type_demo' ORDER BY ORDINAL_POSITION;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+-------------+-------------------+
| COLUMN_NAME | COLUMN_TYPE       |
+-------------+-------------------+
| a           | tinyint           |
| b           | int               |
| c           | bigint            |
| d           | decimal(8,2)      |
| e           | float             |
| f           | varchar(10)       |
| g           | char(3)           |
| h           | text              |
| i           | date              |
| j           | datetime          |
| k           | timestamp         |
| l           | json              |
| m           | enum('S','M','L') |
+-------------+-------------------+
```


<a id="t37"></a>
### 37. AUTO_INCREMENT

**Group:** MySQL Basics › Section 9. Working with tables

**📖 Description**

- AUTO_INCREMENT generates a unique, ever-increasing integer for new rows automatically.
- Only one AUTO_INCREMENT column per table, and it must be indexed (normally the PRIMARY KEY).
- Omit the column (or insert NULL/0) in INSERT and MySQL assigns the next number.
- LAST_INSERT_ID() returns the value generated by your session's last INSERT (safe under concurrency).
- Gaps appear after rollbacks, deleted rows or failed inserts – do not rely on gap-free numbers.
- The counter is stored in the table metadata; in MySQL 8 it survives restarts. innodb_autoinc_lock_mode controls batching.
- Reset with ALTER TABLE t AUTO_INCREMENT = n (cannot go below max(id)+1).

**🧩 Syntax**

```sql
id INT AUTO_INCREMENT PRIMARY KEY
ALTER TABLE t AUTO_INCREMENT = 1000;
```

**📥 Existing Output – Before**

> Empty table with AUTO_INCREMENT id.

**▶️ Example**

```sql
CREATE TABLE ticket (id INT AUTO_INCREMENT PRIMARY KEY, title VARCHAR(20));
INSERT INTO ticket (title) VALUES ('first'),('second');
INSERT INTO ticket (id,title) VALUES (10,'jump');
INSERT INTO ticket (title) VALUES ('after jump');
SELECT LAST_INSERT_ID() AS last_id;
SELECT * FROM ticket;
ALTER TABLE ticket AUTO_INCREMENT = 500;
INSERT INTO ticket (title) VALUES ('five hundred');
SELECT * FROM ticket ORDER BY id;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+---------+
| last_id |
+---------+
|      11 |
+---------+
+----+------------+
| id | title      |
+----+------------+
|  1 | first      |
|  2 | second     |
| 10 | jump       |
| 11 | after jump |
+----+------------+
+-----+--------------+
| id  | title        |
+-----+--------------+
|   1 | first        |
|   2 | second       |
|  10 | jump         |
|  11 | after jump   |
| 500 | five hundred |
+-----+--------------+
```


<a id="t38"></a>
### 38. ALTER TABLE

**Group:** MySQL Basics › Section 9. Working with tables

**📖 Description**

- ALTER TABLE changes the structure of an existing table.
- Common actions: ADD/DROP/MODIFY/CHANGE COLUMN, ADD/DROP INDEX, ADD/DROP constraints, RENAME, change ENGINE/charset.
- Several actions can be combined in one statement (one table rebuild).
- MODIFY keeps the name and changes the definition; CHANGE renames and redefines; RENAME COLUMN only renames (8.0).
- ALGORITHM=INSTANT/INPLACE/COPY and LOCK=NONE/SHARED/EXCLUSIVE control online behaviour; INSTANT adds columns without rebuilding (8.0.12+).
- On big tables test the duration; COPY algorithm blocks writes.
- Always back up first; DDL cannot be rolled back.

**🧩 Syntax**

```sql
ALTER TABLE t ADD COLUMN c type [AFTER x];
ALTER TABLE t MODIFY c new_type;
ALTER TABLE t CHANGE old new type;
ALTER TABLE t DROP COLUMN c;
```

**📥 Existing Output – Before**

Table data / query result before the example:

```sql
DESCRIBE dept;
```

```text
+-----------+-------------+------+-----+---------+-------+
| Field     | Type        | Null | Key | Default | Extra |
+-----------+-------------+------+-----+---------+-------+
| dept_id   | int         | NO   | PRI | NULL    |       |
| dept_name | varchar(20) | YES  |     | NULL    |       |
+-----------+-------------+------+-----+---------+-------+
```

**▶️ Example**

```sql
ALTER TABLE dept ADD COLUMN location VARCHAR(20) DEFAULT 'HQ' AFTER dept_name;
ALTER TABLE dept MODIFY dept_name VARCHAR(40) NOT NULL;
ALTER TABLE dept RENAME COLUMN location TO site;
ALTER TABLE dept ADD INDEX idx_name (dept_name), ALGORITHM=INPLACE, LOCK=NONE;
DESCRIBE dept;
SELECT * FROM dept;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+-----------+-------------+------+-----+---------+-------+
| Field     | Type        | Null | Key | Default | Extra |
+-----------+-------------+------+-----+---------+-------+
| dept_id   | int         | NO   | PRI | NULL    |       |
| dept_name | varchar(40) | NO   | MUL | NULL    |       |
| site      | varchar(20) | YES  |     | HQ      |       |
+-----------+-------------+------+-----+---------+-------+
+---------+-----------+------+
| dept_id | dept_name | site |
+---------+-----------+------+
|      10 | IT        | HQ   |
|      20 | HR        | HQ   |
|      30 | Sales     | HQ   |
|      40 | Finance   | HQ   |
+---------+-----------+------+
```


<a id="t39"></a>
### 39. Renaming tables

**Group:** MySQL Basics › Section 9. Working with tables

**📖 Description**

- RENAME TABLE old TO new changes a table's name atomically.
- It can move a table to another database: RENAME TABLE db1.t TO db2.t.
- Several renames in one statement are executed atomically (useful for table swaps: t→t_old, t_new→t).
- ALTER TABLE old RENAME TO new does the same.
- Indexes, constraints and data stay; views and routines that refer to the old name are NOT updated.
- Needs ALTER and DROP on the old table and CREATE and INSERT on the new one.
- Safe pattern for zero-downtime reloads: build t_new, then swap.

**🧩 Syntax**

```sql
RENAME TABLE old TO new [, old2 TO new2];
ALTER TABLE old RENAME TO new;
```

**📥 Existing Output – Before**

Table data / query result before the example:

```sql
SHOW TABLES;
```

```text
+--------------+
| Tables_in_fn |
+--------------+
| customers    |
| dept         |
| emp          |
| orders       |
| sales        |
+--------------+
```

**▶️ Example**

```sql
RENAME TABLE sales TO sales_2024;
CREATE TABLE sales (id INT);
RENAME TABLE sales TO sales_empty, sales_2024 TO sales;
SHOW TABLES LIKE 'sales%';
SELECT COUNT(*) AS rows_after_swap FROM sales;
CREATE DATABASE other_db;
RENAME TABLE fn.sales_empty TO other_db.sales_empty;
SHOW TABLES FROM other_db;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+-----------------------+
| Tables_in_fn (sales%) |
+-----------------------+
| sales                 |
| sales_empty           |
+-----------------------+
+-----------------+
| rows_after_swap |
+-----------------+
|               6 |
+-----------------+
+--------------------+
| Tables_in_other_db |
+--------------------+
| sales_empty        |
+--------------------+
```


<a id="t40"></a>
### 40. Removing a column from a table

**Group:** MySQL Basics › Section 9. Working with tables

**📖 Description**

- ALTER TABLE … DROP COLUMN removes a column and its data permanently.
- You cannot drop a column that is part of a PRIMARY KEY unless the key changes; columns used in an index shrink that index (and the index disappears if it was the only column).
- Generated columns, views and routines depending on the column may break.
- Foreign key columns must have the constraint dropped first.
- Several columns can be dropped in one statement.
- In 8.0.29+ DROP COLUMN can use ALGORITHM=INSTANT for most tables.
- Take a backup; there is no undo.

**🧩 Syntax**

```sql
ALTER TABLE t DROP COLUMN col [, DROP COLUMN col2];
```

**📥 Existing Output – Before**

Table data / query result before the example:

```sql
DESCRIBE emp;
```

```text
+------------+---------------+------+-----+---------+-------+
| Field      | Type          | Null | Key | Default | Extra |
+------------+---------------+------+-----+---------+-------+
| emp_id     | int           | NO   | PRI | NULL    |       |
| name       | varchar(30)   | YES  |     | NULL    |       |
| dept_id    | int           | YES  |     | NULL    |       |
| salary     | decimal(10,2) | YES  |     | NULL    |       |
| hire_date  | date          | YES  |     | NULL    |       |
| manager_id | int           | YES  |     | NULL    |       |
| email      | varchar(50)   | YES  |     | NULL    |       |
| bonus      | int           | YES  |     | NULL    |       |
+------------+---------------+------+-----+---------+-------+
```

**▶️ Example**

```sql
ALTER TABLE emp DROP COLUMN bonus, DROP COLUMN email;
DESCRIBE emp;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+------------+---------------+------+-----+---------+-------+
| Field      | Type          | Null | Key | Default | Extra |
+------------+---------------+------+-----+---------+-------+
| emp_id     | int           | NO   | PRI | NULL    |       |
| name       | varchar(30)   | YES  |     | NULL    |       |
| dept_id    | int           | YES  |     | NULL    |       |
| salary     | decimal(10,2) | YES  |     | NULL    |       |
| hire_date  | date          | YES  |     | NULL    |       |
| manager_id | int           | YES  |     | NULL    |       |
+------------+---------------+------+-----+---------+-------+
```


<a id="t41"></a>
### 41. Adding a new column to a table

**Group:** MySQL Basics › Section 9. Working with tables

**📖 Description**

- ALTER TABLE … ADD COLUMN adds a column, by default at the end.
- FIRST puts it first, AFTER col places it after an existing column.
- Existing rows receive the DEFAULT value (or NULL if there is none; NOT NULL without default gets the type's implicit default).
- Add several at once: ADD COLUMN (a INT, b INT).
- ALGORITHM=INSTANT makes the add almost free on large tables (8.0.12+).
- Add constraints/indexes with ADD CONSTRAINT / ADD INDEX in the same statement to rebuild once.
- Backfill data with UPDATE afterwards.

**🧩 Syntax**

```sql
ALTER TABLE t ADD COLUMN c type [DEFAULT x] [FIRST | AFTER col];
```

**📥 Existing Output – Before**

Table data / query result before the example:

```sql
SELECT * FROM dept;
```

```text
+---------+-----------+
| dept_id | dept_name |
+---------+-----------+
|      10 | IT        |
|      20 | HR        |
|      30 | Sales     |
|      40 | Finance   |
+---------+-----------+
```

**▶️ Example**

```sql
ALTER TABLE dept ADD COLUMN budget DECIMAL(12,2) NOT NULL DEFAULT 0, ADD COLUMN opened DATE AFTER dept_name;
ALTER TABLE dept ADD COLUMN id2 INT FIRST;
UPDATE dept SET budget = 100000 WHERE dept_id = 10;
SELECT * FROM dept;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+------+---------+-----------+--------+-----------+
| id2  | dept_id | dept_name | opened | budget    |
+------+---------+-----------+--------+-----------+
| NULL |      10 | IT        | NULL   | 100000.00 |
| NULL |      20 | HR        | NULL   |      0.00 |
| NULL |      30 | Sales     | NULL   |      0.00 |
| NULL |      40 | Finance   | NULL   |      0.00 |
+------+---------+-----------+--------+-----------+
```


<a id="t42"></a>
### 42. DROP TABLE

**Group:** MySQL Basics › Section 9. Working with tables

**📖 Description**

- DROP TABLE removes the table structure and all its data permanently.
- IF EXISTS avoids an error for missing tables; multiple tables can be dropped in one statement.
- It is DDL: implicit commit, cannot be rolled back.
- Tables referenced by foreign keys cannot be dropped until the constraint or child table is dropped (or foreign_key_checks=0).
- DROP TEMPORARY TABLE removes only temporary tables and is safer.
- Needs the DROP privilege.
- Use TRUNCATE to empty a table but keep it, DELETE to remove rows transactionally.

**🧩 Syntax**

```sql
DROP [TEMPORARY] TABLE [IF EXISTS] t1 [, t2 ...];
```

**📥 Existing Output – Before**

Table data / query result before the example:

```sql
CREATE TABLE scrap (id INT); SHOW TABLES LIKE 'scrap';
```

```text
+----------------------+
| Tables_in_fn (scrap) |
+----------------------+
| scrap                |
+----------------------+
```

**▶️ Example**

```sql
DROP TABLE scrap;
DROP TABLE IF EXISTS scrap, also_missing;
SHOW TABLES LIKE 'scrap';
DROP TABLE no_such_table;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
ERROR 1051 (42S02) at line 4: Unknown table 'fn.no_such_table'
```

> ⚠️ This example contains statements that **fail on purpose**; the `ERROR …` lines in the output are real server messages and are part of the lesson.


<a id="t43"></a>
### 43. Temporary tables

**Group:** MySQL Basics › Section 9. Working with tables

**📖 Description**

- A temporary table exists only for the current session and is dropped automatically when it ends.
- Invisible to other sessions, so two sessions can use the same name without conflict.
- It can shadow a permanent table of the same name until dropped.
- Useful for staging intermediate results of complex reports.
- Create with CREATE TEMPORARY TABLE … or … AS SELECT.
- Not shown by SHOW TABLES; use DROP TEMPORARY TABLE to remove it safely.
- Limitations: cannot be referenced twice in one query (before 8.0 workaround) and cannot be renamed with RENAME TABLE.

**🧩 Syntax**

```sql
CREATE TEMPORARY TABLE t (...);
CREATE TEMPORARY TABLE t AS SELECT ...;
```

**📥 Existing Output – Before**

Table data / query result before the example:

```sql
SHOW TABLES;
```

```text
+--------------+
| Tables_in_fn |
+--------------+
| customers    |
| dept         |
| emp          |
| orders       |
| sales        |
+--------------+
```

**▶️ Example**

```sql
CREATE TEMPORARY TABLE top_emp AS SELECT emp_id, name, salary FROM emp WHERE salary > 60000;
SELECT * FROM top_emp;
SHOW TABLES LIKE 'top_emp';
SELECT table_name FROM information_schema.tables WHERE table_schema='fn' AND table_name='top_emp';
DROP TEMPORARY TABLE top_emp;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+--------+-------+----------+
| emp_id | name  | salary   |
+--------+-------+----------+
|      1 | Alice | 90000.50 |
|      2 | Bob   | 75000.00 |
|      3 | Carol | 60000.75 |
|      4 | David | 60000.75 |
+--------+-------+----------+
```


<a id="t44"></a>
### 44. TRUNCATE TABLE

**Group:** MySQL Basics › Section 9. Working with tables

**📖 Description**

- TRUNCATE TABLE removes all rows quickly by dropping and re-creating the table internally.
- It resets the AUTO_INCREMENT counter to 1.
- It is DDL: implicit commit, cannot be rolled back, does not fire DELETE triggers.
- Much faster than DELETE FROM t on big tables (no row-by-row logging).
- Fails on tables referenced by a foreign key from another table (even if empty) unless checks are disabled.
- ROW_COUNT() returns 0 for TRUNCATE, not the number of removed rows.
- Requires the DROP privilege.

**🧩 Syntax**

```sql
TRUNCATE [TABLE] t;
```

**📥 Existing Output – Before**

Table data / query result before the example:

```sql
CREATE TABLE tr (id INT AUTO_INCREMENT PRIMARY KEY, v INT); INSERT INTO tr (v) VALUES (1),(2),(3); SELECT * FROM tr;
```

```text
+----+------+
| id | v    |
+----+------+
|  1 |    1 |
|  2 |    2 |
|  3 |    3 |
+----+------+
```

**▶️ Example**

```sql
TRUNCATE TABLE tr;
INSERT INTO tr (v) VALUES (99);
SELECT * FROM tr;
DELETE FROM tr;
INSERT INTO tr (v) VALUES (100);
SELECT * FROM tr;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+----+------+
| id | v    |
+----+------+
|  1 |   99 |
+----+------+
+----+------+
| id | v    |
+----+------+
|  2 |  100 |
+----+------+
```


<a id="t45"></a>
### 45. Generated columns

**Group:** MySQL Basics › Section 9. Working with tables

**📖 Description**

- A generated column's value is computed from other columns of the same row by an expression.
- VIRTUAL (default) columns are calculated on read and take no space; STORED columns are computed on write and stored.
- Syntax: col type [GENERATED ALWAYS] AS (expr) [VIRTUAL
- STORED].
- You cannot INSERT/UPDATE them directly (only DEFAULT).
- They can be indexed, which gives function-based indexing and makes JSON/derived searches fast.
- The expression must be deterministic (no NOW(), RAND(), subqueries).
- Handy for full_name, totals, JSON field extraction.

**🧩 Syntax**

```sql
col type AS (expression) [VIRTUAL|STORED]
```

**📥 Existing Output – Before**

> Table with price and quantity.

**▶️ Example**

```sql
CREATE TABLE line_item (qty INT, price DECIMAL(8,2), total DECIMAL(10,2) AS (qty*price) STORED, label VARCHAR(30) AS (CONCAT('Qty ',qty)) VIRTUAL);
INSERT INTO line_item (qty,price) VALUES (3,10.50),(2,99.99);
SELECT * FROM line_item;
ALTER TABLE line_item ADD INDEX idx_total (total);
INSERT INTO line_item (qty,price,total) VALUES (1,1,5);
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+------+-------+--------+-------+
| qty  | price | total  | label |
+------+-------+--------+-------+
|    3 | 10.50 |  31.50 | Qty 3 |
|    2 | 99.99 | 199.98 | Qty 2 |
+------+-------+--------+-------+
ERROR 3105 (HY000) at line 5: The value specified for generated column 'total' in table 'line_item' is not allowed.
```

> ⚠️ This example contains statements that **fail on purpose**; the `ERROR …` lines in the output are real server messages and are part of the lesson.


#### Section 10. MySQL constraints


<a id="t46"></a>
### 46. Primary key

**Group:** MySQL Basics › Section 10. MySQL constraints

**📖 Description**

- A PRIMARY KEY uniquely identifies each row; it is NOT NULL and UNIQUE by definition.
- A table can have only one primary key, which may span several columns (composite key).
- InnoDB stores rows physically in primary-key order (clustered index), so the key choice affects performance and size of every secondary index.
- Prefer a short, immutable, ever-increasing key (INT/BIGINT AUTO_INCREMENT).
- Foreign keys in child tables reference it.
- If you declare none, InnoDB silently makes a hidden 6-byte row id.
- Add later with ALTER TABLE t ADD PRIMARY KEY (col); remove with DROP PRIMARY KEY.

**🧩 Syntax**

```sql
col type PRIMARY KEY
PRIMARY KEY (col1, col2)
ALTER TABLE t ADD PRIMARY KEY (col);
```

**📥 Existing Output – Before**

> Empty tables.

**▶️ Example**

```sql
CREATE TABLE pk1 (id INT PRIMARY KEY, v VARCHAR(5));
CREATE TABLE pk2 (a INT, b INT, v INT, PRIMARY KEY (a,b));
INSERT INTO pk1 VALUES (1,'x');
INSERT INTO pk1 VALUES (1,'dup');
INSERT INTO pk1 VALUES (NULL,'nul');
INSERT INTO pk2 VALUES (1,1,0),(1,2,0);
INSERT INTO pk2 VALUES (1,2,9);
SHOW KEYS FROM pk2;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+-------+------------+----------+--------------+-------------+-----------+-------------+----------+--------+------+------------+---------+---------------+---------+------------+
| Table | Non_unique | Key_name | Seq_in_index | Column_name | Collation | Cardinality | Sub_part | Packed | Null | Index_type | Comment | Index_comment | Visible | Expression |
+-------+------------+----------+--------------+-------------+-----------+-------------+----------+--------+------+------------+---------+---------------+---------+------------+
| pk2   |          0 | PRIMARY  |            1 | a           | A         |           1 |     NULL |   NULL |      | BTREE      |         |               | YES     | NULL       |
| pk2   |          0 | PRIMARY  |            2 | b           | A         |           1 |     NULL |   NULL |      | BTREE      |         |               | YES     | NULL       |
+-------+------------+----------+--------------+-------------+-----------+-------------+----------+--------+------+------------+---------+---------------+---------+------------+
ERROR 1062 (23000) at line 4: Duplicate entry '1' for key 'pk1.PRIMARY'
ERROR 1048 (23000) at line 5: Column 'id' cannot be null
ERROR 1062 (23000) at line 7: Duplicate entry '1-2' for key 'pk2.PRIMARY'
```

> ⚠️ This example contains statements that **fail on purpose**; the `ERROR …` lines in the output are real server messages and are part of the lesson.


<a id="t47"></a>
### 47. Foreign key

**Group:** MySQL Basics › Section 10. MySQL constraints

**📖 Description**

- A FOREIGN KEY makes a column (or columns) in a child table reference the primary/unique key of a parent table.
- It enforces referential integrity: you cannot insert a child row whose parent does not exist, nor delete a parent that still has children (by default).
- Only InnoDB enforces foreign keys; both columns must have the same type and be indexed (the child index is created automatically).
- ON DELETE / ON UPDATE actions: RESTRICT/NO ACTION (default), CASCADE, SET NULL, SET DEFAULT is not supported by InnoDB.
- Name constraints (CONSTRAINT fk_x) to drop them later.
- Check constraints metadata in information_schema.REFERENTIAL_CONSTRAINTS.
- Foreign keys add checks on writes; they are worth it for data correctness.

**🧩 Syntax**

```sql
CONSTRAINT fk_name FOREIGN KEY (col) REFERENCES parent(col) [ON DELETE action] [ON UPDATE action]
```

**📥 Existing Output – Before**

> Parent table author(id) and child book(author_id).

**▶️ Example**

```sql
CREATE TABLE author (id INT PRIMARY KEY, name VARCHAR(20));
CREATE TABLE book (id INT PRIMARY KEY, title VARCHAR(30), author_id INT, CONSTRAINT fk_book_author FOREIGN KEY (author_id) REFERENCES author(id) ON DELETE RESTRICT ON UPDATE CASCADE);
INSERT INTO author VALUES (1,'Tolkien');
INSERT INTO book VALUES (1,'The Hobbit',1);
INSERT INTO book VALUES (2,'Ghost',99);
DELETE FROM author WHERE id = 1;
UPDATE author SET id = 7 WHERE id = 1;
SELECT * FROM book;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+----+------------+-----------+
| id | title      | author_id |
+----+------------+-----------+
|  1 | The Hobbit |         7 |
+----+------------+-----------+
ERROR 1452 (23000) at line 5: Cannot add or update a child row: a foreign key constraint fails (`fn`.`book`, CONSTRAINT `fk_book_author` FOREIGN KEY (`author_id`) REFERENCES `author` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE)
ERROR 1451 (23000) at line 6: Cannot delete or update a parent row: a foreign key constraint fails (`fn`.`book`, CONSTRAINT `fk_book_author` FOREIGN KEY (`author_id`) REFERENCES `author` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE)
```

> ⚠️ This example contains statements that **fail on purpose**; the `ERROR …` lines in the output are real server messages and are part of the lesson.


<a id="t48"></a>
### 48. Disable foreign key checks

**Group:** MySQL Basics › Section 10. MySQL constraints

**📖 Description**

- SET FOREIGN_KEY_CHECKS = 0 turns off foreign key validation for the current session.
- Useful when loading data in any order, dropping/truncating referenced tables or restoring dumps (mysqldump writes it automatically).
- While off, MySQL does NOT check that parent rows exist, so you can create orphans – turn it back on (=1) immediately after.
- It is session scoped by default (SET GLOBAL affects new connections).
- Re-enabling does not re-validate existing rows; find orphans with LEFT JOIN … IS NULL.
- Never leave it off in application code.
- Use it for maintenance scripts only.

**🧩 Syntax**

```sql
SET FOREIGN_KEY_CHECKS = 0;
... statements ...
SET FOREIGN_KEY_CHECKS = 1;
```

**📥 Existing Output – Before**

> Parent author(1) and child book(author_id)=1.

**▶️ Example**

```sql
CREATE TABLE p (id INT PRIMARY KEY);
CREATE TABLE c (id INT PRIMARY KEY, pid INT, FOREIGN KEY (pid) REFERENCES p(id));
INSERT INTO p VALUES (1);
INSERT INTO c VALUES (1,1);
TRUNCATE TABLE p;
SET FOREIGN_KEY_CHECKS = 0;
TRUNCATE TABLE p;
INSERT INTO c VALUES (2,555);
SET FOREIGN_KEY_CHECKS = 1;
SELECT c.* FROM c LEFT JOIN p ON p.id=c.pid WHERE p.id IS NULL;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+----+------+
| id | pid  |
+----+------+
|  1 |    1 |
|  2 |  555 |
+----+------+
ERROR 1701 (42000) at line 5: Cannot truncate a table referenced in a foreign key constraint (`fn`.`c`, CONSTRAINT `c_ibfk_1`)
```

> ⚠️ This example contains statements that **fail on purpose**; the `ERROR …` lines in the output are real server messages and are part of the lesson.


<a id="t49"></a>
### 49. NOT NULL

**Group:** MySQL Basics › Section 10. MySQL constraints

**📖 Description**

- NOT NULL forbids storing NULL in a column.
- Inserts that omit a NOT NULL column without a default fail in strict mode (ERROR 1364) or store an implicit default in non-strict mode.
- Use it for mandatory data; it also helps the optimizer and lets some indexes be smaller.
- Add it with ALTER TABLE t MODIFY col type NOT NULL (all existing NULLs must be fixed first).
- A PRIMARY KEY column is automatically NOT NULL.
- An empty string '' is NOT NULL – NOT NULL doesn't forbid empty text.
- Combine with DEFAULT to give a safe fallback.

**🧩 Syntax**

```sql
col type NOT NULL [DEFAULT x]
ALTER TABLE t MODIFY col type NOT NULL;
```

**📥 Existing Output – Before**

> Table with a mandatory name.

**▶️ Example**

```sql
CREATE TABLE nn (id INT PRIMARY KEY, name VARCHAR(10) NOT NULL, note VARCHAR(10));
INSERT INTO nn (id,name) VALUES (1,'ok');
INSERT INTO nn (id,name) VALUES (2,NULL);
INSERT INTO nn (id,note) VALUES (3,'no name');
INSERT INTO nn VALUES (4,'','empty string is fine');
SELECT * FROM nn;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+----+------+------+
| id | name | note |
+----+------+------+
|  1 | ok   | NULL |
+----+------+------+
ERROR 1048 (23000) at line 3: Column 'name' cannot be null
ERROR 1364 (HY000) at line 4: Field 'name' doesn't have a default value
ERROR 1406 (22001) at line 5: Data too long for column 'note' at row 1
```

> ⚠️ This example contains statements that **fail on purpose**; the `ERROR …` lines in the output are real server messages and are part of the lesson.


<a id="t50"></a>
### 50. UNIQUE constraint

**Group:** MySQL Basics › Section 10. MySQL constraints

**📖 Description**

- UNIQUE guarantees that all non-NULL values in a column (or column combination) are different.
- A table may have many unique constraints; unlike PRIMARY KEY they allow NULL.
- In InnoDB multiple NULLs are allowed in a unique column because NULL ≠ NULL.
- MySQL implements it as a unique index; name it for easy dropping (DROP INDEX name).
- Composite UNIQUE (a,b) restricts the pair, not each column.
- Violations raise ERROR 1062 duplicate entry; INSERT IGNORE / ON DUPLICATE KEY UPDATE handle it.
- Collation matters: with a case-insensitive collation 'A' and 'a' are duplicates.

**🧩 Syntax**

```sql
col type UNIQUE
CONSTRAINT uq_name UNIQUE (col1, col2)
```

**📥 Existing Output – Before**

> Users table where email must be unique.

**▶️ Example**

```sql
CREATE TABLE usr (id INT PRIMARY KEY, email VARCHAR(30), org INT, code VARCHAR(5), UNIQUE KEY uq_email (email), CONSTRAINT uq_org_code UNIQUE (org, code));
INSERT INTO usr VALUES (1,'a@x.com',1,'A'),(2,NULL,1,'B'),(3,NULL,1,'C');
INSERT INTO usr VALUES (4,'A@X.COM',1,'D');
INSERT INTO usr VALUES (5,'b@x.com',1,'A');
INSERT INTO usr VALUES (6,'c@x.com',2,'A');
SELECT * FROM usr;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+----+---------+------+------+
| id | email   | org  | code |
+----+---------+------+------+
|  1 | a@x.com |    1 | A    |
|  2 | NULL    |    1 | B    |
|  3 | NULL    |    1 | C    |
|  6 | c@x.com |    2 | A    |
+----+---------+------+------+
ERROR 1062 (23000) at line 3: Duplicate entry 'A@X.COM' for key 'usr.uq_email'
ERROR 1062 (23000) at line 4: Duplicate entry '1-A' for key 'usr.uq_org_code'
```

> ⚠️ This example contains statements that **fail on purpose**; the `ERROR …` lines in the output are real server messages and are part of the lesson.


<a id="t51"></a>
### 51. CHECK constraint

**Group:** MySQL Basics › Section 10. MySQL constraints

**📖 Description**

- CHECK defines a condition every row must satisfy; the row is rejected when the condition is FALSE.
- Enforced since MySQL 8.0.16 (earlier versions parsed and ignored it).
- A condition evaluating to NULL passes (unknown is allowed), so combine with NOT NULL when needed.
- Can be column-level or table-level and named (CONSTRAINT chk_price CHECK (price &gt; 0)).
- May reference other columns of the same row but not subqueries or non-deterministic functions.
- Add/drop with ALTER TABLE ADD/DROP CHECK name; toggle with ALTER CHECK … [NOT] ENFORCED.
- Error 3819 'Check constraint ... is violated'.

**🧩 Syntax**

```sql
CHECK (condition)
CONSTRAINT name CHECK (condition) [ENFORCED | NOT ENFORCED]
```

**📥 Existing Output – Before**

> Table with price and discount rules.

**▶️ Example**

```sql
CREATE TABLE item (id INT PRIMARY KEY, price DECIMAL(8,2) CHECK (price > 0), discount INT, CONSTRAINT chk_disc CHECK (discount BETWEEN 0 AND 50));
INSERT INTO item VALUES (1, 10.00, 20);
INSERT INTO item VALUES (2, -5, 10);
INSERT INTO item VALUES (3, 10, 80);
INSERT INTO item VALUES (4, 10, NULL);
SELECT * FROM item;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+----+-------+----------+
| id | price | discount |
+----+-------+----------+
|  1 | 10.00 |       20 |
|  4 | 10.00 |     NULL |
+----+-------+----------+
ERROR 3819 (HY000) at line 3: Check constraint 'item_chk_1' is violated.
ERROR 3819 (HY000) at line 4: Check constraint 'chk_disc' is violated.
```

> ⚠️ This example contains statements that **fail on purpose**; the `ERROR …` lines in the output are real server messages and are part of the lesson.


<a id="t52"></a>
### 52. DEFAULT

**Group:** MySQL Basics › Section 10. MySQL constraints

**📖 Description**

- DEFAULT gives a column a value when an INSERT omits it.
- Literal defaults: DEFAULT 0, DEFAULT 'NEW'; expression defaults (MySQL 8.0.13+) are written in parentheses: DEFAULT (UUID()) or DEFAULT (CURRENT_DATE + INTERVAL 1 DAY).
- TIMESTAMP/DATETIME may use DEFAULT CURRENT_TIMESTAMP and ON UPDATE CURRENT_TIMESTAMP for created/modified stamps.
- BLOB, TEXT and JSON columns accept only expression defaults in parentheses.
- INSERT … VALUES (DEFAULT) or UPDATE … SET col = DEFAULT applies it explicitly.
- DEFAULT(col) returns a column's default value.
- Without NOT NULL a column's default is NULL.

**🧩 Syntax**

```sql
col type DEFAULT value
col type DEFAULT (expression)
col TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
```

**📥 Existing Output – Before**

> Table with defaults.

**▶️ Example**

```sql
CREATE TABLE def (id INT AUTO_INCREMENT PRIMARY KEY, status VARCHAR(10) NOT NULL DEFAULT 'NEW', qty INT DEFAULT 1, token CHAR(36) DEFAULT (UUID()), created TIMESTAMP DEFAULT CURRENT_TIMESTAMP, changed TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP);
INSERT INTO def () VALUES ();
INSERT INTO def (status) VALUES ('DONE');
SELECT id,status,qty,CHAR_LENGTH(token) AS token_len,created=changed AS same_ts FROM def;
SELECT DEFAULT(status) AS col_default FROM def LIMIT 1;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+----+--------+------+-----------+---------+
| id | status | qty  | token_len | same_ts |
+----+--------+------+-----------+---------+
|  1 | NEW    |    1 |        36 |       1 |
|  2 | DONE   |    1 |        36 |       1 |
+----+--------+------+-----------+---------+
+-------------+
| col_default |
+-------------+
| NEW         |
+-------------+
```

*🔁 Non-deterministic – the value you see will differ on every run.*


#### Section 11. MySQL data types


<a id="t53"></a>
### 53. BIT

**Group:** MySQL Basics › Section 11. MySQL data types

**📖 Description**

- BIT(M) stores bit-field values; M is the number of bits, from 1 to 64 (default 1).
- Literals are written b'101' or 0b101; reading shows raw bytes, so use BIN(col+0) or col+0 to see the number.
- Compact for many on/off flags (one column can hold up to 64 flags).
- Handy with bitwise operators &,
- , ^, ~, &lt;&lt; and &gt;&gt;.
- Many tools display BIT poorly; TINYINT(1)/BOOLEAN is usually friendlier.
- Values larger than M bits raise an out-of-range error in strict mode.
- Aggregate with BIT_AND/BIT_OR/BIT_XOR.

**🧩 Syntax**

```sql
col BIT[(M)]
```

**📥 Existing Output – Before**

> Empty table.

**▶️ Example**

```sql
CREATE TABLE perm (user_id INT, flags BIT(4));
INSERT INTO perm VALUES (1, b'1010'), (2, b'0001'), (3, 15);
SELECT user_id, flags+0 AS as_number, BIN(flags+0) AS as_binary FROM perm;
SELECT user_id FROM perm WHERE flags & b'0010';
INSERT INTO perm VALUES (4, 16);
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+---------+-----------+-----------+
| user_id | as_number | as_binary |
+---------+-----------+-----------+
|       1 |        10 | 1010      |
|       2 |         1 | 1         |
|       3 |        15 | 1111      |
+---------+-----------+-----------+
+---------+
| user_id |
+---------+
|       1 |
|       3 |
+---------+
ERROR 1406 (22001) at line 5: Data too long for column 'flags' at row 1
```

> ⚠️ This example contains statements that **fail on purpose**; the `ERROR …` lines in the output are real server messages and are part of the lesson.


<a id="t54"></a>
### 54. INT

**Group:** MySQL Basics › Section 11. MySQL data types

**📖 Description**

- Integer types: TINYINT (1 byte), SMALLINT (2), MEDIUMINT (3), INT (4), BIGINT (8).
- Signed ranges: TINYINT −128..127, SMALLINT −32768..32767, INT −2147483648..2147483647, BIGINT ±9.22e18; UNSIGNED doubles the positive range.
- The number in INT(11) is only a legacy display width and is deprecated in 8.0 – it does not change storage or range.
- ZEROFILL is deprecated as well.
- Use BIGINT for ids that may pass 2 billion rows.
- Out-of-range values are rejected in strict mode (error 1264) and clipped otherwise.
- Integer division: / gives DECIMAL, DIV gives an integer.

**🧩 Syntax**

```sql
INT [UNSIGNED]
TINYINT | SMALLINT | MEDIUMINT | INT | BIGINT
```

**📥 Existing Output – Before**

> Empty table.

**▶️ Example**

```sql
CREATE TABLE ints (a TINYINT, b TINYINT UNSIGNED, c INT, d BIGINT);
INSERT INTO ints VALUES (127, 255, 2147483647, 9223372036854775807);
SELECT * FROM ints;
INSERT INTO ints (a) VALUES (128);
INSERT INTO ints (b) VALUES (-1);
SELECT 7/2 AS division, 7 DIV 2 AS int_division;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+------+------+------------+---------------------+
| a    | b    | c          | d                   |
+------+------+------------+---------------------+
|  127 |  255 | 2147483647 | 9223372036854775807 |
+------+------+------------+---------------------+
+----------+--------------+
| division | int_division |
+----------+--------------+
|   3.5000 |            3 |
+----------+--------------+
ERROR 1264 (22003) at line 4: Out of range value for column 'a' at row 1
ERROR 1264 (22003) at line 5: Out of range value for column 'b' at row 1
```

> ⚠️ This example contains statements that **fail on purpose**; the `ERROR …` lines in the output are real server messages and are part of the lesson.


<a id="t55"></a>
### 55. BOOLEAN

**Group:** MySQL Basics › Section 11. MySQL data types

**📖 Description**

- BOOLEAN (BOOL) is just an alias of TINYINT(1) – MySQL has no real boolean storage type.
- 0 is FALSE and any non-zero value is TRUE; the keywords TRUE and FALSE equal 1 and 0.
- Values other than 0 and 1 are stored as given (BOOL does not clamp to 1).
- Comparisons return 1, 0 or NULL.
- Add a CHECK (flag IN (0,1)) if only 0/1 should be allowed.
- SHOW CREATE TABLE displays tinyint(1).
- Use IS TRUE / IS FALSE / IS UNKNOWN for three-valued logic.

**🧩 Syntax**

```sql
col BOOLEAN [DEFAULT FALSE]
```

**📥 Existing Output – Before**

> Empty table.

**▶️ Example**

```sql
CREATE TABLE flag (id INT, active BOOLEAN DEFAULT FALSE);
INSERT INTO flag VALUES (1, TRUE), (2, FALSE), (3, 5), (4, NULL);
SELECT * FROM flag;
SELECT id FROM flag WHERE active;
SELECT id FROM flag WHERE active IS NOT TRUE;
SHOW COLUMNS FROM flag LIKE 'active';
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+------+--------+
| id   | active |
+------+--------+
|    1 |      1 |
|    2 |      0 |
|    3 |      5 |
|    4 |   NULL |
+------+--------+
+------+
| id   |
+------+
|    1 |
|    3 |
+------+
+------+
| id   |
+------+
|    2 |
|    4 |
+------+
+--------+------------+------+-----+---------+-------+
| Field  | Type       | Null | Key | Default | Extra |
+--------+------------+------+-----+---------+-------+
| active | tinyint(1) | YES  |     | 0       |       |
+--------+------------+------+-----+---------+-------+
```


<a id="t56"></a>
### 56. DECIMAL

**Group:** MySQL Basics › Section 11. MySQL data types

**📖 Description**

- DECIMAL(M,D) (synonyms NUMERIC, FIXED) stores exact fixed-point numbers: M total digits, D digits after the point.
- It is the correct type for money because it does not suffer binary rounding errors of FLOAT/DOUBLE.
- DECIMAL(10,2) holds up to 99,999,999.99; M max is 65, D max is 30.
- Extra decimals are rounded on insert; too many integer digits give an out-of-range error.
- Arithmetic on DECIMAL stays exact; FLOAT is approximate.
- Compare 0.1+0.2 as DECIMAL vs DOUBLE to see the difference.
- Storage is about 4 bytes per 9 digits.

**🧩 Syntax**

```sql
DECIMAL(M,D) [UNSIGNED]
```

**📥 Existing Output – Before**

> Empty table.

**▶️ Example**

```sql
CREATE TABLE money (amt DECIMAL(6,2), f FLOAT, d DOUBLE);
INSERT INTO money VALUES (1234.567, 0.1, 0.1);
SELECT * FROM money;
INSERT INTO money (amt) VALUES (99999.99);
SELECT 0.1+0.2 = 0.3 AS decimal_exact, CAST(0.1 AS DOUBLE)+CAST(0.2 AS DOUBLE) = 0.3 AS double_inexact;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+---------+------+------+
| amt     | f    | d    |
+---------+------+------+
| 1234.57 |  0.1 |  0.1 |
+---------+------+------+
+---------------+----------------+
| decimal_exact | double_inexact |
+---------------+----------------+
|             1 |              0 |
+---------------+----------------+
ERROR 1264 (22003) at line 4: Out of range value for column 'amt' at row 1
```

> ⚠️ This example contains statements that **fail on purpose**; the `ERROR …` lines in the output are real server messages and are part of the lesson.


<a id="t57"></a>
### 57. CHAR

**Group:** MySQL Basics › Section 11. MySQL data types

**📖 Description**

- CHAR(n) is a fixed-length string of n characters (0–255); shorter values are padded with spaces on the right.
- Trailing spaces are removed when reading (unless PAD_CHAR_TO_FULL_LENGTH mode).
- Fast and compact for fixed codes such as country codes, hashes, UUIDs without dashes.
- Storage is always n × maximum bytes per character (utf8mb4 up to 4 bytes).
- Comparisons ignore trailing spaces under PAD SPACE collations.
- Use CHAR(2) for ISO country, CHAR(36) for UUID text.
- Prefer VARCHAR for variable data to avoid wasted space.

**🧩 Syntax**

```sql
col CHAR(n) [CHARACTER SET cs] [COLLATE coll]
```

**📥 Existing Output – Before**

> Empty table.

**▶️ Example**

```sql
CREATE TABLE ch (code CHAR(5));
INSERT INTO ch VALUES ('IN'), ('USA'), ('AB   ');
SELECT code, LENGTH(code) AS bytes, CHAR_LENGTH(code) AS chars, CONCAT('[',code,']') AS bracket FROM ch;
INSERT INTO ch VALUES ('TOOLONG');
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+------+-------+-------+---------+
| code | bytes | chars | bracket |
+------+-------+-------+---------+
| IN   |     2 |     2 | [IN]    |
| USA  |     3 |     3 | [USA]   |
| AB   |     2 |     2 | [AB]    |
+------+-------+-------+---------+
ERROR 1406 (22001) at line 4: Data too long for column 'code' at row 1
```

> ⚠️ This example contains statements that **fail on purpose**; the `ERROR …` lines in the output are real server messages and are part of the lesson.


<a id="t58"></a>
### 58. VARCHAR

**Group:** MySQL Basics › Section 11. MySQL data types

**📖 Description**

- VARCHAR(n) stores variable-length text up to n characters (max row size 65,535 bytes shared by all columns).
- It uses 1–2 extra bytes to store the length; no padding.
- n is a character count, so VARCHAR(255) in utf8mb4 may use up to 1020 bytes.
- Trailing spaces are kept (but ignored in comparisons with PAD SPACE collations).
- Indexes on long VARCHARs can need prefix lengths (InnoDB index limit 3072 bytes).
- Choose realistic limits; 255 is not magic.
- Longer than n raises error 1406 in strict mode.

**🧩 Syntax**

```sql
col VARCHAR(n)
```

**📥 Existing Output – Before**

> Empty table.

**▶️ Example**

```sql
CREATE TABLE vc (name VARCHAR(8));
INSERT INTO vc VALUES ('Ravi'), ('Asha');
SELECT name, CHAR_LENGTH(name) AS chars FROM vc;
INSERT INTO vc VALUES ('Meenakshi');
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+------+-------+
| name | chars |
+------+-------+
| Ravi |     4 |
| Asha |     4 |
+------+-------+
ERROR 1406 (22001) at line 4: Data too long for column 'name' at row 1
```

> ⚠️ This example contains statements that **fail on purpose**; the `ERROR …` lines in the output are real server messages and are part of the lesson.


<a id="t59"></a>
### 59. TEXT

**Group:** MySQL Basics › Section 11. MySQL data types

**📖 Description**

- TEXT types hold long text: TINYTEXT (255 B), TEXT (64 KB), MEDIUMTEXT (16 MB), LONGTEXT (4 GB).
- They are stored off-page for long values and add overhead; only a prefix can be indexed.
- They cannot have a literal DEFAULT (only an expression default in parentheses).
- Sorting and grouping on TEXT uses only max_sort_length bytes.
- For searching, add a FULLTEXT index instead of LIKE '%…%'.
- Avoid SELECT \* on tables with big TEXT columns.
- Use VARCHAR when the length is small and bounded.

**🧩 Syntax**

```sql
TINYTEXT | TEXT[(n)] | MEDIUMTEXT | LONGTEXT
```

**📥 Existing Output – Before**

> Empty table.

**▶️ Example**

```sql
CREATE TABLE art (id INT, body TEXT, summary VARCHAR(20));
INSERT INTO art VALUES (1, REPEAT('lorem ',1000), 'short');
SELECT id, CHAR_LENGTH(body) AS chars, LEFT(body,12) AS preview FROM art;
ALTER TABLE art ADD FULLTEXT INDEX ft_body (body);
SELECT id FROM art WHERE MATCH(body) AGAINST('lorem');
CREATE TABLE art2 (id INT, body TEXT DEFAULT 'x');
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+------+-------+--------------+
| id   | chars | preview      |
+------+-------+--------------+
|    1 |  6000 | lorem lorem  |
+------+-------+--------------+
+------+
| id   |
+------+
|    1 |
+------+
ERROR 1101 (42000) at line 6: BLOB, TEXT, GEOMETRY or JSON column 'body' can't have a default value
```

> ⚠️ This example contains statements that **fail on purpose**; the `ERROR …` lines in the output are real server messages and are part of the lesson.


<a id="t60"></a>
### 60. DATETIME

**Group:** MySQL Basics › Section 11. MySQL data types

**📖 Description**

- DATETIME stores date and time as 'YYYY-MM-DD hh:mm:ss' with range 1000-01-01 to 9999-12-31.
- It stores the literal value you give, with no time-zone conversion.
- Fractional seconds: DATETIME(6) keeps microseconds.
- Takes 5 bytes + fractional part (since 5.6.4).
- Can use DEFAULT CURRENT_TIMESTAMP and ON UPDATE CURRENT_TIMESTAMP since 5.6.5.
- Good for business times such as appointment times that must not shift with session time zone.
- Invalid values (month 13) are rejected in strict mode.

**🧩 Syntax**

```sql
col DATETIME[(fsp)] [DEFAULT CURRENT_TIMESTAMP]
```

**📥 Existing Output – Before**

> Empty table.

**▶️ Example**

```sql
CREATE TABLE dt (id INT, at DATETIME, at6 DATETIME(3) DEFAULT CURRENT_TIMESTAMP(3));
INSERT INTO dt (id, at) VALUES (1, '2024-05-17 14:30:45'), (2, '2024-12-31 23:59:59');
SELECT id, at, DATE(at) AS d, TIME(at) AS t, at6 IS NOT NULL AS has_ms FROM dt;
INSERT INTO dt (id, at) VALUES (3, '2024-13-45 10:00:00');
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+------+---------------------+------------+----------+--------+
| id   | at                  | d          | t        | has_ms |
+------+---------------------+------------+----------+--------+
|    1 | 2024-05-17 14:30:45 | 2024-05-17 | 14:30:45 |      1 |
|    2 | 2024-12-31 23:59:59 | 2024-12-31 | 23:59:59 |      1 |
+------+---------------------+------------+----------+--------+
ERROR 1292 (22007) at line 4: Incorrect datetime value: '2024-13-45 10:00:00' for column 'at' at row 1
```

> ⚠️ This example contains statements that **fail on purpose**; the `ERROR …` lines in the output are real server messages and are part of the lesson.


<a id="t61"></a>
### 61. TIMESTAMP

**Group:** MySQL Basics › Section 11. MySQL data types

**📖 Description**

- TIMESTAMP stores a UTC instant (range 1970-01-01 00:00:01 to 2038-01-19 03:14:07 UTC) and converts to/from the session time zone.
- The same stored value displays differently if you change time_zone.
- 4 bytes + fractional part – smaller than DATETIME.
- First TIMESTAMP column may auto-initialise with CURRENT_TIMESTAMP depending on explicit_defaults_for_timestamp (off by default in 8.0).
- The 2038 limit makes DATETIME the safer choice for far-future dates.
- Ideal for created_at/updated_at audit columns.
- Use UTC_TIMESTAMP() or SET time_zone='+00:00' for predictable results.

**🧩 Syntax**

```sql
col TIMESTAMP[(fsp)] [NULL|NOT NULL] [DEFAULT CURRENT_TIMESTAMP] [ON UPDATE CURRENT_TIMESTAMP]
```

**📥 Existing Output – Before**

> Empty table.

**▶️ Example**

```sql
CREATE TABLE ts (id INT, t TIMESTAMP NULL);
SET time_zone = '+00:00';
INSERT INTO ts VALUES (1, '2024-06-01 12:00:00');
SELECT t AS utc_view FROM ts;
SET time_zone = '+05:30';
SELECT t AS ist_view FROM ts;
SET time_zone = '+00:00';
INSERT INTO ts VALUES (2, '2040-01-01 00:00:00');
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+---------------------+
| utc_view            |
+---------------------+
| 2024-06-01 12:00:00 |
+---------------------+
+---------------------+
| ist_view            |
+---------------------+
| 2024-06-01 17:30:00 |
+---------------------+
ERROR 1292 (22007) at line 8: Incorrect datetime value: '2040-01-01 00:00:00' for column 't' at row 1
```

> ⚠️ This example contains statements that **fail on purpose**; the `ERROR …` lines in the output are real server messages and are part of the lesson.


<a id="t62"></a>
### 62. DATE

**Group:** MySQL Basics › Section 11. MySQL data types

**📖 Description**

- DATE stores a calendar date 'YYYY-MM-DD' (range 1000-01-01 to 9999-12-31) in 3 bytes.
- Input accepts several string forms, but ISO 'YYYY-MM-DD' is safest.
- Use DATE functions: DATE_ADD, DATEDIFF, YEAR, MONTH, DAYNAME, LAST_DAY.
- Comparing DATE with DATETIME compares at midnight.
- Zero dates ('0000-00-00') are blocked by NO_ZERO_DATE in default strict mode.
- Index DATE columns used in range filters.
- Use STR_TO_DATE() to parse non-ISO text.

**🧩 Syntax**

```sql
col DATE
DATE 'YYYY-MM-DD'
```

**📥 Existing Output – Before**

> Empty table.

**▶️ Example**

```sql
CREATE TABLE d (id INT, born DATE);
INSERT INTO d VALUES (1,'1990-03-25'), (2,'2000-02-29'), (3, STR_TO_DATE('15/08/1947','%d/%m/%Y'));
SELECT id, born, YEAR(born) AS yr, DAYNAME(born) AS weekday, TIMESTAMPDIFF(YEAR, born, '2024-06-01') AS age FROM d;
INSERT INTO d VALUES (4,'2023-02-30');
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+------+------------+------+---------+------+
| id   | born       | yr   | weekday | age  |
+------+------------+------+---------+------+
|    1 | 1990-03-25 | 1990 | Sunday  |   34 |
|    2 | 2000-02-29 | 2000 | Tuesday |   24 |
|    3 | 1947-08-15 | 1947 | Friday  |   76 |
+------+------------+------+---------+------+
ERROR 1292 (22007) at line 4: Incorrect date value: '2023-02-30' for column 'born' at row 1
```

> ⚠️ This example contains statements that **fail on purpose**; the `ERROR …` lines in the output are real server messages and are part of the lesson.


<a id="t63"></a>
### 63. TIME

**Group:** MySQL Basics › Section 11. MySQL data types

**📖 Description**

- TIME stores a time of day or an elapsed duration 'hh:mm:ss', range -838:59:59 to 838:59:59.
- Because it supports negative and large values it is suitable for durations, not only clock times.
- Optional fractional seconds TIME(6).
- Use TIME_TO_SEC, SEC_TO_TIME, ADDTIME, TIMEDIFF for arithmetic.
- Short input like '1230' is read as 00:12:30, a classic trap – always give hh:mm:ss.
- 3 bytes + fractional part.
- Combine with a DATE column when you need a full moment.

**🧩 Syntax**

```sql
col TIME[(fsp)]
```

**📥 Existing Output – Before**

> Empty table.

**▶️ Example**

```sql
CREATE TABLE tm (id INT, t TIME);
INSERT INTO tm VALUES (1,'08:30:00'), (2,'-12:15:30'), (3,'100:00:00'), (4,'1230');
SELECT id, t, TIME_TO_SEC(t) AS secs, ADDTIME(t,'01:00:00') AS plus_1h FROM tm;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+------+-----------+--------+-----------+
| id   | t         | secs   | plus_1h   |
+------+-----------+--------+-----------+
|    1 | 08:30:00  |  30600 | 09:30:00  |
|    2 | -12:15:30 | -44130 | -11:15:30 |
|    3 | 100:00:00 | 360000 | 101:00:00 |
|    4 | 00:12:30  |    750 | 01:12:30  |
+------+-----------+--------+-----------+
```


<a id="t64"></a>
### 64. BINARY

**Group:** MySQL Basics › Section 11. MySQL data types

**📖 Description**

- BINARY(n) stores fixed-length raw bytes (padded with 0x00) instead of characters.
- Comparisons are byte-by-byte and case-sensitive, with no collation.
- Padding bytes 0x00 are kept on read, unlike CHAR which strips spaces.
- Ideal for fixed-size values: MD5/SHA digests, UUID_TO_BIN(…) (16 bytes), IPv6 via INET6_ATON (16 bytes).
- Max length 255 bytes.
- The BINARY operator/cast forces a binary (case-sensitive) comparison on strings.
- Show values with HEX().

**🧩 Syntax**

```sql
col BINARY(n)
BINARY expr
```

**📥 Existing Output – Before**

> Empty table.

**▶️ Example**

```sql
CREATE TABLE bn (b BINARY(4));
INSERT INTO bn VALUES ('ab'), (UNHEX('DEADBEEF'));
SELECT HEX(b) AS hex_value, LENGTH(b) AS bytes FROM bn;
SELECT 'a' = 'A' AS ci_equal, BINARY 'a' = 'A' AS binary_equal;
SELECT HEX(UUID_TO_BIN('6ccd780c-baba-1026-9564-5b8c656024db')) AS uuid_16_bytes;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+-----------+-------+
| hex_value | bytes |
+-----------+-------+
| 61620000  |     4 |
| DEADBEEF  |     4 |
+-----------+-------+
+----------+--------------+
| ci_equal | binary_equal |
+----------+--------------+
|        1 |            0 |
+----------+--------------+
+----------------------------------+
| uuid_16_bytes                    |
+----------------------------------+
| 6CCD780CBABA102695645B8C656024DB |
+----------------------------------+
```


<a id="t65"></a>
### 65. VARBINARY

**Group:** MySQL Basics › Section 11. MySQL data types

**📖 Description**

- VARBINARY(n) stores variable-length raw bytes up to n (max row-size limit applies).
- Like VARCHAR but binary: no character set, case-sensitive, no padding.
- Use for variable-size tokens, encrypted or hashed values, packed IP addresses (INET6_ATON).
- Length prefix of 1–2 bytes is stored.
- Equality and sorting are bytewise.
- Prefer it over VARCHAR … COLLATE utf8mb4_bin when the data is not text.
- Display with HEX() because many bytes are not printable.

**🧩 Syntax**

```sql
col VARBINARY(n)
```

**📥 Existing Output – Before**

> Empty table.

**▶️ Example**

```sql
CREATE TABLE vb (id INT, token VARBINARY(16));
INSERT INTO vb VALUES (1, 'abc'), (2, UNHEX('0001FF')), (3, INET6_ATON('192.168.1.10'));
SELECT id, HEX(token) AS hex, LENGTH(token) AS bytes FROM vb;
SELECT INET6_NTOA(token) AS ip FROM vb WHERE id = 3;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+------+----------+-------+
| id   | hex      | bytes |
+------+----------+-------+
|    1 | 616263   |     3 |
|    2 | 0001FF   |     3 |
|    3 | C0A8010A |     4 |
+------+----------+-------+
+--------------+
| ip           |
+--------------+
| 192.168.1.10 |
+--------------+
```


<a id="t66"></a>
### 66. BLOB

**Group:** MySQL Basics › Section 11. MySQL data types

**📖 Description**

- BLOB types store large binary data: TINYBLOB (255 B), BLOB (64 KB), MEDIUMBLOB (16 MB), LONGBLOB (4 GB).
- Typical use: images, PDFs, compressed data – though storing files on disk/object storage and keeping paths in the DB is usually better.
- No character set; comparisons are binary.
- Large values slow replication and backups and bloat the buffer pool.
- Only a prefix can be indexed; no literal DEFAULT.
- max_allowed_packet limits the size you can send.
- Load files with LOAD_FILE() (needs FILE privilege and secure_file_priv).

**🧩 Syntax**

```sql
TINYBLOB | BLOB[(n)] | MEDIUMBLOB | LONGBLOB
```

**📥 Existing Output – Before**

> Empty table.

**▶️ Example**

```sql
CREATE TABLE bl (id INT, data BLOB);
INSERT INTO bl VALUES (1, UNHEX(REPEAT('AB',1000)));
SELECT id, LENGTH(data) AS bytes, HEX(LEFT(data,4)) AS first_bytes FROM bl;
SELECT @@max_allowed_packet > 1000000 AS packet_ok;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+------+-------+-------------+
| id   | bytes | first_bytes |
+------+-------+-------------+
|    1 |  1000 | ABABABAB    |
+------+-------+-------------+
+-----------+
| packet_ok |
+-----------+
|         1 |
+-----------+
```

*🔁 Non-deterministic – the value you see will differ on every run.*


<a id="t67"></a>
### 67. ENUM

**Group:** MySQL Basics › Section 11. MySQL data types

**📖 Description**

- ENUM is a string object that can take exactly one value from a list fixed at table creation.
- Values are stored as 1- or 2-byte numbers, so it is compact; the index of the first listed value is 1.
- Sorting follows the list order, not alphabetical order.
- Invalid values raise an error in strict mode (otherwise stored as '' index 0).
- Changing the list needs ALTER TABLE; adding at the end is instant, reordering rewrites the table.
- A lookup table with a foreign key is more flexible and portable.
- SET is the multi-value cousin (up to 64 members).

**🧩 Syntax**

```sql
col ENUM('a','b',...) [DEFAULT 'a']
```

**📥 Existing Output – Before**

> Empty table.

**▶️ Example**

```sql
CREATE TABLE en (id INT, size ENUM('S','M','L','XL') DEFAULT 'M');
INSERT INTO en (id,size) VALUES (1,'L'), (2,'S'), (3,DEFAULT), (4,3);
SELECT id, size, size+0 AS idx FROM en ORDER BY size;
INSERT INTO en VALUES (5,'XXL');
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+------+------+------+
| id   | size | idx  |
+------+------+------+
|    2 | S    |    1 |
|    3 | M    |    2 |
|    1 | L    |    3 |
|    4 | L    |    3 |
+------+------+------+
ERROR 1265 (01000) at line 4: Data truncated for column 'size' at row 1
```

> ⚠️ This example contains statements that **fail on purpose**; the `ERROR …` lines in the output are real server messages and are part of the lesson.


<a id="t68"></a>
### 68. JSON

**Group:** MySQL Basics › Section 11. MySQL data types

**📖 Description**

- JSON stores validated JSON documents in an optimised binary format with quick access to members.
- Invalid JSON is rejected on insert.
- Access values with -&gt; (JSON value) and -&gt;&gt; (unquoted text) or JSON_EXTRACT/JSON_UNQUOTE; paths look like $.a.b[0].
- Modify with JSON_SET, JSON_INSERT, JSON_REPLACE, JSON_REMOVE, JSON_ARRAY_APPEND.
- You cannot index a JSON column directly: index a generated column or use a multi-valued index.
- JSON_TABLE converts a document into relational rows.
- Good for semi-structured attributes; keep core, frequently filtered data in normal columns.

**🧩 Syntax**

```sql
col JSON
col->'$.key'   col->>'$.key'
JSON_SET(doc,'$.k',v)
```

**📥 Existing Output – Before**

> Empty table.

**▶️ Example**

```sql
CREATE TABLE js (id INT, doc JSON);
INSERT INTO js VALUES (1, '{"name":"Asha","tags":["a","b"],"addr":{"city":"Pune"}}');
SELECT doc->'$.name' AS with_quotes, doc->>'$.name' AS plain, doc->>'$.addr.city' AS city, doc->'$.tags[1]' AS second_tag FROM js;
UPDATE js SET doc = JSON_SET(doc, '$.age', 30, '$.addr.city', 'Delhi');
SELECT doc FROM js;
INSERT INTO js VALUES (2, '{bad json}');
SELECT jt.* FROM js, JSON_TABLE(doc, '$.tags[*]' COLUMNS (tag VARCHAR(5) PATH '$')) jt;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+-------------+-------+------+------------+
| with_quotes | plain | city | second_tag |
+-------------+-------+------+------------+
| "Asha"      | Asha  | Pune | "b"        |
+-------------+-------+------+------------+
+----------------------------------------------------------------------------+
| doc                                                                        |
+----------------------------------------------------------------------------+
| {"age": 30, "addr": {"city": "Delhi"}, "name": "Asha", "tags": ["a", "b"]} |
+----------------------------------------------------------------------------+
+------+
| tag  |
+------+
| a    |
| b    |
+------+
ERROR 3140 (22032) at line 6: Invalid JSON text: "Missing a name for object member." at position 1 in value for column 'js.doc'.
```

> ⚠️ This example contains statements that **fail on purpose**; the `ERROR …` lines in the output are real server messages and are part of the lesson.


<a id="t69"></a>
### 69. MySQL UUID Smackdown: UUID vs. INT for Primary Key

**Group:** MySQL Basics › Section 11. MySQL data types

**📖 Description**

- Choice of primary key matters because InnoDB clusters the table by it and copies it into every secondary index.
- AUTO_INCREMENT INT/BIGINT: 4–8 bytes, sequential inserts append to the end of the B-tree, small indexes, fast joins, but ids are guessable and hard to generate across several servers.
- UUID (36-char text) wastes space (36+ bytes) and random UUID v4 values cause page splits and fragmentation.
- Better UUID storage: BINARY(16) with UUID_TO_BIN(uuid, 1) which swaps the time part so values are roughly ordered (MySQL 8).
- UUID benefits: globally unique, can be generated in the app/offline, safe to expose.
- Rule of thumb: INT/BIGINT for a single database; time-ordered binary UUID (or UUIDv7/ULID) for distributed systems; keep an internal int key and a public UUID column if you need both.
- Always measure with your workload.

**🧩 Syntax**

```sql
id INT AUTO_INCREMENT PRIMARY KEY
id BINARY(16) PRIMARY KEY DEFAULT (UUID_TO_BIN(UUID(),1))
BIN_TO_UUID(id,1)
```

**📥 Existing Output – Before**

> Empty tables.

**▶️ Example**

```sql
CREATE TABLE pk_int (id INT AUTO_INCREMENT PRIMARY KEY, v VARCHAR(5));
CREATE TABLE pk_uuid_text (id CHAR(36) PRIMARY KEY DEFAULT (UUID()), v VARCHAR(5));
CREATE TABLE pk_uuid_bin (id BINARY(16) PRIMARY KEY DEFAULT (UUID_TO_BIN(UUID(),1)), v VARCHAR(5));
INSERT INTO pk_int (v) VALUES ('a'),('b');
INSERT INTO pk_uuid_text (v) VALUES ('a'),('b');
INSERT INTO pk_uuid_bin (v) VALUES ('a'),('b');
SELECT id, v FROM pk_int;
SELECT LENGTH(id) AS bytes, v FROM pk_uuid_text;
SELECT LENGTH(id) AS bytes, BIN_TO_UUID(id,1) AS uuid_text FROM pk_uuid_bin LIMIT 1;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+----+------+
| id | v    |
+----+------+
|  1 | a    |
|  2 | b    |
+----+------+
+-------+------+
| bytes | v    |
+-------+------+
|    36 | a    |
|    36 | b    |
+-------+------+
+-------+--------------------------------------+
| bytes | uuid_text                            |
+-------+--------------------------------------+
|    16 | c1dc4429-f48e-11f1-8a62-f42679825569 |
+-------+--------------------------------------+
```

*🔁 Non-deterministic – the value you see will differ on every run.*


#### Section 12. Modifying data in MySQL


<a id="t70"></a>
### 70. INSERT

**Group:** MySQL Basics › Section 12. Modifying data in MySQL

**📖 Description**

- INSERT adds new rows to a table.
- Two forms: INSERT INTO t (cols) VALUES (...) and INSERT INTO t SET col=val, ...; always list the column names so schema changes do not break the statement.
- Omitted columns receive their DEFAULT, AUTO_INCREMENT value or NULL.
- The keyword DEFAULT can be used as a value for a column.
- ON DUPLICATE KEY UPDATE turns it into an upsert when a unique/primary key collides.
- LAST_INSERT_ID() returns the generated id; ROW_COUNT() gives rows affected.
- Strict mode rejects bad values instead of silently truncating them.

**🧩 Syntax**

```sql
INSERT INTO t (c1, c2) VALUES (v1, v2);
INSERT INTO t SET c1=v1, c2=v2;
INSERT ... ON DUPLICATE KEY UPDATE c=VALUES(c);
```

**📥 Existing Output – Before**

Table data / query result before the example:

```sql
SELECT * FROM dept;
```

```text
+---------+-----------+
| dept_id | dept_name |
+---------+-----------+
|      10 | IT        |
|      20 | HR        |
|      30 | Sales     |
|      40 | Finance   |
+---------+-----------+
```

**▶️ Example**

```sql
INSERT INTO dept (dept_id, dept_name) VALUES (50, 'Legal');
INSERT INTO dept SET dept_id = 60, dept_name = 'Ops';
INSERT INTO dept (dept_id, dept_name) VALUES (50, 'Duplicate');
INSERT INTO dept VALUES (50,'Legal2') ON DUPLICATE KEY UPDATE dept_name = VALUES(dept_name);
SELECT * FROM dept ORDER BY dept_id;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+---------+-----------+
| dept_id | dept_name |
+---------+-----------+
|      10 | IT        |
|      20 | HR        |
|      30 | Sales     |
|      40 | Finance   |
|      50 | Legal2    |
|      60 | Ops       |
+---------+-----------+
ERROR 1062 (23000) at line 3: Duplicate entry '50' for key 'dept.PRIMARY'
```

> ⚠️ This example contains statements that **fail on purpose**; the `ERROR …` lines in the output are real server messages and are part of the lesson.


<a id="t71"></a>
### 71. INSERT Multiple Rows

**Group:** MySQL Basics › Section 12. Modifying data in MySQL

**📖 Description**

- One INSERT can add many rows by repeating the parenthesised value list separated by commas.
- It is much faster than many single-row INSERTs (one parse, one round trip, fewer commits).
- The statement is atomic per table on InnoDB: if one row fails, none are inserted (unless IGNORE is used).
- Keep batches to a few hundred or thousand rows to stay under max_allowed_packet.
- LAST_INSERT_ID() returns the first generated id of the batch.
- ROW_COUNT() shows the number of rows inserted.
- For huge loads use LOAD DATA INFILE.

**🧩 Syntax**

```sql
INSERT INTO t (c1,c2) VALUES (a,b), (c,d), (e,f);
```

**📥 Existing Output – Before**

Table data / query result before the example:

```sql
SELECT COUNT(*) AS rows_before FROM dept;
```

```text
+-------------+
| rows_before |
+-------------+
|           4 |
+-------------+
```

**▶️ Example**

```sql
INSERT INTO dept (dept_id, dept_name) VALUES (50,'Legal'), (60,'Ops'), (70,'R&D');
SELECT ROW_COUNT() AS inserted;
SELECT * FROM dept ORDER BY dept_id;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+----------+
| inserted |
+----------+
|        3 |
+----------+
+---------+-----------+
| dept_id | dept_name |
+---------+-----------+
|      10 | IT        |
|      20 | HR        |
|      30 | Sales     |
|      40 | Finance   |
|      50 | Legal     |
|      60 | Ops       |
|      70 | R&D       |
+---------+-----------+
```


<a id="t72"></a>
### 72. INSERT INTO SELECT

**Group:** MySQL Basics › Section 12. Modifying data in MySQL

**📖 Description**

- INSERT INTO … SELECT copies rows from a query (same or other table) into a table.
- Column count and compatible types must match the column list.
- Combine with WHERE, JOIN, GROUP BY to load only what you need – archiving, summary tables, staging.
- The source and target may be the same table (MySQL uses a temporary table internally).
- Can be combined with ON DUPLICATE KEY UPDATE for incremental loads.
- Faster than fetching rows to the app and inserting back.
- It is atomic as a statement.

**🧩 Syntax**

```sql
INSERT INTO target (c1,c2) SELECT x,y FROM source [WHERE ...];
```

**📥 Existing Output – Before**

Table data / query result before the example:

```sql
SELECT order_id, customer_id, amount FROM orders;
```

```text
+----------+-------------+--------+
| order_id | customer_id | amount |
+----------+-------------+--------+
|      101 |           1 | 500.00 |
|      102 |           1 | 300.00 |
|      103 |           2 | 700.00 |
|      104 |           3 | 150.00 |
|      105 |           2 | 250.00 |
|      106 |           9 |  99.00 |
+----------+-------------+--------+
```

**▶️ Example**

```sql
CREATE TABLE order_archive (order_id INT PRIMARY KEY, customer_id INT, amount DECIMAL(10,2));
INSERT INTO order_archive (order_id, customer_id, amount) SELECT order_id, customer_id, amount FROM orders WHERE status = 'shipped';
SELECT * FROM order_archive;
CREATE TABLE cust_totals (customer_id INT, total DECIMAL(10,2));
INSERT INTO cust_totals SELECT customer_id, SUM(amount) FROM orders GROUP BY customer_id;
SELECT * FROM cust_totals ORDER BY customer_id;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+----------+-------------+--------+
| order_id | customer_id | amount |
+----------+-------------+--------+
|      101 |           1 | 500.00 |
|      102 |           1 | 300.00 |
|      105 |           2 | 250.00 |
+----------+-------------+--------+
+-------------+--------+
| customer_id | total  |
+-------------+--------+
|           1 | 800.00 |
|           2 | 950.00 |
|           3 | 150.00 |
|           9 |  99.00 |
+-------------+--------+
```


<a id="t73"></a>
### 73. INSERT IGNORE

**Group:** MySQL Basics › Section 12. Modifying data in MySQL

**📖 Description**

- INSERT IGNORE turns certain errors into warnings so the statement continues: duplicate-key rows are skipped, bad values are adjusted.
- In a multi-row insert, good rows are inserted and bad ones skipped.
- SHOW WARNINGS lists what was ignored.
- Danger: it also downgrades data-truncation and other errors, hiding data problems; use sparingly.
- ROW_COUNT() tells how many rows were actually inserted.
- Alternatives: ON DUPLICATE KEY UPDATE (upsert) or REPLACE.
- With AUTO_INCREMENT the counter may still advance for skipped rows.

**🧩 Syntax**

```sql
INSERT IGNORE INTO t (cols) VALUES (...), (...);
```

**📥 Existing Output – Before**

Table data / query result before the example:

```sql
SELECT * FROM dept;
```

```text
+---------+-----------+
| dept_id | dept_name |
+---------+-----------+
|      10 | IT        |
|      20 | HR        |
|      30 | Sales     |
|      40 | Finance   |
+---------+-----------+
```

**▶️ Example**

```sql
INSERT INTO dept VALUES (10,'DUP'), (50,'Legal');
INSERT IGNORE INTO dept VALUES (10,'DUP'), (50,'Legal');
SHOW WARNINGS;
SELECT * FROM dept ORDER BY dept_id;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+---------+------+---------------------------------------------+
| Level   | Code | Message                                     |
+---------+------+---------------------------------------------+
| Warning | 1062 | Duplicate entry '10' for key 'dept.PRIMARY' |
+---------+------+---------------------------------------------+
+---------+-----------+
| dept_id | dept_name |
+---------+-----------+
|      10 | IT        |
|      20 | HR        |
|      30 | Sales     |
|      40 | Finance   |
|      50 | Legal     |
+---------+-----------+
ERROR 1062 (23000) at line 1: Duplicate entry '10' for key 'dept.PRIMARY'
```

> ⚠️ This example contains statements that **fail on purpose**; the `ERROR …` lines in the output are real server messages and are part of the lesson.


<a id="t74"></a>
### 74. Insert datetime values

**Group:** MySQL Basics › Section 12. Modifying data in MySQL

**📖 Description**

- DATETIME/TIMESTAMP literals are strings 'YYYY-MM-DD hh:mm:ss[.ffffff]'; other delimiters work but ISO is recommended.
- Use NOW(), CURRENT_TIMESTAMP, UTC_TIMESTAMP() for the current moment.
- STR_TO_DATE(str, format) parses non-ISO input like '17/05/2024 02:30 PM'.
- A date without time gets 00:00:00.
- Fractional seconds need DATETIME(n); extra digits are rounded.
- TIMESTAMP values are converted via the session time zone, DATETIME values are stored as given.
- Invalid dates are rejected in strict mode.

**🧩 Syntax**

```sql
INSERT INTO t (dt) VALUES ('2024-05-17 14:30:00');
INSERT INTO t (dt) VALUES (NOW());
STR_TO_DATE('17/05/2024 02:30 PM','%d/%m/%Y %h:%i %p')
```

**📥 Existing Output – Before**

> Empty table.

**▶️ Example**

```sql
CREATE TABLE ev (id INT AUTO_INCREMENT PRIMARY KEY, happened DATETIME(3));
INSERT INTO ev (happened) VALUES ('2024-05-17 14:30:00'), ('2024-05-17'), (STR_TO_DATE('17/05/2024 02:30:45 PM','%d/%m/%Y %h:%i:%s %p')), ('2024-05-17 14:30:00.1239'), (FROM_UNIXTIME(0)), (NOW());
SELECT id, happened FROM ev WHERE id < 6;
SELECT COUNT(*) AS now_row_present FROM ev WHERE id = 6 AND happened > '2020-01-01';
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+----+-------------------------+
| id | happened                |
+----+-------------------------+
|  1 | 2024-05-17 14:30:00.000 |
|  2 | 2024-05-17 00:00:00.000 |
|  3 | 2024-05-17 14:30:45.000 |
|  4 | 2024-05-17 14:30:00.124 |
|  5 | 1970-01-01 05:30:00.000 |
+----+-------------------------+
+-----------------+
| now_row_present |
+-----------------+
|               1 |
+-----------------+
```

*🔁 Non-deterministic – the value you see will differ on every run.*


<a id="t75"></a>
### 75. Insert date values

**Group:** MySQL Basics › Section 12. Modifying data in MySQL

**📖 Description**

- DATE columns accept 'YYYY-MM-DD'; two-digit years (24) are interpreted 70–99 → 1970–1999 and 00–69 → 2000–2069, so avoid them.
- CURDATE() / CURRENT_DATE inserts today's date; DATE(NOW()) strips the time.
- For other formats use STR_TO_DATE('25-12-2024','%d-%m-%Y').
- A DATETIME string inserted into DATE loses the time part with a note (not an error).
- Invalid calendar dates like Feb 30 are rejected in strict mode.
- DATE_ADD(CURDATE(), INTERVAL 7 DAY) computes relative dates.
- Check sql_mode for NO_ZERO_DATE / NO_ZERO_IN_DATE.

**🧩 Syntax**

```sql
INSERT INTO t (d) VALUES ('2024-12-25');
INSERT INTO t (d) VALUES (CURDATE());
STR_TO_DATE('25-12-2024','%d-%m-%Y')
```

**📥 Existing Output – Before**

> Empty table.

**▶️ Example**

```sql
CREATE TABLE hol (id INT AUTO_INCREMENT PRIMARY KEY, name VARCHAR(15), d DATE);
INSERT INTO hol (name,d) VALUES ('ISO','2024-12-25'), ('parsed', STR_TO_DATE('26-12-2024','%d-%m-%Y')), ('2-digit','24-01-05'), ('from datetime','2024-12-27 18:45:00');
SELECT * FROM hol;
INSERT INTO hol (name,d) VALUES ('bad','2024-02-30');
SELECT DATE_ADD('2024-12-25', INTERVAL 7 DAY) AS next_week;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+----+---------------+------------+
| id | name          | d          |
+----+---------------+------------+
|  1 | ISO           | 2024-12-25 |
|  2 | parsed        | 2024-12-26 |
|  3 | 2-digit       | 2024-01-05 |
|  4 | from datetime | 2024-12-27 |
+----+---------------+------------+
+------------+
| next_week  |
+------------+
| 2025-01-01 |
+------------+
ERROR 1292 (22007) at line 4: Incorrect date value: '2024-02-30' for column 'd' at row 1
```

> ⚠️ This example contains statements that **fail on purpose**; the `ERROR …` lines in the output are real server messages and are part of the lesson.


<a id="t76"></a>
### 76. UPDATE

**Group:** MySQL Basics › Section 12. Modifying data in MySQL

**📖 Description**

- UPDATE modifies existing rows: SET lists new values, WHERE chooses the rows.
- Without WHERE every row is updated – a classic disaster; test the condition with SELECT first.
- SET can use expressions and other columns: SET salary = salary \* 1.1.
- Assignments are evaluated left to right in MySQL, so later ones see earlier changes.
- ORDER BY and LIMIT can restrict updated rows; ROW_COUNT() / the 'rows affected' message shows how many changed.
- Rows whose value does not change are matched but not counted as changed.
- With safe-updates mode (mysql --safe-updates) a WHERE on a key is required.

**🧩 Syntax**

```sql
UPDATE t SET c1 = v1, c2 = v2 [WHERE cond] [ORDER BY ...] [LIMIT n];
```

**📥 Existing Output – Before**

Table data / query result before the example:

```sql
SELECT emp_id, name, salary, dept_id FROM emp WHERE dept_id = 20;
```

```text
+--------+-------+----------+---------+
| emp_id | name  | salary   | dept_id |
+--------+-------+----------+---------+
|      3 | Carol | 60000.75 |      20 |
|      4 | David | 60000.75 |      20 |
+--------+-------+----------+---------+
```

**▶️ Example**

```sql
UPDATE emp SET salary = salary * 1.10 WHERE dept_id = 20;
SELECT ROW_COUNT() AS changed;
UPDATE emp SET salary = salary WHERE dept_id = 20;
SELECT ROW_COUNT() AS changed_when_same_value;
UPDATE emp SET bonus = IFNULL(bonus,0) + 100 ORDER BY salary DESC LIMIT 2;
SELECT emp_id, name, salary, bonus FROM emp WHERE dept_id = 20 OR emp_id IN (1,2) ORDER BY emp_id;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+---------+
| changed |
+---------+
|       2 |
+---------+
+-------------------------+
| changed_when_same_value |
+-------------------------+
|                       0 |
+-------------------------+
+--------+-------+----------+-------+
| emp_id | name  | salary   | bonus |
+--------+-------+----------+-------+
|      1 | Alice | 90000.50 |  5100 |
|      2 | Bob   | 75000.00 |   100 |
|      3 | Carol | 66000.83 |  2000 |
|      4 | David | 66000.83 |  NULL |
+--------+-------+----------+-------+
```


<a id="t77"></a>
### 77. UPDATE JOIN

**Group:** MySQL Basics › Section 12. Modifying data in MySQL

**📖 Description**

- UPDATE can join to other tables to change rows based on related data: UPDATE t1 JOIN t2 ON … SET t1.col = t2.col.
- Both INNER JOIN (only matching rows updated) and LEFT JOIN (non-matching rows updated with NULL) forms exist.
- Useful to sync from a staging table or apply a lookup such as department bonus.
- You can update columns of several tables in one statement, but ORDER BY/LIMIT are not allowed with multi-table UPDATE.
- Use table aliases to avoid ambiguity.
- Check with a SELECT using the same joins first.
- A correlated subquery in SET is an alternative.

**🧩 Syntax**

```sql
UPDATE t1 [INNER|LEFT] JOIN t2 ON t1.k = t2.k SET t1.c = expr [WHERE cond];
```

**📥 Existing Output – Before**

Table data / query result before the example:

```sql
SELECT e.emp_id, e.name, e.salary, d.dept_name FROM emp e JOIN dept d USING(dept_id);
```

```text
+--------+-------+----------+-----------+
| emp_id | name  | salary   | dept_name |
+--------+-------+----------+-----------+
|      1 | Alice | 90000.50 | IT        |
|      2 | Bob   | 75000.00 | IT        |
|      3 | Carol | 60000.75 | HR        |
|      4 | David | 60000.75 | HR        |
|      5 | Eve   | 50000.00 | Sales     |
|      6 | Frank | 45000.25 | Sales     |
+--------+-------+----------+-----------+
```

**▶️ Example**

```sql
CREATE TABLE raise_pct (dept_id INT PRIMARY KEY, pct DECIMAL(4,2));
INSERT INTO raise_pct VALUES (10, 10), (30, 5);
UPDATE emp e JOIN raise_pct r ON r.dept_id = e.dept_id SET e.salary = ROUND(e.salary * (1 + r.pct/100), 2);
SELECT ROW_COUNT() AS updated_rows;
SELECT emp_id, name, dept_id, salary FROM emp ORDER BY emp_id;
UPDATE emp e LEFT JOIN raise_pct r ON r.dept_id = e.dept_id SET e.bonus = IF(r.dept_id IS NULL, 0, 999) WHERE e.emp_id IN (3,5);
SELECT emp_id, dept_id, bonus FROM emp WHERE emp_id IN (3,5);
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+--------------+
| updated_rows |
+--------------+
|            4 |
+--------------+
+--------+-------+---------+----------+
| emp_id | name  | dept_id | salary   |
+--------+-------+---------+----------+
|      1 | Alice |      10 | 99000.55 |
|      2 | Bob   |      10 | 82500.00 |
|      3 | Carol |      20 | 60000.75 |
|      4 | David |      20 | 60000.75 |
|      5 | Eve   |      30 | 52500.00 |
|      6 | Frank |      30 | 47250.26 |
|      7 | Grace |    NULL | 55000.00 |
+--------+-------+---------+----------+
+--------+---------+-------+
| emp_id | dept_id | bonus |
+--------+---------+-------+
|      3 |      20 |     0 |
|      5 |      30 |   999 |
+--------+---------+-------+
```


<a id="t78"></a>
### 78. DELETE

**Group:** MySQL Basics › Section 12. Modifying data in MySQL

**📖 Description**

- DELETE removes rows that match WHERE; without WHERE it removes all rows (but keeps the table and the AUTO_INCREMENT counter).
- It is transactional: can be rolled back inside a transaction and fires DELETE triggers.
- ORDER BY and LIMIT n delete only the first n matching rows – handy for batch purging.
- Slow for huge tables because each row is logged; use TRUNCATE to empty a table or delete in chunks.
- Foreign keys may block the delete (RESTRICT) or cascade it.
- Always run the same WHERE as a SELECT first.
- ROW_COUNT() returns the number of deleted rows.

**🧩 Syntax**

```sql
DELETE FROM t [WHERE cond] [ORDER BY ...] [LIMIT n];
```

**📥 Existing Output – Before**

Table data / query result before the example:

```sql
SELECT * FROM orders ORDER BY order_id;
```

```text
+----------+-------------+--------+------------+-----------+
| order_id | customer_id | amount | order_date | status    |
+----------+-------------+--------+------------+-----------+
|      101 |           1 | 500.00 | 2024-01-10 | shipped   |
|      102 |           1 | 300.00 | 2024-02-15 | shipped   |
|      103 |           2 | 700.00 | 2024-02-20 | pending   |
|      104 |           3 | 150.00 | 2024-03-05 | cancelled |
|      105 |           2 | 250.00 | 2024-03-18 | shipped   |
|      106 |           9 |  99.00 | 2024-03-20 | pending   |
+----------+-------------+--------+------------+-----------+
```

**▶️ Example**

```sql
DELETE FROM orders WHERE status = 'cancelled';
SELECT ROW_COUNT() AS deleted;
DELETE FROM orders ORDER BY order_date LIMIT 1;
SELECT * FROM orders ORDER BY order_id;
DELETE FROM orders;
SELECT COUNT(*) AS left_rows FROM orders;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+---------+
| deleted |
+---------+
|       1 |
+---------+
+----------+-------------+--------+------------+---------+
| order_id | customer_id | amount | order_date | status  |
+----------+-------------+--------+------------+---------+
|      102 |           1 | 300.00 | 2024-02-15 | shipped |
|      103 |           2 | 700.00 | 2024-02-20 | pending |
|      105 |           2 | 250.00 | 2024-03-18 | shipped |
|      106 |           9 |  99.00 | 2024-03-20 | pending |
+----------+-------------+--------+------------+---------+
+-----------+
| left_rows |
+-----------+
|         0 |
+-----------+
```


<a id="t79"></a>
### 79. ON DELETE CASCADE

**Group:** MySQL Basics › Section 12. Modifying data in MySQL

**📖 Description**

- ON DELETE CASCADE on a foreign key automatically deletes child rows when the parent row is deleted.
- Declared in the child table: FOREIGN KEY (pid) REFERENCES parent(id) ON DELETE CASCADE.
- Cascades can chain through several levels of foreign keys (max depth 15).
- Rows deleted by a cascade do NOT fire triggers.
- Other actions: RESTRICT/NO ACTION (block), SET NULL (needs nullable column), and SET DEFAULT (parsed, not supported by InnoDB).
- Pair with ON UPDATE CASCADE to follow key changes.
- Powerful but dangerous: one delete can remove a lot of data – use deliberately.

**🧩 Syntax**

```sql
FOREIGN KEY (child_col) REFERENCES parent(id) ON DELETE CASCADE | SET NULL | RESTRICT
```

**📥 Existing Output – Before**

> Parent customer with child invoices.

**▶️ Example**

```sql
CREATE TABLE par (id INT PRIMARY KEY, name VARCHAR(10));
CREATE TABLE kid_cascade (id INT PRIMARY KEY, pid INT, FOREIGN KEY (pid) REFERENCES par(id) ON DELETE CASCADE);
CREATE TABLE kid_setnull (id INT PRIMARY KEY, pid INT NULL, FOREIGN KEY (pid) REFERENCES par(id) ON DELETE SET NULL);
INSERT INTO par VALUES (1,'A'),(2,'B');
INSERT INTO kid_cascade VALUES (1,1),(2,1),(3,2);
INSERT INTO kid_setnull VALUES (1,1),(2,2);
DELETE FROM par WHERE id = 1;
SELECT * FROM kid_cascade;
SELECT * FROM kid_setnull;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+----+------+
| id | pid  |
+----+------+
|  3 |    2 |
+----+------+
+----+------+
| id | pid  |
+----+------+
|  1 | NULL |
|  2 |    2 |
+----+------+
```


<a id="t80"></a>
### 80. DELETE JOIN

**Group:** MySQL Basics › Section 12. Modifying data in MySQL

**📖 Description**

- Multi-table DELETE removes rows from one or more tables based on a join.
- Syntax: DELETE t1 FROM t1 JOIN t2 ON … WHERE …; the tables listed after DELETE are the ones that lose rows.
- LEFT JOIN … WHERE t2.key IS NULL deletes orphans (rows with no partner).
- ORDER BY and LIMIT are not allowed in a multi-table delete.
- You can delete from several tables at once: DELETE a, b FROM a JOIN b …
- Prefer it to NOT IN subqueries on large tables.
- Preview with SELECT using the identical FROM/JOIN/WHERE.

**🧩 Syntax**

```sql
DELETE t1 FROM t1 [LEFT] JOIN t2 ON t1.k = t2.k WHERE cond;
DELETE t1, t2 FROM t1 JOIN t2 ON ...;
```

**📥 Existing Output – Before**

Table data / query result before the example:

```sql
SELECT o.order_id, o.customer_id, c.name FROM orders o LEFT JOIN customers c USING (customer_id);
```

```text
+----------+-------------+-------+
| order_id | customer_id | name  |
+----------+-------------+-------+
|      101 |           1 | Asha  |
|      102 |           1 | Asha  |
|      103 |           2 | Ravi  |
|      104 |           3 | Meena |
|      105 |           2 | Ravi  |
|      106 |           9 | NULL  |
+----------+-------------+-------+
```

**▶️ Example**

```sql
DELETE o FROM orders o LEFT JOIN customers c ON c.customer_id = o.customer_id WHERE c.customer_id IS NULL;
SELECT ROW_COUNT() AS orphans_removed;
DELETE o FROM orders o JOIN customers c ON c.customer_id = o.customer_id WHERE c.city = 'Mumbai';
SELECT * FROM orders ORDER BY order_id;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+-----------------+
| orphans_removed |
+-----------------+
|               1 |
+-----------------+
+----------+-------------+--------+------------+-----------+
| order_id | customer_id | amount | order_date | status    |
+----------+-------------+--------+------------+-----------+
|      101 |           1 | 500.00 | 2024-01-10 | shipped   |
|      102 |           1 | 300.00 | 2024-02-15 | shipped   |
|      104 |           3 | 150.00 | 2024-03-05 | cancelled |
+----------+-------------+--------+------------+-----------+
```


<a id="t81"></a>
### 81. REPLACE

**Group:** MySQL Basics › Section 12. Modifying data in MySQL

**📖 Description**

- REPLACE works like INSERT, but if an existing row has the same PRIMARY KEY or UNIQUE value it is deleted first and the new row inserted.
- Result message shows 2 rows affected when a row was replaced (1 delete + 1 insert).
- Because it deletes and inserts, columns you do not supply revert to defaults, auto-increment ids may change and ON DELETE CASCADE / DELETE triggers can fire.
- Needs both INSERT and DELETE privileges.
- Safer alternative: INSERT … ON DUPLICATE KEY UPDATE, which updates in place.
- REPLACE(str,from,to) is also a string function with the same name.
- Use only for simple tables fully rewritten.

**🧩 Syntax**

```sql
REPLACE INTO t (cols) VALUES (...);
```

**📥 Existing Output – Before**

Table data / query result before the example:

```sql
SELECT * FROM dept;
```

```text
+---------+-----------+
| dept_id | dept_name |
+---------+-----------+
|      10 | IT        |
|      20 | HR        |
|      30 | Sales     |
|      40 | Finance   |
+---------+-----------+
```

**▶️ Example**

```sql
REPLACE INTO dept VALUES (10, 'Information Tech');
SELECT ROW_COUNT() AS affected_rows_replace_existing;
REPLACE INTO dept VALUES (99, 'New Dept');
SELECT ROW_COUNT() AS affected_rows_new;
SELECT * FROM dept ORDER BY dept_id;
SELECT REPLACE('www.mysql.com','w','W') AS string_function;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+--------------------------------+
| affected_rows_replace_existing |
+--------------------------------+
|                              2 |
+--------------------------------+
+-------------------+
| affected_rows_new |
+-------------------+
|                 1 |
+-------------------+
+---------+------------------+
| dept_id | dept_name        |
+---------+------------------+
|      10 | Information Tech |
|      20 | HR               |
|      30 | Sales            |
|      40 | Finance          |
|      99 | New Dept         |
+---------+------------------+
+-----------------+
| string_function |
+-----------------+
| WWW.mysql.com   |
+-----------------+
```


#### Section 13. Common Table Expressions


<a id="t82"></a>
### 82. Common Table Expression (CTE)

**Group:** MySQL Basics › Section 13. Common Table Expressions

**📖 Description**

- A CTE is a named temporary result set defined with WITH that exists only for one statement (MySQL 8.0+).
- It makes complex queries readable: break them into named steps instead of nested subqueries.
- Multiple CTEs can follow one WITH, separated by commas, and later ones may use earlier ones.
- A CTE can be referenced several times in the main query.
- Works with SELECT, UPDATE, DELETE and INSERT … SELECT.
- Optional column list: WITH cte (a,b) AS (…).
- The optimizer may merge or materialise the CTE; it is not a performance hint.

**🧩 Syntax**

```sql
WITH cte_name [(cols)] AS (SELECT ...) SELECT ... FROM cte_name;
```

**📥 Existing Output – Before**

Table data / query result before the example:

```sql
SELECT dept_id, SUM(salary) AS total FROM emp GROUP BY dept_id;
```

```text
+---------+-----------+
| dept_id | total     |
+---------+-----------+
|      10 | 165000.50 |
|      20 | 120001.50 |
|      30 |  95000.25 |
|    NULL |  55000.00 |
+---------+-----------+
```

**▶️ Example**

```sql
WITH dept_total AS (SELECT dept_id, SUM(salary) AS total FROM emp GROUP BY dept_id), overall AS (SELECT AVG(total) AS avg_total FROM dept_total)
SELECT d.dept_id, d.total FROM dept_total d, overall o WHERE d.total > o.avg_total;
WITH hi AS (SELECT * FROM emp WHERE salary > 60000) SELECT COUNT(*) AS cnt, MAX(salary) AS top FROM hi;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+---------+-----------+
| dept_id | total     |
+---------+-----------+
|      10 | 165000.50 |
|      20 | 120001.50 |
+---------+-----------+
+-----+----------+
| cnt | top      |
+-----+----------+
|   4 | 90000.50 |
+-----+----------+
```


<a id="t83"></a>
### 83. Recursive CTE

**Group:** MySQL Basics › Section 13. Common Table Expressions

**📖 Description**

- A recursive CTE refers to itself to walk hierarchies or generate sequences; it needs WITH RECURSIVE.
- Structure: an anchor (non-recursive) SELECT, then UNION ALL (or UNION), then a recursive SELECT that reads the CTE.
- Execution repeats the recursive part on the previous iteration's rows until it returns no rows.
- Always include a terminating condition (WHERE n &lt; 10) – otherwise it stops at cte_max_recursion_depth (default 1000) with an error.
- Typical uses: organisation charts, bill of materials, category trees, number/date series.
- Track depth or a path column for display.
- Use UNION (distinct) to stop on cycles in graphs.

**🧩 Syntax**

```sql
WITH RECURSIVE cte AS (
  SELECT ... anchor
  UNION ALL
  SELECT ... FROM cte JOIN t ... WHERE stop_condition
) SELECT * FROM cte;
```

**📥 Existing Output – Before**

Table data / query result before the example:

```sql
SELECT emp_id, name, manager_id FROM emp;
```

```text
+--------+-------+------------+
| emp_id | name  | manager_id |
+--------+-------+------------+
|      1 | Alice |       NULL |
|      2 | Bob   |          1 |
|      3 | Carol |          1 |
|      4 | David |          3 |
|      5 | Eve   |          1 |
|      6 | Frank |          5 |
|      7 | Grace |          1 |
+--------+-------+------------+
```

**▶️ Example**

```sql
WITH RECURSIVE n AS (SELECT 1 AS i UNION ALL SELECT i+1 FROM n WHERE i < 5) SELECT * FROM n;
WITH RECURSIVE chart AS (SELECT emp_id, name, manager_id, 0 AS lvl, CAST(name AS CHAR(200)) AS path FROM emp WHERE manager_id IS NULL UNION ALL SELECT e.emp_id, e.name, e.manager_id, c.lvl+1, CONCAT(c.path,' > ',e.name) FROM emp e JOIN chart c ON e.manager_id = c.emp_id) SELECT CONCAT(REPEAT('  ',lvl), name) AS org, lvl, path FROM chart ORDER BY path;
WITH RECURSIVE forever AS (SELECT 1 AS i UNION ALL SELECT i+1 FROM forever) SELECT COUNT(*) FROM forever;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+------+
| i    |
+------+
|    1 |
|    2 |
|    3 |
|    4 |
|    5 |
+------+
+-----------+------+-----------------------+
| org       | lvl  | path                  |
+-----------+------+-----------------------+
| Alice     |    0 | Alice                 |
|   Bob     |    1 | Alice > Bob           |
|   Carol   |    1 | Alice > Carol         |
|     David |    2 | Alice > Carol > David |
|   Eve     |    1 | Alice > Eve           |
|     Frank |    2 | Alice > Eve > Frank   |
|   Grace   |    1 | Alice > Grace         |
+-----------+------+-----------------------+
ERROR 3636 (HY000) at line 3: Recursive query aborted after 1001 iterations. Try increasing @@cte_max_recursion_depth to a larger value.
```

> ⚠️ This example contains statements that **fail on purpose**; the `ERROR …` lines in the output are real server messages and are part of the lesson.


#### Section 14. MySQL Locking


<a id="t84"></a>
### 84. Table locking

**Group:** MySQL Basics › Section 14. MySQL Locking

**📖 Description**

- LOCK TABLES explicitly locks tables for the current session; UNLOCK TABLES releases them.
- READ lock: you and others can read, nobody can write.
- WRITE lock: only you can read or write; others wait.
- While tables are locked you may only access the locked tables (and must lock each alias you use).
- InnoDB prefers row-level locking (SELECT … FOR UPDATE / FOR SHARE) inside transactions; LOCK TABLES is mostly for MyISAM, backups or DDL maintenance.
- LOCK TABLES implicitly commits an active transaction; START TRANSACTION also releases table locks.
- GET_LOCK(name,timeout) offers advisory (application-level) locks.

**🧩 Syntax**

```sql
LOCK TABLES t1 READ, t2 WRITE;
... work ...
UNLOCK TABLES;
SELECT ... FOR UPDATE; GET_LOCK('name',10);
```

**📥 Existing Output – Before**

Table data / query result before the example:

```sql
SELECT * FROM dept;
```

```text
+---------+-----------+
| dept_id | dept_name |
+---------+-----------+
|      10 | IT        |
|      20 | HR        |
|      30 | Sales     |
|      40 | Finance   |
+---------+-----------+
```

**▶️ Example**

```sql
LOCK TABLES dept READ;
SELECT COUNT(*) AS can_read FROM dept;
INSERT INTO dept VALUES (99,'X');
UNLOCK TABLES;
LOCK TABLES dept WRITE;
INSERT INTO dept VALUES (99,'X');
SELECT COUNT(*) AS can_read_after_write FROM dept;
SELECT COUNT(*) FROM emp;
UNLOCK TABLES;
SELECT GET_LOCK('report_job', 1) AS got_lock, IS_FREE_LOCK('report_job') AS is_free, RELEASE_LOCK('report_job') AS released;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+----------+
| can_read |
+----------+
|        4 |
+----------+
+----------------------+
| can_read_after_write |
+----------------------+
|                    5 |
+----------------------+
+----------+---------+----------+
| got_lock | is_free | released |
+----------+---------+----------+
|        1 |       0 |        1 |
+----------+---------+----------+
ERROR 1099 (HY000) at line 3: Table 'dept' was locked with a READ lock and can't be updated
ERROR 1100 (HY000) at line 8: Table 'emp' was not locked with LOCK TABLES
```

> ⚠️ This example contains statements that **fail on purpose**; the `ERROR …` lines in the output are real server messages and are part of the lesson.


#### Section 15. MySQL globalization


<a id="t85"></a>
### 85. Character Set

**Group:** MySQL Basics › Section 15. MySQL globalization

**📖 Description**

- A character set defines which characters can be stored and how they are encoded as bytes.
- utf8mb4 (default in MySQL 8) is real UTF-8 with up to 4 bytes per character and supports emoji; the old 'utf8' is utf8mb3 (3 bytes) and cannot store them.
- Levels: server → database → table → column → connection (character_set_client/connection/results).
- SET NAMES utf8mb4 aligns the connection with the data; wrong settings cause mojibake like 'Ã©'.
- LENGTH() counts bytes while CHAR_LENGTH() counts characters.
- CONVERT(x USING cs) and CHARSET(x) convert and inspect.
- Use utf8mb4 everywhere for new projects.

**🧩 Syntax**

```sql
CREATE TABLE t (c VARCHAR(10) CHARACTER SET utf8mb4);
SHOW CHARACTER SET;
SET NAMES utf8mb4;
CONVERT(expr USING cs)
```

**📥 Existing Output – Before**

Table data / query result before the example:

```sql
SHOW VARIABLES LIKE 'character_set_%';
```

```text
+--------------------------+----------------------------+
| Variable_name            | Value                      |
+--------------------------+----------------------------+
| character_set_client     | utf8mb4                    |
| character_set_connection | utf8mb4                    |
| character_set_database   | utf8mb4                    |
| character_set_filesystem | binary                     |
| character_set_results    | utf8mb4                    |
| character_set_server     | utf8mb4                    |
| character_set_system     | utf8mb3                    |
| character_sets_dir       | /usr/share/mysql/charsets/ |
+--------------------------+----------------------------+
```

**▶️ Example**

```sql
CREATE TABLE cs (a VARCHAR(10) CHARACTER SET latin1, b VARCHAR(10) CHARACTER SET utf8mb4);
INSERT INTO cs (b) VALUES ('héllo😀');
SELECT b, LENGTH(b) AS bytes, CHAR_LENGTH(b) AS chars, CHARSET(b) AS cs FROM cs;
SELECT CHARSET('abc') AS conn_cs, CONVERT('é' USING latin1) AS as_latin1, HEX(CONVERT('é' USING latin1)) AS latin1_hex, HEX('é') AS utf8_hex;
SHOW CHARACTER SET LIKE 'utf8%';
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+------------+-------+-------+---------+
| b          | bytes | chars | cs      |
+------------+-------+-------+---------+
| héllo😀      |    10 |     6 | utf8mb4 |
+------------+-------+-------+---------+
+---------+-----------+------------+----------+
| conn_cs | as_latin1 | latin1_hex | utf8_hex |
+---------+-----------+------------+----------+
| utf8mb4 | é         | E9         | C3A9     |
+---------+-----------+------------+----------+
+---------+---------------+--------------------+--------+
| Charset | Description   | Default collation  | Maxlen |
+---------+---------------+--------------------+--------+
| utf8mb3 | UTF-8 Unicode | utf8mb3_general_ci |      3 |
| utf8mb4 | UTF-8 Unicode | utf8mb4_0900_ai_ci |      4 |
+---------+---------------+--------------------+--------+
```


<a id="t86"></a>
### 86. Collation

**Group:** MySQL Basics › Section 15. MySQL globalization

**📖 Description**

- A collation is the set of rules for comparing and sorting strings within a character set.
- Naming: utf8mb4_0900_ai_ci = Unicode 9.0 rules, accent-insensitive (ai), case-insensitive (ci); _as_cs = accent- and case-sensitive; _bin = compare raw bytes.
- Collation decides whether 'a' = 'A', whether 'é' = 'e' and the ORDER BY sequence.
- Set at server, database, table, column level, or per expression: col COLLATE utf8mb4_bin.
- Comparing columns with different collations raises 'Illegal mix of collations' (error 1267).
- NO PAD collations (the 0900 family) treat trailing spaces as significant; older PAD SPACE ones ignore them.
- Case-sensitive uniqueness needs a _bin or _cs collation on the column.

**🧩 Syntax**

```sql
col VARCHAR(n) COLLATE utf8mb4_bin
expr COLLATE utf8mb4_0900_as_cs
SHOW COLLATION LIKE 'utf8mb4%';
```

**📥 Existing Output – Before**

Table data / query result before the example:

```sql
SELECT @@collation_connection AS conn_collation, @@collation_database AS db_collation;
```

```text
+--------------------+--------------------+
| conn_collation     | db_collation       |
+--------------------+--------------------+
| utf8mb4_0900_ai_ci | utf8mb4_0900_ai_ci |
+--------------------+--------------------+
```

**▶️ Example**

```sql
SELECT 'a' = 'A' COLLATE utf8mb4_0900_ai_ci AS ci, 'a' = 'A' COLLATE utf8mb4_bin AS bin, 'e' = 'é' COLLATE utf8mb4_0900_ai_ci AS accent_insens, 'e' = 'é' COLLATE utf8mb4_0900_as_cs AS accent_sens;
CREATE TABLE co (w VARCHAR(5) COLLATE utf8mb4_0900_ai_ci, UNIQUE(w));
INSERT INTO co VALUES ('abc');
INSERT INTO co VALUES ('ABC');
SELECT w FROM co WHERE w = 'abc' COLLATE utf8mb4_bin;
SELECT 'a' COLLATE utf8mb4_0900_ai_ci = 'a' COLLATE latin1_swedish_ci;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+------+------+---------------+-------------+
| ci   | bin  | accent_insens | accent_sens |
+------+------+---------------+-------------+
|    1 |    0 |             1 |           0 |
+------+------+---------------+-------------+
+------+
| w    |
+------+
| abc  |
+------+
ERROR 1062 (23000) at line 4: Duplicate entry 'ABC' for key 'co.w'
ERROR 1253 (42000) at line 6: COLLATION 'latin1_swedish_ci' is not valid for CHARACTER SET 'utf8mb4'
```

> ⚠️ This example contains statements that **fail on purpose**; the `ERROR …` lines in the output are real server messages and are part of the lesson.


#### Section 16. MySQL import & export CSV


<a id="t87"></a>
### 87. Import CSV File Into MySQL Table

**Group:** MySQL Basics › Section 16. MySQL import & export CSV

**📖 Description**

- LOAD DATA INFILE reads a delimited text file straight into a table and is the fastest bulk-load method.
- LOAD DATA INFILE reads from the SERVER's file system (inside secure_file_priv); LOAD DATA LOCAL INFILE reads from the CLIENT and needs local_infile=ON on server and client.
- FIELDS TERMINATED BY ',' ENCLOSED BY '"' and LINES TERMINATED BY '\\n' describe the format; IGNORE 1 LINES skips the header.
- Map columns with a column list and transform them with SET (e.g. SET d = STR_TO_DATE(@d,'%d/%m/%Y')) using @variables.
- Empty fields become NULL only when you map them with NULLIF(@v,'').
- Windows files use '\\r\\n' line endings.
- Alternatives: MySQL Workbench Table Data Import Wizard, mysqlimport, or MySQL Shell util.importTable().

**🧩 Syntax**

```sql
LOAD DATA [LOCAL] INFILE 'file.csv'
INTO TABLE t
FIELDS TERMINATED BY ',' ENCLOSED BY '"'
LINES TERMINATED BY '\n'
IGNORE 1 LINES
(col1, @var, col3) SET col2 = expr(@var);
```

**📥 Existing Output – Before**

> Target table empty; a CSV file exists (below).

**▶️ Example**

```sql
CREATE TABLE csv_in (id INT, name VARCHAR(20), joined DATE, score INT);
$ printf 'id,name,joined,score\n1,Asha,15/01/2024,90\n2,"Ravi, K",20/02/2024,\n3,Meena,05/03/2024,75\n' > /var/lib/mysql-files/people.csv
$ cat /var/lib/mysql-files/people.csv
LOAD DATA INFILE '/var/lib/mysql-files/people.csv' INTO TABLE csv_in FIELDS TERMINATED BY ',' ENCLOSED BY '"' LINES TERMINATED BY '\n' IGNORE 1 LINES (id, name, @d, @s) SET joined = STR_TO_DATE(@d,'%d/%m/%Y'), score = NULLIF(@s,'');
SELECT * FROM csv_in;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
$ printf 'id,name,joined,score\n1,Asha,15/01/2024,90\n2,"Ravi, K",20/02/2024,\n3,Meena,05/03/2024,75\n' > /var/lib/mysql-files/people.csv
$ cat /var/lib/mysql-files/people.csv
id,name,joined,score
1,Asha,15/01/2024,90
2,"Ravi, K",20/02/2024,
3,Meena,05/03/2024,75
+------+---------+------------+-------+
| id   | name    | joined     | score |
+------+---------+------------+-------+
|    1 | Asha    | 2024-01-15 |    90 |
|    2 | Ravi, K | 2024-02-20 |  NULL |
|    3 | Meena   | 2024-03-05 |    75 |
+------+---------+------------+-------+
```


<a id="t88"></a>
### 88. Export MySQL Table to CSV

**Group:** MySQL Basics › Section 16. MySQL import & export CSV

**📖 Description**

- SELECT … INTO OUTFILE writes a query result to a file on the SERVER; the file must not already exist and the path must be inside secure_file_priv.
- The same FIELDS/LINES options as LOAD DATA control the format; ENCLOSED BY '"' quotes values.
- NULL is written as \\N unless you wrap columns with IFNULL.
- A header row is not written automatically: UNION ALL a literal header row on top.
- For client-side files use the mysql client in batch mode (mysql -B -e "query" &gt; out.tsv) or MySQL Workbench's export wizard.
- You need the FILE privilege.
- mysqldump --tab=dir creates data files plus schema files per table.

**🧩 Syntax**

```sql
SELECT cols FROM t
INTO OUTFILE '/path/out.csv'
FIELDS TERMINATED BY ',' ENCLOSED BY '"'
LINES TERMINATED BY '\n';
```

**📥 Existing Output – Before**

Table data / query result before the example:

```sql
SELECT emp_id, name, salary, bonus FROM emp WHERE emp_id <= 3;
```

```text
+--------+-------+----------+-------+
| emp_id | name  | salary   | bonus |
+--------+-------+----------+-------+
|      1 | Alice | 90000.50 |  5000 |
|      2 | Bob   | 75000.00 |  NULL |
|      3 | Carol | 60000.75 |  2000 |
+--------+-------+----------+-------+
```

**▶️ Example**

```sql
SELECT 'emp_id','name','salary','bonus' UNION ALL SELECT emp_id, name, salary, IFNULL(bonus,'') FROM emp WHERE emp_id <= 3 INTO OUTFILE '/var/lib/mysql-files/emp.csv' FIELDS TERMINATED BY ',' ENCLOSED BY '"' LINES TERMINATED BY '\n';
$ cat /var/lib/mysql-files/emp.csv
SELECT emp_id, name INTO OUTFILE '/var/lib/mysql-files/emp.csv' FROM emp;
$ mysql -u root -p -N -B -e "SELECT emp_id, name FROM fn.emp WHERE emp_id<=2" | tr '\t' ','
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
$ cat /var/lib/mysql-files/emp.csv
"emp_id","name","salary","bonus"
"1","Alice","90000.50","5000"
"2","Bob","75000.00",""
"3","Carol","60000.75","2000"
ERROR 1086 (HY000) at line 1: File '/var/lib/mysql-files/emp.csv' already exists
$ mysql -u root -p -N -B -e "SELECT emp_id, name FROM fn.emp WHERE emp_id<=2" | tr '\t' ','
1,Alice
2,Bob
```

> ⚠️ This example contains statements that **fail on purpose**; the `ERROR …` lines in the output are real server messages and are part of the lesson.


#### Section 17. User-defined variables


<a id="t89"></a>
### 89. User-defined Variables

**Group:** MySQL Basics › Section 17. User-defined variables

**📖 Description**

- A user variable starts with @ and lives for the current connection only; other sessions cannot see it.
- No declaration is needed: SET @x = 5; or SELECT @x := 5;. Types are inferred from the value (integer, decimal, float, string, binary, NULL).
- Names are case-insensitive; an unassigned variable is NULL.
- Assignment operators: = in SET, := inside SELECT/other statements.
- Handy for running totals, row numbers (pre-window-functions), passing a value between statements and prepared statements.
- Evaluation order of variables inside one SELECT is not guaranteed – prefer window functions in MySQL 8.
- They are not the same as local variables declared with DECLARE in stored programs or system variables (@@).

**🧩 Syntax**

```sql
SET @name = value;
SELECT @name := expr;
SELECT @name;
```

**📥 Existing Output – Before**

> Fresh session.

**▶️ Example**

```sql
SET @min_sal = 55000, @label = 'High earner';
SELECT name, salary, @label AS label FROM emp WHERE salary > @min_sal ORDER BY salary DESC;
SELECT @undefined_var AS not_set;
SET @total = 0;
SELECT emp_id, salary, (@total := @total + salary) AS running_total FROM emp ORDER BY emp_id;
SELECT @total AS final_total;
SELECT @a := 5, @b := @a * 2;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+-------+----------+-------------+
| name  | salary   | label       |
+-------+----------+-------------+
| Alice | 90000.50 | High earner |
| Bob   | 75000.00 | High earner |
| Carol | 60000.75 | High earner |
| David | 60000.75 | High earner |
+-------+----------+-------------+
+---------+
| not_set |
+---------+
| NULL    |
+---------+
+--------+----------+---------------+
| emp_id | salary   | running_total |
+--------+----------+---------------+
|      1 | 90000.50 |      90000.50 |
|      2 | 75000.00 |     165000.50 |
|      3 | 60000.75 |     225001.25 |
|      4 | 60000.75 |     285002.00 |
|      5 | 50000.00 |     335002.00 |
|      6 | 45000.25 |     380002.25 |
|      7 | 55000.00 |     435002.25 |
+--------+----------+---------------+
+-------------+
| final_total |
+-------------+
|   435002.25 |
+-------------+
+---------+--------------+
| @a := 5 | @b := @a * 2 |
+---------+--------------+
|       5 |           10 |
+---------+--------------+
```


<a id="t90"></a>
### 90. SELECT INTO Variable

**Group:** MySQL Basics › Section 17. User-defined variables

**📖 Description**

- SELECT … INTO @var (or INTO var in stored programs) stores a query result in variables instead of returning a result set.
- The query must return exactly one row; zero rows leaves the variable unchanged with a warning (no data), and more than one row raises error 1172.
- The column list and the variable list must have the same count.
- Use LIMIT 1 or an aggregate to guarantee a single row.
- Works with expressions, aggregates and subqueries.
- INTO OUTFILE and INTO DUMPFILE are other INTO targets for files.
- Combine with prepared statements to build dynamic SQL.

**🧩 Syntax**

```sql
SELECT c1, c2 INTO @v1, @v2 FROM t WHERE ... LIMIT 1;
```

**📥 Existing Output – Before**

Table data / query result before the example:

```sql
SELECT emp_id, name, salary FROM emp ORDER BY salary DESC LIMIT 2;
```

```text
+--------+-------+----------+
| emp_id | name  | salary   |
+--------+-------+----------+
|      1 | Alice | 90000.50 |
|      2 | Bob   | 75000.00 |
+--------+-------+----------+
```

**▶️ Example**

```sql
SELECT name, salary INTO @top_name, @top_sal FROM emp ORDER BY salary DESC LIMIT 1;
SELECT @top_name, @top_sal;
SELECT COUNT(*), AVG(salary) INTO @cnt, @avg FROM emp;
SELECT @cnt AS employees, ROUND(@avg,2) AS avg_salary;
SELECT name INTO @who FROM emp;
SELECT name INTO @nobody FROM emp WHERE emp_id = 999;
SHOW WARNINGS;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+-----------+----------+
| @top_name | @top_sal |
+-----------+----------+
| Alice     | 90000.50 |
+-----------+----------+
+-----------+------------+
| employees | avg_salary |
+-----------+------------+
|         7 |   62143.18 |
+-----------+------------+
+---------+------+-----------------------------------------------------+
| Level   | Code | Message                                             |
+---------+------+-----------------------------------------------------+
| Warning | 1329 | No data - zero rows fetched, selected, or processed |
+---------+------+-----------------------------------------------------+
ERROR 1172 (42000) at line 5: Result consisted of more than one row
```

> ⚠️ This example contains statements that **fail on purpose**; the `ERROR …` lines in the output are real server messages and are part of the lesson.


#### Section 18. Advanced techniques


<a id="t91"></a>
### 91. Natural sorting

**Group:** MySQL Basics › Section 18. Advanced techniques

**📖 Description**

- Natural sorting orders alphanumeric strings the way humans expect: 'file2' before 'file10'.
- A normal ORDER BY on text is character by character, so 'file10' sorts before 'file2'.
- Trick 1: ORDER BY LENGTH(col), col works when the same prefix is used and numbers have no leading zeros.
- Trick 2: split the number: ORDER BY prefix, CAST(SUBSTRING(col, n) AS UNSIGNED).
- Trick 3: MySQL 8 REGEXP_SUBSTR to extract the digits generally.
- Trick 4: LPAD the number part, or store a separate sortable column (generated column).
- There is no built-in natural-sort collation.

**🧩 Syntax**

```sql
ORDER BY LENGTH(col), col
ORDER BY prefix, CAST(REGEXP_SUBSTR(col,'[0-9]+') AS UNSIGNED)
```

**📥 Existing Output – Before**

> Unsorted strings file10, file2, file1, file20, file3 (created in the example).

**▶️ Example**

```sql
CREATE TABLE ns (v VARCHAR(10));
INSERT INTO ns VALUES ('file10'),('file2'),('file1'),('file20'),('file3');
SELECT v AS plain_sort FROM ns ORDER BY v;
SELECT v AS by_length_then_text FROM ns ORDER BY LENGTH(v), v;
SELECT v AS by_number FROM ns ORDER BY CAST(SUBSTRING(v, 5) AS UNSIGNED);
SELECT v AS regexp_number FROM ns ORDER BY CAST(REGEXP_SUBSTR(v,'[0-9]+') AS UNSIGNED);
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+------------+
| plain_sort |
+------------+
| file1      |
| file10     |
| file2      |
| file20     |
| file3      |
+------------+
+---------------------+
| by_length_then_text |
+---------------------+
| file1               |
| file2               |
| file3               |
| file10              |
| file20              |
+---------------------+
+-----------+
| by_number |
+-----------+
| file1     |
| file2     |
| file3     |
| file10    |
| file20    |
+-----------+
+---------------+
| regexp_number |
+---------------+
| file1         |
| file2         |
| file3         |
| file10        |
| file20        |
+---------------+
```


<a id="t92"></a>
### 92. Get Row Count in MySQL

**Group:** MySQL Basics › Section 18. Advanced techniques

**📖 Description**

- COUNT(\*) counts all rows; COUNT(col) skips NULLs; COUNT(DISTINCT col) counts unique non-NULL values.
- On InnoDB COUNT(\*) scans an index (it must respect transactions), so on huge tables it can be slow; MyISAM stores the exact count.
- information_schema.TABLES.TABLE_ROWS and SHOW TABLE STATUS give a fast but APPROXIMATE count for InnoDB.
- FOUND_ROWS() returns the total rows a previous SELECT would have returned without LIMIT when SQL_CALC_FOUND_ROWS was used (deprecated in 8.0.17; run a separate COUNT instead).
- ROW_COUNT() gives affected rows of the last INSERT/UPDATE/DELETE.
- Row count per group: GROUP BY with COUNT(\*).
- Counting several conditions at once: SUM(condition) or COUNT(IF(…)).

**🧩 Syntax**

```sql
SELECT COUNT(*) FROM t;
SELECT TABLE_ROWS FROM information_schema.TABLES WHERE ...;
SELECT ROW_COUNT();
```

**📥 Existing Output – Before**

Table data / query result before the example:

```sql
SELECT * FROM orders;
```

```text
+----------+-------------+--------+------------+-----------+
| order_id | customer_id | amount | order_date | status    |
+----------+-------------+--------+------------+-----------+
|      101 |           1 | 500.00 | 2024-01-10 | shipped   |
|      102 |           1 | 300.00 | 2024-02-15 | shipped   |
|      103 |           2 | 700.00 | 2024-02-20 | pending   |
|      104 |           3 | 150.00 | 2024-03-05 | cancelled |
|      105 |           2 | 250.00 | 2024-03-18 | shipped   |
|      106 |           9 |  99.00 | 2024-03-20 | pending   |
+----------+-------------+--------+------------+-----------+
```

**▶️ Example**

```sql
SELECT COUNT(*) AS all_rows, COUNT(bonus) AS non_null_bonus, COUNT(DISTINCT dept_id) AS depts FROM emp;
SELECT TABLE_NAME, TABLE_ROWS FROM information_schema.TABLES WHERE TABLE_SCHEMA='fn' AND TABLE_NAME IN ('emp','orders') ORDER BY TABLE_NAME;
SELECT status, COUNT(*) AS cnt FROM orders GROUP BY status;
SELECT SUM(status='shipped') AS shipped, SUM(status='pending') AS pending FROM orders;
DELETE FROM orders WHERE status='pending';
SELECT ROW_COUNT() AS deleted_rows;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+----------+----------------+-------+
| all_rows | non_null_bonus | depts |
+----------+----------------+-------+
|        7 |              3 |     3 |
+----------+----------------+-------+
+------------+------------+
| TABLE_NAME | TABLE_ROWS |
+------------+------------+
| emp        |          7 |
| orders     |          6 |
+------------+------------+
+-----------+-----+
| status    | cnt |
+-----------+-----+
| shipped   |   3 |
| pending   |   2 |
| cancelled |   1 |
+-----------+-----+
+---------+---------+
| shipped | pending |
+---------+---------+
|       3 |       2 |
+---------+---------+
+--------------+
| deleted_rows |
+--------------+
|            2 |
+--------------+
```


<a id="t93"></a>
### 93. Compare Two Tables

**Group:** MySQL Basics › Section 18. Advanced techniques

**📖 Description**

- To find differences between two tables with the same structure use set logic or joins.
- EXCEPT (8.0.31+) or LEFT JOIN … IS NULL finds rows present in A but missing in B; run both directions.
- A UNION ALL of the two tables grouped by all columns HAVING COUNT(\*)=1 shows every row that is not in both.
- To find rows with the same key but different values join on the key and compare the other columns with the NULL-safe operator &lt;=&gt;.
- Compare counts and checksums quickly with COUNT(\*) and CHECKSUM TABLE.
- For one-way comparison NOT EXISTS is NULL-safe.
- Useful for migration validation.

**🧩 Syntax**

```sql
SELECT cols FROM a EXCEPT SELECT cols FROM b;
SELECT ... FROM a LEFT JOIN b USING(k) WHERE b.k IS NULL;
```

**📥 Existing Output – Before**

> Two tables ta and tb that differ slightly (created in the example).

**▶️ Example**

```sql
CREATE TABLE ta (id INT, v VARCHAR(5));
CREATE TABLE tb (id INT, v VARCHAR(5));
INSERT INTO ta VALUES (1,'a'),(2,'b'),(3,'c');
INSERT INTO tb VALUES (1,'a'),(2,'X'),(4,'d');
SELECT 'only in A' AS side, id, v FROM (SELECT * FROM ta EXCEPT SELECT * FROM tb) x UNION ALL SELECT 'only in B', id, v FROM (SELECT * FROM tb EXCEPT SELECT * FROM ta) y;
SELECT id, v, COUNT(*) AS c FROM (SELECT * FROM ta UNION ALL SELECT * FROM tb) u GROUP BY id, v HAVING COUNT(*) = 1 ORDER BY id;
SELECT a.id, a.v AS a_val, b.v AS b_val FROM ta a JOIN tb b ON a.id=b.id WHERE NOT (a.v <=> b.v);
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+-----------+------+------+
| side      | id   | v    |
+-----------+------+------+
| only in A |    2 | b    |
| only in A |    3 | c    |
| only in B |    2 | X    |
| only in B |    4 | d    |
+-----------+------+------+
+------+------+---+
| id   | v    | c |
+------+------+---+
|    2 | b    | 1 |
|    2 | X    | 1 |
|    3 | c    | 1 |
|    4 | d    | 1 |
+------+------+---+
+------+-------+-------+
| id   | a_val | b_val |
+------+-------+-------+
|    2 | b     | X     |
+------+-------+-------+
```


<a id="t94"></a>
### 94. Find Duplicate Values

**Group:** MySQL Basics › Section 18. Advanced techniques

**📖 Description**

- Duplicates are rows sharing the same value(s) in one or more columns.
- Pattern: GROUP BY the column(s) and HAVING COUNT(\*) &gt; 1.
- To see the full duplicate rows, join the grouped result back to the table or use a window function (COUNT(\*) OVER (PARTITION BY col)).
- ROW_NUMBER() OVER (PARTITION BY cols ORDER BY id) &gt; 1 marks the extra copies, leaving the first.
- Duplicates in several columns: group by all of them.
- NULLs group together, so NULL duplicates appear as one group.
- To prevent duplicates add a UNIQUE constraint.

**🧩 Syntax**

```sql
SELECT col, COUNT(*) FROM t GROUP BY col HAVING COUNT(*) > 1;
COUNT(*) OVER (PARTITION BY col)
```

**📥 Existing Output – Before**

> Table dup with repeated e-mail values (created in the example).

**▶️ Example**

```sql
CREATE TABLE dup (id INT AUTO_INCREMENT PRIMARY KEY, email VARCHAR(20));
INSERT INTO dup (email) VALUES ('a@x'),('b@x'),('a@x'),('c@x'),('b@x'),('a@x');
SELECT email, COUNT(*) AS times FROM dup GROUP BY email HAVING COUNT(*) > 1;
SELECT d.* FROM dup d JOIN (SELECT email FROM dup GROUP BY email HAVING COUNT(*) > 1) x USING (email) ORDER BY email, id;
SELECT id, email, ROW_NUMBER() OVER (PARTITION BY email ORDER BY id) AS copy_no FROM dup ORDER BY email, id;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+-------+-------+
| email | times |
+-------+-------+
| a@x   |     3 |
| b@x   |     2 |
+-------+-------+
+----+-------+
| id | email |
+----+-------+
|  1 | a@x   |
|  3 | a@x   |
|  6 | a@x   |
|  2 | b@x   |
|  5 | b@x   |
+----+-------+
+----+-------+---------+
| id | email | copy_no |
+----+-------+---------+
|  1 | a@x   |       1 |
|  3 | a@x   |       2 |
|  6 | a@x   |       3 |
|  2 | b@x   |       1 |
|  5 | b@x   |       2 |
|  4 | c@x   |       1 |
+----+-------+---------+
```


<a id="t95"></a>
### 95. Delete Duplicate Rows

**Group:** MySQL Basics › Section 18. Advanced techniques

**📖 Description**

- Decide which copy to keep (usually the lowest id), then delete the others.
- Method 1 (self-join): DELETE d1 FROM t d1 JOIN t d2 ON d1.col = d2.col AND d1.id &gt; d2.id.
- Method 2 (window function, MySQL 8): delete rows whose ROW_NUMBER() over the duplicate key is &gt; 1, using a CTE or derived table joined to the table.
- Method 3: create a new table with SELECT DISTINCT / MIN(id) group and swap it in with RENAME TABLE.
- Back up or test in a transaction first.
- Afterwards add a UNIQUE index so duplicates cannot return.
- Rows with all-identical values and no id need method 3.

**🧩 Syntax**

```sql
DELETE t1 FROM t t1 JOIN t t2 ON t1.col = t2.col AND t1.id > t2.id;
DELETE FROM t WHERE id IN (SELECT id FROM (SELECT id, ROW_NUMBER() OVER (PARTITION BY col ORDER BY id) rn FROM t) x WHERE rn > 1);
```

**📥 Existing Output – Before**

> Table dup with repeated e-mail values (created in the example).

**▶️ Example**

```sql
CREATE TABLE dup (id INT AUTO_INCREMENT PRIMARY KEY, email VARCHAR(20));
INSERT INTO dup (email) VALUES ('a@x'),('b@x'),('a@x'),('c@x'),('b@x'),('a@x');
DELETE d1 FROM dup d1 JOIN dup d2 ON d1.email = d2.email AND d1.id > d2.id;
SELECT ROW_COUNT() AS removed;
SELECT * FROM dup ORDER BY id;
ALTER TABLE dup ADD UNIQUE KEY uq_email (email);
INSERT INTO dup (email) VALUES ('a@x');
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+---------+
| removed |
+---------+
|       3 |
+---------+
+----+-------+
| id | email |
+----+-------+
|  1 | a@x   |
|  2 | b@x   |
|  4 | c@x   |
+----+-------+
ERROR 1062 (23000) at line 7: Duplicate entry 'a@x' for key 'dup.uq_email'
```

> ⚠️ This example contains statements that **fail on purpose**; the `ERROR …` lines in the output are real server messages and are part of the lesson.


<a id="t96"></a>
### 96. Copy Tables

**Group:** MySQL Basics › Section 18. Advanced techniques

**📖 Description**

- Copy structure only: CREATE TABLE new LIKE old (keeps columns, indexes and AUTO_INCREMENT definition, but not foreign keys).
- Copy structure and data in one go: CREATE TABLE new AS SELECT \* FROM old – column types are kept but indexes, keys and AUTO_INCREMENT are lost.
- Best practice: LIKE first, then INSERT INTO new SELECT \* FROM old.
- Copy to another database: CREATE TABLE db2.t LIKE db1.t.
- Partial copy: add WHERE or choose columns.
- Large tables: copy in batches by primary-key ranges.
- Verify with COUNT(\*) and CHECKSUM TABLE.

**🧩 Syntax**

```sql
CREATE TABLE new LIKE old;
INSERT INTO new SELECT * FROM old;
CREATE TABLE new AS SELECT ... FROM old;
```

**📥 Existing Output – Before**

Table data / query result before the example:

```sql
SHOW CREATE TABLE dept;
```

```text
+-------+--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------+
| Table | Create Table                                                                                                                                                                         |
+-------+--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------+
| dept  | CREATE TABLE `dept` (
  `dept_id` int NOT NULL,
  `dept_name` varchar(20) DEFAULT NULL,
  PRIMARY KEY (`dept_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci |
+-------+--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------+
```

**▶️ Example**

```sql
CREATE TABLE dept_like LIKE dept;
INSERT INTO dept_like SELECT * FROM dept;
CREATE TABLE dept_as AS SELECT * FROM dept WHERE dept_id <= 20;
SHOW CREATE TABLE dept_like;
SHOW CREATE TABLE dept_as;
SELECT (SELECT COUNT(*) FROM dept) AS src, (SELECT COUNT(*) FROM dept_like) AS like_copy, (SELECT COUNT(*) FROM dept_as) AS as_copy;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+-----------+-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------+
| Table     | Create Table                                                                                                                                                                              |
+-----------+-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------+
| dept_like | CREATE TABLE `dept_like` (
  `dept_id` int NOT NULL,
  `dept_name` varchar(20) DEFAULT NULL,
  PRIMARY KEY (`dept_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci |
+-----------+-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------+
+---------+--------------------------------------------------------------------------------------------------------------------------------------------------------------+
| Table   | Create Table                                                                                                                                                 |
+---------+--------------------------------------------------------------------------------------------------------------------------------------------------------------+
| dept_as | CREATE TABLE `dept_as` (
  `dept_id` int NOT NULL,
  `dept_name` varchar(20) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci |
+---------+--------------------------------------------------------------------------------------------------------------------------------------------------------------+
+------+-----------+---------+
| src  | like_copy | as_copy |
+------+-----------+---------+
|    4 |         4 |       2 |
+------+-----------+---------+
```


<a id="t97"></a>
### 97. Compare Successive Rows within the same table

**Group:** MySQL Basics › Section 18. Advanced techniques

**📖 Description**

- Compare each row to the previous (or next) row to find changes, gaps or growth.
- MySQL 8: LAG(col) OVER (ORDER BY …) gives the previous value and LEAD() the next – simplest and fastest method.
- Before 8.0: self-join on id = id + 1 or a user variable.
- Typical uses: month-over-month change, detecting missing sequence numbers, time between events.
- Compute difference with current − LAG(current); the first row has NULL.
- Use PARTITION BY to restart per group.
- Make sure the ORDER BY gives a deterministic sequence.

**🧩 Syntax**

```sql
LAG(col, n, default) OVER (PARTITION BY ... ORDER BY ...)
SELECT a.*, b.* FROM t a JOIN t b ON b.id = a.id + 1;
```

**📥 Existing Output – Before**

Table data / query result before the example:

```sql
SELECT id, region, amount, sale_date FROM sales ORDER BY sale_date;
```

```text
+------+--------+--------+------------+
| id   | region | amount | sale_date  |
+------+--------+--------+------------+
|    1 | East   |    100 | 2024-01-05 |
|    2 | East   |    250 | 2024-01-20 |
|    3 | West   |    300 | 2024-02-11 |
|    4 | West   |    150 | 2024-02-25 |
|    5 | East   |    400 | 2024-03-02 |
|    6 | North  |     50 | 2024-03-15 |
+------+--------+--------+------------+
```

**▶️ Example**

```sql
SELECT sale_date, amount, LAG(amount) OVER (ORDER BY sale_date) AS prev_amount, amount - LAG(amount) OVER (ORDER BY sale_date) AS change_from_prev FROM sales ORDER BY sale_date;
SELECT a.id, a.amount, b.amount AS next_amount, b.amount - a.amount AS diff FROM sales a JOIN sales b ON b.id = a.id + 1;
SELECT region, sale_date, amount, LAG(amount,1,0) OVER (PARTITION BY region ORDER BY sale_date) AS prev_in_region FROM sales ORDER BY region, sale_date;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+------------+--------+-------------+------------------+
| sale_date  | amount | prev_amount | change_from_prev |
+------------+--------+-------------+------------------+
| 2024-01-05 |    100 |        NULL |             NULL |
| 2024-01-20 |    250 |         100 |              150 |
| 2024-02-11 |    300 |         250 |               50 |
| 2024-02-25 |    150 |         300 |             -150 |
| 2024-03-02 |    400 |         150 |              250 |
| 2024-03-15 |     50 |         400 |             -350 |
+------------+--------+-------------+------------------+
+------+--------+-------------+------+
| id   | amount | next_amount | diff |
+------+--------+-------------+------+
|    1 |    100 |         250 |  150 |
|    2 |    250 |         300 |   50 |
|    3 |    300 |         150 | -150 |
|    4 |    150 |         400 |  250 |
|    5 |    400 |          50 | -350 |
+------+--------+-------------+------+
+--------+------------+--------+----------------+
| region | sale_date  | amount | prev_in_region |
+--------+------------+--------+----------------+
| East   | 2024-01-05 |    100 |              0 |
| East   | 2024-01-20 |    250 |            100 |
| East   | 2024-03-02 |    400 |            250 |
| North  | 2024-03-15 |     50 |              0 |
| West   | 2024-02-11 |    300 |              0 |
| West   | 2024-02-25 |    150 |            300 |
+--------+------------+--------+----------------+
```


<a id="t98"></a>
### 98. Select Random Records

**Group:** MySQL Basics › Section 18. Advanced techniques

**📖 Description**

- ORDER BY RAND() LIMIT n returns n random rows – simple but sorts the entire table, so it is slow on big tables.
- RAND(seed) with a constant seed gives a repeatable sequence.
- For large tables pick random ids: SELECT \* FROM t WHERE id &gt;= (SELECT FLOOR(RAND()\*MAX(id)) FROM t) LIMIT 1 (biased when ids have gaps).
- Another approach: WHERE RAND() &lt; 0.01 to sample about 1% (full scan, but no sort).
- For uniform and fast sampling keep a dense numbering column, or pick random ids in the app and fetch them with IN.
- RAND() is evaluated per row in WHERE/ORDER BY.
- Results differ each run, so output below varies.

**🧩 Syntax**

```sql
SELECT * FROM t ORDER BY RAND() LIMIT n;
SELECT * FROM t WHERE RAND() < 0.1;
RAND(seed)
```

**📥 Existing Output – Before**

Table data / query result before the example:

```sql
SELECT emp_id, name FROM emp;
```

```text
+--------+-------+
| emp_id | name  |
+--------+-------+
|      1 | Alice |
|      2 | Bob   |
|      3 | Carol |
|      4 | David |
|      5 | Eve   |
|      6 | Frank |
|      7 | Grace |
+--------+-------+
```

**▶️ Example**

```sql
SELECT COUNT(*) AS picked FROM (SELECT * FROM emp ORDER BY RAND() LIMIT 3) x;
SELECT COUNT(*) AS sampled_is_subset FROM (SELECT * FROM emp WHERE RAND() < 0.5) y WHERE emp_id BETWEEN 1 AND 7;
SELECT RAND(42) = RAND(42) AS repeatable_with_seed, RAND() BETWEEN 0 AND 1 AS in_range;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+--------+
| picked |
+--------+
|      3 |
+--------+
+-------------------+
| sampled_is_subset |
+-------------------+
|                 1 |
+-------------------+
+----------------------+----------+
| repeatable_with_seed | in_range |
+----------------------+----------+
|                    1 |        1 |
+----------------------+----------+
```


<a id="t99"></a>
### 99. Select The nth Highest Record

**Group:** MySQL Basics › Section 18. Advanced techniques

**📖 Description**

- Typical interview question: second/third highest salary.
- Method 1: ORDER BY col DESC LIMIT 1 OFFSET n-1 – on distinct values use SELECT DISTINCT in a derived table first.
- Method 2: DENSE_RANK() OVER (ORDER BY col DESC) = n handles ties correctly (RANK would skip numbers).
- Method 3: correlated subquery counting how many distinct values are greater: WHERE (SELECT COUNT(DISTINCT s2.col) FROM t s2 WHERE s2.col &gt; s1.col) = n-1.
- Per-group nth value: PARTITION BY in the window function.
- When fewer than n values exist, LIMIT/OFFSET returns an empty set – wrap in a subquery or IFNULL to get NULL.
- Ties: decide whether duplicates share a rank.

**🧩 Syntax**

```sql
SELECT DISTINCT col FROM t ORDER BY col DESC LIMIT 1 OFFSET n-1;
SELECT * FROM (SELECT t.*, DENSE_RANK() OVER (ORDER BY col DESC) r FROM t) x WHERE r = n;
```

**📥 Existing Output – Before**

Table data / query result before the example:

```sql
SELECT emp_id, name, salary FROM emp ORDER BY salary DESC;
```

```text
+--------+-------+----------+
| emp_id | name  | salary   |
+--------+-------+----------+
|      1 | Alice | 90000.50 |
|      2 | Bob   | 75000.00 |
|      3 | Carol | 60000.75 |
|      4 | David | 60000.75 |
|      7 | Grace | 55000.00 |
|      5 | Eve   | 50000.00 |
|      6 | Frank | 45000.25 |
+--------+-------+----------+
```

**▶️ Example**

```sql
SELECT DISTINCT salary FROM emp ORDER BY salary DESC LIMIT 1 OFFSET 1;
SELECT name, salary FROM (SELECT name, salary, DENSE_RANK() OVER (ORDER BY salary DESC) AS r FROM emp) x WHERE r = 3;
SELECT name, salary FROM emp e1 WHERE (SELECT COUNT(DISTINCT salary) FROM emp e2 WHERE e2.salary > e1.salary) = 2;
SELECT (SELECT DISTINCT salary FROM emp ORDER BY salary DESC LIMIT 1 OFFSET 50) AS tenth_highest_or_null;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+----------+
| salary   |
+----------+
| 75000.00 |
+----------+
+-------+----------+
| name  | salary   |
+-------+----------+
| Carol | 60000.75 |
| David | 60000.75 |
+-------+----------+
+-------+----------+
| name  | salary   |
+-------+----------+
| Carol | 60000.75 |
| David | 60000.75 |
+-------+----------+
+-----------------------+
| tenth_highest_or_null |
+-----------------------+
|                  NULL |
+-----------------------+
```


<a id="t100"></a>
### 100. Reset Auto Increment Values

**Group:** MySQL Basics › Section 18. Advanced techniques

**📖 Description**

- The AUTO_INCREMENT counter can be moved with ALTER TABLE t AUTO_INCREMENT = n.
- It cannot be set lower than MAX(id)+1; MySQL silently raises it to that value.
- TRUNCATE TABLE resets the counter to 1 and empties the table.
- DELETE FROM t keeps the counter where it was (the next id continues).
- In MySQL 8 the counter is persisted across restarts (in 5.7 InnoDB recalculated MAX(id)+1 on restart).
- To renumber existing rows (rarely a good idea): create a new table, or UPDATE with ordering – ids are identifiers and should not change.
- SELECT AUTO_INCREMENT FROM information_schema.TABLES shows the next value.

**🧩 Syntax**

```sql
ALTER TABLE t AUTO_INCREMENT = n;
TRUNCATE TABLE t;
```

**📥 Existing Output – Before**

> Empty table with AUTO_INCREMENT.

**▶️ Example**

```sql
CREATE TABLE ai (id INT AUTO_INCREMENT PRIMARY KEY, v CHAR(1));
INSERT INTO ai (v) VALUES ('a'),('b'),('c');
DELETE FROM ai WHERE id = 3;
INSERT INTO ai (v) VALUES ('d');
SELECT * FROM ai;
ALTER TABLE ai AUTO_INCREMENT = 1;
INSERT INTO ai (v) VALUES ('e');
SELECT * FROM ai ORDER BY id;
DELETE FROM ai;
ALTER TABLE ai AUTO_INCREMENT = 100;
INSERT INTO ai (v) VALUES ('f');
TRUNCATE TABLE ai;
INSERT INTO ai (v) VALUES ('g');
SELECT * FROM ai;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+----+------+
| id | v    |
+----+------+
|  1 | a    |
|  2 | b    |
|  4 | d    |
+----+------+
+----+------+
| id | v    |
+----+------+
|  1 | a    |
|  2 | b    |
|  4 | d    |
|  5 | e    |
+----+------+
+----+------+
| id | v    |
+----+------+
|  1 | g    |
+----+------+
```


<a id="t101"></a>
### 101. MySQL Comments

**Group:** MySQL Basics › Section 18. Advanced techniques

**📖 Description**

- Comments document SQL and temporarily disable code; the server ignores them.
- Single line: -- comment (a space after the two dashes is required) or # comment.
- Multi-line: /\* … \*/ – cannot be nested.
- Executable comments /\*! … \*/ run only on MySQL, and /\*!80000 … \*/ only on version 8.0.0+ – mysqldump uses them for portability.
- Optimizer hints use /\*+ … \*/ right after SELECT.
- Column and table descriptions are stored with COMMENT 'text' in DDL and appear in SHOW CREATE TABLE and information_schema.
- Never leave secrets in comments – they appear in logs and the processlist.

**🧩 Syntax**

```sql
-- single line
# single line
/* multi
   line */
/*!80000 MySQL 8 only */
col INT COMMENT 'description'
```

**📥 Existing Output – Before**

> —

**▶️ Example**

```sql
SELECT 1 + 1 AS a; -- trailing comment
SELECT 2 /* inline */ + 2 AS b;
SELECT 3 # hash comment
 + 3 AS c;
SELECT /*!80000 'runs on 8.0+' */ 'visible' AS d;
CREATE TABLE cm (id INT COMMENT 'primary identifier', note VARCHAR(10) COMMENT 'free text') COMMENT='demo table';
SELECT COLUMN_NAME, COLUMN_COMMENT FROM information_schema.COLUMNS WHERE TABLE_SCHEMA='fn' AND TABLE_NAME='cm';
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+---+
| a |
+---+
| 2 |
+---+
+---+
| b |
+---+
| 4 |
+---+
+---+
| c |
+---+
| 6 |
+---+
+---------------------+
| d                   |
+---------------------+
| runs on 8.0+visible |
+---------------------+
+-------------+--------------------+
| COLUMN_NAME | COLUMN_COMMENT     |
+-------------+--------------------+
| id          | primary identifier |
| note        | free text          |
+-------------+--------------------+
```

*🔁 Non-deterministic – the value you see will differ on every run.*


<a id="t102"></a>
### 102. MySQL NULL

**Group:** MySQL Basics › Section 18. Advanced techniques

**📖 Description**

- NULL represents a missing or unknown value – not zero and not an empty string.
- Any arithmetic or comparison with NULL gives NULL (unknown); only IS NULL, IS NOT NULL and &lt;=&gt; test it safely.
- Logic is three-valued: TRUE AND NULL = NULL, FALSE AND NULL = FALSE, TRUE OR NULL = TRUE.
- Aggregates (SUM, AVG, MIN, MAX, COUNT(col)) ignore NULLs; COUNT(\*) does not.
- GROUP BY and DISTINCT treat all NULLs as one group; UNIQUE indexes allow several NULLs.
- ORDER BY puts NULLs first for ASC and last for DESC.
- Replace NULLs with IFNULL, COALESCE or CASE; make columns NOT NULL where data is mandatory.

**🧩 Syntax**

```sql
expr IS [NOT] NULL
expr <=> expr
IFNULL(x,y)  COALESCE(a,b,c)
```

**📥 Existing Output – Before**

Table data / query result before the example:

```sql
SELECT emp_id, bonus FROM emp;
```

```text
+--------+-------+
| emp_id | bonus |
+--------+-------+
|      1 |  5000 |
|      2 |  NULL |
|      3 |  2000 |
|      4 |  NULL |
|      5 |  1000 |
|      6 |  NULL |
|      7 |  NULL |
+--------+-------+
```

**▶️ Example**

```sql
SELECT NULL = NULL AS eq, NULL <=> NULL AS safe_eq, NULL IS NULL AS is_null, 1 + NULL AS plus, CONCAT('a',NULL) AS concat_null, TRUE AND NULL AS t_and_n, FALSE AND NULL AS f_and_n, TRUE OR NULL AS t_or_n;
SELECT COUNT(*) AS all_rows, COUNT(bonus) AS non_null, SUM(bonus) AS total, AVG(bonus) AS avg_ignores_null FROM emp;
SELECT bonus, COUNT(*) FROM emp GROUP BY bonus ORDER BY bonus;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+------+---------+---------+------+-------------+---------+---------+--------+
| eq   | safe_eq | is_null | plus | concat_null | t_and_n | f_and_n | t_or_n |
+------+---------+---------+------+-------------+---------+---------+--------+
| NULL |       1 |       1 | NULL | NULL        |    NULL |       0 |      1 |
+------+---------+---------+------+-------------+---------+---------+--------+
+----------+----------+-------+------------------+
| all_rows | non_null | total | avg_ignores_null |
+----------+----------+-------+------------------+
|        7 |        3 |  8000 |        2666.6667 |
+----------+----------+-------+------------------+
+-------+----------+
| bonus | COUNT(*) |
+-------+----------+
|  NULL |        4 |
|  1000 |        1 |
|  2000 |        1 |
|  5000 |        1 |
+-------+----------+
```


<a id="t103"></a>
### 103. Map NULL to Meaningful Values

**Group:** MySQL Basics › Section 18. Advanced techniques

**📖 Description**

- Replace NULLs with readable defaults in query output without changing stored data.
- IFNULL(expr, replacement) – two arguments only.
- COALESCE(a, b, c, …) – returns the first non-NULL of any number of arguments and is standard SQL.
- CASE WHEN expr IS NULL THEN … END allows different handling per condition.
- NULLIF(a,b) does the reverse: turns a value into NULL (e.g. empty string → NULL, or division by zero protection).
- After an outer join, NULL columns from the missing side can be mapped to 0 or 'N/A'.
- Keep numeric columns numeric – mapping to text such as 'N/A' converts the column to string.

**🧩 Syntax**

```sql
IFNULL(expr, 'N/A')
COALESCE(a, b, 'default')
NULLIF(expr, '')
```

**📥 Existing Output – Before**

Table data / query result before the example:

```sql
SELECT emp_id, name, bonus, dept_id FROM emp;
```

```text
+--------+-------+-------+---------+
| emp_id | name  | bonus | dept_id |
+--------+-------+-------+---------+
|      1 | Alice |  5000 |      10 |
|      2 | Bob   |  NULL |      10 |
|      3 | Carol |  2000 |      20 |
|      4 | David |  NULL |      20 |
|      5 | Eve   |  1000 |      30 |
|      6 | Frank |  NULL |      30 |
|      7 | Grace |  NULL |    NULL |
+--------+-------+-------+---------+
```

**▶️ Example**

```sql
SELECT name, bonus, IFNULL(bonus, 0) AS bonus_or_zero, COALESCE(bonus, salary*0.01, 0) AS coalesced, CASE WHEN bonus IS NULL THEN 'No bonus' ELSE CONCAT('Bonus ', bonus) END AS bonus_text FROM emp ORDER BY emp_id;
SELECT e.name, COALESCE(d.dept_name, 'Unassigned') AS dept FROM emp e LEFT JOIN dept d USING (dept_id) ORDER BY e.emp_id;
SELECT NULLIF('', '') AS empty_to_null, 10 / NULLIF(0, 0) AS safe_divide;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+-------+-------+---------------+-----------+------------+
| name  | bonus | bonus_or_zero | coalesced | bonus_text |
+-------+-------+---------------+-----------+------------+
| Alice |  5000 |          5000 | 5000.0000 | Bonus 5000 |
| Bob   |  NULL |             0 |  750.0000 | No bonus   |
| Carol |  2000 |          2000 | 2000.0000 | Bonus 2000 |
| David |  NULL |             0 |  600.0075 | No bonus   |
| Eve   |  1000 |          1000 | 1000.0000 | Bonus 1000 |
| Frank |  NULL |             0 |  450.0025 | No bonus   |
| Grace |  NULL |             0 |  550.0000 | No bonus   |
+-------+-------+---------------+-----------+------------+
+-------+------------+
| name  | dept       |
+-------+------------+
| Alice | IT         |
| Bob   | IT         |
| Carol | HR         |
| David | HR         |
| Eve   | Sales      |
| Frank | Sales      |
| Grace | Unassigned |
+-------+------------+
+---------------+-------------+
| empty_to_null | safe_divide |
+---------------+-------------+
| NULL          |        NULL |
+---------------+-------------+
```


<a id="t104"></a>
### 104. Managing Hierarchical Data in MySQL Using the Adjacency List Model

**Group:** MySQL Basics › Section 18. Advanced techniques

**📖 Description**

- The adjacency list stores each node with a reference to its parent (parent_id), like the employee/manager columns.
- It is simple, needs only one table, and updating or moving a subtree changes a single row.
- The weakness is that reading a full tree needed many self-joins before MySQL 8; recursive CTEs now solve it elegantly.
- Find descendants with WITH RECURSIVE, ancestors by walking up from the child.
- Add a root with parent_id NULL (the CEO / top category) and a foreign key to itself for integrity.
- Compute level and path in the recursive part for display.
- Alternatives: nested set, materialized path, closure table – better for read-heavy trees.

**🧩 Syntax**

```sql
CREATE TABLE node (id INT PRIMARY KEY, name VARCHAR(30), parent_id INT NULL, FOREIGN KEY (parent_id) REFERENCES node(id));
WITH RECURSIVE tree AS (...) SELECT ...
```

**📥 Existing Output – Before**

> Empty category tree.

**▶️ Example**

```sql
CREATE TABLE category (id INT PRIMARY KEY, name VARCHAR(20), parent_id INT NULL, FOREIGN KEY (parent_id) REFERENCES category(id));
INSERT INTO category VALUES (1,'Electronics',NULL),(2,'Computers',1),(3,'Laptops',2),(4,'Desktops',2),(5,'Phones',1),(6,'Android',5);
WITH RECURSIVE sub AS (SELECT id, name, parent_id, 0 AS depth FROM category WHERE id = 2 UNION ALL SELECT c.id, c.name, c.parent_id, s.depth+1 FROM category c JOIN sub s ON c.parent_id = s.id) SELECT CONCAT(REPEAT('- ',depth), name) AS descendants_of_computers FROM sub;
WITH RECURSIVE up AS (SELECT id, name, parent_id FROM category WHERE id = 6 UNION ALL SELECT c.id, c.name, c.parent_id FROM category c JOIN up ON c.id = up.parent_id) SELECT name AS breadcrumb FROM up ORDER BY id;
SELECT c.name AS child, p.name AS parent FROM category c LEFT JOIN category p ON p.id = c.parent_id ORDER BY c.id;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+--------------------------+
| descendants_of_computers |
+--------------------------+
| Computers                |
| - Laptops                |
| - Desktops               |
+--------------------------+
+-------------+
| breadcrumb  |
+-------------+
| Electronics |
| Phones      |
| Android     |
+-------------+
+-------------+-------------+
| child       | parent      |
+-------------+-------------+
| Electronics | NULL        |
| Computers   | Electronics |
| Laptops     | Computers   |
| Desktops    | Computers   |
| Phones      | Electronics |
| Android     | Phones      |
+-------------+-------------+
```


<a id="t105"></a>
### 105. MySQL Interval

**Group:** MySQL Basics › Section 18. Advanced techniques

**📖 Description**

- INTERVAL expr unit is a time quantity used in date arithmetic with + , - , DATE_ADD(), DATE_SUB() and TIMESTAMPADD().
- Units: MICROSECOND, SECOND, MINUTE, HOUR, DAY, WEEK, MONTH, QUARTER, YEAR and composites such as DAY_HOUR or YEAR_MONTH.
- Adding a month to Jan 31 gives the last valid day (Feb 29/28), not an error.
- Also appears in event schedulers (EVERY 1 DAY) and in DEFAULT (CURRENT_DATE + INTERVAL 7 DAY).
- INTERVAL(n, n1, n2, …) is a different function: it returns the index of the first value greater than n in a sorted list.
- Negative numbers subtract.
- DATEDIFF / TIMESTAMPDIFF measure the opposite direction (difference between two dates).

**🧩 Syntax**

```sql
date + INTERVAL n unit
date - INTERVAL n unit
DATE_ADD(date, INTERVAL n unit)
INTERVAL(N, N1, N2, ...)
```

**📥 Existing Output – Before**

> —

**▶️ Example**

```sql
SELECT '2024-01-31' + INTERVAL 1 MONTH AS plus_month, '2024-03-15' - INTERVAL 2 WEEK AS minus_2_weeks, DATE_ADD('2024-05-17 10:00:00', INTERVAL '1 2' DAY_HOUR) AS dayhr, DATE_SUB('2024-01-01', INTERVAL 1 DAY) AS day_before, '2024-01-01' + INTERVAL 1 QUARTER AS next_quarter;
SELECT INTERVAL(23, 1, 15, 17, 30, 44, 200) AS position_in_list;
SELECT name, hire_date, hire_date + INTERVAL 1 YEAR AS first_anniversary FROM emp WHERE emp_id <= 2;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+------------+---------------+---------------------+------------+--------------+
| plus_month | minus_2_weeks | dayhr               | day_before | next_quarter |
+------------+---------------+---------------------+------------+--------------+
| 2024-02-29 | 2024-03-01    | 2024-05-18 12:00:00 | 2023-12-31 | 2024-04-01   |
+------------+---------------+---------------------+------------+--------------+
+------------------+
| position_in_list |
+------------------+
|                3 |
+------------------+
+-------+------------+-------------------+
| name  | hire_date  | first_anniversary |
+-------+------------+-------------------+
| Alice | 2020-01-15 | 2021-01-15        |
| Bob   | 2021-03-10 | 2022-03-10        |
+-------+------------+-------------------+
```


<a id="t106"></a>
### 106. MySQL commands (client commands)

**Group:** MySQL Basics › Section 18. Advanced techniques

**📖 Description**

- The mysql client has its own commands that are not SQL: they start with a backslash or a keyword and need no semicolon.
- \\\\h or help shows help; \\\\q or quit/exit leaves; \\\\c cancels the current statement; \\\\G ends a statement and prints rows vertically.
- status (\\\\s) shows connection, version, charset, uptime; use db_name (\\\\u) switches database; source file.sql (\\\\.) runs a script; system / \\\\! runs a shell command; tee file / notee logs output; pager less pages long results.
- Prompt can be changed with prompt or --prompt (see Administration).
- Start options: -u user -p password -h host -P port -D database -e 'SQL' --safe-updates -t -B -N.
- Run a query without entering the shell: mysql -e "SELECT …".
- Typical interview ones: SHOW DATABASES, SHOW TABLES, DESCRIBE, SHOW PROCESSLIST, STATUS.

**🧩 Syntax**

```sql
mysql -u user -p [-h host] [-P port] [db]
mysql> status
mysql> SELECT ... \G
mysql> source file.sql
mysql> \q
```

**📥 Existing Output – Before**

> —

**▶️ Example**

```sql
$ mysql -u root -p -e "SELECT VERSION() AS version, CURRENT_USER() AS who"
$ mysql -u root -p -e "SELECT emp_id, name, salary FROM fn.emp WHERE emp_id=1\G"
$ mysql -u root -p -N -B -e "SHOW TABLES FROM fn LIKE 'd%'"
$ mysql -u root -p -t -e "SELECT 'piped' AS mode"
$ printf 'SELECT 1+1 AS two;\n' > /var/lib/mysql-files/q.sql; mysql -u root -p < /var/lib/mysql-files/q.sql
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
$ mysql -u root -p -e "SELECT VERSION() AS version, CURRENT_USER() AS who"
version	who
8.0.42-0ubuntu0.20.04.1	root@localhost
$ mysql -u root -p -e "SELECT emp_id, name, salary FROM fn.emp WHERE emp_id=1\G"
*************************** 1. row ***************************
emp_id: 1
  name: Alice
salary: 90000.50
$ mysql -u root -p -N -B -e "SHOW TABLES FROM fn LIKE 'd%'"
dept
$ mysql -u root -p -t -e "SELECT 'piped' AS mode"
+-------+
| mode  |
+-------+
| piped |
+-------+
$ printf 'SELECT 1+1 AS two;\n' > /var/lib/mysql-files/q.sql; mysql -u root -p < /var/lib/mysql-files/q.sql
two
2
```

*🔁 Non-deterministic – the value you see will differ on every run.*


## 5. MySQL Stored Procedures


#### Section 1. Basic MySQL stored procedures


<a id="t107"></a>
### 107. Introduction to MySQL stored procedures

**Group:** MySQL Stored Procedures › Section 1. Basic MySQL stored procedures

**📖 Description**

- A stored procedure is a named block of SQL statements saved in the database and run with CALL.
- It can take IN, OUT and INOUT parameters, declare variables, use IF/CASE/loops, handle errors and return result sets.
- Benefits: less network traffic (one CALL instead of many statements), reuse of logic, central business rules, permissions per procedure (SQL SECURITY).
- Drawbacks: harder to version-control, debug and test; logic split between app and DB; not portable across vendors.
- A procedure can be called from applications, other procedures, events and the client.
- Unlike functions, procedures do not return a value inline in an expression and can run transactions and dynamic SQL.
- Metadata lives in information_schema.ROUTINES.

**🧩 Syntax**

```sql
CREATE PROCEDURE name ([IN|OUT|INOUT] p type, ...)
BEGIN
  statements;
END
CALL name(args);
```

**📥 Existing Output – Before**

Table data / query result before the example:

```sql
SELECT * FROM dept;
```

```text
+---------+-----------+
| dept_id | dept_name |
+---------+-----------+
|      10 | IT        |
|      20 | HR        |
|      30 | Sales     |
|      40 | Finance   |
+---------+-----------+
```

**▶️ Example**

```sql
DELIMITER $$
CREATE PROCEDURE get_depts()
BEGIN
  SELECT dept_id, dept_name FROM dept ORDER BY dept_id;
END$$
DELIMITER ;
CALL get_depts();
SELECT ROUTINE_NAME, ROUTINE_TYPE FROM information_schema.ROUTINES WHERE ROUTINE_SCHEMA='fn';
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+---------+-----------+
| dept_id | dept_name |
+---------+-----------+
|      10 | IT        |
|      20 | HR        |
|      30 | Sales     |
|      40 | Finance   |
+---------+-----------+
+--------------+--------------+
| ROUTINE_NAME | ROUTINE_TYPE |
+--------------+--------------+
| get_depts    | PROCEDURE    |
+--------------+--------------+
```


<a id="t108"></a>
### 108. Changing the default delimiter

**Group:** MySQL Stored Procedures › Section 1. Basic MySQL stored procedures

**📖 Description**

- The mysql client treats ; as the end of a statement, but a procedure body contains many semicolons.
- DELIMITER temporarily changes the client's end-of-statement marker (e.g. $$ or //) so the whole CREATE PROCEDURE is sent as one statement.
- After the definition, set it back with DELIMITER ;.
- DELIMITER is a client command, not SQL – it is not needed in drivers (JDBC, mysql2, PDO) where you send the full text as a single statement.
- Avoid using backslash as a delimiter.
- Choose a delimiter that never appears in the body.
- Forgetting it gives syntax error 1064 near the first ; inside BEGIN.

**🧩 Syntax**

```sql
DELIMITER $$
CREATE PROCEDURE ... BEGIN ... END$$
DELIMITER ;
```

**📥 Existing Output – Before**

> —

**▶️ Example**

```sql
DELIMITER //
CREATE PROCEDURE hello()
BEGIN
  SELECT 'Hello';
  SELECT 'World';
END//
DELIMITER ;
CALL hello();
CREATE PROCEDURE broken() BEGIN SELECT 1; SELECT 2; END;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+-------+
| Hello |
+-------+
| Hello |
+-------+
+-------+
| World |
+-------+
| World |
+-------+
+---+
| 2 |
+---+
| 2 |
+---+
ERROR 1064 (42000) at line 9: You have an error in your SQL syntax; check the manual that corresponds to your MySQL server version for the right syntax to use near '' at line 1
ERROR 1064 (42000) at line 9: You have an error in your SQL syntax; check the manual that corresponds to your MySQL server version for the right syntax to use near 'END' at line 1
```

> ⚠️ This example contains statements that **fail on purpose**; the `ERROR …` lines in the output are real server messages and are part of the lesson.


<a id="t109"></a>
### 109. Creating new stored procedures

**Group:** MySQL Stored Procedures › Section 1. Basic MySQL stored procedures

**📖 Description**

- CREATE PROCEDURE defines it in the current database (or db.name); it needs the CREATE ROUTINE privilege.
- Body can be a single statement or a BEGIN … END block.
- Characteristics: DETERMINISTIC / NOT DETERMINISTIC, READS SQL DATA / MODIFIES SQL DATA, SQL SECURITY DEFINER
- INVOKER, COMMENT 'text'.
- CREATE OR REPLACE is not supported for procedures; use DROP PROCEDURE IF EXISTS first.
- Parameters can have the modes IN (default), OUT and INOUT.
- Invoke with CALL name(args); a procedure may return several result sets.
- SHOW CREATE PROCEDURE displays the stored definition.

**🧩 Syntax**

```sql
CREATE PROCEDURE name(params)
  [characteristics]
BEGIN ... END
```

**📥 Existing Output – Before**

Table data / query result before the example:

```sql
SELECT * FROM emp WHERE dept_id = 10;
```

```text
+--------+-------+---------+----------+------------+------------+----------------+-------+
| emp_id | name  | dept_id | salary   | hire_date  | manager_id | email          | bonus |
+--------+-------+---------+----------+------------+------------+----------------+-------+
|      1 | Alice |      10 | 90000.50 | 2020-01-15 |       NULL | alice@corp.com |  5000 |
|      2 | Bob   |      10 | 75000.00 | 2021-03-10 |          1 | bob@corp.com   |  NULL |
+--------+-------+---------+----------+------------+------------+----------------+-------+
```

**▶️ Example**

```sql
DELIMITER $$
CREATE PROCEDURE emp_by_dept(IN p_dept INT)
  READS SQL DATA
  COMMENT 'employees of a department'
BEGIN
  SELECT emp_id, name, salary FROM emp WHERE dept_id = p_dept ORDER BY emp_id;
END$$
DELIMITER ;
CALL emp_by_dept(10);
CALL emp_by_dept(20);
SHOW CREATE PROCEDURE emp_by_dept\G
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+--------+-------+----------+
| emp_id | name  | salary   |
+--------+-------+----------+
|      1 | Alice | 90000.50 |
|      2 | Bob   | 75000.00 |
+--------+-------+----------+
+--------+-------+----------+
| emp_id | name  | salary   |
+--------+-------+----------+
|      3 | Carol | 60000.75 |
|      4 | David | 60000.75 |
+--------+-------+----------+
*************************** 1. row ***************************
           Procedure: emp_by_dept
            sql_mode: ONLY_FULL_GROUP_BY,STRICT_TRANS_TABLES,NO_ZERO_IN_DATE,NO_ZERO_DATE,ERROR_FOR_DIVISION_BY_ZERO,NO_ENGINE_SUBSTITUTION
    Create Procedure: CREATE DEFINER=`root`@`localhost` PROCEDURE `emp_by_dept`(IN p_dept INT)
    READS SQL DATA
    COMMENT 'employees of a department'
BEGIN
  SELECT emp_id, name, salary FROM emp WHERE dept_id = p_dept ORDER BY emp_id;
END
character_set_client: utf8mb4
collation_connection: utf8mb4_0900_ai_ci
  Database Collation: utf8mb4_0900_ai_ci
```


<a id="t110"></a>
### 110. Removing stored procedures

**Group:** MySQL Stored Procedures › Section 1. Basic MySQL stored procedures

**📖 Description**

- DROP PROCEDURE removes the procedure definition (not any data it touched).
- IF EXISTS avoids error 1305 when it is missing.
- Needs the ALTER ROUTINE privilege (the creator gets it automatically).
- Dropping is immediate; callers fail with 'PROCEDURE does not exist'.
- There is no CASCADE, so check dependents (other procedures, events) yourself.
- To change a body you must drop and recreate (ALTER PROCEDURE only changes characteristics).
- List what you have first with SHOW PROCEDURE STATUS.

**🧩 Syntax**

```sql
DROP PROCEDURE [IF EXISTS] name;
```

**📥 Existing Output – Before**

Table data / query result before the example:

```sql
CREATE PROCEDURE tmp_proc() SELECT 1; SHOW PROCEDURE STATUS WHERE Db='fn';
```

```text
+----+----------+-----------+----------------+---------------------+---------------------+---------------+---------+----------------------+----------------------+--------------------+
| Db | Name     | Type      | Definer        | Modified            | Created             | Security_type | Comment | character_set_client | collation_connection | Database Collation |
+----+----------+-----------+----------------+---------------------+---------------------+---------------+---------+----------------------+----------------------+--------------------+
| fn | tmp_proc | PROCEDURE | root@localhost | 2026-12-10 17:13:11 | 2026-12-10 17:13:11 | DEFINER       |         | utf8mb4              | utf8mb4_0900_ai_ci   | utf8mb4_0900_ai_ci |
+----+----------+-----------+----------------+---------------------+---------------------+---------------+---------+----------------------+----------------------+--------------------+
```

**▶️ Example**

```sql
CREATE PROCEDURE tmp_proc() SELECT 1;
SELECT ROUTINE_NAME FROM information_schema.ROUTINES WHERE ROUTINE_SCHEMA='fn';
DROP PROCEDURE tmp_proc;
DROP PROCEDURE IF EXISTS tmp_proc;
SHOW WARNINGS;
CALL tmp_proc();
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+--------------+
| ROUTINE_NAME |
+--------------+
| tmp_proc     |
+--------------+
+-------+------+--------------------------------------+
| Level | Code | Message                              |
+-------+------+--------------------------------------+
| Note  | 1305 | PROCEDURE fn.tmp_proc does not exist |
+-------+------+--------------------------------------+
ERROR 1304 (42000) at line 1: PROCEDURE tmp_proc already exists
ERROR 1305 (42000) at line 6: PROCEDURE fn.tmp_proc does not exist
```

> ⚠️ This example contains statements that **fail on purpose**; the `ERROR …` lines in the output are real server messages and are part of the lesson.


<a id="t111"></a>
### 111. Variables

**Group:** MySQL Stored Procedures › Section 1. Basic MySQL stored procedures

**📖 Description**

- Local variables are declared inside BEGIN…END with DECLARE name type [DEFAULT value]; DECLAREs must come first in the block.
- Scope is the block where it is declared (nested blocks can shadow outer names).
- Assign with SET var = expr or SELECT … INTO var.
- They are different from user variables (@x) which live for the session, need no declaration and are visible outside.
- Avoid naming a variable like a column – the column wins in queries.
- Use a prefix such as v_ or p_ for variables and parameters.
- DEFAULT without a value initialises to NULL.

**🧩 Syntax**

```sql
DECLARE v_name type [DEFAULT value];
SET v_name = expr;
SELECT col INTO v_name FROM ...;
```

**📥 Existing Output – Before**

Table data / query result before the example:

```sql
SELECT COUNT(*) AS emps, ROUND(AVG(salary),2) AS avg_sal FROM emp;
```

```text
+------+----------+
| emps | avg_sal  |
+------+----------+
|    7 | 62143.18 |
+------+----------+
```

**▶️ Example**

```sql
DELIMITER $$
CREATE PROCEDURE salary_stats()
BEGIN
  DECLARE v_count INT DEFAULT 0;
  DECLARE v_avg DECIMAL(10,2);
  DECLARE v_msg VARCHAR(50);
  SELECT COUNT(*), AVG(salary) INTO v_count, v_avg FROM emp;
  SET v_msg = CONCAT(v_count, ' employees, average ', v_avg);
  SELECT v_msg AS message;
  SET @session_copy = v_count;
END$$
DELIMITER ;
CALL salary_stats();
SELECT @session_copy AS visible_after_call;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+-------------------------------+
| message                       |
+-------------------------------+
| 7 employees, average 62143.18 |
+-------------------------------+
+--------------------+
| visible_after_call |
+--------------------+
|                  7 |
+--------------------+
```


<a id="t112"></a>
### 112. Parameters

**Group:** MySQL Stored Procedures › Section 1. Basic MySQL stored procedures

**📖 Description**

- IN parameters pass a value into the procedure (default); changes inside do not affect the caller's variable.
- OUT parameters start as NULL inside and the final value is returned to the caller's variable.
- INOUT parameters pass a value in and send the modified value back.
- Call with user variables for OUT/INOUT: CALL p(@result).
- Parameters behave like local variables and cannot be named the same as another variable in the same scope.
- Datatypes must be specified; collations come from the database default.
- Use SELECT @var after CALL to read OUT values.

**🧩 Syntax**

```sql
CREATE PROCEDURE p(IN a INT, OUT b INT, INOUT c INT) ...
CALL p(5, @b, @c);
```

**📥 Existing Output – Before**

Table data / query result before the example:

```sql
SELECT 1 AS demo;
```

```text
+------+
| demo |
+------+
|    1 |
+------+
```

**▶️ Example**

```sql
DELIMITER $$
CREATE PROCEDURE param_demo(IN p_in INT, OUT p_out INT, INOUT p_inout INT)
BEGIN
  SET p_in = p_in * 100;
  SET p_out = p_in + 1;
  SET p_inout = p_inout * 2;
END$$
DELIMITER ;
SET @x = 5, @y = NULL, @z = 10;
CALL param_demo(@x, @y, @z);
SELECT @x AS in_unchanged, @y AS out_value, @z AS inout_doubled;
DELIMITER $$
CREATE PROCEDURE count_emp(IN p_dept INT, OUT p_cnt INT)
BEGIN
  SELECT COUNT(*) INTO p_cnt FROM emp WHERE dept_id = p_dept;
END$$
DELIMITER ;
CALL count_emp(10, @c);
SELECT @c AS employees_in_dept_10;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+--------------+-----------+---------------+
| in_unchanged | out_value | inout_doubled |
+--------------+-----------+---------------+
|            5 |       501 |            20 |
+--------------+-----------+---------------+
+----------------------+
| employees_in_dept_10 |
+----------------------+
|                    2 |
+----------------------+
```


<a id="t113"></a>
### 113. Altering stored procedure

**Group:** MySQL Stored Procedures › Section 1. Basic MySQL stored procedures

**📖 Description**

- ALTER PROCEDURE can change only characteristics: COMMENT, SQL SECURITY, and the data-access clauses (CONTAINS SQL, NO SQL, READS SQL DATA, MODIFIES SQL DATA).
- It cannot change the parameters or the body.
- To change the logic: DROP PROCEDURE then CREATE PROCEDURE again (re-grant privileges afterwards).
- Requires ALTER ROUTINE on the procedure.
- Check current settings in information_schema.ROUTINES (SECURITY_TYPE, ROUTINE_COMMENT, SQL_DATA_ACCESS).
- Use a migration script so dev, test and prod stay identical.
- MySQL stores the sql_mode and character set at creation time.

**🧩 Syntax**

```sql
ALTER PROCEDURE name [COMMENT 'text'] [SQL SECURITY {DEFINER|INVOKER}] [READS SQL DATA];
```

**📥 Existing Output – Before**

Table data / query result before the example:

```sql
SELECT 1 AS demo;
```

```text
+------+
| demo |
+------+
|    1 |
+------+
```

**▶️ Example**

```sql
DELIMITER $$
CREATE PROCEDURE alt_demo() BEGIN SELECT 'v1' AS version; END$$
DELIMITER ;
ALTER PROCEDURE alt_demo COMMENT 'my demo' SQL SECURITY INVOKER READS SQL DATA;
SELECT ROUTINE_NAME, SECURITY_TYPE, SQL_DATA_ACCESS, ROUTINE_COMMENT FROM information_schema.ROUTINES WHERE ROUTINE_SCHEMA='fn';
DROP PROCEDURE alt_demo;
DELIMITER $$
CREATE PROCEDURE alt_demo() BEGIN SELECT 'v2' AS version; END$$
DELIMITER ;
CALL alt_demo();
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+--------------+---------------+-----------------+-----------------+
| ROUTINE_NAME | SECURITY_TYPE | SQL_DATA_ACCESS | ROUTINE_COMMENT |
+--------------+---------------+-----------------+-----------------+
| alt_demo     | INVOKER       | READS SQL DATA  | my demo         |
+--------------+---------------+-----------------+-----------------+
+---------+
| version |
+---------+
| v2      |
+---------+
```


<a id="t114"></a>
### 114. Listing stored procedures

**Group:** MySQL Stored Procedures › Section 1. Basic MySQL stored procedures

**📖 Description**

- SHOW PROCEDURE STATUS lists procedures of all databases you can see; filter with LIKE or WHERE Db = '…'.
- SHOW CREATE PROCEDURE name prints the full definition.
- information_schema.ROUTINES (ROUTINE_TYPE='PROCEDURE') offers SQL-friendly filtering and the body in ROUTINE_DEFINITION.
- information_schema.PARAMETERS lists each procedure's parameters, modes and types.
- mysql.proc no longer exists in 8.0 – use the information_schema views.
- SHOW FUNCTION STATUS is the equivalent for functions.
- Useful in audits and migrations.

**🧩 Syntax**

```sql
SHOW PROCEDURE STATUS [WHERE Db='x'];
SHOW CREATE PROCEDURE name;
SELECT ... FROM information_schema.ROUTINES;
```

**📥 Existing Output – Before**

Table data / query result before the example:

```sql
SELECT 1 AS demo;
```

```text
+------+
| demo |
+------+
|    1 |
+------+
```

**▶️ Example**

```sql
DELIMITER $$
CREATE PROCEDURE p_list1(IN a INT, OUT b VARCHAR(5)) BEGIN SET b='x'; END$$
CREATE PROCEDURE p_list2() BEGIN SELECT 1; END$$
DELIMITER ;
SHOW PROCEDURE STATUS WHERE Db = 'fn';
SELECT ROUTINE_NAME, CREATED IS NOT NULL AS has_created FROM information_schema.ROUTINES WHERE ROUTINE_SCHEMA='fn' AND ROUTINE_TYPE='PROCEDURE';
SELECT SPECIFIC_NAME, ORDINAL_POSITION, PARAMETER_MODE, PARAMETER_NAME, DTD_IDENTIFIER FROM information_schema.PARAMETERS WHERE SPECIFIC_SCHEMA='fn' AND SPECIFIC_NAME='p_list1';
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+----+---------+-----------+----------------+---------------------+---------------------+---------------+---------+----------------------+----------------------+--------------------+
| Db | Name    | Type      | Definer        | Modified            | Created             | Security_type | Comment | character_set_client | collation_connection | Database Collation |
+----+---------+-----------+----------------+---------------------+---------------------+---------------+---------+----------------------+----------------------+--------------------+
| fn | p_list1 | PROCEDURE | root@localhost | 2026-12-10 17:13:16 | 2026-12-10 17:13:16 | DEFINER       |         | utf8mb4              | utf8mb4_0900_ai_ci   | utf8mb4_0900_ai_ci |
| fn | p_list2 | PROCEDURE | root@localhost | 2026-12-10 17:13:16 | 2026-12-10 17:13:16 | DEFINER       |         | utf8mb4              | utf8mb4_0900_ai_ci   | utf8mb4_0900_ai_ci |
+----+---------+-----------+----------------+---------------------+---------------------+---------------+---------+----------------------+----------------------+--------------------+
+--------------+-------------+
| ROUTINE_NAME | has_created |
+--------------+-------------+
| p_list1      |           1 |
| p_list2      |           1 |
+--------------+-------------+
+---------------+------------------+----------------+----------------+----------------+
| SPECIFIC_NAME | ORDINAL_POSITION | PARAMETER_MODE | PARAMETER_NAME | DTD_IDENTIFIER |
+---------------+------------------+----------------+----------------+----------------+
| p_list1       |                1 | IN             | a              | int            |
| p_list1       |                2 | OUT            | b              | varchar(5)     |
+---------------+------------------+----------------+----------------+----------------+
```


#### Section 2. Conditional statements


<a id="t115"></a>
### 115. IF statement

**Group:** MySQL Stored Procedures › Section 2. Conditional statements

**📖 Description**

- IF tests conditions inside stored programs: IF cond THEN … [ELSEIF cond THEN …] [ELSE …] END IF;.
- It is a statement (needs END IF and a semicolon), not to be confused with the IF(expr,a,b) function used inside queries.
- Conditions use the usual comparison and logical operators; NULL conditions behave as FALSE.
- ELSEIF is one word; any number of branches may be added.
- IF can be nested.
- Use CASE when you compare one expression against many values.
- Remember to handle NULL explicitly.

**🧩 Syntax**

```sql
IF cond THEN
  statements;
[ELSEIF cond THEN statements;]
[ELSE statements;]
END IF;
```

**📥 Existing Output – Before**

Table data / query result before the example:

```sql
SELECT emp_id, name, salary FROM emp ORDER BY emp_id;
```

```text
+--------+-------+----------+
| emp_id | name  | salary   |
+--------+-------+----------+
|      1 | Alice | 90000.50 |
|      2 | Bob   | 75000.00 |
|      3 | Carol | 60000.75 |
|      4 | David | 60000.75 |
|      5 | Eve   | 50000.00 |
|      6 | Frank | 45000.25 |
|      7 | Grace | 55000.00 |
+--------+-------+----------+
```

**▶️ Example**

```sql
DELIMITER $$
CREATE PROCEDURE salary_grade(IN p_id INT)
BEGIN
  DECLARE v_sal DECIMAL(10,2);
  DECLARE v_grade VARCHAR(10);
  SELECT salary INTO v_sal FROM emp WHERE emp_id = p_id;
  IF v_sal IS NULL THEN
    SET v_grade = 'UNKNOWN';
  ELSEIF v_sal >= 80000 THEN
    SET v_grade = 'HIGH';
  ELSEIF v_sal >= 55000 THEN
    SET v_grade = 'MEDIUM';
  ELSE
    SET v_grade = 'LOW';
  END IF;
  SELECT p_id AS emp_id, v_sal AS salary, v_grade AS grade;
END$$
DELIMITER ;
CALL salary_grade(1);
CALL salary_grade(4);
CALL salary_grade(6);
CALL salary_grade(99);
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+--------+----------+-------+
| emp_id | salary   | grade |
+--------+----------+-------+
|      1 | 90000.50 | HIGH  |
+--------+----------+-------+
+--------+----------+--------+
| emp_id | salary   | grade  |
+--------+----------+--------+
|      4 | 60000.75 | MEDIUM |
+--------+----------+--------+
+--------+----------+-------+
| emp_id | salary   | grade |
+--------+----------+-------+
|      6 | 45000.25 | LOW   |
+--------+----------+-------+
+--------+--------+---------+
| emp_id | salary | grade   |
+--------+--------+---------+
|     99 |   NULL | UNKNOWN |
+--------+--------+---------+
```


<a id="t116"></a>
### 116. CASE statement

**Group:** MySQL Stored Procedures › Section 2. Conditional statements

**📖 Description**

- The CASE statement (stored programs) has a simple form (CASE expr WHEN v THEN …) and a searched form (CASE WHEN cond THEN …).
- It ends with END CASE; – different from the CASE expression used in queries which ends with END.
- If no branch matches and there is no ELSE, MySQL raises error 1339 'Case not found for CASE statement'.
- Use ELSE to supply a default (an empty BEGIN END is allowed).
- Branches may contain several statements.
- Use it instead of long IF…ELSEIF chains.
- Only the first matching branch runs.

**🧩 Syntax**

```sql
CASE expr
  WHEN v1 THEN stmts;
  ELSE stmts;
END CASE;
CASE WHEN cond THEN stmts; ELSE stmts; END CASE;
```

**📥 Existing Output – Before**

Table data / query result before the example:

```sql
SELECT 1 AS demo;
```

```text
+------+
| demo |
+------+
|    1 |
+------+
```

**▶️ Example**

```sql
DELIMITER $$
CREATE PROCEDURE day_type(IN p_date DATE)
BEGIN
  CASE DAYOFWEEK(p_date)
    WHEN 1 THEN SELECT 'Sunday - weekend' AS result;
    WHEN 7 THEN SELECT 'Saturday - weekend' AS result;
    ELSE SELECT 'Weekday' AS result;
  END CASE;
END$$
CREATE PROCEDURE no_else(IN p INT)
BEGIN
  CASE p WHEN 1 THEN SELECT 'one'; END CASE;
END$$
DELIMITER ;
CALL day_type('2024-06-02');
CALL day_type('2024-06-05');
CALL no_else(1);
CALL no_else(2);
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+------------------+
| result           |
+------------------+
| Sunday - weekend |
+------------------+
+---------+
| result  |
+---------+
| Weekday |
+---------+
+-----+
| one |
+-----+
| one |
+-----+
ERROR 1339 (20000) at line 18: Case not found for CASE statement
```

> ⚠️ This example contains statements that **fail on purpose**; the `ERROR …` lines in the output are real server messages and are part of the lesson.


#### Section 3. Loops


<a id="t117"></a>
### 117. LOOP

**Group:** MySQL Stored Procedures › Section 3. Loops

**📖 Description**

- LOOP repeats statements until you explicitly exit with LEAVE label; it has no built-in condition.
- It needs a label: label: LOOP … END LOOP label;.
- ITERATE label jumps back to the start (like continue); LEAVE label exits (like break).
- Forgetting LEAVE creates an infinite loop.
- Good when the exit condition sits in the middle of the body.
- Used with cursors: loop, FETCH, LEAVE when handler sets done=1.
- Labels are optional on other loops but mandatory here for LEAVE.

**🧩 Syntax**

```sql
label: LOOP
  statements;
  IF cond THEN LEAVE label; END IF;
END LOOP label;
```

**📥 Existing Output – Before**

Table data / query result before the example:

```sql
SELECT 1 AS demo;
```

```text
+------+
| demo |
+------+
|    1 |
+------+
```

**▶️ Example**

```sql
DELIMITER $$
CREATE PROCEDURE loop_demo()
BEGIN
  DECLARE i INT DEFAULT 0;
  DECLARE s VARCHAR(50) DEFAULT '';
  my_loop: LOOP
    SET i = i + 1;
    IF i > 6 THEN LEAVE my_loop; END IF;
    IF i % 2 = 1 THEN ITERATE my_loop; END IF;
    SET s = CONCAT(s, i, ' ');
  END LOOP my_loop;
  SELECT s AS even_numbers_to_6;
END$$
DELIMITER ;
CALL loop_demo();
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+-------------------+
| even_numbers_to_6 |
+-------------------+
| 2 4 6             |
+-------------------+
```


<a id="t118"></a>
### 118. WHILE Loop

**Group:** MySQL Stored Procedures › Section 3. Loops

**📖 Description**

- WHILE tests the condition BEFORE each iteration: WHILE cond DO … END WHILE;.
- If the condition is false at the start, the body never runs.
- You must change something inside so the condition eventually becomes false.
- LEAVE and ITERATE work with a label (optional).
- Common for batch operations such as deleting in chunks or generating test rows.
- Prefer set-based SQL to row-by-row loops for performance.
- The condition may use variables and subqueries.

**🧩 Syntax**

```sql
[label:] WHILE condition DO
  statements;
END WHILE [label];
```

**📥 Existing Output – Before**

> Empty table.

**▶️ Example**

```sql
CREATE TABLE numbers (n INT);
DELIMITER $$
CREATE PROCEDURE fill_numbers(IN p_max INT)
BEGIN
  DECLARE i INT DEFAULT 1;
  WHILE i <= p_max DO
    INSERT INTO numbers VALUES (i * i);
    SET i = i + 1;
  END WHILE;
END$$
DELIMITER ;
CALL fill_numbers(5);
SELECT * FROM numbers;
CALL fill_numbers(0);
SELECT COUNT(*) AS rows_after_zero_call FROM numbers;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+------+
| n    |
+------+
|    1 |
|    4 |
|    9 |
|   16 |
|   25 |
+------+
+----------------------+
| rows_after_zero_call |
+----------------------+
|                    5 |
+----------------------+
```


<a id="t119"></a>
### 119. REPEAT Loop

**Group:** MySQL Stored Procedures › Section 3. Loops

**📖 Description**

- REPEAT tests the condition AFTER each iteration, so the body always runs at least once: REPEAT … UNTIL cond END REPEAT;.
- Note that the loop stops when the condition becomes TRUE (opposite of WHILE).
- No semicolon after the UNTIL condition.
- Equivalent to do…while in other languages.
- LEAVE and ITERATE work with labels.
- Be careful to update the variable in the body.
- Use it when the first pass must always execute.

**🧩 Syntax**

```sql
[label:] REPEAT
  statements;
UNTIL condition
END REPEAT [label];
```

**📥 Existing Output – Before**

Table data / query result before the example:

```sql
SELECT 1 AS demo;
```

```text
+------+
| demo |
+------+
|    1 |
+------+
```

**▶️ Example**

```sql
DELIMITER $$
CREATE PROCEDURE repeat_demo(IN p_start INT)
BEGIN
  DECLARE i INT DEFAULT p_start;
  DECLARE s VARCHAR(40) DEFAULT '';
  REPEAT
    SET s = CONCAT(s, i, ' ');
    SET i = i + 1;
  UNTIL i > 3
  END REPEAT;
  SELECT s AS visited;
END$$
DELIMITER ;
CALL repeat_demo(1);
CALL repeat_demo(10);
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+---------+
| visited |
+---------+
| 1 2 3   |
+---------+
+---------+
| visited |
+---------+
| 10      |
+---------+
```


<a id="t120"></a>
### 120. LEAVE statement

**Group:** MySQL Stored Procedures › Section 3. Loops

**📖 Description**

- LEAVE label exits the labelled loop or BEGIN…END block immediately.
- It works with LOOP, WHILE, REPEAT and labelled compound blocks – like break, but can also leave a block (early return from a procedure).
- ITERATE label is the companion: start the next iteration.
- The label must be defined on the enclosing construct (name: …).
- Use it to stop on a condition found inside the body, or to return early from a procedure body labelled proc: BEGIN … END.
- Leaving a block does not roll back statements already executed.
- It is a compile-time error to leave a label that does not exist.

**🧩 Syntax**

```sql
LEAVE label;
ITERATE label;
```

**📥 Existing Output – Before**

Table data / query result before the example:

```sql
SELECT emp_id, salary FROM emp ORDER BY emp_id;
```

```text
+--------+----------+
| emp_id | salary   |
+--------+----------+
|      1 | 90000.50 |
|      2 | 75000.00 |
|      3 | 60000.75 |
|      4 | 60000.75 |
|      5 | 50000.00 |
|      6 | 45000.25 |
|      7 | 55000.00 |
+--------+----------+
```

**▶️ Example**

```sql
DELIMITER $$
CREATE PROCEDURE find_first_high(IN p_limit DECIMAL(10,2))
proc: BEGIN
  DECLARE v_id INT DEFAULT 0;
  IF p_limit IS NULL THEN
    SELECT 'limit missing' AS msg;
    LEAVE proc;
  END IF;
  scan: LOOP
    SET v_id = v_id + 1;
    IF v_id > 7 THEN LEAVE scan; END IF;
    IF (SELECT salary FROM emp WHERE emp_id = v_id) > p_limit THEN
      SELECT v_id AS first_emp_above_limit;
      LEAVE proc;
    END IF;
  END LOOP scan;
  SELECT 'none found' AS msg;
END$$
DELIMITER ;
CALL find_first_high(70000);
CALL find_first_high(999999);
CALL find_first_high(NULL);
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+-----------------------+
| first_emp_above_limit |
+-----------------------+
|                     1 |
+-----------------------+
+------------+
| msg        |
+------------+
| none found |
+------------+
+---------------+
| msg           |
+---------------+
| limit missing |
+---------------+
```


#### Section 4. Error handling


<a id="t121"></a>
### 121. Show Warnings

**Group:** MySQL Stored Procedures › Section 4. Error handling

**📖 Description**

- SHOW WARNINGS displays notes, warnings and errors generated by the LAST statement in the current session.
- Each row has Level (Note, Warning, Error), Code and Message.
- They appear when MySQL truncates data, converts types, drops IF EXISTS objects that do not exist, etc.
- SHOW COUNT(\*) WARNINGS or SELECT @@warning_count gives the number.
- max_error_count (default 1024) limits stored messages.
- Run it immediately: the next statement clears the diagnostics area.
- Inside stored programs use GET DIAGNOSTICS for programmatic access.

**🧩 Syntax**

```sql
SHOW WARNINGS [LIMIT n];
SELECT @@warning_count;
```

**📥 Existing Output – Before**

Table data / query result before the example:

```sql
SELECT 1;
```

```text
+---+
| 1 |
+---+
| 1 |
+---+
```

**▶️ Example**

```sql
DROP TABLE IF EXISTS no_such_table;
SHOW WARNINGS;
SET sql_mode = '';
CREATE TABLE w (a TINYINT, b VARCHAR(3));
INSERT INTO w VALUES (300, 'abcdef');
SHOW WARNINGS;
SELECT * FROM w;
SELECT @@warning_count;
SET sql_mode = DEFAULT;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+-------+------+----------------------------------+
| Level | Code | Message                          |
+-------+------+----------------------------------+
| Note  | 1051 | Unknown table 'fn.no_such_table' |
+-------+------+----------------------------------+
+---------+------+--------------------------------------------+
| Level   | Code | Message                                    |
+---------+------+--------------------------------------------+
| Warning | 1264 | Out of range value for column 'a' at row 1 |
| Warning | 1265 | Data truncated for column 'b' at row 1     |
+---------+------+--------------------------------------------+
+------+------+
| a    | b    |
+------+------+
|  127 | abc  |
+------+------+
+-----------------+
| @@warning_count |
+-----------------+
|               0 |
+-----------------+
```


<a id="t122"></a>
### 122. Show Errors

**Group:** MySQL Stored Procedures › Section 4. Error handling

**📖 Description**

- SHOW ERRORS is like SHOW WARNINGS but lists only Level = Error messages from the last statement.
- SHOW COUNT(\*) ERRORS or SELECT @@error_count returns the count.
- It is helpful in the mysql client to see the error text again or after a procedure failed.
- A statement that succeeds resets the list (most statements; SHOW itself does not).
- Error numbers (e.g. 1062 duplicate entry, 1146 table doesn't exist) map to SQLSTATE codes used in handlers.
- The information also reaches applications as an exception from the driver.
- Use SHOW ERRORS right after the failing statement.

**🧩 Syntax**

```sql
SHOW ERRORS [LIMIT n];
SELECT @@error_count;
```

**📥 Existing Output – Before**

Table data / query result before the example:

```sql
SELECT 1;
```

```text
+---+
| 1 |
+---+
| 1 |
+---+
```

**▶️ Example**

```sql
INSERT INTO dept VALUES (10, 'Duplicate');
SHOW ERRORS;
SELECT * FROM no_such_table;
SHOW ERRORS;
SELECT @@error_count AS errors;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+-------+------+---------------------------------------------+
| Level | Code | Message                                     |
+-------+------+---------------------------------------------+
| Error | 1062 | Duplicate entry '10' for key 'dept.PRIMARY' |
+-------+------+---------------------------------------------+
+-------+------+----------------------------------------+
| Level | Code | Message                                |
+-------+------+----------------------------------------+
| Error | 1146 | Table 'fn.no_such_table' doesn't exist |
+-------+------+----------------------------------------+
+--------+
| errors |
+--------+
|      1 |
+--------+
ERROR 1062 (23000) at line 1: Duplicate entry '10' for key 'dept.PRIMARY'
ERROR 1146 (42S02) at line 3: Table 'fn.no_such_table' doesn't exist
```

> ⚠️ This example contains statements that **fail on purpose**; the `ERROR …` lines in the output are real server messages and are part of the lesson.


<a id="t123"></a>
### 123. DECLARE … HANDLER

**Group:** MySQL Stored Procedures › Section 4. Error handling

**📖 Description**

- A handler is code that runs automatically when a condition (error/warning/NOT FOUND) occurs inside a stored program.
- Syntax: DECLARE {CONTINUE
- EXIT} HANDLER FOR condition_value statement.
- CONTINUE resumes after the failing statement; EXIT ends the enclosing BEGIN…END block.
- Conditions: a MySQL error number (1062), SQLSTATE 'xxxxx', SQLEXCEPTION, SQLWARNING, NOT FOUND, or a named condition.
- Handlers must be declared after variables and cursors, before other statements.
- Typical uses: ignore duplicates, set a done flag at the end of a cursor, roll back and set an error message.
- The most specific handler (error code) wins over SQLSTATE, then SQLEXCEPTION.

**🧩 Syntax**

```sql
DECLARE EXIT HANDLER FOR SQLEXCEPTION BEGIN ... END;
DECLARE CONTINUE HANDLER FOR 1062 SET v_dup = 1;
DECLARE CONTINUE HANDLER FOR NOT FOUND SET done = 1;
```

**📥 Existing Output – Before**

Table data / query result before the example:

```sql
SELECT * FROM dept;
```

```text
+---------+-----------+
| dept_id | dept_name |
+---------+-----------+
|      10 | IT        |
|      20 | HR        |
|      30 | Sales     |
|      40 | Finance   |
+---------+-----------+
```

**▶️ Example**

```sql
DELIMITER $$
CREATE PROCEDURE add_dept(IN p_id INT, IN p_name VARCHAR(20), OUT p_status VARCHAR(40))
BEGIN
  DECLARE EXIT HANDLER FOR 1062
  BEGIN
    SET p_status = CONCAT('duplicate id ', p_id);
  END;
  DECLARE EXIT HANDLER FOR SQLEXCEPTION
  BEGIN
    SET p_status = 'other error';
  END;
  INSERT INTO dept VALUES (p_id, p_name);
  SET p_status = 'inserted';
END$$
DELIMITER ;
CALL add_dept(50, 'Legal', @s);
SELECT @s AS first_call;
CALL add_dept(50, 'Legal', @s);
SELECT @s AS second_call;
CALL add_dept(NULL, 'NoId', @s);
SELECT @s AS null_primary_key;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+------------+
| first_call |
+------------+
| inserted   |
+------------+
+-----------------+
| second_call     |
+-----------------+
| duplicate id 50 |
+-----------------+
+------------------+
| null_primary_key |
+------------------+
| other error      |
+------------------+
```


<a id="t124"></a>
### 124. DECLARE … CONDITION

**Group:** MySQL Stored Procedures › Section 4. Error handling

**📖 Description**

- DECLARE name CONDITION FOR value gives a readable name to an error code or SQLSTATE.
- Syntax: DECLARE duplicate_key CONDITION FOR 1062; or FOR SQLSTATE '23000'.
- The name can then be used in handlers and SIGNAL statements, making code self-documenting.
- It must be declared before the handlers that use it, after variables.
- Only error codes (numbers) or SQLSTATE values (not class names like SQLEXCEPTION) can be named.
- Helps to avoid magic numbers.
- SQLSTATE values starting with '00', '01' or '02' are not allowed in the CONDITION definition.

**🧩 Syntax**

```sql
DECLARE condition_name CONDITION FOR {mysql_error_code | SQLSTATE [VALUE] 'sqlstate'};
```

**📥 Existing Output – Before**

Table data / query result before the example:

```sql
SELECT * FROM dept;
```

```text
+---------+-----------+
| dept_id | dept_name |
+---------+-----------+
|      10 | IT        |
|      20 | HR        |
|      30 | Sales     |
|      40 | Finance   |
+---------+-----------+
```

**▶️ Example**

```sql
DELIMITER $$
CREATE PROCEDURE add_dept2(IN p_id INT, IN p_name VARCHAR(20))
BEGIN
  DECLARE duplicate_key CONDITION FOR 1062;
  DECLARE CONTINUE HANDLER FOR duplicate_key
    SELECT CONCAT('Department ', p_id, ' already exists') AS notice;
  INSERT INTO dept VALUES (p_id, p_name);
  SELECT COUNT(*) AS depts_now FROM dept;
END$$
DELIMITER ;
CALL add_dept2(10, 'IT again');
CALL add_dept2(70, 'Admin');
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+------------------------------+
| notice                       |
+------------------------------+
| Department 10 already exists |
+------------------------------+
+-----------+
| depts_now |
+-----------+
|         4 |
+-----------+
+-----------+
| depts_now |
+-----------+
|         5 |
+-----------+
```


<a id="t125"></a>
### 125. SIGNAL

**Group:** MySQL Stored Procedures › Section 4. Error handling

**📖 Description**

- SIGNAL raises an error or warning on purpose from a stored program (like throw).
- Syntax: SIGNAL SQLSTATE 'value' SET MESSAGE_TEXT = 'text', MYSQL_ERRNO = n;.
- Use SQLSTATE '45000' (unhandled user-defined exception) for custom business errors; the client receives error 1644 unless you set MYSQL_ERRNO.
- MESSAGE_TEXT is limited to 128 characters.
- Can signal a named condition declared with DECLARE … CONDITION.
- Often used in BEFORE triggers to reject data (validation).
- Handlers declared in the calling procedure can catch it.

**🧩 Syntax**

```sql
SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'text' [, MYSQL_ERRNO = 9001];
```

**📥 Existing Output – Before**

Table data / query result before the example:

```sql
SELECT emp_id, salary FROM emp WHERE emp_id = 4;
```

```text
+--------+----------+
| emp_id | salary   |
+--------+----------+
|      4 | 60000.75 |
+--------+----------+
```

**▶️ Example**

```sql
DELIMITER $$
CREATE PROCEDURE set_salary(IN p_id INT, IN p_new DECIMAL(10,2))
BEGIN
  IF p_new <= 0 THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Salary must be positive', MYSQL_ERRNO = 9001;
  END IF;
  UPDATE emp SET salary = p_new WHERE emp_id = p_id;
  SELECT emp_id, salary FROM emp WHERE emp_id = p_id;
END$$
DELIMITER ;
CALL set_salary(4, 65000);
CALL set_salary(4, -5);
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+--------+----------+
| emp_id | salary   |
+--------+----------+
|      4 | 65000.00 |
+--------+----------+
ERROR 9001 (45000) at line 12: Salary must be positive
```

> ⚠️ This example contains statements that **fail on purpose**; the `ERROR …` lines in the output are real server messages and are part of the lesson.


<a id="t126"></a>
### 126. RESIGNAL

**Group:** MySQL Stored Procedures › Section 4. Error handling

**📖 Description**

- RESIGNAL re-raises the condition that a handler caught, optionally changing its SQLSTATE, message or error number.
- It may only be used inside a condition handler (otherwise error 1645).
- With no arguments it passes the original error on unchanged; with SET clauses it modifies selected parts.
- Useful to log or clean up in the handler and still let the caller see the failure, or to translate low-level errors into friendly ones.
- Unlike SIGNAL it does not start a new condition from scratch – it continues the existing diagnostics area.
- Combine with ROLLBACK in a transaction handler.
- After RESIGNAL the handler stops executing.

**🧩 Syntax**

```sql
DECLARE EXIT HANDLER FOR SQLEXCEPTION
BEGIN
  -- cleanup / logging
  RESIGNAL [SET MESSAGE_TEXT = 'new text'];
END;
```

**📥 Existing Output – Before**

Table data / query result before the example:

```sql
SELECT * FROM dept;
```

```text
+---------+-----------+
| dept_id | dept_name |
+---------+-----------+
|      10 | IT        |
|      20 | HR        |
|      30 | Sales     |
|      40 | Finance   |
+---------+-----------+
```

**▶️ Example**

```sql
DELIMITER $$
CREATE PROCEDURE safe_insert_dept(IN p_id INT, IN p_name VARCHAR(20))
BEGIN
  DECLARE EXIT HANDLER FOR 1062
  BEGIN
    RESIGNAL SET MESSAGE_TEXT = 'Department already exists, choose another id';
  END;
  INSERT INTO dept VALUES (p_id, p_name);
END$$
DELIMITER ;
CALL safe_insert_dept(80, 'Marketing');
CALL safe_insert_dept(80, 'Marketing');
SELECT * FROM dept WHERE dept_id = 80;
RESIGNAL;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+---------+-----------+
| dept_id | dept_name |
+---------+-----------+
|      80 | Marketing |
+---------+-----------+
ERROR 1062 (23000) at line 12: Department already exists, choose another id
ERROR 1645 (0K000) at line 14: RESIGNAL when handler not active
```

> ⚠️ This example contains statements that **fail on purpose**; the `ERROR …` lines in the output are real server messages and are part of the lesson.


#### Section 5. Cursors


<a id="t127"></a>
### 127. Cursors

**Group:** MySQL Stored Procedures › Section 5. Cursors

**📖 Description**

- A cursor lets a stored program walk a result set row by row.
- Steps: DECLARE cur CURSOR FOR select; OPEN cur; FETCH cur INTO vars; … CLOSE cur;.
- A NOT FOUND handler sets a flag when FETCH runs out of rows: DECLARE CONTINUE HANDLER FOR NOT FOUND SET done = 1;.
- Cursors are read-only, forward-only and asensitive.
- Declaration order matters: variables → cursors → handlers.
- Row-by-row processing is slow; prefer set-based SQL unless per-row logic (calling procedures, complex rules) is needed.
- Always CLOSE the cursor.

**🧩 Syntax**

```sql
DECLARE cur CURSOR FOR SELECT ...;
DECLARE CONTINUE HANDLER FOR NOT FOUND SET done = 1;
OPEN cur;
loop: LOOP FETCH cur INTO v1, v2; IF done THEN LEAVE loop; END IF; ... END LOOP;
CLOSE cur;
```

**📥 Existing Output – Before**

Table data / query result before the example:

```sql
SELECT emp_id, name, salary FROM emp ORDER BY emp_id;
```

```text
+--------+-------+----------+
| emp_id | name  | salary   |
+--------+-------+----------+
|      1 | Alice | 90000.50 |
|      2 | Bob   | 75000.00 |
|      3 | Carol | 60000.75 |
|      4 | David | 60000.75 |
|      5 | Eve   | 50000.00 |
|      6 | Frank | 45000.25 |
|      7 | Grace | 55000.00 |
+--------+-------+----------+
```

**▶️ Example**

```sql
DELIMITER $$
CREATE PROCEDURE salary_report()
BEGIN
  DECLARE done INT DEFAULT 0;
  DECLARE v_name VARCHAR(30);
  DECLARE v_sal DECIMAL(10,2);
  DECLARE v_list TEXT DEFAULT '';
  DECLARE cur CURSOR FOR SELECT name, salary FROM emp WHERE dept_id IS NOT NULL ORDER BY emp_id;
  DECLARE CONTINUE HANDLER FOR NOT FOUND SET done = 1;
  OPEN cur;
  read_loop: LOOP
    FETCH cur INTO v_name, v_sal;
    IF done = 1 THEN LEAVE read_loop; END IF;
    SET v_list = CONCAT(v_list, v_name, '=', v_sal, '; ');
  END LOOP;
  CLOSE cur;
  SELECT v_list AS report;
END$$
DELIMITER ;
CALL salary_report();
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+----------------------------------------------------------------------------------------------+
| report                                                                                       |
+----------------------------------------------------------------------------------------------+
| Alice=90000.50; Bob=75000.00; Carol=60000.75; David=60000.75; Eve=50000.00; Frank=45000.25;  |
+----------------------------------------------------------------------------------------------+
```


<a id="t128"></a>
### 128. Prepared Statements

**Group:** MySQL Stored Procedures › Section 5. Cursors

**📖 Description**

- A prepared statement is SQL compiled once with ? placeholders and executed many times with different values.
- SQL-level syntax: PREPARE name FROM 'sql'; EXECUTE name USING @v1, @v2; DEALLOCATE PREPARE name;.
- Benefits: protection against SQL injection (values are bound, never parsed as SQL) and faster repeated execution.
- Placeholders can stand only for values, not for table or column names – build those into the text with CONCAT (and validate them) for dynamic SQL.
- The statement text may be a string literal or a user variable; parameters must be user variables (@x).
- Prepared statements live for the session; max_prepared_stmt_count limits them.
- Client libraries (JDBC, PDO, mysql2) expose the same thing through the binary protocol.

**🧩 Syntax**

```sql
PREPARE stmt FROM 'SELECT ... WHERE col = ?';
SET @v = 10;
EXECUTE stmt USING @v;
DEALLOCATE PREPARE stmt;
```

**📥 Existing Output – Before**

Table data / query result before the example:

```sql
SELECT emp_id, name, dept_id FROM emp;
```

```text
+--------+-------+---------+
| emp_id | name  | dept_id |
+--------+-------+---------+
|      1 | Alice |      10 |
|      2 | Bob   |      10 |
|      3 | Carol |      20 |
|      4 | David |      20 |
|      5 | Eve   |      30 |
|      6 | Frank |      30 |
|      7 | Grace |    NULL |
+--------+-------+---------+
```

**▶️ Example**

```sql
PREPARE find_emp FROM 'SELECT emp_id, name, salary FROM emp WHERE dept_id = ? AND salary > ?';
SET @d = 10, @s = 80000;
EXECUTE find_emp USING @d, @s;
SET @d = 20, @s = 50000;
EXECUTE find_emp USING @d, @s;
DEALLOCATE PREPARE find_emp;
SET @tbl = 'dept';
SET @sql = CONCAT('SELECT COUNT(*) AS cnt FROM ', @tbl);
PREPARE dyn FROM @sql;
EXECUTE dyn;
DEALLOCATE PREPARE dyn;
EXECUTE find_emp USING @d, @s;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+--------+-------+----------+
| emp_id | name  | salary   |
+--------+-------+----------+
|      1 | Alice | 90000.50 |
+--------+-------+----------+
+--------+-------+----------+
| emp_id | name  | salary   |
+--------+-------+----------+
|      3 | Carol | 60000.75 |
|      4 | David | 60000.75 |
+--------+-------+----------+
+-----+
| cnt |
+-----+
|   4 |
+-----+
ERROR 1243 (HY000) at line 12: Unknown prepared statement handler (find_emp) given to EXECUTE
```

> ⚠️ This example contains statements that **fail on purpose**; the `ERROR …` lines in the output are real server messages and are part of the lesson.


#### Section 6. Stored functions


<a id="t129"></a>
### 129. Creating a stored function

**Group:** MySQL Stored Procedures › Section 6. Stored functions

**📖 Description**

- A stored function returns exactly one value and can be used inside SQL expressions (SELECT, WHERE, etc.).
- Syntax: CREATE FUNCTION name(params) RETURNS type [characteristics] BEGIN … RETURN value; END.
- Parameters are IN only.
- With binary logging enabled you must declare DETERMINISTIC, NO SQL or READS SQL DATA, otherwise error 1418.
- Functions cannot return result sets, cannot use transactions or dynamic SQL, and cannot COMMIT.
- Call like a built-in: SELECT my_func(col) FROM t.
- Keep them side-effect-free and cheap – they run once per row.

**🧩 Syntax**

```sql
CREATE FUNCTION name(p type) RETURNS type [DETERMINISTIC]
BEGIN
  ...
  RETURN expr;
END
```

**📥 Existing Output – Before**

Table data / query result before the example:

```sql
SELECT name, salary FROM emp ORDER BY emp_id;
```

```text
+-------+----------+
| name  | salary   |
+-------+----------+
| Alice | 90000.50 |
| Bob   | 75000.00 |
| Carol | 60000.75 |
| David | 60000.75 |
| Eve   | 50000.00 |
| Frank | 45000.25 |
| Grace | 55000.00 |
+-------+----------+
```

**▶️ Example**

```sql
DELIMITER $$
CREATE FUNCTION tax_amount(p_salary DECIMAL(10,2)) RETURNS DECIMAL(10,2)
  DETERMINISTIC
BEGIN
  DECLARE v_rate DECIMAL(4,2);
  IF p_salary > 80000 THEN SET v_rate = 0.30;
  ELSEIF p_salary > 55000 THEN SET v_rate = 0.20;
  ELSE SET v_rate = 0.10;
  END IF;
  RETURN ROUND(p_salary * v_rate, 2);
END$$
DELIMITER ;
SELECT name, salary, tax_amount(salary) AS tax FROM emp ORDER BY emp_id;
SELECT tax_amount(100000) AS direct_call;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+-------+----------+----------+
| name  | salary   | tax      |
+-------+----------+----------+
| Alice | 90000.50 | 27000.15 |
| Bob   | 75000.00 | 15000.00 |
| Carol | 60000.75 | 12000.15 |
| David | 60000.75 | 12000.15 |
| Eve   | 50000.00 |  5000.00 |
| Frank | 45000.25 |  4500.03 |
| Grace | 55000.00 |  5500.00 |
+-------+----------+----------+
+-------------+
| direct_call |
+-------------+
|    30000.00 |
+-------------+
```


<a id="t130"></a>
### 130. Removing a stored function

**Group:** MySQL Stored Procedures › Section 6. Stored functions

**📖 Description**

- DROP FUNCTION [IF EXISTS] name removes a stored function.
- Dependent queries, views and procedures that call it will fail afterwards.
- Needs the ALTER ROUTINE privilege.
- You cannot alter the body – drop and recreate (CREATE OR REPLACE is not available for routines).
- DROP FUNCTION is also used for loadable (UDF) functions with the same syntax; the stored version has priority in the current database.
- Check dependencies in information_schema.ROUTINES.ROUTINE_DEFINITION with LIKE '%name(%'.
- Keep a script of create statements for rollback.

**🧩 Syntax**

```sql
DROP FUNCTION [IF EXISTS] name;
```

**📥 Existing Output – Before**

Table data / query result before the example:

```sql
CREATE FUNCTION f1() RETURNS INT DETERMINISTIC RETURN 1; SELECT f1();
```

```text
+------+
| f1() |
+------+
|    1 |
+------+
```

**▶️ Example**

```sql
CREATE FUNCTION f1() RETURNS INT DETERMINISTIC RETURN 1;
SELECT f1() AS before_drop;
DROP FUNCTION f1;
DROP FUNCTION IF EXISTS f1;
SHOW WARNINGS;
SELECT f1();
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+-------------+
| before_drop |
+-------------+
|           1 |
+-------------+
+-------+------+-------------------------------+
| Level | Code | Message                       |
+-------+------+-------------------------------+
| Note  | 1305 | FUNCTION fn.f1 does not exist |
+-------+------+-------------------------------+
ERROR 1304 (42000) at line 1: FUNCTION f1 already exists
ERROR 1305 (42000) at line 6: FUNCTION fn.f1 does not exist
```

> ⚠️ This example contains statements that **fail on purpose**; the `ERROR …` lines in the output are real server messages and are part of the lesson.


<a id="t131"></a>
### 131. Listing stored functions

**Group:** MySQL Stored Procedures › Section 6. Stored functions

**📖 Description**

- SHOW FUNCTION STATUS lists stored functions (filter with LIKE or WHERE Db='…').
- SHOW CREATE FUNCTION name shows the full definition including sql_mode and charset.
- information_schema.ROUTINES with ROUTINE_TYPE='FUNCTION' provides return type (DTD_IDENTIFIER), DETERMINISTIC flag, SECURITY_TYPE and body.
- information_schema.PARAMETERS gives each parameter.
- Run these checks before deploying to detect missing or stale routines.
- mysql.func only holds loadable functions (UDFs), not stored ones.
- SELECT ROUTINE_NAME … ORDER BY routine name for a catalogue.

**🧩 Syntax**

```sql
SHOW FUNCTION STATUS WHERE Db='fn';
SHOW CREATE FUNCTION name;
SELECT ... FROM information_schema.ROUTINES WHERE ROUTINE_TYPE='FUNCTION';
```

**📥 Existing Output – Before**

Table data / query result before the example:

```sql
SELECT 1;
```

```text
+---+
| 1 |
+---+
| 1 |
+---+
```

**▶️ Example**

```sql
DELIMITER $$
CREATE FUNCTION double_it(n INT) RETURNS INT DETERMINISTIC BEGIN RETURN n*2; END$$
CREATE FUNCTION greet(n VARCHAR(20)) RETURNS VARCHAR(40) DETERMINISTIC BEGIN RETURN CONCAT('Hello, ', n); END$$
DELIMITER ;
SHOW FUNCTION STATUS WHERE Db = 'fn';
SELECT ROUTINE_NAME, DTD_IDENTIFIER AS returns, IS_DETERMINISTIC FROM information_schema.ROUTINES WHERE ROUTINE_SCHEMA='fn' AND ROUTINE_TYPE='FUNCTION' ORDER BY ROUTINE_NAME;
SHOW CREATE FUNCTION double_it\G
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+----+-----------+----------+----------------+---------------------+---------------------+---------------+---------+----------------------+----------------------+--------------------+
| Db | Name      | Type     | Definer        | Modified            | Created             | Security_type | Comment | character_set_client | collation_connection | Database Collation |
+----+-----------+----------+----------------+---------------------+---------------------+---------------+---------+----------------------+----------------------+--------------------+
| fn | double_it | FUNCTION | root@localhost | 2026-12-10 17:13:37 | 2026-12-10 17:13:37 | DEFINER       |         | utf8mb4              | utf8mb4_0900_ai_ci   | utf8mb4_0900_ai_ci |
| fn | greet     | FUNCTION | root@localhost | 2026-12-10 17:13:37 | 2026-12-10 17:13:37 | DEFINER       |         | utf8mb4              | utf8mb4_0900_ai_ci   | utf8mb4_0900_ai_ci |
+----+-----------+----------+----------------+---------------------+---------------------+---------------+---------+----------------------+----------------------+--------------------+
+--------------+-------------+------------------+
| ROUTINE_NAME | returns     | IS_DETERMINISTIC |
+--------------+-------------+------------------+
| double_it    | int         | YES              |
| greet        | varchar(40) | YES              |
+--------------+-------------+------------------+
*************************** 1. row ***************************
            Function: double_it
            sql_mode: ONLY_FULL_GROUP_BY,STRICT_TRANS_TABLES,NO_ZERO_IN_DATE,NO_ZERO_DATE,ERROR_FOR_DIVISION_BY_ZERO,NO_ENGINE_SUBSTITUTION
     Create Function: CREATE DEFINER=`root`@`localhost` FUNCTION `double_it`(n INT) RETURNS int
    DETERMINISTIC
BEGIN RETURN n*2; END
character_set_client: utf8mb4
collation_connection: utf8mb4_0900_ai_ci
  Database Collation: utf8mb4_0900_ai_ci
```


#### Section 7. Stored program security


<a id="t132"></a>
### 132. Stored object access control

**Group:** MySQL Stored Procedures › Section 7. Stored program security

**📖 Description**

- The EXECUTE privilege lets a user CALL a procedure or run a function; ALTER ROUTINE lets them change or drop it; CREATE ROUTINE lets them create.
- SQL SECURITY DEFINER (default) runs the routine with the privileges of the account in DEFINER; SQL SECURITY INVOKER uses the caller's privileges.
- DEFINER lets users do controlled operations on tables they cannot access directly – a common way to build an API layer; the definer needs the underlying rights.
- DEFINER=`user`@`host` can be set on CREATE (needs SET_USER_ID or SUPER); orphaned definers (user dropped) cause error 1449.
- Grant at database or routine level: GRANT EXECUTE ON PROCEDURE db.p TO 'u'@'h'.
- Apply least privilege and audit with information_schema.ROUTINES / ROUTINE_PRIVILEGES views.
- Same model applies to views, triggers and events.

**🧩 Syntax**

```sql
CREATE DEFINER=`user`@`host` PROCEDURE ... SQL SECURITY {DEFINER|INVOKER} ...
GRANT EXECUTE ON PROCEDURE db.p TO 'u'@'h';
```

**📥 Existing Output – Before**

Table data / query result before the example:

```sql
SELECT 1;
```

```text
+---+
| 1 |
+---+
| 1 |
+---+
```

**▶️ Example**

```sql
CREATE USER 'report_u'@'localhost' IDENTIFIED BY 'Pass#123';
DELIMITER $$
CREATE DEFINER=CURRENT_USER PROCEDURE emp_count() SQL SECURITY DEFINER BEGIN SELECT COUNT(*) AS emps FROM fn.emp; END$$
DELIMITER ;
GRANT EXECUTE ON PROCEDURE fn.emp_count TO 'report_u'@'localhost';
SHOW GRANTS FOR 'report_u'@'localhost';
SELECT ROUTINE_NAME, SECURITY_TYPE, DEFINER FROM information_schema.ROUTINES WHERE ROUTINE_SCHEMA='fn';
REVOKE EXECUTE ON PROCEDURE fn.emp_count FROM 'report_u'@'localhost';
DROP USER 'report_u'@'localhost';
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+-----------------------------------------------------------------------+
| Grants for report_u@localhost                                         |
+-----------------------------------------------------------------------+
| GRANT USAGE ON *.* TO `report_u`@`localhost`                          |
| GRANT EXECUTE ON PROCEDURE `fn`.`emp_count` TO `report_u`@`localhost` |
+-----------------------------------------------------------------------+
+--------------+---------------+----------------+
| ROUTINE_NAME | SECURITY_TYPE | DEFINER        |
+--------------+---------------+----------------+
| emp_count    | DEFINER       | root@localhost |
+--------------+---------------+----------------+
```


#### Section 8. Transactions


<a id="t133"></a>
### 133. Transactions

**Group:** MySQL Stored Procedures › Section 8. Transactions

**📖 Description**

- A transaction groups statements so they succeed or fail as one unit (ACID: Atomicity, Consistency, Isolation, Durability); InnoDB supports them, MyISAM does not.
- START TRANSACTION (or BEGIN) opens one; COMMIT makes changes permanent; ROLLBACK undoes them; SAVEPOINT name and ROLLBACK TO name give partial rollback.
- autocommit=1 (default) commits every statement automatically; SET autocommit=0 or START TRANSACTION turns that off.
- DDL statements (CREATE, ALTER, DROP, TRUNCATE) cause an implicit COMMIT.
- Isolation levels: READ UNCOMMITTED, READ COMMITTED, REPEATABLE READ (InnoDB default), SERIALIZABLE – control dirty, non-repeatable and phantom reads.
- Locking reads: SELECT … FOR UPDATE / FOR SHARE; deadlocks are detected and one transaction is rolled back (error 1213) – retry it.
- Keep transactions short and always handle errors with a handler that rolls back.

**🧩 Syntax**

```sql
START TRANSACTION;
  ... statements ...
COMMIT;   -- or ROLLBACK;
SAVEPOINT sp1;  ROLLBACK TO sp1;
```

**📥 Existing Output – Before**

> Table account with balances Asha 1000 and Ravi 500 (created in the example).

**▶️ Example**

```sql
CREATE TABLE account (id INT PRIMARY KEY, owner VARCHAR(10), balance DECIMAL(10,2));
INSERT INTO account VALUES (1,'Asha',1000),(2,'Ravi',500);
START TRANSACTION;
UPDATE account SET balance = balance - 300 WHERE id = 1;
UPDATE account SET balance = balance + 300 WHERE id = 2;
SELECT * FROM account;
ROLLBACK;
SELECT * FROM account;
START TRANSACTION;
UPDATE account SET balance = balance - 300 WHERE id = 1;
SAVEPOINT after_debit;
UPDATE account SET balance = balance + 9999 WHERE id = 2;
ROLLBACK TO after_debit;
UPDATE account SET balance = balance + 300 WHERE id = 2;
COMMIT;
SELECT * FROM account;
DELIMITER $$
CREATE PROCEDURE transfer(IN p_from INT, IN p_to INT, IN p_amt DECIMAL(10,2))
BEGIN
  DECLARE EXIT HANDLER FOR SQLEXCEPTION BEGIN ROLLBACK; SELECT 'transfer failed, rolled back' AS result; END;
  START TRANSACTION;
  UPDATE account SET balance = balance - p_amt WHERE id = p_from;
  IF (SELECT balance FROM account WHERE id = p_from) < 0 THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'insufficient funds';
  END IF;
  UPDATE account SET balance = balance + p_amt WHERE id = p_to;
  COMMIT;
  SELECT 'transfer ok' AS result;
END$$
DELIMITER ;
CALL transfer(1, 2, 100);
CALL transfer(1, 2, 99999);
SELECT * FROM account;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+----+-------+---------+
| id | owner | balance |
+----+-------+---------+
|  1 | Asha  |  700.00 |
|  2 | Ravi  |  800.00 |
+----+-------+---------+
+----+-------+---------+
| id | owner | balance |
+----+-------+---------+
|  1 | Asha  | 1000.00 |
|  2 | Ravi  |  500.00 |
+----+-------+---------+
+----+-------+---------+
| id | owner | balance |
+----+-------+---------+
|  1 | Asha  |  700.00 |
|  2 | Ravi  |  800.00 |
+----+-------+---------+
+-------------+
| result      |
+-------------+
| transfer ok |
+-------------+
+------------------------------+
| result                       |
+------------------------------+
| transfer failed, rolled back |
+------------------------------+
+----+-------+---------+
| id | owner | balance |
+----+-------+---------+
|  1 | Asha  |  600.00 |
|  2 | Ravi  |  900.00 |
+----+-------+---------+
```


## 6. MySQL Triggers


#### Concepts


<a id="t134"></a>
### 134. What is a Trigger

**Group:** MySQL Triggers › Concepts

**📖 Description**

- A trigger is a stored program that MySQL runs automatically BEFORE or AFTER an INSERT, UPDATE or DELETE on a specific table.
- It has no parameters and cannot be called directly; the event fires it once per affected row (MySQL supports only FOR EACH ROW triggers).
- Inside the body NEW.col is the incoming row (INSERT/UPDATE) and OLD.col is the existing row (UPDATE/DELETE).
- BEFORE triggers can modify NEW values or reject the change with SIGNAL; AFTER triggers are for side effects such as auditing.
- Triggers do not fire for TRUNCATE, for cascaded foreign-key actions, or for REPLACE's internal delete in some cases (REPLACE does fire DELETE+INSERT triggers).
- Typical uses: audit logs, derived columns, validation, keeping summary tables in sync.
- Metadata is in information_schema.TRIGGERS; SHOW TRIGGERS lists them.

**🧩 Syntax**

```sql
CREATE TRIGGER name {BEFORE|AFTER} {INSERT|UPDATE|DELETE} ON table FOR EACH ROW body;
```

**📥 Existing Output – Before**

Table data / query result before the example:

```sql
SELECT 1;
```

```text
+---+
| 1 |
+---+
| 1 |
+---+
```

**▶️ Example**

```sql
CREATE TABLE product (id INT PRIMARY KEY, name VARCHAR(20), price DECIMAL(8,2));
CREATE TABLE price_log (id INT AUTO_INCREMENT PRIMARY KEY, product_id INT, old_price DECIMAL(8,2), new_price DECIMAL(8,2));
CREATE TRIGGER trg_price_audit AFTER UPDATE ON product FOR EACH ROW
  INSERT INTO price_log (product_id, old_price, new_price) VALUES (OLD.id, OLD.price, NEW.price);
INSERT INTO product VALUES (1,'Pen',10.00);
UPDATE product SET price = 12.50 WHERE id = 1;
SELECT * FROM price_log;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+----+------------+-----------+-----------+
| id | product_id | old_price | new_price |
+----+------------+-----------+-----------+
|  1 |          1 |     10.00 |     12.50 |
+----+------------+-----------+-----------+
```


<a id="t135"></a>
### 135. Advantages of triggers

**Group:** MySQL Triggers › Concepts

**📖 Description**

- Business rules and audit trails are enforced in one place, whichever application or tool changes the data.
- Automatic: no app code has to remember to write the audit record or update the summary.
- Can validate or normalise data (trim, upper-case, default values) before it is stored.
- Maintain denormalised/derived data such as running totals or counters.
- Replace or extend missing declarative constraints (cross-row checks, complex defaults).
- Run inside the same transaction as the statement, so audit and data change commit or roll back together.
- Reduce network round trips compared with application-side logic.

**🧩 Syntax**

```sql
BEFORE INSERT … SET NEW.col = expr;
AFTER INSERT … INSERT INTO audit …
```

**📥 Existing Output – Before**

> Table customer without any rule on e-mail format.

**▶️ Example**

```sql
CREATE TABLE cust (id INT AUTO_INCREMENT PRIMARY KEY, email VARCHAR(40), name VARCHAR(20), updated_by VARCHAR(30));
CREATE TRIGGER trg_cust_clean BEFORE INSERT ON cust FOR EACH ROW
  SET NEW.email = LOWER(TRIM(NEW.email)), NEW.name = CONCAT(UPPER(LEFT(NEW.name,1)), LOWER(SUBSTRING(NEW.name,2))), NEW.updated_by = USER();
INSERT INTO cust (email, name) VALUES ('  ASHA@Example.COM ', 'aSHA');
SELECT id, email, name, updated_by IS NOT NULL AS stamped FROM cust;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+----+------------------+------+---------+
| id | email            | name | stamped |
+----+------------------+------+---------+
|  1 | asha@example.com | Asha |       1 |
+----+------------------+------+---------+
```


<a id="t136"></a>
### 136. Disadvantages of triggers

**Group:** MySQL Triggers › Concepts

**📖 Description**

- Hidden logic: the effect is invisible in the application code and surprises people who debug data changes.
- Performance cost: every affected row executes extra statements; bulk loads become slow.
- Only row-level triggers and only one event per trigger; no triggers on views or temporary tables.
- They do not fire for cascaded foreign-key actions or TRUNCATE, so rules can be bypassed.
- Cannot start or end transactions, cannot return result sets and cannot call procedures that do.
- Harder to test, version and migrate; errors inside a trigger roll back the whole statement.
- Replication and mysqldump need care (use --triggers; row-based replication is safer).

**🧩 Syntax**

```sql
SHOW TRIGGERS;
DROP TRIGGER name;
```

**📥 Existing Output – Before**

> Table with an AFTER INSERT trigger that logs rows.

**▶️ Example**

```sql
CREATE TABLE t_src (id INT PRIMARY KEY);
CREATE TABLE t_log (n INT AUTO_INCREMENT PRIMARY KEY, src_id INT);
CREATE TRIGGER trg_src_ai AFTER INSERT ON t_src FOR EACH ROW INSERT INTO t_log (src_id) VALUES (NEW.id);
INSERT INTO t_src VALUES (1),(2),(3);
SELECT COUNT(*) AS log_rows_created_silently FROM t_log;
CREATE TABLE t_child (id INT PRIMARY KEY, src_id INT, FOREIGN KEY (src_id) REFERENCES t_src(id) ON DELETE CASCADE);
CREATE TRIGGER trg_child_ad AFTER DELETE ON t_child FOR EACH ROW INSERT INTO t_log (src_id) VALUES (-1);
INSERT INTO t_child VALUES (1,1);
DELETE FROM t_src WHERE id = 1;
SELECT COUNT(*) AS child_rows_left, (SELECT COUNT(*) FROM t_log WHERE src_id = -1) AS delete_trigger_fired FROM t_child;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+---------------------------+
| log_rows_created_silently |
+---------------------------+
|                         3 |
+---------------------------+
+-----------------+----------------------+
| child_rows_left | delete_trigger_fired |
+-----------------+----------------------+
|               0 |                    0 |
+-----------------+----------------------+
```


#### Managing MySQL triggers


<a id="t137"></a>
### 137. Create triggers

**Group:** MySQL Triggers › Managing MySQL triggers

**📖 Description**

- CREATE TRIGGER name timing event ON table FOR EACH ROW body; timing is BEFORE or AFTER, event is INSERT, UPDATE or DELETE.
- Trigger names are unique per schema; a convention like trg_&lt;table&gt;_&lt;bi
- ai
- bu
- au
- bd
- ad&gt; helps.
- For a multi-statement body use BEGIN … END with a temporary DELIMITER.
- Requires the TRIGGER privilege on the table.
- Access row values with NEW.column and OLD.column.
- Triggers cannot use the same table via a statement that modifies it (error 1442) except through NEW/OLD.
- Check with SHOW CREATE TRIGGER.

**🧩 Syntax**

```sql
CREATE TRIGGER trg_name {BEFORE|AFTER} {INSERT|UPDATE|DELETE}
ON table_name FOR EACH ROW
BEGIN
  ...
END
```

**📥 Existing Output – Before**

> Table employee_audit empty.

**▶️ Example**

```sql
CREATE TABLE emp_audit (id INT AUTO_INCREMENT PRIMARY KEY, emp_id INT, action VARCHAR(10), changed_at DATETIME);
DELIMITER $$
CREATE TRIGGER trg_emp_ai AFTER INSERT ON emp FOR EACH ROW
BEGIN
  INSERT INTO emp_audit (emp_id, action, changed_at) VALUES (NEW.emp_id, 'INSERT', NOW());
END$$
DELIMITER ;
INSERT INTO emp (emp_id,name,dept_id,salary,hire_date) VALUES (100,'Zed',10,1000,'2024-01-01');
SELECT emp_id, action, changed_at IS NOT NULL AS has_time FROM emp_audit;
SHOW CREATE TRIGGER trg_emp_ai\G
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+--------+--------+----------+
| emp_id | action | has_time |
+--------+--------+----------+
|    100 | INSERT |        1 |
+--------+--------+----------+
*************************** 1. row ***************************
               Trigger: trg_emp_ai
              sql_mode: ONLY_FULL_GROUP_BY,STRICT_TRANS_TABLES,NO_ZERO_IN_DATE,NO_ZERO_DATE,ERROR_FOR_DIVISION_BY_ZERO,NO_ENGINE_SUBSTITUTION
SQL Original Statement: CREATE DEFINER=`root`@`localhost` TRIGGER `trg_emp_ai` AFTER INSERT ON `emp` FOR EACH ROW BEGIN
  INSERT INTO emp_audit (emp_id, action, changed_at) VALUES (NEW.emp_id, 'INSERT', NOW());
END
  character_set_client: utf8mb4
  collation_connection: utf8mb4_0900_ai_ci
    Database Collation: utf8mb4_0900_ai_ci
               Created: 2026-12-10 17:13:45.60
```


<a id="t138"></a>
### 138. Drop triggers

**Group:** MySQL Triggers › Managing MySQL triggers

**📖 Description**

- DROP TRIGGER [IF EXISTS] [schema.]name removes a trigger.
- Dropping a table drops its triggers automatically.
- Needs the TRIGGER privilege on the table.
- There is no ALTER TRIGGER: drop and recreate (in one maintenance script).
- Check the list first with SHOW TRIGGERS or information_schema.TRIGGERS.
- IF EXISTS avoids the error when it is missing (a note is created).
- Remember that data changed while the trigger is gone will not be audited.

**🧩 Syntax**

```sql
DROP TRIGGER [IF EXISTS] trigger_name;
```

**📥 Existing Output – Before**

Table data / query result before the example:

```sql
SELECT 1;
```

```text
+---+
| 1 |
+---+
| 1 |
+---+
```

**▶️ Example**

```sql
CREATE TABLE d1 (id INT);
CREATE TRIGGER trg_d1 BEFORE INSERT ON d1 FOR EACH ROW SET NEW.id = NEW.id + 1;
INSERT INTO d1 VALUES (1);
SELECT * FROM d1;
DROP TRIGGER trg_d1;
INSERT INTO d1 VALUES (1);
SELECT * FROM d1;
DROP TRIGGER IF EXISTS trg_d1;
SHOW WARNINGS;
DROP TRIGGER trg_d1;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+------+
| id   |
+------+
|    2 |
+------+
+------+
| id   |
+------+
|    2 |
|    1 |
+------+
+-------+------+------------------------+
| Level | Code | Message                |
+-------+------+------------------------+
| Note  | 1360 | Trigger does not exist |
+-------+------+------------------------+
ERROR 1360 (HY000) at line 10: Trigger does not exist
```

> ⚠️ This example contains statements that **fail on purpose**; the `ERROR …` lines in the output are real server messages and are part of the lesson.


<a id="t139"></a>
### 139. Create a BEFORE INSERT trigger

**Group:** MySQL Triggers › Managing MySQL triggers

**📖 Description**

- A BEFORE INSERT trigger runs before the row is written, so it can change NEW values or reject the insert.
- Set derived fields: SET NEW.col = expression.
- Reject invalid rows with SIGNAL SQLSTATE '45000'.
- NEW.autoinc_column is 0 in a BEFORE INSERT trigger because the id is not yet generated.
- Good for validation, default calculation, normalising text, preventing negative amounts.
- If the trigger raises an error, the insert is cancelled.
- OLD is not available.

**🧩 Syntax**

```sql
CREATE TRIGGER trg BEFORE INSERT ON t FOR EACH ROW
BEGIN
  IF NEW.col < 0 THEN SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT='...'; END IF;
  SET NEW.col2 = expr;
END
```

**📥 Existing Output – Before**

> Table item_order with qty, price.

**▶️ Example**

```sql
CREATE TABLE line (id INT AUTO_INCREMENT PRIMARY KEY, qty INT, price DECIMAL(8,2), total DECIMAL(10,2), code VARCHAR(10));
DELIMITER $$
CREATE TRIGGER trg_line_bi BEFORE INSERT ON line FOR EACH ROW
BEGIN
  IF NEW.qty <= 0 THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'qty must be positive';
  END IF;
  SET NEW.total = NEW.qty * NEW.price;
  SET NEW.code = UPPER(NEW.code);
END$$
DELIMITER ;
INSERT INTO line (qty, price, code) VALUES (3, 9.99, 'ab-1');
SELECT * FROM line;
INSERT INTO line (qty, price, code) VALUES (0, 5, 'zz');
SELECT COUNT(*) AS rows_after_rejected_insert FROM line;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+----+------+-------+-------+------+
| id | qty  | price | total | code |
+----+------+-------+-------+------+
|  1 |    3 |  9.99 | 29.97 | AB-1 |
+----+------+-------+-------+------+
+----------------------------+
| rows_after_rejected_insert |
+----------------------------+
|                          1 |
+----------------------------+
ERROR 1644 (45000) at line 14: qty must be positive
```

> ⚠️ This example contains statements that **fail on purpose**; the `ERROR …` lines in the output are real server messages and are part of the lesson.


<a id="t140"></a>
### 140. Create an AFTER INSERT trigger

**Group:** MySQL Triggers › Managing MySQL triggers

**📖 Description**

- An AFTER INSERT trigger runs after the row is stored; NEW values are read-only here, and the generated AUTO_INCREMENT id is available as NEW.id.
- Typical use: write an audit row, update a summary/counter table or create a related child row.
- If the trigger fails, the original insert is rolled back too.
- It runs once per inserted row, so multi-row inserts fire it multiple times.
- Cannot modify the same table that fired it.
- Keep the body short for performance.
- Use AFTER (not BEFORE) when you need the final stored data or the generated id.

**🧩 Syntax**

```sql
CREATE TRIGGER trg AFTER INSERT ON t FOR EACH ROW
  INSERT INTO audit (...) VALUES (NEW.id, ...);
```

**📥 Existing Output – Before**

> Tables orders_sum (customer_id, total) and an orders table.

**▶️ Example**

```sql
CREATE TABLE sale_item (id INT AUTO_INCREMENT PRIMARY KEY, cust INT, amount DECIMAL(8,2));
CREATE TABLE cust_total (cust INT PRIMARY KEY, total DECIMAL(10,2), n INT);
DELIMITER $$
CREATE TRIGGER trg_sale_ai AFTER INSERT ON sale_item FOR EACH ROW
BEGIN
  INSERT INTO cust_total (cust, total, n) VALUES (NEW.cust, NEW.amount, 1)
  ON DUPLICATE KEY UPDATE total = total + NEW.amount, n = n + 1;
END$$
DELIMITER ;
INSERT INTO sale_item (cust, amount) VALUES (1, 100), (1, 50), (2, 70);
SELECT * FROM cust_total ORDER BY cust;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+------+--------+------+
| cust | total  | n    |
+------+--------+------+
|    1 | 150.00 |    2 |
|    2 |  70.00 |    1 |
+------+--------+------+
```


<a id="t141"></a>
### 141. Create a BEFORE UPDATE trigger

**Group:** MySQL Triggers › Managing MySQL triggers

**📖 Description**

- A BEFORE UPDATE trigger runs before the changed row is written; it can inspect OLD and NEW and alter NEW.
- Compare OLD.col and NEW.col (use &lt;=&gt; for NULL-safe comparison) to react only to real changes.
- Use SIGNAL to block forbidden changes (e.g. lowering a price, changing an immutable column).
- Set audit columns: SET NEW.updated_at = NOW().
- If NEW is unchanged MySQL still fires the trigger for each matched row.
- You can force a column back: SET NEW.id = OLD.id.
- Runs before constraint checks.

**🧩 Syntax**

```sql
CREATE TRIGGER trg BEFORE UPDATE ON t FOR EACH ROW
BEGIN
  IF NEW.col < OLD.col THEN SIGNAL ...; END IF;
END
```

**📥 Existing Output – Before**

> Table account with balance.

**▶️ Example**

```sql
CREATE TABLE acct (id INT PRIMARY KEY, balance DECIMAL(10,2), modified DATETIME, id_copy INT);
DELIMITER $$
CREATE TRIGGER trg_acct_bu BEFORE UPDATE ON acct FOR EACH ROW
BEGIN
  IF NEW.balance < 0 THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'balance cannot go negative';
  END IF;
  SET NEW.modified = NOW();
  SET NEW.id = OLD.id;
END$$
DELIMITER ;
INSERT INTO acct (id, balance) VALUES (1, 100);
UPDATE acct SET balance = 40, id = 99 WHERE id = 1;
SELECT id, balance, modified IS NOT NULL AS stamped FROM acct;
UPDATE acct SET balance = -10 WHERE id = 1;
SELECT id, balance FROM acct;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+----+---------+---------+
| id | balance | stamped |
+----+---------+---------+
|  1 |   40.00 |       1 |
+----+---------+---------+
+----+---------+
| id | balance |
+----+---------+
|  1 |   40.00 |
+----+---------+
ERROR 1644 (45000) at line 15: balance cannot go negative
```

> ⚠️ This example contains statements that **fail on purpose**; the `ERROR …` lines in the output are real server messages and are part of the lesson.


<a id="t142"></a>
### 142. Create an AFTER UPDATE trigger

**Group:** MySQL Triggers › Managing MySQL triggers

**📖 Description**

- An AFTER UPDATE trigger runs after a row has changed; both OLD and NEW are readable but NEW cannot be modified.
- Perfect for history/audit tables: store OLD and NEW values and who changed them.
- Test what changed with IF NOT (OLD.col &lt;=&gt; NEW.col) to log only genuine changes.
- Runs once per modified row.
- Errors in the trigger roll back the update.
- Be careful with trigger chains: a trigger that updates another table with its own trigger can cascade (max depth is limited, no recursion on the same table).
- Use it for denormalised counters or cache invalidation tables.

**🧩 Syntax**

```sql
CREATE TRIGGER trg AFTER UPDATE ON t FOR EACH ROW
BEGIN
  IF NOT (OLD.col <=> NEW.col) THEN INSERT INTO hist ...; END IF;
END
```

**📥 Existing Output – Before**

> Table emp_s with salary history table.

**▶️ Example**

```sql
CREATE TABLE person (id INT PRIMARY KEY, name VARCHAR(10), salary DECIMAL(10,2));
CREATE TABLE person_hist (n INT AUTO_INCREMENT PRIMARY KEY, id INT, old_salary DECIMAL(10,2), new_salary DECIMAL(10,2), delta DECIMAL(10,2));
DELIMITER $$
CREATE TRIGGER trg_person_au AFTER UPDATE ON person FOR EACH ROW
BEGIN
  IF NOT (OLD.salary <=> NEW.salary) THEN
    INSERT INTO person_hist (id, old_salary, new_salary, delta) VALUES (OLD.id, OLD.salary, NEW.salary, NEW.salary - OLD.salary);
  END IF;
END$$
DELIMITER ;
INSERT INTO person VALUES (1,'Asha',50000),(2,'Ravi',60000);
UPDATE person SET salary = salary * 1.1 WHERE id = 1;
UPDATE person SET name = 'Ravi K' WHERE id = 2;
SELECT * FROM person_hist;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+---+------+------------+------------+---------+
| n | id   | old_salary | new_salary | delta   |
+---+------+------------+------------+---------+
| 1 |    1 |   50000.00 |   55000.00 | 5000.00 |
+---+------+------------+------------+---------+
```


<a id="t143"></a>
### 143. Create a BEFORE DELETE trigger

**Group:** MySQL Triggers › Managing MySQL triggers

**📖 Description**

- A BEFORE DELETE trigger fires before each row is removed; only OLD is available.
- Use it to block deletes (SIGNAL) – for example prevent deleting active or protected rows.
- Or to archive the row before it disappears (INSERT INTO archive … OLD.\*).
- If the trigger raises an error the delete is cancelled for the statement.
- It does not fire for TRUNCATE TABLE or for rows removed by cascading foreign keys.
- Combine with a status column for soft-delete designs.
- BEFORE is best when you want to stop the deletion; AFTER when you only log it.

**🧩 Syntax**

```sql
CREATE TRIGGER trg BEFORE DELETE ON t FOR EACH ROW
BEGIN
  IF OLD.status = 'ACTIVE' THEN SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT='cannot delete'; END IF;
END
```

**📥 Existing Output – Before**

> Table member with status.

**▶️ Example**

```sql
CREATE TABLE member (id INT PRIMARY KEY, name VARCHAR(10), status VARCHAR(10));
CREATE TABLE member_archive (id INT, name VARCHAR(10), status VARCHAR(10), deleted_at DATETIME);
DELIMITER $$
CREATE TRIGGER trg_member_bd BEFORE DELETE ON member FOR EACH ROW
BEGIN
  IF OLD.status = 'ACTIVE' THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'cannot delete an ACTIVE member';
  END IF;
  INSERT INTO member_archive VALUES (OLD.id, OLD.name, OLD.status, NOW());
END$$
DELIMITER ;
INSERT INTO member VALUES (1,'Asha','ACTIVE'),(2,'Ravi','CLOSED');
DELETE FROM member WHERE id = 2;
DELETE FROM member WHERE id = 1;
SELECT id, name, status FROM member;
SELECT id, name, status, deleted_at IS NOT NULL AS has_time FROM member_archive;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+----+------+--------+
| id | name | status |
+----+------+--------+
|  1 | Asha | ACTIVE |
+----+------+--------+
+------+------+--------+----------+
| id   | name | status | has_time |
+------+------+--------+----------+
|    2 | Ravi | CLOSED |        1 |
+------+------+--------+----------+
ERROR 1644 (45000) at line 14: cannot delete an ACTIVE member
```

> ⚠️ This example contains statements that **fail on purpose**; the `ERROR …` lines in the output are real server messages and are part of the lesson.


<a id="t144"></a>
### 144. Create an AFTER DELETE trigger

**Group:** MySQL Triggers › Managing MySQL triggers

**📖 Description**

- An AFTER DELETE trigger runs after the row has been removed; OLD holds the deleted values.
- Use it for audit logging, decreasing counters or cleaning related data in tables not covered by foreign keys.
- The delete has already happened inside the transaction, so an error in the trigger rolls everything back.
- Fires once per deleted row, so DELETE without WHERE on a big table fires it for every row.
- Not fired by TRUNCATE or by cascaded foreign key deletes.
- Pair with AFTER INSERT triggers to keep summary tables correct.
- You cannot read the deleted row from the table itself, only via OLD.

**🧩 Syntax**

```sql
CREATE TRIGGER trg AFTER DELETE ON t FOR EACH ROW
  UPDATE summary SET n = n - 1 WHERE ...;
```

**📥 Existing Output – Before**

> Table book_stock and a counter table.

**▶️ Example**

```sql
CREATE TABLE doc (id INT PRIMARY KEY, owner INT);
CREATE TABLE doc_count (owner INT PRIMARY KEY, n INT);
INSERT INTO doc VALUES (1,7),(2,7),(3,8);
INSERT INTO doc_count VALUES (7,2),(8,1);
DELIMITER $$
CREATE TRIGGER trg_doc_ad AFTER DELETE ON doc FOR EACH ROW
BEGIN
  UPDATE doc_count SET n = n - 1 WHERE owner = OLD.owner;
END$$
DELIMITER ;
DELETE FROM doc WHERE id IN (1,3);
SELECT * FROM doc_count ORDER BY owner;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+-------+------+
| owner | n    |
+-------+------+
|     7 |    1 |
|     8 |    0 |
+-------+------+
```


<a id="t145"></a>
### 145. Create multiple triggers for a table that has the same event and timing

**Group:** MySQL Triggers › Managing MySQL triggers

**📖 Description**

- Since MySQL 5.7.2 several triggers may exist for the same table, event and timing (e.g. two BEFORE INSERT triggers).
- The default order is creation order; control it with FOLLOWS other_trigger or PRECEDES other_trigger in the CREATE TRIGGER statement.
- Order is stored in information_schema.TRIGGERS.ACTION_ORDER.
- Useful to separate concerns (validation trigger first, audit trigger second) instead of one huge trigger.
- Each trigger sees the NEW values as modified by the previous one.
- Names must be unique per schema.
- Keep the number small – every extra trigger adds overhead.

**🧩 Syntax**

```sql
CREATE TRIGGER t2 BEFORE INSERT ON tbl FOR EACH ROW FOLLOWS t1 ...;
CREATE TRIGGER t3 BEFORE INSERT ON tbl FOR EACH ROW PRECEDES t1 ...;
```

**📥 Existing Output – Before**

> Table m with two BEFORE INSERT needs.

**▶️ Example**

```sql
CREATE TABLE multi (id INT AUTO_INCREMENT PRIMARY KEY, v VARCHAR(30));
CREATE TRIGGER trg_m_1 BEFORE INSERT ON multi FOR EACH ROW SET NEW.v = CONCAT(NEW.v, '+first');
CREATE TRIGGER trg_m_2 BEFORE INSERT ON multi FOR EACH ROW FOLLOWS trg_m_1 SET NEW.v = CONCAT(NEW.v, '+second');
CREATE TRIGGER trg_m_0 BEFORE INSERT ON multi FOR EACH ROW PRECEDES trg_m_1 SET NEW.v = CONCAT(NEW.v, '+zeroth');
INSERT INTO multi (v) VALUES ('x');
SELECT v FROM multi;
SELECT TRIGGER_NAME, ACTION_ORDER FROM information_schema.TRIGGERS WHERE TRIGGER_SCHEMA='fn' AND EVENT_OBJECT_TABLE='multi' ORDER BY ACTION_ORDER;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+-----------------------+
| v                     |
+-----------------------+
| x+zeroth+first+second |
+-----------------------+
+--------------+--------------+
| TRIGGER_NAME | ACTION_ORDER |
+--------------+--------------+
| trg_m_0      |            1 |
| trg_m_1      |            2 |
| trg_m_2      |            3 |
+--------------+--------------+
```


<a id="t146"></a>
### 146. Show triggers

**Group:** MySQL Triggers › Managing MySQL triggers

**📖 Description**

- SHOW TRIGGERS lists triggers in the current database (or FROM db), optionally LIKE 'table' or WHERE.
- Columns: Trigger, Event, Table, Statement, Timing, Created, sql_mode, Definer, character sets.
- SHOW CREATE TRIGGER name prints the complete CREATE statement.
- information_schema.TRIGGERS gives SQL access: filter by EVENT_OBJECT_TABLE, ACTION_TIMING, EVENT_MANIPULATION.
- Use it before deployments, to audit hidden logic and to find triggers that block a bulk load.
- mysqldump --triggers (default) includes them; --skip-triggers leaves them out.
- Remember to check for triggers when 'data changed on its own'.

**🧩 Syntax**

```sql
SHOW TRIGGERS [FROM db] [LIKE 'pattern' | WHERE expr];
SHOW CREATE TRIGGER name;
```

**📥 Existing Output – Before**

Table data / query result before the example:

```sql
SELECT 1;
```

```text
+---+
| 1 |
+---+
| 1 |
+---+
```

**▶️ Example**

```sql
CREATE TABLE st (id INT);
CREATE TABLE st_log (n INT);
CREATE TRIGGER trg_st_bi BEFORE INSERT ON st FOR EACH ROW SET NEW.id = NEW.id * 2;
CREATE TRIGGER trg_st_ai AFTER INSERT ON st FOR EACH ROW INSERT INTO st_log VALUES (NEW.id);
SHOW TRIGGERS LIKE 'st'\G
SELECT TRIGGER_NAME, EVENT_MANIPULATION, ACTION_TIMING FROM information_schema.TRIGGERS WHERE TRIGGER_SCHEMA='fn' AND EVENT_OBJECT_TABLE='st' ORDER BY TRIGGER_NAME;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
*************************** 1. row ***************************
             Trigger: trg_st_bi
               Event: INSERT
               Table: st
           Statement: SET NEW.id = NEW.id * 2
              Timing: BEFORE
             Created: 2026-12-10 17:13:56.36
            sql_mode: ONLY_FULL_GROUP_BY,STRICT_TRANS_TABLES,NO_ZERO_IN_DATE,NO_ZERO_DATE,ERROR_FOR_DIVISION_BY_ZERO,NO_ENGINE_SUBSTITUTION
             Definer: root@localhost
character_set_client: utf8mb4
collation_connection: utf8mb4_0900_ai_ci
  Database Collation: utf8mb4_0900_ai_ci
*************************** 2. row ***************************
             Trigger: trg_st_ai
               Event: INSERT
               Table: st
           Statement: INSERT INTO st_log VALUES (NEW.id)
              Timing: AFTER
             Created: 2026-12-10 17:13:56.36
            sql_mode: ONLY_FULL_GROUP_BY,STRICT_TRANS_TABLES,NO_ZERO_IN_DATE,NO_ZERO_DATE,ERROR_FOR_DIVISION_BY_ZERO,NO_ENGINE_SUBSTITUTION
             Definer: root@localhost
character_set_client: utf8mb4
collation_connection: utf8mb4_0900_ai_ci
  Database Collation: utf8mb4_0900_ai_ci
+--------------+--------------------+---------------+
| TRIGGER_NAME | EVENT_MANIPULATION | ACTION_TIMING |
+--------------+--------------------+---------------+
| trg_st_ai    | INSERT             | AFTER         |
| trg_st_bi    | INSERT             | BEFORE        |
+--------------+--------------------+---------------+
```


## 7. MySQL Views


#### Introduction


<a id="t147"></a>
### 147. Introduction to MySQL Views

**Group:** MySQL Views › Introduction

**📖 Description**

- A view is a stored SELECT that behaves like a virtual table; it stores no data of its own (except MATERIALIZED views, which MySQL does not have).
- Every time you query the view MySQL runs the underlying SELECT against the base tables.
- Create it with CREATE VIEW name AS SELECT …; query it exactly like a table.
- Views can join several tables, aggregate and rename columns.
- Permissions can be granted on a view without exposing the base tables.
- Metadata is in information_schema.VIEWS; SHOW FULL TABLES WHERE Table_type='VIEW' lists them.
- The view definition is stored; data changes in base tables are visible immediately.

**🧩 Syntax**

```sql
CREATE VIEW view_name AS SELECT ... FROM ...;
SELECT * FROM view_name;
```

**📥 Existing Output – Before**

Table data / query result before the example:

```sql
SELECT e.emp_id, e.name, d.dept_name, e.salary FROM emp e JOIN dept d USING (dept_id);
```

```text
+--------+-------+-----------+----------+
| emp_id | name  | dept_name | salary   |
+--------+-------+-----------+----------+
|      1 | Alice | IT        | 90000.50 |
|      2 | Bob   | IT        | 75000.00 |
|      3 | Carol | HR        | 60000.75 |
|      4 | David | HR        | 60000.75 |
|      5 | Eve   | Sales     | 50000.00 |
|      6 | Frank | Sales     | 45000.25 |
+--------+-------+-----------+----------+
```

**▶️ Example**

```sql
CREATE VIEW v_emp_dept AS SELECT e.emp_id, e.name, d.dept_name, e.salary FROM emp e JOIN dept d USING (dept_id);
SELECT * FROM v_emp_dept WHERE salary > 60000 ORDER BY emp_id;
UPDATE emp SET salary = 99999 WHERE emp_id = 4;
SELECT * FROM v_emp_dept WHERE emp_id = 4;
SHOW FULL TABLES WHERE Table_type = 'VIEW';
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+--------+-------+-----------+----------+
| emp_id | name  | dept_name | salary   |
+--------+-------+-----------+----------+
|      1 | Alice | IT        | 90000.50 |
|      2 | Bob   | IT        | 75000.00 |
|      3 | Carol | HR        | 60000.75 |
|      4 | David | HR        | 60000.75 |
+--------+-------+-----------+----------+
+--------+-------+-----------+----------+
| emp_id | name  | dept_name | salary   |
+--------+-------+-----------+----------+
|      4 | David | HR        | 99999.00 |
+--------+-------+-----------+----------+
+--------------+------------+
| Tables_in_fn | Table_type |
+--------------+------------+
| v_emp_dept   | VIEW       |
+--------------+------------+
```


<a id="t148"></a>
### 148. Advantages of MySQL Views

**Group:** MySQL Views › Introduction

**📖 Description**

- Simplify complex queries: wrap long joins in a view and query it like a single table.
- Security: expose only some columns or rows (e.g. hide salary) and GRANT on the view only.
- Consistency: business logic (like 'active customers') is defined once and reused everywhere.
- Abstraction: rename or restructure base tables and keep the old interface through a view.
- Backward compatibility for legacy applications.
- Can be updatable, allowing controlled inserts/updates through the view.
- No extra storage required.

**🧩 Syntax**

```sql
CREATE VIEW v AS SELECT visible_cols FROM t WHERE row_filter;
```

**📥 Existing Output – Before**

Table data / query result before the example:

```sql
SELECT * FROM emp;
```

```text
+--------+-------+---------+----------+------------+------------+----------------+-------+
| emp_id | name  | dept_id | salary   | hire_date  | manager_id | email          | bonus |
+--------+-------+---------+----------+------------+------------+----------------+-------+
|      1 | Alice |      10 | 90000.50 | 2020-01-15 |       NULL | alice@corp.com |  5000 |
|      2 | Bob   |      10 | 75000.00 | 2021-03-10 |          1 | bob@corp.com   |  NULL |
|      3 | Carol |      20 | 60000.75 | 2019-07-01 |          1 | carol@corp.com |  2000 |
|      4 | David |      20 | 60000.75 | 2022-11-20 |          3 | david@corp.com |  NULL |
|      5 | Eve   |      30 | 50000.00 | 2023-05-05 |          1 | eve@corp.com   |  1000 |
|      6 | Frank |      30 | 45000.25 | 2018-09-09 |          5 | frank@corp.com |  NULL |
|      7 | Grace |    NULL | 55000.00 | 2024-02-01 |          1 | grace@corp.com |  NULL |
+--------+-------+---------+----------+------------+------------+----------------+-------+
```

**▶️ Example**

```sql
CREATE VIEW v_emp_public AS SELECT emp_id, name, dept_id FROM emp;
CREATE VIEW v_it_team AS SELECT name, hire_date FROM emp WHERE dept_id = 10;
SELECT * FROM v_emp_public ORDER BY emp_id LIMIT 3;
SELECT * FROM v_it_team;
SELECT * FROM v_emp_public WHERE salary > 1;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+--------+-------+---------+
| emp_id | name  | dept_id |
+--------+-------+---------+
|      1 | Alice |      10 |
|      2 | Bob   |      10 |
|      3 | Carol |      20 |
+--------+-------+---------+
+-------+------------+
| name  | hire_date  |
+-------+------------+
| Alice | 2020-01-15 |
| Bob   | 2021-03-10 |
+-------+------------+
ERROR 1054 (42S22) at line 5: Unknown column 'salary' in 'where clause'
```

> ⚠️ This example contains statements that **fail on purpose**; the `ERROR …` lines in the output are real server messages and are part of the lesson.


#### Managing views in MySQL


<a id="t149"></a>
### 149. Create views

**Group:** MySQL Views › Managing views in MySQL

**📖 Description**

- CREATE [OR REPLACE] VIEW name [(column_list)] AS select_statement [WITH CHECK OPTION].
- OR REPLACE changes the definition of an existing view in one statement (otherwise use ALTER VIEW).
- The SELECT can contain joins, subqueries, GROUP BY, UNION; it cannot use user variables or reference temporary tables.
- The view's column names come from the select list (aliases recommended) or the optional column list; duplicates are not allowed.
- Options: ALGORITHM, DEFINER, SQL SECURITY.
- ORDER BY inside a view is ignored if the outer query has its own ORDER BY.
- Requires CREATE VIEW and SELECT on the base tables.

**🧩 Syntax**

```sql
CREATE [OR REPLACE] [ALGORITHM = {MERGE|TEMPTABLE|UNDEFINED}] VIEW name [(cols)] AS SELECT ... [WITH [CASCADED|LOCAL] CHECK OPTION];
```

**📥 Existing Output – Before**

Table data / query result before the example:

```sql
SELECT customer_id, name FROM customers;
```

```text
+-------------+-------+
| customer_id | name  |
+-------------+-------+
|           1 | Asha  |
|           2 | Ravi  |
|           3 | Meena |
|           4 | Kiran |
+-------------+-------+
```

**▶️ Example**

```sql
CREATE VIEW v_order_summary AS SELECT c.customer_id, c.name, COUNT(o.order_id) AS orders, COALESCE(SUM(o.amount),0) AS total FROM customers c LEFT JOIN orders o ON o.customer_id = c.customer_id GROUP BY c.customer_id, c.name;
SELECT * FROM v_order_summary ORDER BY customer_id;
CREATE OR REPLACE VIEW v_order_summary (cust_id, cust_name, order_cnt, order_total) AS SELECT c.customer_id, c.name, COUNT(o.order_id), COALESCE(SUM(o.amount),0) FROM customers c LEFT JOIN orders o ON o.customer_id = c.customer_id GROUP BY c.customer_id, c.name;
SELECT * FROM v_order_summary WHERE order_total > 400;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+-------------+-------+--------+--------+
| customer_id | name  | orders | total  |
+-------------+-------+--------+--------+
|           1 | Asha  |      2 | 800.00 |
|           2 | Ravi  |      2 | 950.00 |
|           3 | Meena |      1 | 150.00 |
|           4 | Kiran |      0 |   0.00 |
+-------------+-------+--------+--------+
+---------+-----------+-----------+-------------+
| cust_id | cust_name | order_cnt | order_total |
+---------+-----------+-----------+-------------+
|       1 | Asha      |         2 |      800.00 |
|       2 | Ravi      |         2 |      950.00 |
+---------+-----------+-----------+-------------+
```


<a id="t150"></a>
### 150. Understand view processing algorithms

**Group:** MySQL Views › Managing views in MySQL

**📖 Description**

- MySQL processes a view with one of two algorithms: MERGE or TEMPTABLE (UNDEFINED lets MySQL choose, normally MERGE).
- MERGE: the view's SELECT is merged into the outer statement, so indexes on base tables can be used; this is the efficient default and is required for updatable views.
- TEMPTABLE: the view result is first materialised in a temporary table, then queried; used automatically for views with aggregates, DISTINCT, GROUP BY, UNION, LIMIT or subqueries in the select list.
- TEMPTABLE views are never updatable and may be slow on large data.
- Specify with CREATE ALGORITHM=MERGE VIEW …; if MERGE is impossible MySQL warns and uses UNDEFINED.
- Check information_schema.VIEWS.IS_UPDATABLE.
- EXPLAIN shows a &lt;derived&gt; table when a temp table is used.

**🧩 Syntax**

```sql
CREATE ALGORITHM = MERGE | TEMPTABLE | UNDEFINED VIEW name AS SELECT ...;
```

**📥 Existing Output – Before**

Table data / query result before the example:

```sql
SELECT * FROM dept;
```

```text
+---------+-----------+
| dept_id | dept_name |
+---------+-----------+
|      10 | IT        |
|      20 | HR        |
|      30 | Sales     |
|      40 | Finance   |
+---------+-----------+
```

**▶️ Example**

```sql
CREATE ALGORITHM = MERGE VIEW v_merge AS SELECT emp_id, name, salary FROM emp WHERE salary > 50000;
CREATE ALGORITHM = TEMPTABLE VIEW v_temp AS SELECT emp_id, name, salary FROM emp WHERE salary > 50000;
CREATE VIEW v_group AS SELECT dept_id, AVG(salary) AS avg_sal FROM emp GROUP BY dept_id;
SELECT TABLE_NAME, IS_UPDATABLE FROM information_schema.VIEWS WHERE TABLE_SCHEMA='fn' ORDER BY TABLE_NAME;
EXPLAIN FORMAT=TREE SELECT * FROM v_merge WHERE name = 'Bob';
EXPLAIN FORMAT=TREE SELECT * FROM v_temp WHERE name = 'Bob';
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+------------+--------------+
| TABLE_NAME | IS_UPDATABLE |
+------------+--------------+
| v_group    | NO           |
| v_merge    | YES          |
| v_temp     | NO           |
+------------+--------------+
+---------------------------------------------------------------------------------------------------------------------------------+
| EXPLAIN                                                                                                                         |
+---------------------------------------------------------------------------------------------------------------------------------+
| -> Filter: ((emp.`name` = 'Bob') and (emp.salary > 50000.00))  (cost=0.95 rows=1)
    -> Table scan on emp  (cost=0.95 rows=7)
 |
+---------------------------------------------------------------------------------------------------------------------------------+
+------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------+
| EXPLAIN                                                                                                                                                                                                                                        |
+------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------+
| -> Table scan on v_temp  (cost=3.55..3.55 rows=1)
    -> Materialize  (cost=1.05..1.05 rows=1)
        -> Filter: ((emp.`name` = 'Bob') and (emp.salary > 50000.00))  (cost=0.95 rows=1)
            -> Table scan on emp  (cost=0.95 rows=7)
 |
+------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------+
```


<a id="t151"></a>
### 151. Create updatable views

**Group:** MySQL Views › Managing views in MySQL

**📖 Description**

- A view is updatable (you can INSERT, UPDATE, DELETE through it) when every row maps to exactly one row of one base table.
- Not updatable if the view uses aggregates, DISTINCT, GROUP BY, HAVING, UNION, window functions, subqueries in select list, or the TEMPTABLE algorithm.
- Join views can be updated for columns of a single underlying table at a time; DELETE is not supported on multi-table join views.
- For INSERT, the view must include all NOT NULL columns without defaults of the base table.
- Derived or computed columns cannot be updated.
- IS_UPDATABLE in information_schema.VIEWS tells you.
- Use WITH CHECK OPTION to stop rows leaving the view.

**🧩 Syntax**

```sql
CREATE VIEW v AS SELECT cols FROM t [WHERE ...];
INSERT/UPDATE/DELETE ... v ...
```

**📥 Existing Output – Before**

Table data / query result before the example:

```sql
SELECT * FROM dept;
```

```text
+---------+-----------+
| dept_id | dept_name |
+---------+-----------+
|      10 | IT        |
|      20 | HR        |
|      30 | Sales     |
|      40 | Finance   |
+---------+-----------+
```

**▶️ Example**

```sql
CREATE VIEW v_dept_edit AS SELECT dept_id, dept_name FROM dept;
INSERT INTO v_dept_edit VALUES (50,'Legal');
UPDATE v_dept_edit SET dept_name = 'Legal & Compliance' WHERE dept_id = 50;
SELECT * FROM dept ORDER BY dept_id;
DELETE FROM v_dept_edit WHERE dept_id = 50;
CREATE VIEW v_dept_cnt AS SELECT dept_id, COUNT(*) AS n FROM emp GROUP BY dept_id;
UPDATE v_dept_cnt SET n = 0 WHERE dept_id = 10;
SELECT TABLE_NAME, IS_UPDATABLE FROM information_schema.VIEWS WHERE TABLE_SCHEMA='fn' ORDER BY 1;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+---------+--------------------+
| dept_id | dept_name          |
+---------+--------------------+
|      10 | IT                 |
|      20 | HR                 |
|      30 | Sales              |
|      40 | Finance            |
|      50 | Legal & Compliance |
+---------+--------------------+
+-------------+--------------+
| TABLE_NAME  | IS_UPDATABLE |
+-------------+--------------+
| v_dept_cnt  | NO           |
| v_dept_edit | YES          |
+-------------+--------------+
ERROR 1288 (HY000) at line 7: The target table v_dept_cnt of the UPDATE is not updatable
```

> ⚠️ This example contains statements that **fail on purpose**; the `ERROR …` lines in the output are real server messages and are part of the lesson.


<a id="t152"></a>
### 152. WITH CHECK OPTION

**Group:** MySQL Views › Managing views in MySQL

**📖 Description**

- WITH CHECK OPTION prevents INSERT/UPDATE through an updatable view from creating rows that the view itself would not return.
- Without it you can insert a row that immediately 'disappears' from the view or update a row out of the view's WHERE condition.
- With it MySQL rejects such changes with error 1369 ('CHECK OPTION failed').
- Only applies to views with a WHERE clause on updatable views.
- It checks the view's own condition and (depending on LOCAL or CASCADED) the conditions of underlying views.
- Use it to give users a safe, restricted window on a table.
- Rows already in the table are not re-validated.

**🧩 Syntax**

```sql
CREATE VIEW v AS SELECT ... WHERE cond WITH CHECK OPTION;
```

**📥 Existing Output – Before**

Table data / query result before the example:

```sql
SELECT * FROM emp WHERE dept_id = 10;
```

```text
+--------+-------+---------+----------+------------+------------+----------------+-------+
| emp_id | name  | dept_id | salary   | hire_date  | manager_id | email          | bonus |
+--------+-------+---------+----------+------------+------------+----------------+-------+
|      1 | Alice |      10 | 90000.50 | 2020-01-15 |       NULL | alice@corp.com |  5000 |
|      2 | Bob   |      10 | 75000.00 | 2021-03-10 |          1 | bob@corp.com   |  NULL |
+--------+-------+---------+----------+------------+------------+----------------+-------+
```

**▶️ Example**

```sql
CREATE VIEW v_it AS SELECT emp_id, name, dept_id, salary FROM emp WHERE dept_id = 10;
INSERT INTO v_it VALUES (20, 'Ghost', 30, 1000);
SELECT COUNT(*) AS ghost_rows_in_emp, (SELECT COUNT(*) FROM v_it WHERE emp_id=20) AS visible_in_view FROM emp WHERE emp_id = 20;
DELETE FROM emp WHERE emp_id = 20;
CREATE OR REPLACE VIEW v_it AS SELECT emp_id, name, dept_id, salary FROM emp WHERE dept_id = 10 WITH CHECK OPTION;
INSERT INTO v_it VALUES (21, 'Ghost2', 30, 1000);
INSERT INTO v_it VALUES (22, 'Insider', 10, 1000);
UPDATE v_it SET dept_id = 30 WHERE emp_id = 2;
SELECT emp_id, name, dept_id FROM emp WHERE emp_id IN (2,21,22);
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+-------------------+-----------------+
| ghost_rows_in_emp | visible_in_view |
+-------------------+-----------------+
|                 1 |               0 |
+-------------------+-----------------+
+--------+---------+---------+
| emp_id | name    | dept_id |
+--------+---------+---------+
|      2 | Bob     |      10 |
|     22 | Insider |      10 |
+--------+---------+---------+
ERROR 1369 (HY000) at line 6: CHECK OPTION failed 'fn.v_it'
ERROR 1369 (HY000) at line 8: CHECK OPTION failed 'fn.v_it'
```

> ⚠️ This example contains statements that **fail on purpose**; the `ERROR …` lines in the output are real server messages and are part of the lesson.


<a id="t153"></a>
### 153. LOCAL & CASCADED and WITH CHECK OPTION

**Group:** MySQL Views › Managing views in MySQL

**📖 Description**

- When a view is defined on top of another view, WITH CHECK OPTION can be LOCAL or CASCADED (default).
- WITH LOCAL CHECK OPTION: only the current view's WHERE condition is checked (plus underlying views that themselves have a check option).
- WITH CASCADED CHECK OPTION: the condition of this view AND all underlying views is checked, whether or not they have the option.
- Hence CASCADED is stricter; LOCAL is more permissive.
- Both only apply to updatable views.
- Typical layered design: v_base (status='active') → v_sub (dept=10).
- Test inserts that satisfy one condition but not the other to understand the difference.

**🧩 Syntax**

```sql
CREATE VIEW v2 AS SELECT * FROM v1 WHERE cond WITH LOCAL CHECK OPTION;
CREATE VIEW v3 AS SELECT * FROM v1 WHERE cond WITH CASCADED CHECK OPTION;
```

**📥 Existing Output – Before**

Table data / query result before the example:

```sql
SELECT emp_id, name, dept_id, salary FROM emp ORDER BY emp_id;
```

```text
+--------+-------+---------+----------+
| emp_id | name  | dept_id | salary   |
+--------+-------+---------+----------+
|      1 | Alice |      10 | 90000.50 |
|      2 | Bob   |      10 | 75000.00 |
|      3 | Carol |      20 | 60000.75 |
|      4 | David |      20 | 60000.75 |
|      5 | Eve   |      30 | 50000.00 |
|      6 | Frank |      30 | 45000.25 |
|      7 | Grace |    NULL | 55000.00 |
+--------+-------+---------+----------+
```

**▶️ Example**

```sql
CREATE VIEW v_hi AS SELECT emp_id, name, dept_id, salary FROM emp WHERE salary > 50000;
CREATE VIEW v_hi_it_local AS SELECT * FROM v_hi WHERE dept_id = 10 WITH LOCAL CHECK OPTION;
CREATE VIEW v_hi_it_casc AS SELECT * FROM v_hi WHERE dept_id = 10 WITH CASCADED CHECK OPTION;
INSERT INTO v_hi_it_local VALUES (30, 'LocalOK', 10, 100);
INSERT INTO v_hi_it_casc VALUES (31, 'CascBad', 10, 100);
INSERT INTO v_hi_it_casc VALUES (32, 'CascOK', 10, 70000);
SELECT emp_id, name, dept_id, salary FROM emp WHERE emp_id >= 30 ORDER BY emp_id;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+--------+---------+---------+----------+
| emp_id | name    | dept_id | salary   |
+--------+---------+---------+----------+
|     30 | LocalOK |      10 |   100.00 |
|     32 | CascOK  |      10 | 70000.00 |
+--------+---------+---------+----------+
ERROR 1369 (HY000) at line 5: CHECK OPTION failed 'fn.v_hi_it_casc'
```

> ⚠️ This example contains statements that **fail on purpose**; the `ERROR …` lines in the output are real server messages and are part of the lesson.


<a id="t154"></a>
### 154. Show views

**Group:** MySQL Views › Managing views in MySQL

**📖 Description**

- List views with SHOW FULL TABLES WHERE Table_type = 'VIEW' (or SHOW TABLE STATUS WHERE Comment='VIEW').
- information_schema.VIEWS gives VIEW_DEFINITION, CHECK_OPTION, IS_UPDATABLE, DEFINER and SECURITY_TYPE.
- information_schema.TABLES with TABLE_TYPE='VIEW' also lists them.
- Views appear in SHOW TABLES together with base tables.
- Use a naming convention such as v_ or vw_ to tell them apart.
- SHOW CREATE VIEW prints the DDL.
- Check for views before dropping or altering base tables.

**🧩 Syntax**

```sql
SHOW FULL TABLES [FROM db] WHERE Table_type = 'VIEW';
SELECT * FROM information_schema.VIEWS WHERE TABLE_SCHEMA = 'db';
```

**📥 Existing Output – Before**

Table data / query result before the example:

```sql
SELECT 1;
```

```text
+---+
| 1 |
+---+
| 1 |
+---+
```

**▶️ Example**

```sql
CREATE VIEW v_a AS SELECT emp_id, name FROM emp WHERE dept_id = 10 WITH CHECK OPTION;
CREATE VIEW v_b AS SELECT dept_id, COUNT(*) AS n FROM emp GROUP BY dept_id;
SHOW FULL TABLES WHERE Table_type = 'VIEW';
SELECT TABLE_NAME, IS_UPDATABLE, CHECK_OPTION, SECURITY_TYPE FROM information_schema.VIEWS WHERE TABLE_SCHEMA = 'fn' ORDER BY TABLE_NAME;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+--------------+------------+
| Tables_in_fn | Table_type |
+--------------+------------+
| v_a          | VIEW       |
| v_b          | VIEW       |
+--------------+------------+
+------------+--------------+--------------+---------------+
| TABLE_NAME | IS_UPDATABLE | CHECK_OPTION | SECURITY_TYPE |
+------------+--------------+--------------+---------------+
| v_a        | YES          | CASCADED     | DEFINER       |
| v_b        | NO           | NONE         | DEFINER       |
+------------+--------------+--------------+---------------+
```


<a id="t155"></a>
### 155. Show create view

**Group:** MySQL Views › Managing views in MySQL

**📖 Description**

- SHOW CREATE VIEW view_name displays the exact statement MySQL stored, with expanded column names and fully qualified tables.
- Output columns: View, Create View, character_set_client, collation_connection.
- It shows the DEFINER and SQL SECURITY, ALGORITHM and CHECK OPTION settings.
- Use it to script/migrate views or to check how MySQL rewrote your definition.
- mysqldump uses the same information.
- Format with \\G for readability.
- Requires SHOW VIEW and SELECT privileges.

**🧩 Syntax**

```sql
SHOW CREATE VIEW view_name;
```

**📥 Existing Output – Before**

Table data / query result before the example:

```sql
SELECT 1;
```

```text
+---+
| 1 |
+---+
| 1 |
+---+
```

**▶️ Example**

```sql
CREATE VIEW v_sc AS SELECT e.name, d.dept_name FROM emp e JOIN dept d USING (dept_id) WHERE e.salary > 55000 WITH CASCADED CHECK OPTION;
SHOW CREATE VIEW v_sc\G
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
*************************** 1. row ***************************
                View: v_sc
         Create View: CREATE ALGORITHM=UNDEFINED DEFINER=`root`@`localhost` SQL SECURITY DEFINER VIEW `v_sc` AS select `e`.`name` AS `name`,`d`.`dept_name` AS `dept_name` from (`emp` `e` join `dept` `d` on((`e`.`dept_id` = `d`.`dept_id`))) where (`e`.`salary` > 55000) WITH CASCADED CHECK OPTION
character_set_client: utf8mb4
collation_connection: utf8mb4_0900_ai_ci
```


<a id="t156"></a>
### 156. Rename views

**Group:** MySQL Views › Managing views in MySQL

**📖 Description**

- RENAME TABLE old_view TO new_view renames a view (views and tables share the same name space).
- It can also move the view to another database in the same statement; ALTER VIEW cannot rename.
- Objects that depend on the old name (other views, routines, triggers) are not updated automatically and will break.
- Permissions granted on the view are kept.
- Alternative: create the new view with CREATE VIEW new AS SELECT \* FROM old and drop the old one.
- Atomic swap of two views in one RENAME TABLE statement is possible.
- Use SHOW CREATE VIEW afterwards to verify.

**🧩 Syntax**

```sql
RENAME TABLE old_view TO new_view;
```

**📥 Existing Output – Before**

Table data / query result before the example:

```sql
SELECT 1;
```

```text
+---+
| 1 |
+---+
| 1 |
+---+
```

**▶️ Example**

```sql
CREATE VIEW v_old AS SELECT emp_id, name FROM emp;
RENAME TABLE v_old TO v_new;
SELECT COUNT(*) AS rows_via_new_name FROM v_new;
SELECT COUNT(*) FROM v_old;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+-------------------+
| rows_via_new_name |
+-------------------+
|                 7 |
+-------------------+
ERROR 1146 (42S02) at line 4: Table 'fn.v_old' doesn't exist
```

> ⚠️ This example contains statements that **fail on purpose**; the `ERROR …` lines in the output are real server messages and are part of the lesson.


<a id="t157"></a>
### 157. Drop views

**Group:** MySQL Views › Managing views in MySQL

**📖 Description**

- DROP VIEW [IF EXISTS] v1 [, v2 …] removes view definitions; the base tables and data are untouched.
- IF EXISTS avoids an error for missing views.
- Multiple views may be dropped in one statement.
- Views that depend on the dropped view become invalid and fail when queried.
- DDL: cannot be rolled back.
- Needs the DROP privilege.
- ALTER VIEW or CREATE OR REPLACE VIEW changes a view without dropping it.

**🧩 Syntax**

```sql
DROP VIEW [IF EXISTS] view_name [, view_name2];
```

**📥 Existing Output – Before**

Table data / query result before the example:

```sql
SELECT 1;
```

```text
+---+
| 1 |
+---+
| 1 |
+---+
```

**▶️ Example**

```sql
CREATE VIEW v_tmp1 AS SELECT 1 AS a;
CREATE VIEW v_tmp2 AS SELECT 2 AS a;
DROP VIEW v_tmp1;
DROP VIEW IF EXISTS v_tmp2, v_never_existed;
SHOW WARNINGS;
SHOW FULL TABLES WHERE Table_type='VIEW';
DROP VIEW v_never_existed;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+-------+------+------------------------------------+
| Level | Code | Message                            |
+-------+------+------------------------------------+
| Note  | 1051 | Unknown table 'fn.v_never_existed' |
+-------+------+------------------------------------+
ERROR 1051 (42S02) at line 7: Unknown table 'fn.v_never_existed'
```

> ⚠️ This example contains statements that **fail on purpose**; the `ERROR …` lines in the output are real server messages and are part of the lesson.


## 8. MySQL Index


#### Section 1. Creating and managing MySQL indexes


<a id="t158"></a>
### 158. Creating indexes

**Group:** MySQL Index › Section 1. Creating and managing MySQL indexes

**📖 Description**

- An index is a sorted data structure (B-tree in InnoDB) that lets MySQL find rows without scanning the whole table.
- Create with CREATE INDEX name ON table (columns) or ALTER TABLE … ADD INDEX; PRIMARY KEY and UNIQUE constraints create indexes automatically, and InnoDB indexes foreign key columns.
- Good candidates: columns in WHERE, JOIN, ORDER BY and GROUP BY of frequent queries; high selectivity columns.
- Costs: extra disk, slower INSERT/UPDATE/DELETE because every index must be maintained.
- Verify usage with EXPLAIN: type (ALL = full scan, ref/range/const = index), key, rows.
- Index names must be unique per table; choose idx_&lt;table&gt;_&lt;cols&gt;.
- Online DDL: CREATE INDEX is mostly non-blocking (ALGORITHM=INPLACE, LOCK=NONE).

**🧩 Syntax**

```sql
CREATE [UNIQUE|FULLTEXT|SPATIAL] INDEX idx_name ON table (col1 [(len)] [ASC|DESC], ...);
ALTER TABLE t ADD INDEX idx_name (col);
```

**📥 Existing Output – Before**

> Table ix with 2,000 rows and no index on city.

**▶️ Example**

```sql
CREATE TABLE ix (id INT AUTO_INCREMENT PRIMARY KEY, email VARCHAR(40), city VARCHAR(20), age INT, created DATE, bio TEXT);
SET SESSION cte_max_recursion_depth = 5000;
INSERT INTO ix (email, city, age, created) SELECT CONCAT('user', n, '@mail.com'), ELT(1+n%4,'Pune','Mumbai','Delhi','Goa'), 20+n%40, DATE_ADD('2023-01-01', INTERVAL n DAY) FROM (WITH RECURSIVE s AS (SELECT 1 AS n UNION ALL SELECT n+1 FROM s WHERE n<2000) SELECT n FROM s) q;
EXPLAIN SELECT * FROM ix WHERE email = 'user77@mail.com';
CREATE INDEX idx_ix_email ON ix (email);
EXPLAIN SELECT * FROM ix WHERE email = 'user77@mail.com';
SELECT * FROM ix WHERE email = 'user77@mail.com';
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+----+-------------+-------+------------+------+---------------+------+---------+------+------+----------+-------------+
| id | select_type | table | partitions | type | possible_keys | key  | key_len | ref  | rows | filtered | Extra       |
+----+-------------+-------+------------+------+---------------+------+---------+------+------+----------+-------------+
|  1 | SIMPLE      | ix    | NULL       | ALL  | NULL          | NULL | NULL    | NULL | 2000 |    10.00 | Using where |
+----+-------------+-------+------------+------+---------------+------+---------+------+------+----------+-------------+
+----+-------------+-------+------------+------+---------------+--------------+---------+-------+------+----------+-------+
| id | select_type | table | partitions | type | possible_keys | key          | key_len | ref   | rows | filtered | Extra |
+----+-------------+-------+------------+------+---------------+--------------+---------+-------+------+----------+-------+
|  1 | SIMPLE      | ix    | NULL       | ref  | idx_ix_email  | idx_ix_email | 163     | const |    1 |   100.00 | NULL  |
+----+-------------+-------+------------+------+---------------+--------------+---------+-------+------+----------+-------+
+----+-----------------+--------+------+------------+------+
| id | email           | city   | age  | created    | bio  |
+----+-----------------+--------+------+------------+------+
| 77 | user77@mail.com | Mumbai |   57 | 2023-03-19 | NULL |
+----+-----------------+--------+------+------------+------+
```


<a id="t159"></a>
### 159. Removing indexes

**Group:** MySQL Index › Section 1. Creating and managing MySQL indexes

**📖 Description**

- DROP INDEX name ON table or ALTER TABLE t DROP INDEX name removes an index.
- Primary key is removed with ALTER TABLE t DROP PRIMARY KEY.
- Drop unused or duplicate indexes to speed up writes and save space; find them with sys.schema_unused_indexes and sys.schema_redundant_indexes.
- You cannot drop an index required by a foreign key until another usable index exists.
- Before dropping in production, make it INVISIBLE first to test the effect safely.
- Dropping is quick but queries that relied on it may slow down immediately.
- Several indexes can be dropped in one ALTER TABLE.

**🧩 Syntax**

```sql
DROP INDEX idx_name ON table;
ALTER TABLE t DROP INDEX idx_name, DROP INDEX idx2;
```

**📥 Existing Output – Before**

Table data / query result before the example:

```sql
SELECT 1;
```

```text
+---+
| 1 |
+---+
| 1 |
+---+
```

**▶️ Example**

```sql
CREATE TABLE dx (id INT PRIMARY KEY, a INT, b INT, INDEX idx_a (a), INDEX idx_b (b));
SHOW INDEX FROM dx;
DROP INDEX idx_a ON dx;
ALTER TABLE dx DROP INDEX idx_b;
SELECT INDEX_NAME FROM information_schema.STATISTICS WHERE TABLE_SCHEMA='fn' AND TABLE_NAME='dx';
DROP INDEX idx_a ON dx;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+-------+------------+----------+--------------+-------------+-----------+-------------+----------+--------+------+------------+---------+---------------+---------+------------+
| Table | Non_unique | Key_name | Seq_in_index | Column_name | Collation | Cardinality | Sub_part | Packed | Null | Index_type | Comment | Index_comment | Visible | Expression |
+-------+------------+----------+--------------+-------------+-----------+-------------+----------+--------+------+------------+---------+---------------+---------+------------+
| dx    |          0 | PRIMARY  |            1 | id          | A         |           0 |     NULL |   NULL |      | BTREE      |         |               | YES     | NULL       |
| dx    |          1 | idx_a    |            1 | a           | A         |           0 |     NULL |   NULL | YES  | BTREE      |         |               | YES     | NULL       |
| dx    |          1 | idx_b    |            1 | b           | A         |           0 |     NULL |   NULL | YES  | BTREE      |         |               | YES     | NULL       |
+-------+------------+----------+--------------+-------------+-----------+-------------+----------+--------+------+------------+---------+---------------+---------+------------+
+------------+
| INDEX_NAME |
+------------+
| PRIMARY    |
+------------+
ERROR 1091 (42000) at line 6: Can't DROP 'idx_a'; check that column/key exists
```

> ⚠️ This example contains statements that **fail on purpose**; the `ERROR …` lines in the output are real server messages and are part of the lesson.


<a id="t160"></a>
### 160. Listing table indexes

**Group:** MySQL Index › Section 1. Creating and managing MySQL indexes

**📖 Description**

- SHOW INDEX FROM table (or SHOW KEYS) lists every index with its columns, uniqueness, cardinality, type and visibility.
- Important columns: Key_name, Seq_in_index, Column_name, Non_unique (0 = unique), Cardinality (estimate of distinct values), Index_type, Visible.
- information_schema.STATISTICS returns the same data as a queryable view.
- SHOW CREATE TABLE displays them as part of the DDL.
- Check cardinality after large changes with ANALYZE TABLE.
- sys.schema_index_statistics shows usage counters.
- Use it to review duplicate or unused indexes.

**🧩 Syntax**

```sql
SHOW {INDEX|INDEXES|KEYS} FROM table [FROM db];
SELECT * FROM information_schema.STATISTICS WHERE TABLE_NAME = 't';
```

**📥 Existing Output – Before**

Table data / query result before the example:

```sql
SELECT 1;
```

```text
+---+
| 1 |
+---+
| 1 |
+---+
```

**▶️ Example**

```sql
CREATE TABLE li (id INT AUTO_INCREMENT PRIMARY KEY, email VARCHAR(30), city VARCHAR(20), age INT, UNIQUE KEY uq_email (email), INDEX idx_city_age (city, age));
INSERT INTO li (email, city, age) VALUES ('a','Pune',20),('b','Pune',30),('c','Goa',20);
ANALYZE TABLE li;
SHOW INDEX FROM li;
SELECT INDEX_NAME, SEQ_IN_INDEX, COLUMN_NAME, NON_UNIQUE FROM information_schema.STATISTICS WHERE TABLE_SCHEMA='fn' AND TABLE_NAME='li' ORDER BY INDEX_NAME, SEQ_IN_INDEX;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+-------+---------+----------+----------+
| Table | Op      | Msg_type | Msg_text |
+-------+---------+----------+----------+
| fn.li | analyze | status   | OK       |
+-------+---------+----------+----------+
+-------+------------+--------------+--------------+-------------+-----------+-------------+----------+--------+------+------------+---------+---------------+---------+------------+
| Table | Non_unique | Key_name     | Seq_in_index | Column_name | Collation | Cardinality | Sub_part | Packed | Null | Index_type | Comment | Index_comment | Visible | Expression |
+-------+------------+--------------+--------------+-------------+-----------+-------------+----------+--------+------+------------+---------+---------------+---------+------------+
| li    |          0 | PRIMARY      |            1 | id          | A         |           3 |     NULL |   NULL |      | BTREE      |         |               | YES     | NULL       |
| li    |          0 | uq_email     |            1 | email       | A         |           3 |     NULL |   NULL | YES  | BTREE      |         |               | YES     | NULL       |
| li    |          1 | idx_city_age |            1 | city        | A         |           2 |     NULL |   NULL | YES  | BTREE      |         |               | YES     | NULL       |
| li    |          1 | idx_city_age |            2 | age         | A         |           3 |     NULL |   NULL | YES  | BTREE      |         |               | YES     | NULL       |
+-------+------------+--------------+--------------+-------------+-----------+-------------+----------+--------+------+------------+---------+---------------+---------+------------+
+--------------+--------------+-------------+------------+
| INDEX_NAME   | SEQ_IN_INDEX | COLUMN_NAME | NON_UNIQUE |
+--------------+--------------+-------------+------------+
| idx_city_age |            1 | city        |          1 |
| idx_city_age |            2 | age         |          1 |
| PRIMARY      |            1 | id          |          0 |
| uq_email     |            1 | email       |          0 |
+--------------+--------------+-------------+------------+
```


#### Section 2. MySQL index types


<a id="t161"></a>
### 161. Unique indexes

**Group:** MySQL Index › Section 2. MySQL index types

**📖 Description**

- A UNIQUE index forbids two rows from having the same indexed value(s) and is also used for fast lookup.
- Create with CREATE UNIQUE INDEX, ALTER TABLE … ADD UNIQUE, or a UNIQUE constraint in CREATE TABLE.
- NULLs are allowed and several NULLs do not conflict.
- Composite unique indexes enforce uniqueness of the combination.
- Duplicate inserts fail with error 1062; use INSERT IGNORE or ON DUPLICATE KEY UPDATE.
- Case sensitivity follows the column collation.
- Adding a unique index to a table that already has duplicates fails – find them with GROUP BY / HAVING first.

**🧩 Syntax**

```sql
CREATE UNIQUE INDEX idx_name ON t (col1 [, col2]);
```

**📥 Existing Output – Before**

Table data / query result before the example:

```sql
SELECT 1;
```

```text
+---+
| 1 |
+---+
| 1 |
+---+
```

**▶️ Example**

```sql
CREATE TABLE ui (id INT PRIMARY KEY, email VARCHAR(30), org INT, code VARCHAR(5));
CREATE UNIQUE INDEX uq_ui_email ON ui (email);
CREATE UNIQUE INDEX uq_ui_org_code ON ui (org, code);
INSERT INTO ui VALUES (1,'a@x',1,'A'),(2,NULL,1,'B'),(3,NULL,2,'A');
INSERT INTO ui VALUES (4,'a@x',2,'Z');
INSERT INTO ui VALUES (5,'b@x',1,'A');
SELECT * FROM ui;
EXPLAIN SELECT * FROM ui WHERE email = 'a@x';
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+----+-------+------+------+
| id | email | org  | code |
+----+-------+------+------+
|  1 | a@x   |    1 | A    |
|  2 | NULL  |    1 | B    |
|  3 | NULL  |    2 | A    |
+----+-------+------+------+
+----+-------------+-------+------------+-------+---------------+-------------+---------+-------+------+----------+-------+
| id | select_type | table | partitions | type  | possible_keys | key         | key_len | ref   | rows | filtered | Extra |
+----+-------------+-------+------------+-------+---------------+-------------+---------+-------+------+----------+-------+
|  1 | SIMPLE      | ui    | NULL       | const | uq_ui_email   | uq_ui_email | 123     | const |    1 |   100.00 | NULL  |
+----+-------------+-------+------------+-------+---------------+-------------+---------+-------+------+----------+-------+
ERROR 1062 (23000) at line 5: Duplicate entry 'a@x' for key 'ui.uq_ui_email'
ERROR 1062 (23000) at line 6: Duplicate entry '1-A' for key 'ui.uq_ui_org_code'
```

> ⚠️ This example contains statements that **fail on purpose**; the `ERROR …` lines in the output are real server messages and are part of the lesson.


<a id="t162"></a>
### 162. Prefix indexes

**Group:** MySQL Index › Section 2. MySQL index types

**📖 Description**

- A prefix index indexes only the first N characters (or bytes for binary) of a string column: INDEX (col(N)).
- Required for TEXT/BLOB columns and useful for long VARCHARs to keep the index small (InnoDB key limit is 3072 bytes per index).
- Choose N so that selectivity is almost as good as the full column: compare COUNT(DISTINCT LEFT(col,N)) / COUNT(\*) to COUNT(DISTINCT col) / COUNT(\*).
- A prefix index cannot be used for covering queries or for ORDER BY on the full value.
- Too short a prefix gives many matches and loses benefit.
- Works for equality and LIKE 'abc%' searches.
- Prefix lengths are in characters for text types (e.g. utf8mb4).

**🧩 Syntax**

```sql
CREATE INDEX idx_name ON t (col(N));
ALTER TABLE t ADD INDEX idx_name (col(N));
```

**📥 Existing Output – Before**

> Table ix with email values like user123@mail.com.

**▶️ Example**

```sql
CREATE TABLE ix (id INT AUTO_INCREMENT PRIMARY KEY, email VARCHAR(40), bio TEXT);
SET SESSION cte_max_recursion_depth = 5000;
INSERT INTO ix (email) SELECT CONCAT('user', n, '@mail.com') FROM (WITH RECURSIVE s AS (SELECT 1 AS n UNION ALL SELECT n+1 FROM s WHERE n<2000) SELECT n FROM s) q;
SELECT COUNT(DISTINCT email)/COUNT(*) AS full_selectivity, COUNT(DISTINCT LEFT(email,4))/COUNT(*) AS prefix4, COUNT(DISTINCT LEFT(email,8))/COUNT(*) AS prefix8, COUNT(DISTINCT LEFT(email,12))/COUNT(*) AS prefix12 FROM ix;
CREATE INDEX idx_email_prefix ON ix (email(12));
CREATE INDEX idx_bio_prefix ON ix (bio(20));
SELECT INDEX_NAME, COLUMN_NAME, SUB_PART FROM information_schema.STATISTICS WHERE TABLE_SCHEMA='fn' AND TABLE_NAME='ix' AND INDEX_NAME LIKE 'idx%';
EXPLAIN SELECT id FROM ix WHERE email = 'user77@mail.com';
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+------------------+---------+---------+----------+
| full_selectivity | prefix4 | prefix8 | prefix12 |
+------------------+---------+---------+----------+
|           1.0000 |  0.0005 |  1.0000 |   1.0000 |
+------------------+---------+---------+----------+
+------------------+-------------+----------+
| INDEX_NAME       | COLUMN_NAME | SUB_PART |
+------------------+-------------+----------+
| idx_bio_prefix   | bio         |       20 |
| idx_email_prefix | email       |       12 |
+------------------+-------------+----------+
+----+-------------+-------+------------+------+------------------+------------------+---------+-------+------+----------+-------------+
| id | select_type | table | partitions | type | possible_keys    | key              | key_len | ref   | rows | filtered | Extra       |
+----+-------------+-------+------------+------+------------------+------------------+---------+-------+------+----------+-------------+
|  1 | SIMPLE      | ix    | NULL       | ref  | idx_email_prefix | idx_email_prefix | 51      | const |    1 |   100.00 | Using where |
+----+-------------+-------+------------+------+------------------+------------------+---------+-------+------+----------+-------------+
```


<a id="t163"></a>
### 163. Invisible indexes

**Group:** MySQL Index › Section 2. MySQL index types

**📖 Description**

- An invisible index is maintained by MySQL but ignored by the optimizer (MySQL 8.0+).
- Create with INVISIBLE or toggle with ALTER TABLE t ALTER INDEX idx INVISIBLE
- VISIBLE.
- It lets you test the effect of dropping an index without actually dropping it – if queries slow down, make it visible again instantly (no rebuild).
- PRIMARY KEY cannot be invisible.
- The session setting optimizer_switch='use_invisible_indexes=on' lets you still use it for tests.
- SHOW INDEX and information_schema.STATISTICS have a Visible/IS_VISIBLE column.
- An invisible UNIQUE index still enforces uniqueness.

**🧩 Syntax**

```sql
CREATE INDEX idx ON t (col) INVISIBLE;
ALTER TABLE t ALTER INDEX idx {VISIBLE|INVISIBLE};
```

**📥 Existing Output – Before**

> Table ix with an index on city.

**▶️ Example**

```sql
CREATE TABLE ix (id INT AUTO_INCREMENT PRIMARY KEY, city VARCHAR(20), age INT, INDEX idx_city (city));
SET SESSION cte_max_recursion_depth = 5000;
INSERT INTO ix (city, age) SELECT ELT(1+n%4,'Pune','Mumbai','Delhi','Goa'), n%50 FROM (WITH RECURSIVE s AS (SELECT 1 AS n UNION ALL SELECT n+1 FROM s WHERE n<2000) SELECT n FROM s) q;
ANALYZE TABLE ix;
EXPLAIN SELECT id FROM ix WHERE city = 'Goa';
ALTER TABLE ix ALTER INDEX idx_city INVISIBLE;
SELECT INDEX_NAME, IS_VISIBLE FROM information_schema.STATISTICS WHERE TABLE_SCHEMA='fn' AND TABLE_NAME='ix' AND INDEX_NAME='idx_city';
EXPLAIN SELECT id FROM ix WHERE city = 'Goa';
ALTER TABLE ix ALTER INDEX idx_city VISIBLE;
EXPLAIN SELECT id FROM ix WHERE city = 'Goa';
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+-------+---------+----------+----------+
| Table | Op      | Msg_type | Msg_text |
+-------+---------+----------+----------+
| fn.ix | analyze | status   | OK       |
+-------+---------+----------+----------+
+----+-------------+-------+------------+------+---------------+----------+---------+-------+------+----------+-------------+
| id | select_type | table | partitions | type | possible_keys | key      | key_len | ref   | rows | filtered | Extra       |
+----+-------------+-------+------------+------+---------------+----------+---------+-------+------+----------+-------------+
|  1 | SIMPLE      | ix    | NULL       | ref  | idx_city      | idx_city | 83      | const |  500 |   100.00 | Using index |
+----+-------------+-------+------------+------+---------------+----------+---------+-------+------+----------+-------------+
+------------+------------+
| INDEX_NAME | IS_VISIBLE |
+------------+------------+
| idx_city   | NO         |
+------------+------------+
+----+-------------+-------+------------+------+---------------+------+---------+------+------+----------+-------------+
| id | select_type | table | partitions | type | possible_keys | key  | key_len | ref  | rows | filtered | Extra       |
+----+-------------+-------+------------+------+---------------+------+---------+------+------+----------+-------------+
|  1 | SIMPLE      | ix    | NULL       | ALL  | NULL          | NULL | NULL    | NULL | 2000 |    25.00 | Using where |
+----+-------------+-------+------------+------+---------------+------+---------+------+------+----------+-------------+
+----+-------------+-------+------------+------+---------------+----------+---------+-------+------+----------+-------------+
| id | select_type | table | partitions | type | possible_keys | key      | key_len | ref   | rows | filtered | Extra       |
+----+-------------+-------+------------+------+---------------+----------+---------+-------+------+----------+-------------+
|  1 | SIMPLE      | ix    | NULL       | ref  | idx_city      | idx_city | 83      | const |  500 |   100.00 | Using index |
+----+-------------+-------+------------+------+---------------+----------+---------+-------+------+----------+-------------+
```


<a id="t164"></a>
### 164. Descending indexes

**Group:** MySQL Index › Section 2. MySQL index types

**📖 Description**

- Since MySQL 8.0 an index column can be declared DESC and is stored in descending order; before 8.0 the DESC keyword was parsed but ignored.
- It speeds up queries whose ORDER BY mixes directions, e.g. ORDER BY a ASC, b DESC, which an ascending-only index could not serve without a filesort.
- A pure ORDER BY col DESC on a normal ascending index already works because MySQL can scan it backwards.
- Create: CREATE INDEX idx ON t (a ASC, b DESC).
- Check Collation column in SHOW INDEX (A = ascending, D = descending).
- Use EXPLAIN: 'Using filesort' in Extra means sorting was needed.
- Mixed-direction indexes are bigger benefits for pagination queries.

**🧩 Syntax**

```sql
CREATE INDEX idx ON t (col1 ASC, col2 DESC);
```

**📥 Existing Output – Before**

> Table ix 2,000 rows.

**▶️ Example**

```sql
CREATE TABLE ix (id INT AUTO_INCREMENT PRIMARY KEY, city VARCHAR(20), age INT);
SET SESSION cte_max_recursion_depth = 5000;
INSERT INTO ix (city, age) SELECT ELT(1+n%4,'Pune','Mumbai','Delhi','Goa'), n%50 FROM (WITH RECURSIVE s AS (SELECT 1 AS n UNION ALL SELECT n+1 FROM s WHERE n<2000) SELECT n FROM s) q;
CREATE INDEX idx_asc ON ix (city, age);
EXPLAIN SELECT id FROM ix ORDER BY city ASC, age DESC LIMIT 5;
DROP INDEX idx_asc ON ix;
CREATE INDEX idx_mixed ON ix (city ASC, age DESC);
EXPLAIN SELECT id FROM ix ORDER BY city ASC, age DESC LIMIT 5;
SELECT INDEX_NAME, COLUMN_NAME, COLLATION FROM information_schema.STATISTICS WHERE TABLE_SCHEMA='fn' AND TABLE_NAME='ix' AND INDEX_NAME='idx_mixed';
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+----+-------------+-------+------------+-------+---------------+---------+---------+------+------+----------+-----------------------------+
| id | select_type | table | partitions | type  | possible_keys | key     | key_len | ref  | rows | filtered | Extra                       |
+----+-------------+-------+------------+-------+---------------+---------+---------+------+------+----------+-----------------------------+
|  1 | SIMPLE      | ix    | NULL       | index | NULL          | idx_asc | 88      | NULL | 2000 |   100.00 | Using index; Using filesort |
+----+-------------+-------+------------+-------+---------------+---------+---------+------+------+----------+-----------------------------+
+----+-------------+-------+------------+-------+---------------+-----------+---------+------+------+----------+-------------+
| id | select_type | table | partitions | type  | possible_keys | key       | key_len | ref  | rows | filtered | Extra       |
+----+-------------+-------+------------+-------+---------------+-----------+---------+------+------+----------+-------------+
|  1 | SIMPLE      | ix    | NULL       | index | NULL          | idx_mixed | 88      | NULL |    5 |   100.00 | Using index |
+----+-------------+-------+------------+-------+---------------+-----------+---------+------+------+----------+-------------+
+------------+-------------+-----------+
| INDEX_NAME | COLUMN_NAME | COLLATION |
+------------+-------------+-----------+
| idx_mixed  | city        | A         |
| idx_mixed  | age         | D         |
+------------+-------------+-----------+
```


<a id="t165"></a>
### 165. Composite indexes

**Group:** MySQL Index › Section 2. MySQL index types

**📖 Description**

- A composite (multi-column) index covers several columns in a defined order: INDEX (a, b, c).
- Leftmost-prefix rule: it helps queries filtering on a, on a and b, or on a, b and c – but normally not on b or c alone (MySQL 8.0.13+ can sometimes apply an 'index skip scan' when the leading column has few distinct values – visible in the third EXPLAIN below).
- Put equality columns first, then range columns; the column after a range condition cannot use the index for filtering.
- It can make a query covering (all needed columns are inside the index – EXPLAIN shows 'Using index') and avoid table access.
- Order columns by selectivity and by the queries you really run.
- One composite index usually replaces several single-column ones.
- Wide indexes use more memory and slow writes.

**🧩 Syntax**

```sql
CREATE INDEX idx ON t (col_a, col_b, col_c);
```

**📥 Existing Output – Before**

> Table ix 2,000 rows; no index.

**▶️ Example**

```sql
CREATE TABLE ix (id INT AUTO_INCREMENT PRIMARY KEY, city VARCHAR(20), age INT, created DATE);
SET SESSION cte_max_recursion_depth = 5000;
INSERT INTO ix (city, age, created) SELECT ELT(1+n%4,'Pune','Mumbai','Delhi','Goa'), 20+n%40, DATE_ADD('2023-01-01', INTERVAL n DAY) FROM (WITH RECURSIVE s AS (SELECT 1 AS n UNION ALL SELECT n+1 FROM s WHERE n<2000) SELECT n FROM s) q;
CREATE INDEX idx_city_age_created ON ix (city, age, created);
ANALYZE TABLE ix;
EXPLAIN SELECT id FROM ix WHERE city = 'Goa' AND age = 25;
EXPLAIN SELECT id FROM ix WHERE age = 25;
EXPLAIN SELECT city, age FROM ix WHERE city = 'Goa' AND age BETWEEN 20 AND 30;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+-------+---------+----------+----------+
| Table | Op      | Msg_type | Msg_text |
+-------+---------+----------+----------+
| fn.ix | analyze | status   | OK       |
+-------+---------+----------+----------+
+----+-------------+-------+------------+------+----------------------+----------------------+---------+-------------+------+----------+-------------+
| id | select_type | table | partitions | type | possible_keys        | key                  | key_len | ref         | rows | filtered | Extra       |
+----+-------------+-------+------------+------+----------------------+----------------------+---------+-------------+------+----------+-------------+
|  1 | SIMPLE      | ix    | NULL       | ref  | idx_city_age_created | idx_city_age_created | 88      | const,const |    1 |   100.00 | Using index |
+----+-------------+-------+------------+------+----------------------+----------------------+---------+-------------+------+----------+-------------+
+----+-------------+-------+------------+-------+----------------------+----------------------+---------+------+------+----------+----------------------------------------+
| id | select_type | table | partitions | type  | possible_keys        | key                  | key_len | ref  | rows | filtered | Extra                                  |
+----+-------------+-------+------------+-------+----------------------+----------------------+---------+------+------+----------+----------------------------------------+
|  1 | SIMPLE      | ix    | NULL       | range | idx_city_age_created | idx_city_age_created | 88      | NULL |  200 |   100.00 | Using where; Using index for skip scan |
+----+-------------+-------+------------+-------+----------------------+----------------------+---------+------+------+----------+----------------------------------------+
+----+-------------+-------+------------+-------+----------------------+----------------------+---------+------+------+----------+--------------------------+
| id | select_type | table | partitions | type  | possible_keys        | key                  | key_len | ref  | rows | filtered | Extra                    |
+----+-------------+-------+------------+-------+----------------------+----------------------+---------+------+------+----------+--------------------------+
|  1 | SIMPLE      | ix    | NULL       | range | idx_city_age_created | idx_city_age_created | 88      | NULL |  100 |   100.00 | Using where; Using index |
+----+-------------+-------+------------+-------+----------------------+----------------------+---------+------+------+----------+--------------------------+
```


<a id="t166"></a>
### 166. Clustered indexes

**Group:** MySQL Index › Section 2. MySQL index types

**📖 Description**

- In InnoDB the table itself IS the clustered index: rows are stored physically in primary-key order in the B-tree leaf pages.
- Choice of PRIMARY KEY: if none, InnoDB uses the first NOT NULL UNIQUE index, otherwise a hidden 6-byte row id (GEN_CLUST_INDEX).
- Lookups by primary key are the fastest because the leaf holds the whole row.
- Every secondary index stores the primary key value as the row pointer, so a long primary key bloats all secondary indexes; looking up a row via a secondary index needs a second lookup in the clustered index (unless covering).
- Random primary key values (UUID v4) cause page splits; monotonically increasing keys are best for inserts.
- MyISAM has no clustered index (data and indexes are separate).
- Range scans on the primary key return rows in key order cheaply.

**🧩 Syntax**

```sql
PRIMARY KEY (id)   -- becomes the clustered index in InnoDB
```

**📥 Existing Output – Before**

> Compare PK lookup and secondary lookup.

**▶️ Example**

```sql
CREATE TABLE ci (id INT AUTO_INCREMENT PRIMARY KEY, email VARCHAR(30), pad CHAR(50), UNIQUE KEY uq_email (email));
SET SESSION cte_max_recursion_depth = 5000;
INSERT INTO ci (email, pad) SELECT CONCAT('u', n, '@x.com'), 'x' FROM (WITH RECURSIVE s AS (SELECT 1 AS n UNION ALL SELECT n+1 FROM s WHERE n<2000) SELECT n FROM s) q;
EXPLAIN SELECT * FROM ci WHERE id = 100;
EXPLAIN SELECT * FROM ci WHERE email = 'u100@x.com';
EXPLAIN SELECT id, email FROM ci WHERE email = 'u100@x.com';
SELECT INDEX_NAME, INDEX_TYPE FROM information_schema.STATISTICS WHERE TABLE_SCHEMA='fn' AND TABLE_NAME='ci';
SELECT NAME, CLUST_INDEX_SIZE, OTHER_INDEX_SIZE FROM information_schema.INNODB_TABLESTATS WHERE NAME = 'fn/ci';
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+----+-------------+-------+------------+-------+---------------+---------+---------+-------+------+----------+-------+
| id | select_type | table | partitions | type  | possible_keys | key     | key_len | ref   | rows | filtered | Extra |
+----+-------------+-------+------------+-------+---------------+---------+---------+-------+------+----------+-------+
|  1 | SIMPLE      | ci    | NULL       | const | PRIMARY       | PRIMARY | 4       | const |    1 |   100.00 | NULL  |
+----+-------------+-------+------------+-------+---------------+---------+---------+-------+------+----------+-------+
+----+-------------+-------+------------+-------+---------------+----------+---------+-------+------+----------+-------+
| id | select_type | table | partitions | type  | possible_keys | key      | key_len | ref   | rows | filtered | Extra |
+----+-------------+-------+------------+-------+---------------+----------+---------+-------+------+----------+-------+
|  1 | SIMPLE      | ci    | NULL       | const | uq_email      | uq_email | 123     | const |    1 |   100.00 | NULL  |
+----+-------------+-------+------------+-------+---------------+----------+---------+-------+------+----------+-------+
+----+-------------+-------+------------+-------+---------------+----------+---------+-------+------+----------+-------------+
| id | select_type | table | partitions | type  | possible_keys | key      | key_len | ref   | rows | filtered | Extra       |
+----+-------------+-------+------------+-------+---------------+----------+---------+-------+------+----------+-------------+
|  1 | SIMPLE      | ci    | NULL       | const | uq_email      | uq_email | 123     | const |    1 |   100.00 | Using index |
+----+-------------+-------+------------+-------+---------------+----------+---------+-------+------+----------+-------------+
+------------+------------+
| INDEX_NAME | INDEX_TYPE |
+------------+------------+
| PRIMARY    | BTREE      |
| uq_email   | BTREE      |
+------------+------------+
+-------+------------------+------------------+
| NAME  | CLUST_INDEX_SIZE | OTHER_INDEX_SIZE |
+-------+------------------+------------------+
| fn/ci |                1 |                1 |
+-------+------------------+------------------+
```


<a id="t167"></a>
### 167. Index cardinality

**Group:** MySQL Index › Section 2. MySQL index types

**📖 Description**

- Cardinality is the estimated number of distinct values in an index; SHOW INDEX reports it in the Cardinality column.
- High cardinality (close to the number of rows, like email) = selective index; low cardinality (gender, status) = poor selectivity, often ignored by the optimizer.
- The optimizer uses these statistics to choose an index and join order.
- Statistics are sampled and refreshed automatically (innodb_stats_persistent) or manually with ANALYZE TABLE; stale statistics lead to bad plans.
- For composite indexes the cardinality shown is per prefix: first column, first two columns, etc.
- Selectivity = cardinality / row count.
- Histograms (ANALYZE TABLE … UPDATE HISTOGRAM) help for unindexed columns.

**🧩 Syntax**

```sql
SHOW INDEX FROM t;
ANALYZE TABLE t;
SELECT COUNT(DISTINCT col)/COUNT(*) FROM t;
```

**📥 Existing Output – Before**

> Table ix with columns of different selectivity.

**▶️ Example**

```sql
CREATE TABLE ix (id INT AUTO_INCREMENT PRIMARY KEY, email VARCHAR(40), city VARCHAR(20), flag TINYINT, INDEX idx_email (email), INDEX idx_city (city), INDEX idx_flag (flag));
SET SESSION cte_max_recursion_depth = 5000;
INSERT INTO ix (email, city, flag) SELECT CONCAT('user', n, '@mail.com'), ELT(1+n%4,'Pune','Mumbai','Delhi','Goa'), n%2 FROM (WITH RECURSIVE s AS (SELECT 1 AS n UNION ALL SELECT n+1 FROM s WHERE n<2000) SELECT n FROM s) q;
ANALYZE TABLE ix;
SELECT INDEX_NAME, COLUMN_NAME, CARDINALITY FROM information_schema.STATISTICS WHERE TABLE_SCHEMA='fn' AND TABLE_NAME='ix' ORDER BY INDEX_NAME;
SELECT COUNT(DISTINCT email)/COUNT(*) AS email_selectivity, COUNT(DISTINCT city)/COUNT(*) AS city_selectivity, COUNT(DISTINCT flag)/COUNT(*) AS flag_selectivity FROM ix;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+-------+---------+----------+----------+
| Table | Op      | Msg_type | Msg_text |
+-------+---------+----------+----------+
| fn.ix | analyze | status   | OK       |
+-------+---------+----------+----------+
+------------+-------------+-------------+
| INDEX_NAME | COLUMN_NAME | CARDINALITY |
+------------+-------------+-------------+
| idx_city   | city        |           4 |
| idx_email  | email       |        2000 |
| idx_flag   | flag        |           2 |
| PRIMARY    | id          |        2000 |
+------------+-------------+-------------+
+-------------------+------------------+------------------+
| email_selectivity | city_selectivity | flag_selectivity |
+-------------------+------------------+------------------+
|            1.0000 |           0.0020 |           0.0010 |
+-------------------+------------------+------------------+
```


<a id="t168"></a>
### 168. Functional index

**Group:** MySQL Index › Section 2. MySQL index types

**📖 Description**

- A functional index (functional key part) indexes the result of an expression, available in MySQL 8.0.13+: INDEX ((expr)) – note the extra parentheses.
- Without it, WHERE YEAR(created) = 2024 or LOWER(email) = 'x' cannot use a normal index on the column.
- Internally MySQL creates a hidden virtual generated column and indexes it.
- The query's expression must match the indexed expression exactly.
- The expression must be deterministic (no RAND, NOW) and cannot reference auto-increment columns.
- Alternative on older versions: an explicit generated column plus index.
- Also works for JSON paths like ((CAST(doc-&gt;&gt;'$.a' AS CHAR(10)))).

**🧩 Syntax**

```sql
CREATE INDEX idx ON t ((expression));
CREATE INDEX idx_lower ON t ((LOWER(col)));
```

**📥 Existing Output – Before**

> Table ix 2,000 rows.

**▶️ Example**

```sql
CREATE TABLE ix (id INT AUTO_INCREMENT PRIMARY KEY, email VARCHAR(40), created DATE, INDEX idx_plain (email));
SET SESSION cte_max_recursion_depth = 5000;
INSERT INTO ix (email, created) SELECT CONCAT('User', n, '@Mail.com'), DATE_ADD('2023-01-01', INTERVAL n DAY) FROM (WITH RECURSIVE s AS (SELECT 1 AS n UNION ALL SELECT n+1 FROM s WHERE n<2000) SELECT n FROM s) q;
EXPLAIN SELECT id FROM ix WHERE LOWER(email) = 'user77@mail.com';
CREATE INDEX idx_lower_email ON ix ((LOWER(email)));
EXPLAIN SELECT id FROM ix WHERE LOWER(email) = 'user77@mail.com';
CREATE INDEX idx_year ON ix ((YEAR(created)));
EXPLAIN SELECT COUNT(*) FROM ix WHERE YEAR(created) = 2024;
SELECT id FROM ix WHERE LOWER(email) = 'user77@mail.com';
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+----+-------------+-------+------------+-------+---------------+-----------+---------+------+------+----------+--------------------------+
| id | select_type | table | partitions | type  | possible_keys | key       | key_len | ref  | rows | filtered | Extra                    |
+----+-------------+-------+------------+-------+---------------+-----------+---------+------+------+----------+--------------------------+
|  1 | SIMPLE      | ix    | NULL       | index | NULL          | idx_plain | 163     | NULL | 2000 |   100.00 | Using where; Using index |
+----+-------------+-------+------------+-------+---------------+-----------+---------+------+------+----------+--------------------------+
+----+-------------+-------+------------+------+-----------------+-----------------+---------+-------+------+----------+-------+
| id | select_type | table | partitions | type | possible_keys   | key             | key_len | ref   | rows | filtered | Extra |
+----+-------------+-------+------------+------+-----------------+-----------------+---------+-------+------+----------+-------+
|  1 | SIMPLE      | ix    | NULL       | ref  | idx_lower_email | idx_lower_email | 163     | const |    1 |   100.00 | NULL  |
+----+-------------+-------+------------+------+-----------------+-----------------+---------+-------+------+----------+-------+
+----+-------------+-------+------------+------+---------------+----------+---------+-------+------+----------+-------+
| id | select_type | table | partitions | type | possible_keys | key      | key_len | ref   | rows | filtered | Extra |
+----+-------------+-------+------------+------+---------------+----------+---------+-------+------+----------+-------+
|  1 | SIMPLE      | ix    | NULL       | ref  | idx_year      | idx_year | 5       | const |  366 |   100.00 | NULL  |
+----+-------------+-------+------------+------+---------------+----------+---------+-------+------+----------+-------+
+----+
| id |
+----+
| 77 |
+----+
```


#### Section 3. MySQL index hints


<a id="t169"></a>
### 169. USE INDEX hint

**Group:** MySQL Index › Section 3. MySQL index hints

**📖 Description**

- USE INDEX (idx_list) tells the optimizer to consider only the listed indexes when choosing how to read the table; it may still decide a full scan is cheaper.
- Syntax goes after the table name: SELECT … FROM t USE INDEX (idx1, idx2) WHERE …; USE INDEX () means 'use no index'.
- Variants: USE INDEX FOR JOIN
- FOR ORDER BY
- FOR GROUP BY to limit the hint to a purpose.
- Use hints only for diagnosis or when statistics mislead the optimizer; first try ANALYZE TABLE, better indexes or optimizer hints /\*+ INDEX(t idx) \*/.
- A hint ties SQL to index names, which breaks if the index is renamed or dropped (error 1176).
- Verify with EXPLAIN (key column).
- Not a command: the optimizer can still ignore it.

**🧩 Syntax**

```sql
SELECT ... FROM t USE INDEX [FOR {JOIN|ORDER BY|GROUP BY}] (idx1 [, idx2]) WHERE ...;
```

**📥 Existing Output – Before**

> Table ix with indexes on city and age.

**▶️ Example**

```sql
CREATE TABLE ix (id INT AUTO_INCREMENT PRIMARY KEY, city VARCHAR(20), age INT, INDEX idx_city (city), INDEX idx_age (age));
SET SESSION cte_max_recursion_depth = 5000;
INSERT INTO ix (city, age) SELECT ELT(1+n%4,'Pune','Mumbai','Delhi','Goa'), n%100 FROM (WITH RECURSIVE s AS (SELECT 1 AS n UNION ALL SELECT n+1 FROM s WHERE n<3000) SELECT n FROM s) q;
ANALYZE TABLE ix;
EXPLAIN SELECT id FROM ix WHERE city = 'Goa' AND age = 7;
EXPLAIN SELECT id FROM ix USE INDEX (idx_city) WHERE city = 'Goa' AND age = 7;
EXPLAIN SELECT id FROM ix USE INDEX () WHERE city = 'Goa' AND age = 7;
EXPLAIN SELECT id FROM ix USE INDEX (idx_missing) WHERE city = 'Goa';
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+-------+---------+----------+----------+
| Table | Op      | Msg_type | Msg_text |
+-------+---------+----------+----------+
| fn.ix | analyze | status   | OK       |
+-------+---------+----------+----------+
+----+-------------+-------+------------+-------------+------------------+------------------+---------+------+------+----------+-------------------------------------------------------------+
| id | select_type | table | partitions | type        | possible_keys    | key              | key_len | ref  | rows | filtered | Extra                                                       |
+----+-------------+-------+------------+-------------+------------------+------------------+---------+------+------+----------+-------------------------------------------------------------+
|  1 | SIMPLE      | ix    | NULL       | index_merge | idx_city,idx_age | idx_age,idx_city | 5,83    | NULL |    7 |    93.33 | Using intersect(idx_age,idx_city); Using where; Using index |
+----+-------------+-------+------------+-------------+------------------+------------------+---------+------+------+----------+-------------------------------------------------------------+
+----+-------------+-------+------------+------+---------------+----------+---------+-------+------+----------+-------------+
| id | select_type | table | partitions | type | possible_keys | key      | key_len | ref   | rows | filtered | Extra       |
+----+-------------+-------+------------+------+---------------+----------+---------+-------+------+----------+-------------+
|  1 | SIMPLE      | ix    | NULL       | ref  | idx_city      | idx_city | 83      | const |  750 |     1.00 | Using where |
+----+-------------+-------+------------+------+---------------+----------+---------+-------+------+----------+-------------+
+----+-------------+-------+------------+------+---------------+------+---------+------+------+----------+-------------+
| id | select_type | table | partitions | type | possible_keys | key  | key_len | ref  | rows | filtered | Extra       |
+----+-------------+-------+------------+------+---------------+------+---------+------+------+----------+-------------+
|  1 | SIMPLE      | ix    | NULL       | ALL  | NULL          | NULL | NULL    | NULL | 3000 |     0.25 | Using where |
+----+-------------+-------+------------+------+---------------+------+---------+------+------+----------+-------------+
ERROR 1176 (42000) at line 8: Key 'idx_missing' doesn't exist in table 'ix'
```

> ⚠️ This example contains statements that **fail on purpose**; the `ERROR …` lines in the output are real server messages and are part of the lesson.


<a id="t170"></a>
### 170. FORCE INDEX hint

**Group:** MySQL Index › Section 3. MySQL index hints

**📖 Description**

- FORCE INDEX (idx) is like USE INDEX but stronger: a table scan is assumed to be very expensive, so MySQL uses the index unless it cannot be used at all.
- Useful when the optimizer picks a bad plan due to skewed data or stale statistics.
- Same syntax and FOR JOIN / FOR ORDER BY / FOR GROUP BY variants; also IGNORE INDEX (idx) tells MySQL not to use an index.
- Risks: data distribution changes, and a forced index can become the slow choice; the hint must be reviewed regularly.
- Use only after checking EXPLAIN ANALYZE, statistics and histograms.
- Application code with hints ties to specific index names.
- Alternatives: optimizer hints /\*+ INDEX(t idx) \*/, invisible indexes, query rewrite.

**🧩 Syntax**

```sql
SELECT ... FROM t FORCE INDEX (idx) WHERE ...;
SELECT ... FROM t IGNORE INDEX (idx) WHERE ...;
```

**📥 Existing Output – Before**

> Table ix with non-selective index on flag.

**▶️ Example**

```sql
CREATE TABLE ix (id INT AUTO_INCREMENT PRIMARY KEY, flag TINYINT, created DATE, INDEX idx_flag (flag), INDEX idx_created (created));
SET SESSION cte_max_recursion_depth = 5000;
INSERT INTO ix (flag, created) SELECT n%2, DATE_ADD('2023-01-01', INTERVAL n DAY) FROM (WITH RECURSIVE s AS (SELECT 1 AS n UNION ALL SELECT n+1 FROM s WHERE n<3000) SELECT n FROM s) q;
ANALYZE TABLE ix;
EXPLAIN SELECT COUNT(*) FROM ix WHERE flag = 1;
EXPLAIN SELECT COUNT(*) FROM ix FORCE INDEX (idx_created) WHERE flag = 1;
EXPLAIN SELECT id FROM ix IGNORE INDEX (idx_flag) WHERE flag = 1 AND created > '2025-01-01';
EXPLAIN SELECT /*+ INDEX(ix idx_created) */ id FROM ix WHERE flag = 1 AND created > '2025-01-01';
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+-------+---------+----------+----------+
| Table | Op      | Msg_type | Msg_text |
+-------+---------+----------+----------+
| fn.ix | analyze | status   | OK       |
+-------+---------+----------+----------+
+----+-------------+-------+------------+------+---------------+----------+---------+-------+------+----------+-------------+
| id | select_type | table | partitions | type | possible_keys | key      | key_len | ref   | rows | filtered | Extra       |
+----+-------------+-------+------------+------+---------------+----------+---------+-------+------+----------+-------------+
|  1 | SIMPLE      | ix    | NULL       | ref  | idx_flag      | idx_flag | 2       | const | 1500 |   100.00 | Using index |
+----+-------------+-------+------------+------+---------------+----------+---------+-------+------+----------+-------------+
+----+-------------+-------+------------+------+---------------+------+---------+------+------+----------+-------------+
| id | select_type | table | partitions | type | possible_keys | key  | key_len | ref  | rows | filtered | Extra       |
+----+-------------+-------+------------+------+---------------+------+---------+------+------+----------+-------------+
|  1 | SIMPLE      | ix    | NULL       | ALL  | NULL          | NULL | NULL    | NULL | 3000 |    50.00 | Using where |
+----+-------------+-------+------------+------+---------------+------+---------+------+------+----------+-------------+
+----+-------------+-------+------------+------+---------------+------+---------+------+------+----------+-------------+
| id | select_type | table | partitions | type | possible_keys | key  | key_len | ref  | rows | filtered | Extra       |
+----+-------------+-------+------------+------+---------------+------+---------+------+------+----------+-------------+
|  1 | SIMPLE      | ix    | NULL       | ALL  | idx_created   | NULL | NULL    | NULL | 3000 |    37.82 | Using where |
+----+-------------+-------+------------+------+---------------+------+---------+------+------+----------+-------------+
+----+-------------+-------+------------+-------+---------------+-------------+---------+------+------+----------+------------------------------------+
| id | select_type | table | partitions | type  | possible_keys | key         | key_len | ref  | rows | filtered | Extra                              |
+----+-------------+-------+------------+-------+---------------+-------------+---------+------+------+----------+------------------------------------+
|  1 | SIMPLE      | ix    | NULL       | range | idx_created   | idx_created | 4       | NULL |    1 |    50.00 | Using index condition; Using where |
+----+-------------+-------+------------+-------+---------------+-------------+---------+------+------+----------+------------------------------------+
```


## 9. MySQL Programming Interfaces


#### Language connectors


<a id="t171"></a>
### 171. PHP MySQL Tutorial

**Group:** MySQL Programming Interfaces › Language connectors

**📖 Description**

- PHP talks to MySQL through two extensions: PDO (PDO_MYSQL, database-neutral) and mysqli (MySQL-specific); the old mysql_\* functions were removed in PHP 7. PDO is recommended: named or positional placeholders, exceptions, transactions and the same API for other databases.
- Always use prepared statements with bound parameters instead of concatenating user input – this prevents SQL injection.
- Set PDO::ATTR_ERRMODE to ERRMODE_EXCEPTION so errors become exceptions, and charset=utf8mb4 in the DSN.
- PDO::ATTR_EMULATE_PREPARES=false uses real server-side prepared statements.
- Transactions: beginTransaction(), commit(), rollBack().
- Fetch with FETCH_ASSOC / FETCH_OBJ; lastInsertId() returns the generated AUTO_INCREMENT id.
- Install on Ubuntu: sudo apt install php-mysql; check with php -m
- grep -i pdo_mysql.

**🧩 Syntax**

```sql
new PDO('mysql:host=H;port=3306;dbname=DB;charset=utf8mb4', USER, PASS, [options]);
$stmt = $pdo->prepare('SELECT ... WHERE col = ?'); $stmt->execute([$value]);
```

**📥 Existing Output – Before**

> The student table is created by the script itself.

**▶️ Example**

```php
<?php
// PDO (recommended) – works the same for MySQL and MariaDB
$pdo = new PDO(
    'mysql:host=127.0.0.1;port=3306;dbname=appdb;charset=utf8mb4',
    'app_user', 'AppPass#1',
    [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
     PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
     PDO::ATTR_EMULATE_PREPARES => false]      // real server-side prepared statements
);

$pdo->exec("DROP TABLE IF EXISTS student");
$pdo->exec("CREATE TABLE student (id INT AUTO_INCREMENT PRIMARY KEY, name VARCHAR(30), marks INT)");

$ins = $pdo->prepare("INSERT INTO student (name, marks) VALUES (:n, :m)");
$ins->execute([':n' => 'Asha', ':m' => 90]);
echo "insert id: " . $pdo->lastInsertId() . PHP_EOL;
$ins->execute([':n' => 'Ravi',  ':m' => 72]);
$ins->execute([':n' => 'Meena', ':m' => 85]);

$upd = $pdo->prepare("UPDATE student SET marks = marks + 5 WHERE name = ?");
$upd->execute(['Ravi']);
echo "rows updated: " . $upd->rowCount() . PHP_EOL;

$sel = $pdo->prepare("SELECT id, name, marks FROM student WHERE marks >= ? ORDER BY marks DESC");
$sel->execute([80]);
foreach ($sel as $row) { echo $row['id'] . ' | ' . $row['name'] . ' | ' . $row['marks'] . PHP_EOL; }

// transaction
try {
    $pdo->beginTransaction();
    $pdo->prepare("DELETE FROM student WHERE name = ?")->execute(['Asha']);
    throw new RuntimeException('simulated failure');
} catch (Throwable $e) {
    $pdo->rollBack();
    echo 'rolled back: ' . $e->getMessage() . PHP_EOL;
}
echo 'rows after rollback: ' . $pdo->query("SELECT COUNT(*) FROM student")->fetchColumn() . PHP_EOL;
```

**📤 Expected Output (⚠️ NOT executed on this machine)**

```text
NOT EXECUTED – PHP is not installed on the machine used to verify this guide.
Expected output when run against the same data as the other languages:
insert id: 1
rows updated: 1
1 | Asha | 90
3 | Meena | 85
rolled back: simulated failure
rows after rollback: 3
```


<a id="t172"></a>
### 172. MySQL Node.js

**Group:** MySQL Programming Interfaces › Language connectors

**📖 Description**

- The mysql2 package is the standard Node.js driver (faster than the old mysql package, supports promises, prepared statements and MySQL 8 caching_sha2_password).
- Install with npm install mysql2; use require('mysql2/promise') for async/await.
- createPool() manages several connections – use a pool in servers instead of one global connection.
- pool.execute(sql, values) uses real prepared statements; pool.query(sql, values) formats the SQL on the client – both escape values, but never concatenate strings yourself.
- INSERT … VALUES ? with a nested array inserts many rows at once with query().
- Transactions: connection.beginTransaction(), commit(), rollback(); always release() the connection.
- Results are [rows, fields]; for INSERT/UPDATE rows is a ResultSetHeader with insertId and affectedRows.

**🧩 Syntax**

```sql
const mysql = require('mysql2/promise');
const pool = mysql.createPool({host, port, user, password, database, connectionLimit});
const [rows] = await pool.execute('SELECT ... WHERE id = ?', [id]);
```

**📥 Existing Output – Before**

> The student table is created by the script itself.

**▶️ Example**

```javascript
const mysql = require('mysql2/promise');

(async () => {
  const pool = mysql.createPool({
    host: '127.0.0.1', port: 3317, user: 'app_user', password: 'AppPass#1',
    database: 'appdb', waitForConnections: true, connectionLimit: 5
  });
  await pool.query('DROP TABLE IF EXISTS student');
  await pool.query('CREATE TABLE student (id INT AUTO_INCREMENT PRIMARY KEY, name VARCHAR(30), marks INT)');

  // placeholders (?) = prepared-style parameters, safe against SQL injection
  const [ins] = await pool.execute('INSERT INTO student (name, marks) VALUES (?, ?)', ['Asha', 90]);
  console.log('insertId:', ins.insertId);
  await pool.query('INSERT INTO student (name, marks) VALUES ?', [[['Ravi', 72], ['Meena', 85]]]);

  const [upd] = await pool.execute('UPDATE student SET marks = marks + 5 WHERE name = ?', ['Ravi']);
  console.log('affectedRows:', upd.affectedRows);

  const [rows] = await pool.execute('SELECT id, name, marks FROM student WHERE marks >= ? ORDER BY marks DESC', [80]);
  console.log(rows);

  // transaction
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    await conn.execute('DELETE FROM student WHERE name = ?', ['Asha']);
    throw new Error('simulated failure');
  } catch (e) {
    await conn.rollback();
    console.log('rolled back:', e.message);
  } finally {
    conn.release();
  }
  const [[cnt]] = await pool.query('SELECT COUNT(*) AS n FROM student');
  console.log('rows after rollback:', cnt.n);
  await pool.end();
})();
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
insertId: 1
affectedRows: 1
[
  { id: 1, name: 'Asha', marks: 90 },
  { id: 3, name: 'Meena', marks: 85 }
]
rolled back: simulated failure
rows after rollback: 3
```


<a id="t173"></a>
### 173. MySQL JDBC

**Group:** MySQL Programming Interfaces › Language connectors

**📖 Description**

- JDBC is Java's standard database API; MySQL Connector/J (com.mysql:mysql-connector-j) is the driver – add it as a Maven/Gradle dependency.
- URL format: jdbc:mysql://host:port/database?options; common options: serverTimezone=UTC, useSSL, allowPublicKeyRetrieval=true (needed for caching_sha2_password without TLS in dev only).
- Use PreparedStatement with ? placeholders for every user value (SQL-injection safe and cached by the server/driver).
- Statement.RETURN_GENERATED_KEYS plus getGeneratedKeys() returns AUTO_INCREMENT ids; addBatch()/executeBatch() inserts many rows efficiently.
- Transactions: setAutoCommit(false), commit(), rollback(); restore autoCommit afterwards.
- Use try-with-resources so Connection, Statement and ResultSet are always closed; use a pool (HikariCP) in applications.
- Java 11+ can run a single file: java -cp mysql-connector-j.jar Demo.java.

**🧩 Syntax**

```sql
Connection con = DriverManager.getConnection("jdbc:mysql://host:3306/db", user, pass);
PreparedStatement ps = con.prepareStatement("SELECT ... WHERE id = ?"); ps.setInt(1, id); ResultSet rs = ps.executeQuery();
```

**📥 Existing Output – Before**

> The student table is created by the program itself.

**▶️ Example**

```java
import java.sql.*;

public class Demo {
    public static void main(String[] args) throws Exception {
        String url = "jdbc:mysql://127.0.0.1:3317/appdb?allowPublicKeyRetrieval=true&useSSL=false&serverTimezone=UTC";
        try (Connection con = DriverManager.getConnection(url, "app_user", "AppPass#1")) {
            try (Statement st = con.createStatement()) {
                st.execute("DROP TABLE IF EXISTS student");
                st.execute("CREATE TABLE student (id INT AUTO_INCREMENT PRIMARY KEY, name VARCHAR(30), marks INT)");
            }
            // PreparedStatement = parameter binding, safe against SQL injection
            String ins = "INSERT INTO student (name, marks) VALUES (?, ?)";
            try (PreparedStatement ps = con.prepareStatement(ins, Statement.RETURN_GENERATED_KEYS)) {
                ps.setString(1, "Asha"); ps.setInt(2, 90); ps.executeUpdate();
                try (ResultSet k = ps.getGeneratedKeys()) { k.next(); System.out.println("generated id: " + k.getInt(1)); }
                ps.setString(1, "Ravi"); ps.setInt(2, 72); ps.addBatch();
                ps.setString(1, "Meena"); ps.setInt(2, 85); ps.addBatch();
                System.out.println("batch result length: " + ps.executeBatch().length);
            }
            try (PreparedStatement ps = con.prepareStatement("UPDATE student SET marks = marks + 5 WHERE name = ?")) {
                ps.setString(1, "Ravi");
                System.out.println("rows updated: " + ps.executeUpdate());
            }
            try (PreparedStatement ps = con.prepareStatement("SELECT id, name, marks FROM student WHERE marks >= ? ORDER BY marks DESC")) {
                ps.setInt(1, 80);
                try (ResultSet rs = ps.executeQuery()) {
                    while (rs.next()) System.out.println(rs.getInt("id") + " | " + rs.getString("name") + " | " + rs.getInt("marks"));
                }
            }
            // transaction
            con.setAutoCommit(false);
            try (PreparedStatement ps = con.prepareStatement("DELETE FROM student WHERE name = ?")) {
                ps.setString(1, "Asha"); ps.executeUpdate();
                throw new RuntimeException("simulated failure");
            } catch (RuntimeException e) {
                con.rollback();
                System.out.println("rolled back: " + e.getMessage());
            }
            con.setAutoCommit(true);
            try (Statement st = con.createStatement(); ResultSet rs = st.executeQuery("SELECT COUNT(*) FROM student")) {
                rs.next(); System.out.println("rows after rollback: " + rs.getInt(1));
            }
        }
    }
}
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
generated id: 1
batch result length: 2
rows updated: 1
1 | Asha | 90
3 | Meena | 85
rolled back: simulated failure
rows after rollback: 3
```


<a id="t174"></a>
### 174. Python MySQL

**Group:** MySQL Programming Interfaces › Language connectors

**📖 Description**

- Popular drivers: PyMySQL (pure Python), mysqlclient (C-based, fastest), and Oracle's mysql-connector-python; SQLAlchemy sits on top of any of them.
- Install with pip install pymysql cryptography – the cryptography package is needed for MySQL 8's caching_sha2_password login.
- Placeholders are %s (not f-strings) for every data type: cur.execute('… WHERE id = %s', (id,)). Never format SQL with string operations.
- autocommit is off by default in DB-API drivers: call conn.commit() to save or conn.rollback() to undo.
- cursor.lastrowid gives the generated id; cursor.rowcount the affected rows; executemany() inserts many rows.
- DictCursor returns rows as dictionaries instead of tuples.
- Use context managers (with conn.cursor() as cur) and close the connection in finally.

**🧩 Syntax**

```sql
conn = pymysql.connect(host=..., user=..., password=..., database=...)
with conn.cursor() as cur:
    cur.execute("SELECT ... WHERE id = %s", (id,))
    rows = cur.fetchall()
conn.commit()
```

**📥 Existing Output – Before**

> The student table is created by the script itself.

**▶️ Example**

```python
import pymysql

conn = pymysql.connect(host="127.0.0.1", port=3317, user="app_user",
                       password="AppPass#1", database="appdb",
                       cursorclass=pymysql.cursors.DictCursor, autocommit=False)
try:
    with conn.cursor() as cur:
        cur.execute("DROP TABLE IF EXISTS student")
        cur.execute("CREATE TABLE student (id INT AUTO_INCREMENT PRIMARY KEY, name VARCHAR(30), marks INT)")
        # parameterised INSERT (never build SQL with f-strings!)
        cur.execute("INSERT INTO student (name, marks) VALUES (%s, %s)", ("Asha", 90))
        cur.executemany("INSERT INTO student (name, marks) VALUES (%s, %s)", [("Ravi", 72), ("Meena", 85)])
        print("last insert id:", cur.lastrowid)
        cur.execute("UPDATE student SET marks = marks + 5 WHERE name = %s", ("Ravi",))
        print("rows updated:", cur.rowcount)
        cur.execute("SELECT id, name, marks FROM student WHERE marks >= %s ORDER BY marks DESC", (80,))
        for row in cur.fetchall():
            print(row)
    conn.commit()
    # transaction with rollback
    try:
        with conn.cursor() as cur:
            cur.execute("DELETE FROM student WHERE name = %s", ("Asha",))
            raise RuntimeError("simulated failure")
    except RuntimeError as e:
        conn.rollback()
        print("rolled back:", e)
    with conn.cursor() as cur:
        cur.execute("SELECT COUNT(*) AS n FROM student")
        print("rows after rollback:", cur.fetchone()["n"])
finally:
    conn.close()
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
last insert id: 2
rows updated: 1
{'id': 1, 'name': 'Asha', 'marks': 90}
{'id': 3, 'name': 'Meena', 'marks': 85}
rolled back: simulated failure
rows after rollback: 3
```


<a id="t175"></a>
### 175. DotNet MySQL

**Group:** MySQL Programming Interfaces › Language connectors

**📖 Description**

- For .NET the recommended ADO.NET provider is MySqlConnector (NuGet: MySqlConnector); Oracle's MySql.Data also exists, and Pomelo.EntityFrameworkCore.MySql provides EF Core support.
- Add with dotnet add package MySqlConnector (use the latest version – the version used to verify this page, 2.3.7, is flagged by NuGet with a moderate advisory).
- Use MySqlConnection, MySqlCommand and Parameters.AddWithValue("@name", value) – parameters stop SQL injection.
- Prefer the async APIs (OpenAsync, ExecuteNonQueryAsync, ExecuteReaderAsync) and await using for disposal.
- Transactions: BeginTransactionAsync(); pass the transaction to the command; CommitAsync()/RollbackAsync().
- The connection string options: Server, Port, Database, User ID, Password, SslMode, AllowPublicKeyRetrieval (dev only).
- Connection pooling is on by default.

**🧩 Syntax**

```sql
using var con = new MySqlConnection("Server=..;Database=..;User ID=..;Password=..");
await con.OpenAsync();
using var cmd = new MySqlCommand("SELECT ... WHERE id=@id", con); cmd.Parameters.AddWithValue("@id", id);
```

**📥 Existing Output – Before**

> The student table is created by the program itself.

**▶️ Example**

```csharp
using MySqlConnector;

var cs = "Server=127.0.0.1;Port=3317;Database=appdb;User ID=app_user;Password=AppPass#1;AllowPublicKeyRetrieval=True;SslMode=None";
await using var con = new MySqlConnection(cs);
await con.OpenAsync();

async Task Exec(string sql, params (string, object)[] p)
{
    await using var cmd = new MySqlCommand(sql, con);
    foreach (var (n, v) in p) cmd.Parameters.AddWithValue(n, v);   // parameters = safe against SQL injection
    Console.WriteLine($"{(sql.Split(' ')[0])}: rows affected = {await cmd.ExecuteNonQueryAsync()}");
}

await Exec("DROP TABLE IF EXISTS student");
await Exec("CREATE TABLE student (id INT AUTO_INCREMENT PRIMARY KEY, name VARCHAR(30), marks INT)");
await Exec("INSERT INTO student (name, marks) VALUES (@n, @m)", ("@n", "Asha"), ("@m", 90));
await Exec("INSERT INTO student (name, marks) VALUES ('Ravi', 72), ('Meena', 85)");
await Exec("UPDATE student SET marks = marks + 5 WHERE name = @n", ("@n", "Ravi"));

await using (var cmd = new MySqlCommand("SELECT id, name, marks FROM student WHERE marks >= @min ORDER BY marks DESC", con))
{
    cmd.Parameters.AddWithValue("@min", 80);
    await using var rd = await cmd.ExecuteReaderAsync();
    while (await rd.ReadAsync()) Console.WriteLine($"{rd.GetInt32("id")} | {rd.GetString("name")} | {rd.GetInt32("marks")}");
}

await using (var tx = await con.BeginTransactionAsync())
{
    await using var cmd = new MySqlCommand("DELETE FROM student WHERE name = 'Asha'", con, tx);
    await cmd.ExecuteNonQueryAsync();
    await tx.RollbackAsync();
    Console.WriteLine("rolled back");
}
await using (var cmd = new MySqlCommand("SELECT COUNT(*) FROM student", con))
    Console.WriteLine("rows after rollback: " + await cmd.ExecuteScalarAsync());
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
DROP: rows affected = 0
CREATE: rows affected = 0
INSERT: rows affected = 1
INSERT: rows affected = 2
UPDATE: rows affected = 1
1 | Asha | 90
3 | Meena | 85
rolled back
rows after rollback: 3
```


## 10. MySQL Administration


#### Section 1. Exploring MySQL Server


<a id="t176"></a>
### 176. MySQL Architecture

**Group:** MySQL Administration › Section 1. Exploring MySQL Server

**📖 Description**

- MySQL uses a layered, client–server architecture: clients (mysql, Workbench, drivers) connect to the server over TCP/IP, a Unix socket or named pipe.
- Connection layer: authentication, thread per connection (thread cache), connection limits (max_connections).
- SQL layer: parser → preprocessor → optimizer (chooses the plan using statistics) → executor; also the privilege checks, query cache is removed in 8.0.
- Storage engine layer (pluggable): InnoDB (default), MyISAM, MEMORY, CSV, ARCHIVE…; the engine reads/writes the data files – the handler API separates it from the SQL layer.
- Memory structures: InnoDB buffer pool, log buffer, per-connection buffers (sort, join, read buffers).
- On disk: data directory (tablespaces, redo log, undo logs), binary log, error log, slow log, general log.
- Background threads: purge, page cleaner, I/O threads, replication threads; instrumentation in performance_schema and sys schema.

**🧩 Syntax**

```sql
Client → Connection pool/threads → Parser → Optimizer → Executor → Storage engine (InnoDB) → Files
```

**📥 Existing Output – Before**

Table data / query result before the example:

```sql
SELECT 1;
```

```text
+---+
| 1 |
+---+
| 1 |
+---+
```

**▶️ Example**

```sql
SELECT @@version AS version, @@version_comment AS distribution, @@default_storage_engine AS default_engine, @@max_connections AS max_connections;
SHOW ENGINES;
SELECT THREAD_ID, NAME, TYPE FROM performance_schema.threads WHERE NAME LIKE 'thread/sql/%' OR NAME LIKE 'thread/innodb/%' ORDER BY NAME LIMIT 8;
SELECT @@innodb_buffer_pool_size/1024/1024 AS buffer_pool_mb, @@innodb_log_buffer_size/1024/1024 AS log_buffer_mb;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+-------------------------+--------------+----------------+-----------------+
| version                 | distribution | default_engine | max_connections |
+-------------------------+--------------+----------------+-----------------+
| 8.0.42-0ubuntu0.20.04.1 | (Ubuntu)     | InnoDB         |             151 |
+-------------------------+--------------+----------------+-----------------+
+--------------------+---------+----------------------------------------------------------------+--------------+------+------------+
| Engine             | Support | Comment                                                        | Transactions | XA   | Savepoints |
+--------------------+---------+----------------------------------------------------------------+--------------+------+------------+
| ARCHIVE            | YES     | Archive storage engine                                         | NO           | NO   | NO         |
| BLACKHOLE          | YES     | /dev/null storage engine (anything you write to it disappears) | NO           | NO   | NO         |
| MRG_MYISAM         | YES     | Collection of identical MyISAM tables                          | NO           | NO   | NO         |
| FEDERATED          | NO      | Federated MySQL storage engine                                 | NULL         | NULL | NULL       |
| MyISAM             | YES     | MyISAM storage engine                                          | NO           | NO   | NO         |
| PERFORMANCE_SCHEMA | YES     | Performance Schema                                             | NO           | NO   | NO         |
| InnoDB             | DEFAULT | Supports transactions, row-level locking, and foreign keys     | YES          | YES  | YES        |
| MEMORY             | YES     | Hash based, stored in memory, useful for temporary tables      | NO           | NO   | NO         |
| CSV                | YES     | CSV storage engine                                             | NO           | NO   | NO         |
+--------------------+---------+----------------------------------------------------------------+--------------+------+------------+
+-----------+-----------------------------------+------------+
| THREAD_ID | NAME                              | TYPE       |
+-----------+-----------------------------------+------------+
|        33 | thread/innodb/buf_dump_thread     | BACKGROUND |
|        26 | thread/innodb/buf_resize_thread   | BACKGROUND |
|        34 | thread/innodb/clone_gtid_thread   | BACKGROUND |
|        28 | thread/innodb/dict_stats_thread   | BACKGROUND |
|        29 | thread/innodb/fts_optimize_thread | BACKGROUND |
|         3 | thread/innodb/io_ibuf_thread      | BACKGROUND |
|         4 | thread/innodb/io_read_thread      | BACKGROUND |
|         7 | thread/innodb/io_read_thread      | BACKGROUND |
+-----------+-----------------------------------+------------+
+----------------+---------------+
| buffer_pool_mb | log_buffer_mb |
+----------------+---------------+
|   128.00000000 |   16.00000000 |
+----------------+---------------+
```


<a id="t177"></a>
### 177. mysqld

**Group:** MySQL Administration › Section 1. Exploring MySQL Server

**📖 Description**

- mysqld is the MySQL Server program: a single multi-threaded process that listens for client connections and manages all databases.
- mysqld_safe (older, non-systemd) and the systemd service wrapper start it and restart it after crashes; on Ubuntu the unit is mysql, on RHEL mysqld.
- It reads options from command line and option files (my.cnf); command-line options override the file.
- Useful switches: --version, --verbose --help (lists every option and its current default), --initialize / --initialize-insecure (create a new data directory), --datadir, --port, --socket, --skip-grant-tables (emergency password reset – insecure!), --defaults-file.
- Do not run it as root; it runs as the mysql OS user.
- The error log shows start-up messages and warnings.
- Check effective settings with SELECT @@var or SHOW VARIABLES.

**🧩 Syntax**

```sql
mysqld [options]
mysqld --version
mysqld --verbose --help | less
```

**📥 Existing Output – Before**

Table data / query result before the example:

```sql
SELECT 1;
```

```text
+---+
| 1 |
+---+
| 1 |
+---+
```

**▶️ Example**

```sql
$ mysqld --version
$ mysqld --no-defaults --verbose --help 2>/dev/null | grep -E '^(port|datadir|socket|basedir|default-storage-engine) ' 
$ ps -o user,pid,comm -C mysqld
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
$ mysqld --version
/usr/sbin/mysqld  Ver 8.0.42-0ubuntu0.20.04.1 for Linux on x86_64 ((Ubuntu))
$ mysqld --no-defaults --verbose --help 2>/dev/null | grep -E '^(port|datadir|socket|basedir|default-storage-engine) ' 
basedir                                                      /usr/
datadir                                                      /var/lib/mysql/
default-storage-engine                                       InnoDB
port                                                         3306
socket                                                       /var/run/mysqld/mysqld.sock
$ ps -o user,pid,comm -C mysqld
USER         PID COMMAND
mysql       1494 mysqld
agadili   290057 mysqld
```


<a id="t178"></a>
### 178. Start MySQL Server

**Group:** MySQL Administration › Section 1. Exploring MySQL Server

**📖 Description**

- On Linux with systemd: sudo systemctl start mysql (Ubuntu/Debian) or mysqld (RHEL/CentOS); enable at boot with systemctl enable.
- Check status: systemctl status mysql, and logs with journalctl -u mysql or the error log.
- Without systemd: sudo service mysql start, or run mysqld_safe & directly.
- Windows: net start MySQL80, or the Services app; macOS: System Settings pane or brew services start mysql; Docker: docker run mysql:8.
- A first start of a new data directory needs initialisation (mysqld --initialize) which generates a temporary root password in the error log.
- Verify it is up with mysqladmin ping or mysql -e 'SELECT 1'.
- Start problems are almost always in the error log: permissions of the data directory, port already in use, bad option, not enough memory.

**🧩 Syntax**

```sql
sudo systemctl start mysql
sudo systemctl enable mysql
mysqld_safe --user=mysql &
net start MySQL80
```

**📥 Existing Output – Before**

> Server stopped.

**▶️ Example**

```sql
$ mysqladmin -u root -p ping
$ mysqladmin -u root -p status
$ mysql -u root -p -e "SELECT @@version AS version, NOW() AS server_time, @@global.pid_file IS NOT NULL AS has_pid_file"
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
$ mysqladmin -u root -p ping
mysqld is alive
$ mysqladmin -u root -p status
Uptime: 2383  Threads: 2  Questions: 78749  Slow queries: 9  Opens: 14622  Flush tables: 36  Open tables: 533  Queries per second avg: 33.046
$ mysql -u root -p -e "SELECT @@version AS version, NOW() AS server_time, @@global.pid_file IS NOT NULL AS has_pid_file"
version	server_time	has_pid_file
8.0.42-0ubuntu0.20.04.1	2026-12-10 17:14:27	1
```

> 📝 **Note:** The start command itself was NOT executed: the guide was verified on a private test server that is not a system service. The checks above are real.


<a id="t179"></a>
### 179. Stop MySQL Server

**Group:** MySQL Administration › Section 1. Exploring MySQL Server

**📖 Description**

- Graceful stop: sudo systemctl stop mysql, or mysqladmin -u root -p shutdown, or the SQL statement SHUTDOWN (needs the SHUTDOWN privilege).
- A graceful shutdown flushes dirty pages from the buffer pool, completes active transactions up to innodb_fast_shutdown, writes the redo log checkpoint and closes tables cleanly.
- innodb_fast_shutdown: 1 = fast (default), 0 = slow/full purge (needed before major upgrades), 2 = crash-like (fast but needs recovery at next start).
- Never kill -9 mysqld unless it is hung – InnoDB will have to run crash recovery.
- Stop applications or drain connections first; long transactions delay shutdown.
- Check the error log for 'Shutdown complete'.
- Windows: net stop MySQL80.

**🧩 Syntax**

```sql
sudo systemctl stop mysql
mysqladmin -u root -p shutdown
SHUTDOWN;
```

**📥 Existing Output – Before**

> Server running.

**▶️ Example**

```sql
SELECT @@innodb_fast_shutdown AS fast_shutdown_mode;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+--------------------+
| fast_shutdown_mode |
+--------------------+
|                  1 |
+--------------------+
```

> 📝 **Note:** SHUTDOWN / systemctl stop were NOT executed: they would stop the test server that generated this guide. The variable check above is real.


<a id="t180"></a>
### 180. Restart MySQL Server

**Group:** MySQL Administration › Section 1. Exploring MySQL Server

**📖 Description**

- Restart = stop then start: sudo systemctl restart mysql, or mysqladmin shutdown followed by start; RESTART statement (8.0.4+) restarts mysqld when it is supervised (systemd/mysqld_safe).
- Required to apply read-only (static) variables such as innodb_buffer_pool_instances; dynamic ones can be changed with SET GLOBAL without restart.
- SET PERSIST writes dynamic changes to mysqld-auto.cnf so they survive a restart; SET PERSIST_ONLY is for static ones that apply after restart.
- Plan a restart: warm the buffer pool (innodb_buffer_pool_dump_at_shutdown / load_at_startup are ON by default), drain traffic, and take a backup.
- Check uptime afterwards with SHOW GLOBAL STATUS LIKE 'Uptime'.
- If the restart fails, read the error log immediately.
- In replication setups restart replicas first, then the source.

**🧩 Syntax**

```sql
sudo systemctl restart mysql
RESTART;
SET PERSIST var = value;
```

**📥 Existing Output – Before**

> Server running with default settings.

**▶️ Example**

```sql
SHOW GLOBAL STATUS LIKE 'Uptime';
SELECT @@innodb_buffer_pool_dump_at_shutdown AS dump_at_shutdown, @@innodb_buffer_pool_load_at_startup AS load_at_startup;
SELECT @@persisted_globals_load AS persisted_load_enabled;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+---------------+-------+
| Variable_name | Value |
+---------------+-------+
| Uptime        | 2385  |
+---------------+-------+
+------------------+-----------------+
| dump_at_shutdown | load_at_startup |
+------------------+-----------------+
|                1 |               1 |
+------------------+-----------------+
+------------------------+
| persisted_load_enabled |
+------------------------+
|                      1 |
+------------------------+
```

> 📝 **Note:** The restart itself was NOT executed (it would stop the test server). The settings that matter for a restart are shown above.


<a id="t181"></a>
### 181. MySQL configuration file

**Group:** MySQL Administration › Section 1. Exploring MySQL Server

**📖 Description**

- MySQL reads option files in order; later files and command-line options override earlier ones.
- Linux: /etc/my.cnf, /etc/mysql/my.cnf (and included /etc/mysql/conf.d/\*.cnf, mysql.conf.d/\*.cnf), then ~/.my.cnf (user); Windows: my.ini in the install or ProgramData folder.
- Sections: [mysqld] for the server, [client] for all clients, [mysql], [mysqldump] etc. for specific programs.
- Common settings: port, bind-address, datadir, socket, character-set-server, innodb_buffer_pool_size, max_connections, log_error, slow_query_log, server-id/log_bin.
- Show which files are searched: mysqld --verbose --help
- grep -A1 'Default options' or mysql --help
- grep -A1 'Default options'.
- Always restart (or SET PERSIST for dynamic vars) after edits and run mysqld --validate-config to test the file.
- Keep credentials out of world-readable files (chmod 600 ~/.my.cnf or use mysql_config_editor).

**🧩 Syntax**

```sql
[mysqld]
port = 3306
datadir = /var/lib/mysql
innodb_buffer_pool_size = 2G
[client]
default-character-set = utf8mb4
```

**📥 Existing Output – Before**

> —

**▶️ Example**

```sql
$ mysqld --verbose --help 2>/dev/null | grep -A1 'Default options'
$ printf '[mysqld]\nport=3399\ninnodb_buffer_pool_size=64M\n' > /var/lib/mysql-files/demo.cnf
$ mysqld --defaults-file=/var/lib/mysql-files/demo.cnf --validate-config && echo 'config OK'
$ mysqld --defaults-file=/var/lib/mysql-files/demo.cnf --print-defaults
$ printf '[mysqld]\nnot_an_option=1\n' > /var/lib/mysql-files/bad.cnf; mysqld --defaults-file=/var/lib/mysql-files/bad.cnf --validate-config 2>&1 | tail -2
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
$ mysqld --verbose --help 2>/dev/null | grep -A1 'Default options'
Default options are read from the following files in the given order:
/etc/my.cnf /etc/mysql/my.cnf ~/.my.cnf
$ printf '[mysqld]\nport=3399\ninnodb_buffer_pool_size=64M\n' > /var/lib/mysql-files/demo.cnf
$ mysqld --defaults-file=/var/lib/mysql-files/demo.cnf --validate-config && echo 'config OK'
config OK
$ mysqld --defaults-file=/var/lib/mysql-files/demo.cnf --print-defaults
/usr/sbin/mysqld would have been started with the following arguments:
--port=3399 --innodb_buffer_pool_size=64M
$ printf '[mysqld]\nnot_an_option=1\n' > /var/lib/mysql-files/bad.cnf; mysqld --defaults-file=/var/lib/mysql-files/bad.cnf --validate-config 2>&1 | tail -2
2026-12-10T11:44:31.099830Z 0 [ERROR] [MY-000067] [Server] unknown variable 'not_an_option=1'.
2026-12-10T11:44:31.099846Z 0 [ERROR] [MY-010119] [Server] Aborting
```


<a id="t182"></a>
### 182. MySQL Data Directory

**Group:** MySQL Administration › Section 1. Exploring MySQL Server

**📖 Description**

- The data directory (datadir, default /var/lib/mysql on Linux) holds all databases: one sub-directory per schema with the tables' .ibd files (InnoDB file-per-table).
- Also inside: the system tablespace ibdata1, undo_001/undo_002, #innodb_redo (redo log, 8.0.30+; older ib_logfile0/1), mysql.ibd (data dictionary), binary logs (binlog.00000N), auto.cnf (server UUID), TLS certificates, the error log if configured.
- Find it with SELECT @@datadir; change it by stopping the server, moving the files, updating datadir (and AppArmor/SELinux rules), then starting.
- Permissions must be owned by the mysql OS user (chown -R mysql:mysql, mode 750).
- Never edit or delete files by hand while the server runs; copy files only for a cold backup after a clean shutdown.
- Plan disk space: data, redo, undo, binary logs and temporary tables grow here.
- information_schema.FILES and INNODB_TABLESPACES map tables to files.

**🧩 Syntax**

```sql
SELECT @@datadir;
ls -l /var/lib/mysql
```

**📥 Existing Output – Before**

Table data / query result before the example:

```sql
SELECT @@datadir AS datadir;
```

```text
+----------------------------------------------------+
| datadir                                            |
+----------------------------------------------------+
| /var/lib/mysql/ |
+----------------------------------------------------+
```

**▶️ Example**

```sql
CREATE TABLE dd_demo (id INT PRIMARY KEY);
SELECT @@datadir AS datadir, @@innodb_file_per_table AS file_per_table;
$ ls /var/lib/mysql | grep -E '^(auto.cnf|binlog|fn|ibdata1|mysql.ibd|undo_00|#innodb_redo)' 
$ ls -l /var/lib/mysql/fn | grep dd_demo
SELECT NAME, SPACE_TYPE, ROW_FORMAT FROM information_schema.INNODB_TABLESPACES WHERE NAME = 'fn/dd_demo';
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+----------------------------------------------------+----------------+
| datadir                                            | file_per_table |
+----------------------------------------------------+----------------+
| /var/lib/mysql/ |              1 |
+----------------------------------------------------+----------------+
$ ls /var/lib/mysql | grep -E '^(auto.cnf|binlog|fn|ibdata1|mysql.ibd|undo_00|#innodb_redo)' 
auto.cnf
binlog.000001
binlog.000002
binlog.index
fn
ibdata1
#innodb_redo
mysql.ibd
undo_001
undo_002
$ ls -l /var/lib/mysql/fn | grep dd_demo
-rw-r----- 1 agadili agadili 114688 Dec 10 17:14 dd_demo.ibd
+------------+------------+------------+
| NAME       | SPACE_TYPE | ROW_FORMAT |
+------------+------------+------------+
| fn/dd_demo | Single     | Dynamic    |
+------------+------------+------------+
```


<a id="t183"></a>
### 183. Customizing MySQL prompt

**Group:** MySQL Administration › Section 1. Exploring MySQL Server

**📖 Description**

- The mysql command-line client shows 'mysql&gt; ' by default; the prompt can show the user, host, database, time and more.
- Change inside a session with the prompt (or \\R) command: prompt \\u@\\h [\\d]&gt; .
- Persistent: add prompt=... to the [mysql] section of my.cnf, or export MYSQL_PS1 in the shell, or start with mysql --prompt='...'.
- Escape codes: \\u user, \\h host, \\d current database, \\D full date, \\R / \\r hour (24h / 12h), \\m minutes, \\s seconds, \\c statement counter, \\p port, \\v server version, \\U user@host.
- Showing the database name or a warning word for production prevents running statements on the wrong server.
- prompt with no argument resets to the default.
- The prompt only affects the interactive client, not scripts.

**🧩 Syntax**

```sql
mysql> prompt \u@\h [\d]> 
[mysql]
prompt=\u@\h [\d]> 
```

**📥 Existing Output – Before**

> —

**▶️ Example**

```sql
$ printf '[mysql]\nprompt=\\u@\\h [\\d]> \n' > /var/lib/mysql-files/prompt.cnf
$ cat /var/lib/mysql-files/prompt.cnf
$ my_print_defaults --defaults-extra-file=/var/lib/mysql-files/prompt.cnf mysql
$ mysql -u root -p --prompt='\u@\h [\d]> ' -e "SELECT 'the --prompt option is accepted' AS note"
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
$ printf '[mysql]\nprompt=\\u@\\h [\\d]> \n' > /var/lib/mysql-files/prompt.cnf
$ cat /var/lib/mysql-files/prompt.cnf
[mysql]
prompt=\u@\h [\d]>
$ my_print_defaults --defaults-extra-file=/var/lib/mysql-files/prompt.cnf mysql
--prompt=\u@\h [\d]>
$ mysql -u root -p --prompt='\u@\h [\d]> ' -e "SELECT 'the --prompt option is accepted' AS note"
note
the --prompt option is accepted
```

> 📝 **Note:** An interactive prompt cannot be displayed in a non-interactive run: the option and the config-file syntax were executed; what the prompt looks like is shown in the Syntax box (e.g. root@localhost [fn]&gt; ).


#### Section 2. System variables


<a id="t184"></a>
### 184. Global variables

**Group:** MySQL Administration › Section 2. System variables

**📖 Description**

- Global system variables affect the whole server and apply to new connections; examples: max_connections, innodb_buffer_pool_size, slow_query_log, sql_mode (default for new sessions).
- Read: SHOW GLOBAL VARIABLES [LIKE 'x'], SELECT @@global.name, or performance_schema.global_variables.
- Change at runtime: SET GLOBAL name = value (needs SYSTEM_VARIABLES_ADMIN or SUPER); existing sessions keep their own copy.
- Make it permanent: SET PERSIST name = value (writes mysqld-auto.cnf) or edit my.cnf.
- Static (read-only) variables need a restart; check the variable's scope in the docs or performance_schema.variables_info.
- Global STATUS counters (SHOW GLOBAL STATUS) are different from variables: they are measurements.
- Values changed with SET GLOBAL are lost at restart unless persisted.

**🧩 Syntax**

```sql
SHOW GLOBAL VARIABLES LIKE 'pattern';
SET GLOBAL variable = value;
SET PERSIST variable = value;
```

**📥 Existing Output – Before**

Table data / query result before the example:

```sql
SHOW GLOBAL VARIABLES LIKE 'max_connections';
```

```text
+-----------------+-------+
| Variable_name   | Value |
+-----------------+-------+
| max_connections | 151   |
+-----------------+-------+
```

**▶️ Example**

```sql
SHOW GLOBAL VARIABLES LIKE 'max_connections';
SELECT @@global.max_connections AS before_change;
SET GLOBAL max_connections = 200;
SELECT @@global.max_connections AS after_change;
SELECT @@session.max_connections;
SELECT VARIABLE_NAME, VARIABLE_SOURCE, SET_USER IS NULL AS set_by_nobody FROM performance_schema.variables_info WHERE VARIABLE_NAME = 'max_connections';
SET GLOBAL max_connections = 151;
SET GLOBAL innodb_buffer_pool_instances = 4;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+-----------------+-------+
| Variable_name   | Value |
+-----------------+-------+
| max_connections | 151   |
+-----------------+-------+
+---------------+
| before_change |
+---------------+
|           151 |
+---------------+
+--------------+
| after_change |
+--------------+
|          200 |
+--------------+
+-----------------+-----------------+---------------+
| VARIABLE_NAME   | VARIABLE_SOURCE | set_by_nobody |
+-----------------+-----------------+---------------+
| max_connections | DYNAMIC         |             0 |
+-----------------+-----------------+---------------+
ERROR 1238 (HY000) at line 5: Variable 'max_connections' is a GLOBAL variable
ERROR 1238 (HY000) at line 8: Variable 'innodb_buffer_pool_instances' is a read only variable
```

> ⚠️ This example contains statements that **fail on purpose**; the `ERROR …` lines in the output are real server messages and are part of the lesson.


<a id="t185"></a>
### 185. Session variables

**Group:** MySQL Administration › Section 2. System variables

**📖 Description**

- A session variable overrides a global default for the current connection only and disappears when it disconnects.
- Set: SET SESSION name = value, SET @@session.name = value or simply SET name = value; read: SELECT @@session.name or SHOW SESSION VARIABLES.
- New connections copy the current GLOBAL values at connect time.
- Common session settings: sql_mode, time_zone, autocommit, transaction_isolation, character_set_client, foreign_key_checks, sort_buffer_size, max_execution_time.
- Some variables are global-only (max_connections) and some session-only (e.g. insert_id).
- SET SESSION is safe for tuning one heavy query without affecting others.
- SET PERSIST has no session version.

**🧩 Syntax**

```sql
SHOW [SESSION] VARIABLES LIKE 'pattern';
SET [SESSION] name = value;
SELECT @@session.name;
```

**📥 Existing Output – Before**

Table data / query result before the example:

```sql
SELECT @@session.sql_mode AS sql_mode, @@session.autocommit AS autocommit, @@session.time_zone AS tz;
```

```text
+-----------------------------------------------------------------------------------------------------------------------+------------+--------+
| sql_mode                                                                                                              | autocommit | tz     |
+-----------------------------------------------------------------------------------------------------------------------+------------+--------+
| ONLY_FULL_GROUP_BY,STRICT_TRANS_TABLES,NO_ZERO_IN_DATE,NO_ZERO_DATE,ERROR_FOR_DIVISION_BY_ZERO,NO_ENGINE_SUBSTITUTION |          1 | SYSTEM |
+-----------------------------------------------------------------------------------------------------------------------+------------+--------+
```

**▶️ Example**

```sql
SELECT @@session.autocommit AS autocommit, @@session.time_zone AS tz, @@session.transaction_isolation AS isolation;
SET SESSION time_zone = '+05:30', SESSION transaction_isolation = 'READ-COMMITTED', autocommit = 0;
SELECT @@session.autocommit AS autocommit, @@session.time_zone AS tz, @@session.transaction_isolation AS isolation;
SELECT @@global.time_zone AS global_tz_unchanged, @@global.transaction_isolation AS global_isolation_unchanged;
SET SESSION max_execution_time = 1000;
SELECT SLEEP(3) AS interrupted_query;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+------------+--------+-----------------+
| autocommit | tz     | isolation       |
+------------+--------+-----------------+
|          1 | SYSTEM | REPEATABLE-READ |
+------------+--------+-----------------+
+------------+--------+----------------+
| autocommit | tz     | isolation      |
+------------+--------+----------------+
|          0 | +05:30 | READ-COMMITTED |
+------------+--------+----------------+
+---------------------+----------------------------+
| global_tz_unchanged | global_isolation_unchanged |
+---------------------+----------------------------+
| SYSTEM              | REPEATABLE-READ            |
+---------------------+----------------------------+
+-------------------+
| interrupted_query |
+-------------------+
|                 1 |
+-------------------+
```

> ⚠️ This example contains statements that **fail on purpose**; the `ERROR …` lines in the output are real server messages and are part of the lesson.


<a id="t186"></a>
### 186. Display MySQL version

**Group:** MySQL Administration › Section 2. System variables

**📖 Description**

- Several ways: SELECT VERSION(); SELECT @@version; SHOW VARIABLES LIKE 'version%'; from the shell mysql --version or mysqld --version; mysqladmin version shows server and uptime details.
- The string contains major.minor.patch (8.0.42) plus a distribution suffix (e.g. -0ubuntu0.20.04.1); version_comment tells the build (Community Server, Ubuntu).
- Version affects features: window functions/CTEs 8.0, EXCEPT/INTERSECT 8.0.31, functional indexes 8.0.13, CHECK enforced 8.0.16.
- Conditional comments such as /\*!80000 … \*/ run only on 8.0+.
- MariaDB reports its own version number (e.g. 10.11).
- information_schema and sys schema versions follow the server.
- Always check version before using a new feature in a script.

**🧩 Syntax**

```sql
SELECT VERSION();
SELECT @@version, @@version_comment;
mysql --version
```

**📥 Existing Output – Before**

> —

**▶️ Example**

```sql
SELECT VERSION() AS version, @@version_comment AS comment, @@version_compile_os AS os, @@version_compile_machine AS machine;
SHOW VARIABLES LIKE 'version%';
SELECT /*!80000 'server is 8.0 or newer' */ AS conditional_comment;
$ mysql --version
$ mysqladmin -u root -p version | grep -E 'Server version|Uptime'
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+-------------------------+----------+-------+---------+
| version                 | comment  | os    | machine |
+-------------------------+----------+-------+---------+
| 8.0.42-0ubuntu0.20.04.1 | (Ubuntu) | Linux | x86_64  |
+-------------------------+----------+-------+---------+
+-------------------------+-------------------------+
| Variable_name           | Value                   |
+-------------------------+-------------------------+
| version                 | 8.0.42-0ubuntu0.20.04.1 |
| version_comment         | (Ubuntu)                |
| version_compile_machine | x86_64                  |
| version_compile_os      | Linux                   |
| version_compile_zlib    | 1.3.1                   |
+-------------------------+-------------------------+
+------------------------+
| conditional_comment    |
+------------------------+
| server is 8.0 or newer |
+------------------------+
$ mysql --version
mysql  Ver 8.0.42-0ubuntu0.20.04.1 for Linux on x86_64 ((Ubuntu))
$ mysqladmin -u root -p version | grep -E 'Server version|Uptime'
Server version		8.0.42-0ubuntu0.20.04.1
Uptime:			39 min 53 sec
```


#### Section 3. MySQL storage engines


<a id="t187"></a>
### 187. Storage Engines

**Group:** MySQL Administration › Section 3. MySQL storage engines

**📖 Description**

- A storage engine handles how a table's data and indexes are stored, locked, cached and recovered; MySQL's SQL layer talks to it through a common handler API.
- Choose per table: CREATE TABLE … ENGINE=InnoDB; change with ALTER TABLE … ENGINE=.
- SHOW ENGINES lists all with SUPPORT (YES, DEFAULT, NO, DISABLED) and whether they support transactions, XA and savepoints.
- information_schema.TABLES.ENGINE shows the engine of every table.
- Default is InnoDB (since 5.5); change the server default with default_storage_engine.
- Choose by need: transactions → InnoDB; temporary in-RAM → MEMORY; archive/logging → ARCHIVE; import/export text → CSV; testing replication → BLACKHOLE.
- Mixing engines in one transaction means non-transactional parts cannot be rolled back.

**🧩 Syntax**

```sql
SHOW ENGINES;
CREATE TABLE t (...) ENGINE = engine_name;
ALTER TABLE t ENGINE = InnoDB;
```

**📥 Existing Output – Before**

Table data / query result before the example:

```sql
SELECT ENGINE, COUNT(*) AS tables FROM information_schema.TABLES WHERE TABLE_SCHEMA='fn' GROUP BY ENGINE;
```

```text
+--------+--------+
| ENGINE | tables |
+--------+--------+
| InnoDB |      5 |
+--------+--------+
```

**▶️ Example**

```sql
SELECT ENGINE, SUPPORT, TRANSACTIONS FROM information_schema.ENGINES ORDER BY ENGINE;
CREATE TABLE eng_demo (id INT) ENGINE = MyISAM;
SELECT TABLE_NAME, ENGINE FROM information_schema.TABLES WHERE TABLE_SCHEMA='fn' AND TABLE_NAME = 'eng_demo';
ALTER TABLE eng_demo ENGINE = InnoDB;
SELECT TABLE_NAME, ENGINE FROM information_schema.TABLES WHERE TABLE_SCHEMA='fn' AND TABLE_NAME = 'eng_demo';
SELECT @@default_storage_engine;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+--------------------+---------+--------------+
| ENGINE             | SUPPORT | TRANSACTIONS |
+--------------------+---------+--------------+
| ARCHIVE            | YES     | NO           |
| BLACKHOLE          | YES     | NO           |
| CSV                | YES     | NO           |
| FEDERATED          | NO      | NULL         |
| InnoDB             | DEFAULT | YES          |
| MEMORY             | YES     | NO           |
| MRG_MYISAM         | YES     | NO           |
| MyISAM             | YES     | NO           |
| PERFORMANCE_SCHEMA | YES     | NO           |
+--------------------+---------+--------------+
+------------+--------+
| TABLE_NAME | ENGINE |
+------------+--------+
| eng_demo   | MyISAM |
+------------+--------+
+------------+--------+
| TABLE_NAME | ENGINE |
+------------+--------+
| eng_demo   | InnoDB |
+------------+--------+
+--------------------------+
| @@default_storage_engine |
+--------------------------+
| InnoDB                   |
+--------------------------+
```


<a id="t188"></a>
### 188. InnoDB

**Group:** MySQL Administration › Section 3. MySQL storage engines

**📖 Description**

- InnoDB is the default, general-purpose, ACID-compliant engine: transactions, row-level locking, MVCC (consistent non-locking reads), foreign keys, crash recovery.
- Data is stored in a clustered B-tree on the primary key; secondary indexes hold the primary key as pointer.
- Durability comes from the redo log (write-ahead) and the doublewrite buffer; rollback and MVCC use undo logs.
- The buffer pool caches data and index pages in memory – the most important performance setting.
- Supports online DDL, full-text indexes, spatial indexes, compression and encryption (tablespace level).
- file-per-table tablespaces by default (innodb_file_per_table=ON); system tablespace ibdata1; general tablespaces optional.
- Isolation default is REPEATABLE READ using next-key locks to avoid phantoms.

**🧩 Syntax**

```sql
CREATE TABLE t (...) ENGINE = InnoDB;
SHOW ENGINE INNODB STATUS\G
```

**📥 Existing Output – Before**

> —

**▶️ Example**

```sql
CREATE TABLE inno (id INT PRIMARY KEY, v INT) ENGINE=InnoDB;
INSERT INTO inno VALUES (1,10),(2,20);
START TRANSACTION;
UPDATE inno SET v = 99 WHERE id = 1;
ROLLBACK;
SELECT * FROM inno ORDER BY id;
SELECT @@innodb_file_per_table AS file_per_table, @@innodb_flush_log_at_trx_commit AS flush_at_commit, @@transaction_isolation AS isolation;
SELECT ENGINE, SUPPORT, TRANSACTIONS, XA, SAVEPOINTS FROM information_schema.ENGINES WHERE ENGINE='InnoDB';
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+----+------+
| id | v    |
+----+------+
|  1 |   10 |
|  2 |   20 |
+----+------+
+----------------+-----------------+-----------------+
| file_per_table | flush_at_commit | isolation       |
+----------------+-----------------+-----------------+
|              1 |               1 | REPEATABLE-READ |
+----------------+-----------------+-----------------+
+--------+---------+--------------+------+------------+
| ENGINE | SUPPORT | TRANSACTIONS | XA   | SAVEPOINTS |
+--------+---------+--------------+------+------------+
| InnoDB | DEFAULT | YES          | YES  | YES        |
+--------+---------+--------------+------+------------+
```


<a id="t189"></a>
### 189. MyISAM

**Group:** MySQL Administration › Section 3. MySQL storage engines

**📖 Description**

- MyISAM was the default before MySQL 5.5; it stores each table in three files (.frm gone in 8.0: .MYD data, .MYI index).
- No transactions, no foreign keys, no crash safety: after a crash tables may need REPAIR TABLE.
- Locking is table-level, so concurrent writes block each other.
- Fast for read-mostly workloads and keeps an exact row count so COUNT(\*) without WHERE is instant.
- Still used for the system tables of very old versions; in 8.0 all system tables are InnoDB.
- Supports FULLTEXT and spatial indexes (InnoDB does too now).
- Recommendation: avoid for new designs and convert existing MyISAM tables to InnoDB.

**🧩 Syntax**

```sql
CREATE TABLE t (...) ENGINE = MyISAM;
REPAIR TABLE t;
```

**📥 Existing Output – Before**

> —

**▶️ Example**

```sql
CREATE TABLE myi (id INT PRIMARY KEY, v VARCHAR(10)) ENGINE=MyISAM;
INSERT INTO myi VALUES (1,'a'),(2,'b');
START TRANSACTION;
INSERT INTO myi VALUES (3,'c');
ROLLBACK;
SELECT * FROM myi ORDER BY id;
SELECT TABLE_NAME, ENGINE, TABLE_ROWS FROM information_schema.TABLES WHERE TABLE_SCHEMA='fn' AND TABLE_NAME='myi';
$ ls /var/lib/mysql/fn | grep myi
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+----+------+
| id | v    |
+----+------+
|  1 | a    |
|  2 | b    |
|  3 | c    |
+----+------+
+------------+--------+------------+
| TABLE_NAME | ENGINE | TABLE_ROWS |
+------------+--------+------------+
| myi        | MyISAM |          3 |
+------------+--------+------------+
$ ls /var/lib/mysql/fn | grep myi
myi_7412.sdi
myi.MYD
myi.MYI
```


<a id="t190"></a>
### 190. MERGE

**Group:** MySQL Administration › Section 3. MySQL storage engines

**📖 Description**

- The MERGE (MRG_MYISAM) engine is a logical view over several identical MyISAM tables so that they can be queried as one table.
- All underlying tables must have exactly the same column and index definitions and be MyISAM.
- UNION=(t1,t2,…) lists the tables; INSERT_METHOD=FIRST
- LAST
- NO decides where inserts go.
- Useful for old-style log tables split by month; today partitioning (InnoDB) or views with UNION ALL are preferred.
- Dropping the MERGE table does not drop the underlying tables.
- No foreign keys or transactions.
- The engine may be listed as MRG_MYISAM in SHOW ENGINES.

**🧩 Syntax**

```sql
CREATE TABLE m (...) ENGINE=MERGE UNION=(t1,t2) INSERT_METHOD=LAST;
```

**📥 Existing Output – Before**

> —

**▶️ Example**

```sql
CREATE TABLE log_jan (id INT, msg VARCHAR(10), KEY(id)) ENGINE=MyISAM;
CREATE TABLE log_feb (id INT, msg VARCHAR(10), KEY(id)) ENGINE=MyISAM;
INSERT INTO log_jan VALUES (1,'jan-a'),(2,'jan-b');
INSERT INTO log_feb VALUES (3,'feb-a');
CREATE TABLE log_all (id INT, msg VARCHAR(10), KEY(id)) ENGINE=MERGE UNION=(log_jan,log_feb) INSERT_METHOD=LAST;
SELECT * FROM log_all ORDER BY id;
INSERT INTO log_all VALUES (4,'new');
SELECT 'in log_feb' AS where_inserted, COUNT(*) AS n FROM log_feb WHERE id = 4;
SHOW CREATE TABLE log_all\G
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+------+-------+
| id   | msg   |
+------+-------+
|    1 | jan-a |
|    2 | jan-b |
|    3 | feb-a |
+------+-------+
+----------------+---+
| where_inserted | n |
+----------------+---+
| in log_feb     | 1 |
+----------------+---+
*************************** 1. row ***************************
       Table: log_all
Create Table: CREATE TABLE `log_all` (
  `id` int DEFAULT NULL,
  `msg` varchar(10) DEFAULT NULL,
  KEY `id` (`id`)
) ENGINE=MRG_MyISAM DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci INSERT_METHOD=LAST UNION=(`log_jan`,`log_feb`)
```


<a id="t191"></a>
### 191. ARCHIVE

**Group:** MySQL Administration › Section 3. MySQL storage engines

**📖 Description**

- ARCHIVE stores rows compressed with zlib in a single .ARZ file, giving very small storage for historical data.
- Only INSERT and SELECT are allowed – no UPDATE, DELETE or REPLACE.
- Supports one index only: an AUTO_INCREMENT column index (not even a normal secondary index).
- Rows are compressed on insert and read sequentially – fast writes, slow selective reads.
- No transactions; no foreign keys.
- Suited to audit logs, event history and data kept for compliance.
- In practice InnoDB compressed tables or partition-and-drop strategies are common alternatives.

**🧩 Syntax**

```sql
CREATE TABLE t (...) ENGINE = ARCHIVE;
```

**📥 Existing Output – Before**

> —

**▶️ Example**

```sql
CREATE TABLE arch (id INT AUTO_INCREMENT PRIMARY KEY, event VARCHAR(20), at DATETIME) ENGINE=ARCHIVE;
INSERT INTO arch (event, at) VALUES ('login','2024-01-01 10:00:00'),('logout','2024-01-01 11:00:00');
SELECT * FROM arch;
UPDATE arch SET event = 'x' WHERE id = 1;
DELETE FROM arch WHERE id = 1;
CREATE INDEX idx_event ON arch (event);
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+----+--------+---------------------+
| id | event  | at                  |
+----+--------+---------------------+
|  1 | login  | 2024-01-01 10:00:00 |
|  2 | logout | 2024-01-01 11:00:00 |
+----+--------+---------------------+
ERROR 1031 (HY000) at line 4: Table storage engine for 'arch' doesn't have this option
ERROR 1031 (HY000) at line 5: Table storage engine for 'arch' doesn't have this option
ERROR 1069 (42000) at line 6: Too many keys specified; max 1 keys allowed
```

> ⚠️ This example contains statements that **fail on purpose**; the `ERROR …` lines in the output are real server messages and are part of the lesson.


<a id="t192"></a>
### 192. BLACKHOLE

**Group:** MySQL Administration › Section 3. MySQL storage engines

**📖 Description**

- BLACKHOLE accepts writes and discards them – the table always appears empty, like /dev/null.
- The statements are still written to the binary log, so a BLACKHOLE table on an intermediate replica can act as a replication relay/filter without storing data.
- Used to measure the overhead of the rest of the stack, to test applications that write heavily, and for replication topologies.
- Triggers on a BLACKHOLE table still fire for inserts.
- It supports indexes but they are meaningless.
- Selects return no rows; UPDATE/DELETE affect zero rows.
- Check availability in SHOW ENGINES (YES in the default build).

**🧩 Syntax**

```sql
CREATE TABLE t (...) ENGINE = BLACKHOLE;
```

**📥 Existing Output – Before**

> —

**▶️ Example**

```sql
CREATE TABLE bh (id INT, v VARCHAR(10)) ENGINE=BLACKHOLE;
CREATE TABLE bh_log (n INT AUTO_INCREMENT PRIMARY KEY, copy_of INT);
CREATE TRIGGER trg_bh_ai AFTER INSERT ON bh FOR EACH ROW INSERT INTO bh_log (copy_of) VALUES (NEW.id);
INSERT INTO bh VALUES (1,'a'),(2,'b'),(3,'c');
SELECT ROW_COUNT() AS rows_reported;
SELECT COUNT(*) AS rows_stored_in_blackhole FROM bh;
SELECT COUNT(*) AS trigger_fired_times FROM bh_log;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+---------------+
| rows_reported |
+---------------+
|             3 |
+---------------+
+--------------------------+
| rows_stored_in_blackhole |
+--------------------------+
|                        0 |
+--------------------------+
+---------------------+
| trigger_fired_times |
+---------------------+
|                   3 |
+---------------------+
```


<a id="t193"></a>
### 193. MEMORY

**Group:** MySQL Administration › Section 3. MySQL storage engines

**📖 Description**

- MEMORY (formerly HEAP) keeps table data in RAM; data is lost at restart (the table structure stays).
- Default index type is HASH (fast equality lookups) – BTREE can be chosen for range scans.
- Fixed-length row format; BLOB/TEXT columns are not supported, VARCHAR is stored as CHAR-like.
- Table-level locking; limited by max_heap_table_size per table.
- Useful for small lookup tables, caches and session data, though InnoDB with a large buffer pool is usually as fast.
- The server uses internal MEMORY/TempTable structures for temporary results (internal_tmp_mem_storage_engine).
- Not safe for data that must survive a crash or restart.

**🧩 Syntax**

```sql
CREATE TABLE t (...) ENGINE = MEMORY;
INDEX USING BTREE (col)
```

**📥 Existing Output – Before**

> —

**▶️ Example**

```sql
CREATE TABLE mem (id INT PRIMARY KEY, token CHAR(8), INDEX USING BTREE (token)) ENGINE=MEMORY;
INSERT INTO mem VALUES (1,'abc'),(2,'def');
SELECT * FROM mem;
SELECT @@max_heap_table_size/1024/1024 AS max_mb;
CREATE TABLE mem2 (id INT, doc TEXT) ENGINE=MEMORY;
SHOW INDEX FROM mem;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+----+-------+
| id | token |
+----+-------+
|  1 | abc   |
|  2 | def   |
+----+-------+
+-------------+
| max_mb      |
+-------------+
| 16.00000000 |
+-------------+
+-------+------------+----------+--------------+-------------+-----------+-------------+----------+--------+------+------------+---------+---------------+---------+------------+
| Table | Non_unique | Key_name | Seq_in_index | Column_name | Collation | Cardinality | Sub_part | Packed | Null | Index_type | Comment | Index_comment | Visible | Expression |
+-------+------------+----------+--------------+-------------+-----------+-------------+----------+--------+------+------------+---------+---------------+---------+------------+
| mem   |          0 | PRIMARY  |            1 | id          | NULL      |           2 |     NULL |   NULL |      | HASH       |         |               | YES     | NULL       |
| mem   |          1 | token    |            1 | token       | A         |        NULL |     NULL |   NULL | YES  | BTREE      |         |               | YES     | NULL       |
+-------+------------+----------+--------------+-------------+-----------+-------------+----------+--------+------+------------+---------+---------------+---------+------------+
ERROR 1163 (42000) at line 5: The used table type doesn't support BLOB/TEXT columns
```

> ⚠️ This example contains statements that **fail on purpose**; the `ERROR …` lines in the output are real server messages and are part of the lesson.


<a id="t194"></a>
### 194. CSV

**Group:** MySQL Administration › Section 3. MySQL storage engines

**📖 Description**

- The CSV engine stores each table as a plain comma-separated text file (.CSV) in the database directory, with a .CSM metadata file.
- The file can be edited with a text editor or spreadsheet and read by the table after FLUSH TABLE.
- Limitations: no indexes, no NULL values (all columns must be NOT NULL), no partitioning, no transactions.
- Handy for exchanging data with other tools without export/import commands.
- Values are quoted with double quotes in the file.
- Never edit the file while the server writes to it; run FLUSH TABLES first.
- For large imports use LOAD DATA into InnoDB.

**🧩 Syntax**

```sql
CREATE TABLE t (col type NOT NULL, ...) ENGINE = CSV;
```

**📥 Existing Output – Before**

> —

**▶️ Example**

```sql
CREATE TABLE csvt (id INT NOT NULL, name VARCHAR(20) NOT NULL) ENGINE=CSV;
INSERT INTO csvt VALUES (1,'Asha'),(2,'Ravi, K');
SELECT * FROM csvt;
$ ls /var/lib/mysql/fn | grep csvt
$ cat /var/lib/mysql/fn/csvt.CSV
CREATE TABLE csv_null (id INT) ENGINE=CSV;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+----+---------+
| id | name    |
+----+---------+
|  1 | Asha    |
|  2 | Ravi, K |
+----+---------+
$ ls /var/lib/mysql/fn | grep csvt
csvt_7445.sdi
csvt.CSM
csvt.CSV
$ cat /var/lib/mysql/fn/csvt.CSV
1,"Asha"
2,"Ravi, K"
ERROR 1178 (42000) at line 1: The storage engine for the table doesn't support nullable columns
```

> ⚠️ This example contains statements that **fail on purpose**; the `ERROR …` lines in the output are real server messages and are part of the lesson.


#### Section 4. InnoDB storage engine configuration


<a id="t195"></a>
### 195. InnoDB Architecture

**Group:** MySQL Administration › Section 4. InnoDB storage engine configuration

**📖 Description**

- In memory: the buffer pool (cache of data and index pages, LRU with young/old sublists), change buffer (delayed secondary-index changes), adaptive hash index, and the log buffer.
- On disk: system tablespace (ibdata1: data dictionary legacy, change buffer, doublewrite in older versions), per-table .ibd files, undo tablespaces, redo log (#innodb_redo in 8.0.30+), doublewrite files.
- Write path: change page in buffer pool → write redo record to the log buffer → flush log at commit (innodb_flush_log_at_trx_commit=1 for full durability) → page cleaner threads flush dirty pages later with a checkpoint.
- MVCC: undo logs keep old row versions so readers do not block writers.
- Background threads: master, purge (cleans undo), page cleaners, read/write I/O threads, log writer.
- Crash recovery replays the redo log forward and undoes uncommitted transactions with undo logs.
- Inspect with SHOW ENGINE INNODB STATUS, information_schema.INNODB_\* tables and performance_schema.

**🧩 Syntax**

```sql
SHOW ENGINE INNODB STATUS\G
SELECT * FROM information_schema.INNODB_BUFFER_POOL_STATS;
```

**📥 Existing Output – Before**

> —

**▶️ Example**

```sql
SELECT POOL_ID, POOL_SIZE, DATABASE_PAGES, FREE_BUFFERS FROM information_schema.INNODB_BUFFER_POOL_STATS;
SHOW GLOBAL STATUS LIKE 'Innodb_buffer_pool_pages%';
SELECT @@innodb_page_size AS page_size, @@innodb_log_buffer_size/1024/1024 AS log_buffer_mb, @@innodb_flush_log_at_trx_commit AS flush_mode, @@innodb_doublewrite AS doublewrite;
SELECT FILE_NAME, TABLESPACE_NAME FROM information_schema.FILES WHERE FILE_TYPE IN ('TABLESPACE') AND TABLESPACE_NAME IN ('innodb_system','innodb_undo_001') ;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+---------+-----------+----------------+--------------+
| POOL_ID | POOL_SIZE | DATABASE_PAGES | FREE_BUFFERS |
+---------+-----------+----------------+--------------+
|       0 |      8192 |           4142 |         4034 |
+---------+-----------+----------------+--------------+
+----------------------------------+-------+
| Variable_name                    | Value |
+----------------------------------+-------+
| Innodb_buffer_pool_pages_data    | 4142  |
| Innodb_buffer_pool_pages_dirty   | 898   |
| Innodb_buffer_pool_pages_flushed | 62958 |
| Innodb_buffer_pool_pages_free    | 4034  |
| Innodb_buffer_pool_pages_misc    | 16    |
| Innodb_buffer_pool_pages_total   | 8192  |
+----------------------------------+-------+
+-----------+---------------+------------+-------------+
| page_size | log_buffer_mb | flush_mode | doublewrite |
+-----------+---------------+------------+-------------+
|     16384 |   16.00000000 |          1 | ON          |
+-----------+---------------+------------+-------------+
+-----------+-----------------+
| FILE_NAME | TABLESPACE_NAME |
+-----------+-----------------+
| ./ibdata1 | innodb_system   |
+-----------+-----------------+
```


<a id="t196"></a>
### 196. innodb_buffer_pool_size

**Group:** MySQL Administration › Section 4. InnoDB storage engine configuration

**📖 Description**

- innodb_buffer_pool_size is the memory InnoDB uses to cache table and index data; it is the single most important InnoDB setting.
- Typical guideline for a dedicated database server: 50–75% of RAM (leave room for connections, OS cache, other buffers).
- Dynamic since 5.7: SET GLOBAL innodb_buffer_pool_size = n resizes online in chunks (value is rounded to a multiple of chunk_size × instances).
- Measure effectiveness with the hit ratio: 1 − Innodb_buffer_pool_reads / Innodb_buffer_pool_read_requests (aim above 99%).
- A too-small pool causes disk reads; a too-large pool causes swapping, which is worse.
- Persist in my.cnf: innodb_buffer_pool_size = 8G.
- Warm cache is saved/loaded across restarts by innodb_buffer_pool_dump_at_shutdown/load_at_startup.

**🧩 Syntax**

```sql
SET GLOBAL innodb_buffer_pool_size = bytes;
[mysqld]
innodb_buffer_pool_size = 8G
```

**📥 Existing Output – Before**

> —

**▶️ Example**

```sql
SELECT @@innodb_buffer_pool_size/1024/1024 AS size_mb, @@innodb_buffer_pool_chunk_size/1024/1024 AS chunk_mb, @@innodb_buffer_pool_instances AS instances;
SET GLOBAL innodb_buffer_pool_size = 268435456;
SELECT SLEEP(2) AS wait_for_online_resize;
SELECT @@innodb_buffer_pool_size/1024/1024 AS new_size_mb;
SELECT ROUND(100*(1 - (SELECT VARIABLE_VALUE FROM performance_schema.global_status WHERE VARIABLE_NAME='Innodb_buffer_pool_reads')/(SELECT VARIABLE_VALUE FROM performance_schema.global_status WHERE VARIABLE_NAME='Innodb_buffer_pool_read_requests')),3) AS hit_ratio_percent;
SET GLOBAL innodb_buffer_pool_size = 134217728;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+--------------+--------------+-----------+
| size_mb      | chunk_mb     | instances |
+--------------+--------------+-----------+
| 128.00000000 | 128.00000000 |         1 |
+--------------+--------------+-----------+
+------------------------+
| wait_for_online_resize |
+------------------------+
|                      0 |
+------------------------+
+--------------+
| new_size_mb  |
+--------------+
| 256.00000000 |
+--------------+
+-------------------+
| hit_ratio_percent |
+-------------------+
|            99.989 |
+-------------------+
```


<a id="t197"></a>
### 197. innodb_buffer_pool_instances

**Group:** MySQL Administration › Section 4. InnoDB storage engine configuration

**📖 Description**

- innodb_buffer_pool_instances divides the buffer pool into N independent regions, each with its own mutexes, free list, LRU and flush list – this reduces contention on busy multi-core servers.
- Default 8 when the pool is ≥ 1 GB (1 for smaller pools).
- It is read-only: change in my.cnf and restart.
- Each instance should be at least 1 GB; MySQL lowers the count if the pool is smaller.
- Rule: innodb_buffer_pool_size must be a multiple of innodb_buffer_pool_chunk_size × instances.
- Useful range: 1–64; more instances only help with high concurrency.
- Check per-instance stats in information_schema.INNODB_BUFFER_POOL_STATS.

**🧩 Syntax**

```sql
[mysqld]
innodb_buffer_pool_instances = 8
```

**📥 Existing Output – Before**

> —

**▶️ Example**

```sql
SELECT @@innodb_buffer_pool_instances AS instances, @@innodb_buffer_pool_size/1024/1024 AS pool_mb;
SELECT POOL_ID, POOL_SIZE FROM information_schema.INNODB_BUFFER_POOL_STATS;
SET GLOBAL innodb_buffer_pool_instances = 4;
$ printf '[mysqld]\ninnodb_buffer_pool_size=2G\ninnodb_buffer_pool_instances=4\n' > /var/lib/mysql-files/bp.cnf
$ mysqld --defaults-file=/var/lib/mysql-files/bp.cnf --validate-config && echo 'config OK'
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+-----------+--------------+
| instances | pool_mb      |
+-----------+--------------+
|         1 | 128.00000000 |
+-----------+--------------+
+---------+-----------+
| POOL_ID | POOL_SIZE |
+---------+-----------+
|       0 |      8192 |
+---------+-----------+
ERROR 1238 (HY000) at line 3: Variable 'innodb_buffer_pool_instances' is a read only variable
$ printf '[mysqld]\ninnodb_buffer_pool_size=2G\ninnodb_buffer_pool_instances=4\n' > /var/lib/mysql-files/bp.cnf
$ mysqld --defaults-file=/var/lib/mysql-files/bp.cnf --validate-config && echo 'config OK'
config OK
```

> ⚠️ This example contains statements that **fail on purpose**; the `ERROR …` lines in the output are real server messages and are part of the lesson.


<a id="t198"></a>
### 198. innodb_buffer_pool_chunk_size

**Group:** MySQL Administration › Section 4. InnoDB storage engine configuration

**📖 Description**

- The buffer pool is allocated and resized in chunks; innodb_buffer_pool_chunk_size (default 128 MB) is the chunk size.
- innodb_buffer_pool_size is automatically rounded up to a multiple of chunk_size × innodb_buffer_pool_instances.
- Read-only at runtime: set it in my.cnf (or on the command line) and restart.
- If chunk_size × instances is larger than the requested pool size, chunk_size is reduced to pool_size / instances.
- Smaller chunks give finer online resize steps; larger chunks reduce overhead for very large pools.
- Example: pool 3 GB, instances 8, chunk 128 MB → multiple 1 GB → pool becomes 3 GB; request 3.1 GB → rounds to 4 GB.
- Changing it needs a restart so plan it with other static settings.

**🧩 Syntax**

```sql
[mysqld]
innodb_buffer_pool_chunk_size = 134217728
```

**📥 Existing Output – Before**

> —

**▶️ Example**

```sql
SELECT @@innodb_buffer_pool_chunk_size/1024/1024 AS chunk_mb, @@innodb_buffer_pool_instances AS instances, @@innodb_buffer_pool_size/1024/1024 AS pool_mb;
SELECT @@innodb_buffer_pool_chunk_size * @@innodb_buffer_pool_instances / 1024 / 1024 AS rounding_unit_mb;
SET GLOBAL innodb_buffer_pool_size = 200 * 1024 * 1024;
SELECT SLEEP(2) AS wait_for_online_resize;
SELECT @@innodb_buffer_pool_size/1024/1024 AS rounded_pool_mb;
SET GLOBAL innodb_buffer_pool_size = 134217728;
SET GLOBAL innodb_buffer_pool_chunk_size = 67108864;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+--------------+-----------+--------------+
| chunk_mb     | instances | pool_mb      |
+--------------+-----------+--------------+
| 128.00000000 |         1 | 128.00000000 |
+--------------+-----------+--------------+
+------------------+
| rounding_unit_mb |
+------------------+
|     128.00000000 |
+------------------+
+------------------------+
| wait_for_online_resize |
+------------------------+
|                      0 |
+------------------------+
+-----------------+
| rounded_pool_mb |
+-----------------+
|    256.00000000 |
+-----------------+
ERROR 1238 (HY000) at line 7: Variable 'innodb_buffer_pool_chunk_size' is a read only variable
```

> ⚠️ This example contains statements that **fail on purpose**; the `ERROR …` lines in the output are real server messages and are part of the lesson.


<a id="t199"></a>
### 199. innodb_flush_method

**Group:** MySQL Administration › Section 4. InnoDB storage engine configuration

**📖 Description**

- innodb_flush_method controls how InnoDB opens and flushes data and log files and therefore whether the operating system file cache is bypassed.
- Linux values: fsync (default), O_DSYNC, O_DIRECT, O_DIRECT_NO_FSYNC; Windows: unbuffered, normal.
- O_DIRECT bypasses the OS cache for data files (avoids double buffering with the buffer pool) and is the common recommendation on dedicated servers with a large buffer pool; redo logs are still flushed with fsync.
- O_DIRECT_NO_FSYNC skips fsync after writes (not safe on some file systems).
- Read-only: set in my.cnf and restart; test with your storage (RAID with battery cache, SSD, network storage).
- Related: innodb_flush_log_at_trx_commit (1/0/2) for commit durability and innodb_io_capacity for background flushing.
- With innodb_dedicated_server=ON MySQL picks O_DIRECT_NO_FSYNC automatically.

**🧩 Syntax**

```sql
[mysqld]
innodb_flush_method = O_DIRECT
```

**📥 Existing Output – Before**

> —

**▶️ Example**

```sql
SELECT @@innodb_flush_method AS flush_method, @@innodb_flush_log_at_trx_commit AS commit_flush, @@innodb_io_capacity AS io_capacity;
SET GLOBAL innodb_flush_method = 'O_DIRECT';
$ printf '[mysqld]\ninnodb_flush_method=O_DIRECT\n' > /var/lib/mysql-files/fm.cnf
$ mysqld --defaults-file=/var/lib/mysql-files/fm.cnf --validate-config && echo 'config OK'
$ printf '[mysqld]\ninnodb_flush_method=BAD\n' > /var/lib/mysql-files/fm2.cnf; mysqld --defaults-file=/var/lib/mysql-files/fm2.cnf --validate-config 2>&1 | grep -E 'ERROR' | head -2
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+--------------+--------------+-------------+
| flush_method | commit_flush | io_capacity |
+--------------+--------------+-------------+
| fsync        |            1 |         200 |
+--------------+--------------+-------------+
ERROR 1238 (HY000) at line 2: Variable 'innodb_flush_method' is a read only variable
$ printf '[mysqld]\ninnodb_flush_method=O_DIRECT\n' > /var/lib/mysql-files/fm.cnf
$ mysqld --defaults-file=/var/lib/mysql-files/fm.cnf --validate-config && echo 'config OK'
config OK
$ printf '[mysqld]\ninnodb_flush_method=BAD\n' > /var/lib/mysql-files/fm2.cnf; mysqld --defaults-file=/var/lib/mysql-files/fm2.cnf --validate-config 2>&1 | grep -E 'ERROR' | head -2
2026-12-10T11:44:56.608363Z 0 [ERROR] [MY-000077] [Server] /usr/sbin/mysqld: Error while setting value 'BAD' to 'innodb-flush-method'.
2026-12-10T11:44:56.608378Z 0 [ERROR] [MY-010746] [Server] Parsing options for plugin 'InnoDB' failed.
```

> ⚠️ This example contains statements that **fail on purpose**; the `ERROR …` lines in the output are real server messages and are part of the lesson.


<a id="t200"></a>
### 200. innodb_dedicated_server

**Group:** MySQL Administration › Section 4. InnoDB storage engine configuration

**📖 Description**

- innodb_dedicated_server=ON (MySQL 8.0.3+) lets MySQL auto-size InnoDB settings from the server's RAM, assuming the machine is dedicated to MySQL.
- It sets innodb_buffer_pool_size (about 12.5% of RAM if &lt; 1 GB, 50% if up to 4 GB, 75% above), innodb_redo_log_capacity / log file size, and innodb_flush_method=O_DIRECT_NO_FSYNC.
- Do not enable it on shared servers (other apps, containers with limited RAM unknown to MySQL).
- Explicit manual settings of the same variables override it (a warning appears).
- Static variable: set in my.cnf and restart.
- Good default for cloud VMs where MySQL is the only workload.
- Check the effect with SELECT @@innodb_buffer_pool_size after restart.

**🧩 Syntax**

```sql
[mysqld]
innodb_dedicated_server = ON
```

**📥 Existing Output – Before**

> —

**▶️ Example**

```sql
SELECT @@innodb_dedicated_server AS dedicated, @@innodb_buffer_pool_size/1024/1024 AS pool_mb, @@innodb_flush_method AS flush_method;
$ printf '[mysqld]\ninnodb_dedicated_server=ON\n' > /var/lib/mysql-files/ded.cnf
$ mysqld --defaults-file=/var/lib/mysql-files/ded.cnf --validate-config && echo 'config OK'
$ grep MemTotal /proc/meminfo
SET GLOBAL innodb_dedicated_server = ON;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+-----------+--------------+--------------+
| dedicated | pool_mb      | flush_method |
+-----------+--------------+--------------+
|         0 | 128.00000000 | fsync        |
+-----------+--------------+--------------+
$ printf '[mysqld]\ninnodb_dedicated_server=ON\n' > /var/lib/mysql-files/ded.cnf
$ mysqld --defaults-file=/var/lib/mysql-files/ded.cnf --validate-config && echo 'config OK'
config OK
$ grep MemTotal /proc/meminfo
MemTotal:       32577012 kB
ERROR 1238 (HY000) at line 1: Variable 'innodb_dedicated_server' is a read only variable
```

> ⚠️ This example contains statements that **fail on purpose**; the `ERROR …` lines in the output are real server messages and are part of the lesson.


#### Section 5. MySQL server logs


<a id="t201"></a>
### 201. Binary Logs

**Group:** MySQL Administration › Section 5. MySQL server logs

**📖 Description**

- The binary log records every data-changing event (DDL and DML) in order, in binary files named binlog.000001 … plus an index file.
- Two main uses: replication (replicas read the source's binlog) and point-in-time recovery (replay events after a backup).
- Enabled by default in MySQL 8.0 (log_bin=ON); format is ROW by default (binlog_format) – ROW logs changed row images, STATEMENT logs SQL text, MIXED chooses.
- Rotate with FLUSH BINARY LOGS or when max_binlog_size is reached; retention by binlog_expire_logs_seconds (default 30 days) or PURGE BINARY LOGS.
- View with SHOW BINARY LOGS, SHOW MASTER STATUS (SHOW BINARY LOG STATUS from 8.2), SHOW BINLOG EVENTS and the mysqlbinlog tool.
- They consume disk – monitor and expire them; protect them like data.
- server-id is required when binary logging is on.

**🧩 Syntax**

```sql
SHOW BINARY LOGS;
SHOW MASTER STATUS;
SHOW BINLOG EVENTS IN 'binlog.000001' LIMIT 5;
mysqlbinlog binlog.000001
PURGE BINARY LOGS TO 'binlog.000003';
```

**📥 Existing Output – Before**

> —

**▶️ Example**

```sql
SELECT @@log_bin AS enabled, @@binlog_format AS format, @@binlog_expire_logs_seconds/86400 AS keep_days, @@server_id AS server_id;
RESET MASTER;
FLUSH BINARY LOGS;
SHOW BINARY LOGS;
CREATE TABLE bl (id INT);
INSERT INTO bl VALUES (1),(2);
SHOW MASTER STATUS;
$ mysqlbinlog --base64-output=DECODE-ROWS -v /var/lib/mysql/$(mysql -u root -p -Nse 'SHOW MASTER STATUS' | cut -f1) | grep -E '^(### INSERT INTO|###   @1)' | head -6
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+---------+--------+-----------+-----------+
| enabled | format | keep_days | server_id |
+---------+--------+-----------+-----------+
|       1 | ROW    |   30.0000 |         1 |
+---------+--------+-----------+-----------+
+---------------+-----------+-----------+
| Log_name      | File_size | Encrypted |
+---------------+-----------+-----------+
| binlog.000001 |       201 | No        |
| binlog.000002 |       157 | No        |
+---------------+-----------+-----------+
+---------------+----------+--------------+------------------+-------------------+
| File          | Position | Binlog_Do_DB | Binlog_Ignore_DB | Executed_Gtid_Set |
+---------------+----------+--------------+------------------+-------------------+
| binlog.000002 |      616 |              |                  |                   |
+---------------+----------+--------------+------------------+-------------------+
$ mysqlbinlog --base64-output=DECODE-ROWS -v /var/lib/mysql/$(mysql -u root -p -Nse 'SHOW MASTER STATUS' | cut -f1) | grep -E '^(### INSERT INTO|###   @1)' | head -6
### INSERT INTO `fn`.`bl`
###   @1=1
### INSERT INTO `fn`.`bl`
###   @1=2
```


<a id="t202"></a>
### 202. Disable Binary Logs

**Group:** MySQL Administration › Section 5. MySQL server logs

**📖 Description**

- Binary logging can be turned off for the whole server or only for specific statements or sessions.
- Whole server: start with --skip-log-bin (or --disable-log-bin) or put skip-log-bin (or disable_log_bin) in [mysqld] and restart – it is read-only at runtime.
- Per session: SET sql_log_bin = 0 (needs SYSTEM_VARIABLES_ADMIN or SUPER) – statements in that session are not written; useful for bulk fixes that should not replicate.
- Without a binary log there is no replication source and no point-in-time recovery, so only disable it on throw-away or dev servers.
- Existing binlog files stay until purged: PURGE BINARY LOGS BEFORE 'date' or RESET MASTER (deletes all – dangerous).
- Check with SELECT @@log_bin; and SHOW BINARY LOGS (error 'You are not using binary logging').
- MySQL 8.0 enables it by default, unlike 5.7.

**🧩 Syntax**

```sql
[mysqld]
skip-log-bin
SET sql_log_bin = 0;
PURGE BINARY LOGS BEFORE NOW();
```

**📥 Existing Output – Before**

> —

**▶️ Example**

```sql
RESET MASTER;
CREATE TABLE nolog (id INT);
SHOW MASTER STATUS;
INSERT INTO nolog VALUES (1);
SHOW MASTER STATUS;
SET sql_log_bin = 0;
INSERT INTO nolog VALUES (2);
SHOW MASTER STATUS;
SET sql_log_bin = 1;
SELECT COUNT(*) AS rows_present_but_not_logged FROM nolog;
$ printf '[mysqld]\nskip-log-bin\n' > /var/lib/mysql-files/nobin.cnf
$ mysqld --defaults-file=/var/lib/mysql-files/nobin.cnf --validate-config && echo 'config OK'
SET GLOBAL log_bin = 0;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+---------------+----------+--------------+------------------+-------------------+
| File          | Position | Binlog_Do_DB | Binlog_Ignore_DB | Executed_Gtid_Set |
+---------------+----------+--------------+------------------+-------------------+
| binlog.000001 |      345 |              |                  |                   |
+---------------+----------+--------------+------------------+-------------------+
+---------------+----------+--------------+------------------+-------------------+
| File          | Position | Binlog_Do_DB | Binlog_Ignore_DB | Executed_Gtid_Set |
+---------------+----------+--------------+------------------+-------------------+
| binlog.000001 |      617 |              |                  |                   |
+---------------+----------+--------------+------------------+-------------------+
+---------------+----------+--------------+------------------+-------------------+
| File          | Position | Binlog_Do_DB | Binlog_Ignore_DB | Executed_Gtid_Set |
+---------------+----------+--------------+------------------+-------------------+
| binlog.000001 |      617 |              |                  |                   |
+---------------+----------+--------------+------------------+-------------------+
+-----------------------------+
| rows_present_but_not_logged |
+-----------------------------+
|                           2 |
+-----------------------------+
$ printf '[mysqld]\nskip-log-bin\n' > /var/lib/mysql-files/nobin.cnf
$ mysqld --defaults-file=/var/lib/mysql-files/nobin.cnf --validate-config && echo 'config OK'
config OK
ERROR 1238 (HY000) at line 1: Variable 'log_bin' is a read only variable
```

> ⚠️ This example contains statements that **fail on purpose**; the `ERROR …` lines in the output are real server messages and are part of the lesson.


<a id="t203"></a>
### 203. Slow Query Logs

**Group:** MySQL Administration › Section 5. MySQL server logs

**📖 Description**

- The slow query log records statements that run longer than long_query_time seconds (default 10) – the first tool for finding queries to optimise.
- Enable at runtime: SET GLOBAL slow_query_log = ON; SET GLOBAL long_query_time = 1; slow_query_log_file sets the path (default &lt;host&gt;-slow.log in datadir).
- Extra settings: log_queries_not_using_indexes, min_examined_row_limit, log_slow_admin_statements, log_output = FILE
- TABLE (mysql.slow_log).
- Each entry shows Query_time, Lock_time, Rows_sent, Rows_examined and the SQL text; a big Rows_examined vs Rows_sent ratio points to a missing index.
- Analyse with mysqldumpslow or pt-query-digest; then use EXPLAIN on the offenders.
- SET GLOBAL long_query_time only affects NEW connections – use SET SESSION long_query_time in an already open session (done in the example).
- Logging every query (long_query_time=0) is useful briefly but adds I/O.
- Rotate the log with FLUSH SLOW LOGS.

**🧩 Syntax**

```sql
SET GLOBAL slow_query_log = 'ON';
SET GLOBAL long_query_time = 1;
SET GLOBAL slow_query_log_file = '/path/slow.log';
mysqldumpslow -s t slow.log
```

**📥 Existing Output – Before**

> —

**▶️ Example**

```sql
SELECT @@slow_query_log AS enabled, @@long_query_time AS threshold, @@log_output AS output;
SET GLOBAL slow_query_log_file = '/var/lib/mysql-files/slow.log';
SET GLOBAL long_query_time = 0.5;
SET SESSION long_query_time = 0.5;
SET GLOBAL slow_query_log = ON;
SELECT SLEEP(1) AS deliberately_slow_query;
SELECT COUNT(*) AS fast_query FROM emp;
SET GLOBAL slow_query_log = OFF;
SET GLOBAL long_query_time = 10;
$ grep -v -E '^(/usr|Tcp port|Time                 Id)' /var/lib/mysql-files/slow.log | sed -E 's/^# Time: .*/# Time: <timestamp>/; s/^# User@Host: .*/# User@Host: root[root] @ localhost []/' | head -12
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+---------+-----------+--------+
| enabled | threshold | output |
+---------+-----------+--------+
|       0 | 10.000000 | FILE   |
+---------+-----------+--------+
+-------------------------+
| deliberately_slow_query |
+-------------------------+
|                       0 |
+-------------------------+
+------------+
| fast_query |
+------------+
|          7 |
+------------+
$ grep -v -E '^(/usr|Tcp port|Time                 Id)' /var/lib/mysql-files/slow.log | sed -E 's/^# Time: .*/# Time: <timestamp>/; s/^# User@Host: .*/# User@Host: root[root] @ localhost []/' | head -12
# Time: <timestamp>
# User@Host: root[root] @ localhost []
# Query_time: 1.000154  Lock_time: 0.000000 Rows_sent: 1  Rows_examined: 1
use fn;
SET timestamp=1796903101;
SELECT SLEEP(1) AS deliberately_slow_query;
```


#### Section 6. Authentication & authorizations


<a id="t204"></a>
### 204. Create Users

**Group:** MySQL Administration › Section 6. Authentication & authorizations

**📖 Description**

- CREATE USER 'name'@'host' IDENTIFIED BY 'password' creates an account; the host part limits where it may connect ('localhost', '10.0.%', '%' for anywhere).
- An account is the pair user@host – 'app'@'localhost' and 'app'@'%' are different accounts.
- Default authentication plugin in 8.0 is caching_sha2_password; older clients may need mysql_native_password.
- Useful options: PASSWORD EXPIRE, PASSWORD HISTORY n, FAILED_LOGIN_ATTEMPTS n PASSWORD_LOCK_TIME d, REQUIRE SSL, WITH MAX_USER_CONNECTIONS n, COMMENT 'text'.
- A new user has only USAGE (no privileges) – grant what is needed.
- IF NOT EXISTS avoids an error when it already exists.
- Needs the CREATE USER privilege; list accounts with SELECT user, host FROM mysql.user.

**🧩 Syntax**

```sql
CREATE USER [IF NOT EXISTS] 'user'@'host' IDENTIFIED BY 'password' [options];
```

**📥 Existing Output – Before**

Table data / query result before the example:

```sql
SELECT user, host FROM mysql.user WHERE user NOT LIKE 'mysql.%';
```

```text
+----------+-----------+
| user     | host      |
+----------+-----------+
| app_user | %         |
| root     | localhost |
+----------+-----------+
```

**▶️ Example**

```sql
CREATE USER 'report'@'localhost' IDENTIFIED BY 'Rep0rt#Pass';
CREATE USER 'app2'@'10.0.%' IDENTIFIED WITH mysql_native_password BY 'App#2pass' WITH MAX_USER_CONNECTIONS 10 PASSWORD EXPIRE INTERVAL 90 DAY FAILED_LOGIN_ATTEMPTS 3 PASSWORD_LOCK_TIME 1;
CREATE USER IF NOT EXISTS 'report'@'localhost' IDENTIFIED BY 'x';
SHOW WARNINGS;
SELECT user, host, plugin, password_expired FROM mysql.user WHERE user IN ('report','app2');
SHOW GRANTS FOR 'report'@'localhost';
CREATE USER 'report'@'localhost' IDENTIFIED BY 'x';
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+-------+------+-------------------------------------------------------+
| Level | Code | Message                                               |
+-------+------+-------------------------------------------------------+
| Note  | 3163 | Authorization ID 'report'@'localhost' already exists. |
+-------+------+-------------------------------------------------------+
+--------+-----------+-----------------------+------------------+
| user   | host      | plugin                | password_expired |
+--------+-----------+-----------------------+------------------+
| app2   | 10.0.%    | mysql_native_password | N                |
| report | localhost | caching_sha2_password | N                |
+--------+-----------+-----------------------+------------------+
+--------------------------------------------+
| Grants for report@localhost                |
+--------------------------------------------+
| GRANT USAGE ON *.* TO `report`@`localhost` |
+--------------------------------------------+
ERROR 1396 (HY000) at line 7: Operation CREATE USER failed for 'report'@'localhost'
```

> ⚠️ This example contains statements that **fail on purpose**; the `ERROR …` lines in the output are real server messages and are part of the lesson.


<a id="t205"></a>
### 205. Grant Privileges

**Group:** MySQL Administration › Section 6. Authentication & authorizations

**📖 Description**

- GRANT gives privileges to an account at a level: global (\*.\*), database (db.\*), table (db.tbl), column (tbl(col)), or routine.
- Common privileges: SELECT, INSERT, UPDATE, DELETE, CREATE, ALTER, DROP, INDEX, EXECUTE, REFERENCES, ALL PRIVILEGES; administrative ones like RELOAD, PROCESS, SUPER (deprecated, replaced by dynamic privileges), REPLICATION SLAVE.
- In MySQL 8 GRANT no longer creates users – create the user first.
- WITH GRANT OPTION lets the grantee pass the privileges on – use sparingly.
- Apply the principle of least privilege: application accounts rarely need DROP or ALTER.
- Changes take effect immediately for new sessions (no FLUSH PRIVILEGES needed when using GRANT).
- Verify with SHOW GRANTS FOR user.

**🧩 Syntax**

```sql
GRANT priv [, priv] ON db.table TO 'user'@'host' [WITH GRANT OPTION];
```

**📥 Existing Output – Before**

Table data / query result before the example:

```sql
SHOW GRANTS FOR 'report'@'localhost';
```

```text
(no rows)
```

**▶️ Example**

```sql
CREATE USER 'report'@'localhost' IDENTIFIED BY 'Rep0rt#Pass';
SHOW GRANTS FOR 'report'@'localhost';
GRANT SELECT ON fn.* TO 'report'@'localhost';
GRANT INSERT, UPDATE (salary, bonus) ON fn.emp TO 'report'@'localhost';
GRANT EXECUTE ON FUNCTION fn.nonexistent TO 'report'@'localhost';
SHOW GRANTS FOR 'report'@'localhost';
GRANT SELECT ON fn.* TO 'ghost'@'localhost';
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+--------------------------------------------+
| Grants for report@localhost                |
+--------------------------------------------+
| GRANT USAGE ON *.* TO `report`@`localhost` |
+--------------------------------------------+
+--------------------------------------------------------------------------------+
| Grants for report@localhost                                                    |
+--------------------------------------------------------------------------------+
| GRANT USAGE ON *.* TO `report`@`localhost`                                     |
| GRANT SELECT ON `fn`.* TO `report`@`localhost`                                 |
| GRANT INSERT, UPDATE (`bonus`, `salary`) ON `fn`.`emp` TO `report`@`localhost` |
+--------------------------------------------------------------------------------+
ERROR 1305 (42000) at line 5: FUNCTION nonexistent does not exist
ERROR 1410 (42000) at line 7: You are not allowed to create a user with GRANT
```

> ⚠️ This example contains statements that **fail on purpose**; the `ERROR …` lines in the output are real server messages and are part of the lesson.


<a id="t206"></a>
### 206. Revoke Privileges

**Group:** MySQL Administration › Section 6. Authentication & authorizations

**📖 Description**

- REVOKE removes privileges previously granted; the syntax mirrors GRANT: REVOKE priv ON level FROM account.
- You must revoke at the same level where it was granted (revoking ON db.\* does not remove a table-level grant).
- REVOKE ALL PRIVILEGES, GRANT OPTION FROM user clears everything but keeps the account.
- Existing sessions keep old privileges until they reconnect for global ones; db/table-level changes apply at the next statement/USE.
- Revoking a privilege that was not granted raises an error (unless IF EXISTS … IGNORE UNKNOWN USER).
- To remove the account itself use DROP USER.
- Always check SHOW GRANTS afterwards.

**🧩 Syntax**

```sql
REVOKE priv ON db.table FROM 'user'@'host';
REVOKE ALL PRIVILEGES, GRANT OPTION FROM 'user'@'host';
```

**📥 Existing Output – Before**

Table data / query result before the example:

```sql
SHOW GRANTS FOR 'report'@'localhost';
```

```text
(no rows)
```

**▶️ Example**

```sql
CREATE USER 'report'@'localhost' IDENTIFIED BY 'Rep0rt#Pass';
GRANT SELECT, INSERT, UPDATE, DELETE ON fn.* TO 'report'@'localhost';
SHOW GRANTS FOR 'report'@'localhost';
REVOKE INSERT, UPDATE, DELETE ON fn.* FROM 'report'@'localhost';
SHOW GRANTS FOR 'report'@'localhost';
REVOKE DROP ON fn.* FROM 'report'@'localhost';
REVOKE ALL PRIVILEGES, GRANT OPTION FROM 'report'@'localhost';
SHOW GRANTS FOR 'report'@'localhost';
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+------------------------------------------------------------------------+
| Grants for report@localhost                                            |
+------------------------------------------------------------------------+
| GRANT USAGE ON *.* TO `report`@`localhost`                             |
| GRANT SELECT, INSERT, UPDATE, DELETE ON `fn`.* TO `report`@`localhost` |
+------------------------------------------------------------------------+
+------------------------------------------------+
| Grants for report@localhost                    |
+------------------------------------------------+
| GRANT USAGE ON *.* TO `report`@`localhost`     |
| GRANT SELECT ON `fn`.* TO `report`@`localhost` |
+------------------------------------------------+
+--------------------------------------------+
| Grants for report@localhost                |
+--------------------------------------------+
| GRANT USAGE ON *.* TO `report`@`localhost` |
+--------------------------------------------+
```

> ⚠️ This example contains statements that **fail on purpose**; the `ERROR …` lines in the output are real server messages and are part of the lesson.


<a id="t207"></a>
### 207. Manage Roles

**Group:** MySQL Administration › Section 6. Authentication & authorizations

**📖 Description**

- Roles (MySQL 8.0+) are named sets of privileges that can be granted to users, so permissions are managed once per job function.
- CREATE ROLE 'app_read'; GRANT SELECT ON db.\* TO 'app_read'; GRANT 'app_read' TO 'user'@'host'.
- A granted role is not active until enabled: SET ROLE ALL / SET ROLE 'app_read' for the session, or SET DEFAULT ROLE ALL TO user so it activates at login; activate_all_roles_on_login=ON enables all automatically.
- Roles can be nested (role granted to role); CURRENT_ROLE() shows the active ones.
- Revoke with REVOKE role FROM user; DROP ROLE removes it.
- Roles are stored like users (account without login, locked).
- Use SHOW GRANTS FOR user USING role to see the effective privileges.

**🧩 Syntax**

```sql
CREATE ROLE 'role'; GRANT priv ON db.* TO 'role';
GRANT 'role' TO 'user'@'host';
SET DEFAULT ROLE ALL TO 'user'@'host';
SET ROLE 'role';
```

**📥 Existing Output – Before**

Table data / query result before the example:

```sql
SELECT user, host FROM mysql.user WHERE user LIKE 'r%';
```

```text
+------+-----------+
| user | host      |
+------+-----------+
| root | localhost |
+------+-----------+
```

**▶️ Example**

```sql
CREATE ROLE 'reader', 'writer';
GRANT SELECT ON fn.* TO 'reader';
GRANT INSERT, UPDATE ON fn.* TO 'writer';
CREATE USER 'ana'@'localhost' IDENTIFIED BY 'Ana#Pass1';
GRANT 'reader', 'writer' TO 'ana'@'localhost';
SET DEFAULT ROLE 'reader' TO 'ana'@'localhost';
SHOW GRANTS FOR 'ana'@'localhost';
SHOW GRANTS FOR 'ana'@'localhost' USING 'reader', 'writer';
SELECT USER, HOST, DEFAULT_ROLE_USER FROM mysql.default_roles WHERE USER = 'ana';
REVOKE 'writer' FROM 'ana'@'localhost';
DROP ROLE 'writer';
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+------------------------------------------------------+
| Grants for ana@localhost                             |
+------------------------------------------------------+
| GRANT USAGE ON *.* TO `ana`@`localhost`              |
| GRANT `reader`@`%`,`writer`@`%` TO `ana`@`localhost` |
+------------------------------------------------------+
+-------------------------------------------------------------+
| Grants for ana@localhost                                    |
+-------------------------------------------------------------+
| GRANT USAGE ON *.* TO `ana`@`localhost`                     |
| GRANT SELECT, INSERT, UPDATE ON `fn`.* TO `ana`@`localhost` |
| GRANT `reader`@`%`,`writer`@`%` TO `ana`@`localhost`        |
+-------------------------------------------------------------+
+------+-----------+-------------------+
| USER | HOST      | DEFAULT_ROLE_USER |
+------+-----------+-------------------+
| ana  | localhost | reader            |
+------+-----------+-------------------+
```


<a id="t208"></a>
### 208. Show Granted Privileges

**Group:** MySQL Administration › Section 6. Authentication & authorizations

**📖 Description**

- SHOW GRANTS (no argument) shows privileges of the current account; SHOW GRANTS FOR 'user'@'host' shows another account's (needs SELECT on mysql.\* or SHOW_ROUTINE-type rights).
- Add USING role to expand the effective privileges including roles.
- The output is a list of GRANT statements you can replay to clone an account.
- information_schema views (USER_PRIVILEGES, SCHEMA_PRIVILEGES, TABLE_PRIVILEGES, COLUMN_PRIVILEGES) and the mysql.\* grant tables give a queryable form.
- CURRENT_USER() is the authenticated account; USER() is what the client supplied.
- SHOW PRIVILEGES lists all privilege names available.
- Audit regularly for broad grants such as ALL on \*.\* or GRANT OPTION.

**🧩 Syntax**

```sql
SHOW GRANTS [FOR user [USING role]];
SELECT * FROM information_schema.SCHEMA_PRIVILEGES;
```

**📥 Existing Output – Before**

> —

**▶️ Example**

```sql
CREATE USER 'auditor'@'localhost' IDENTIFIED BY 'Aud#Pass1';
GRANT SELECT ON fn.* TO 'auditor'@'localhost';
GRANT SELECT (name), UPDATE (salary) ON fn.emp TO 'auditor'@'localhost';
SHOW GRANTS FOR 'auditor'@'localhost';
SELECT GRANTEE, TABLE_SCHEMA, PRIVILEGE_TYPE FROM information_schema.SCHEMA_PRIVILEGES WHERE GRANTEE LIKE "'auditor'%";
SELECT GRANTEE, TABLE_NAME, COLUMN_NAME, PRIVILEGE_TYPE FROM information_schema.COLUMN_PRIVILEGES WHERE GRANTEE LIKE "'auditor'%" ORDER BY COLUMN_NAME;
SELECT CURRENT_USER() AS authenticated_as;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+---------------------------------------------------------------------------------+
| Grants for auditor@localhost                                                    |
+---------------------------------------------------------------------------------+
| GRANT USAGE ON *.* TO `auditor`@`localhost`                                     |
| GRANT SELECT ON `fn`.* TO `auditor`@`localhost`                                 |
| GRANT SELECT (`name`), UPDATE (`salary`) ON `fn`.`emp` TO `auditor`@`localhost` |
+---------------------------------------------------------------------------------+
+-----------------------+--------------+----------------+
| GRANTEE               | TABLE_SCHEMA | PRIVILEGE_TYPE |
+-----------------------+--------------+----------------+
| 'auditor'@'localhost' | fn           | SELECT         |
+-----------------------+--------------+----------------+
+-----------------------+------------+-------------+----------------+
| GRANTEE               | TABLE_NAME | COLUMN_NAME | PRIVILEGE_TYPE |
+-----------------------+------------+-------------+----------------+
| 'auditor'@'localhost' | emp        | name        | SELECT         |
| 'auditor'@'localhost' | emp        | salary      | UPDATE         |
+-----------------------+------------+-------------+----------------+
+------------------+
| authenticated_as |
+------------------+
| root@localhost   |
+------------------+
```


<a id="t209"></a>
### 209. Drop users

**Group:** MySQL Administration › Section 6. Authentication & authorizations

**📖 Description**

- DROP USER [IF EXISTS] 'user'@'host' deletes the account and its privileges (not the objects it created).
- Open sessions of the dropped user stay connected until they end; kill them with KILL if needed.
- Objects with DEFINER set to the dropped user (views, procedures, triggers, events) keep running but fail with error 1449 when the definer is missing – re-create them with another definer first.
- Several accounts can be dropped at once.
- Needs the CREATE USER privilege.
- Prefer locking an account (ACCOUNT LOCK) first when unsure.
- Remember to remove the user from roles and any application configuration.

**🧩 Syntax**

```sql
DROP USER [IF EXISTS] 'user'@'host' [, 'user2'@'host2'];
```

**📥 Existing Output – Before**

Table data / query result before the example:

```sql
SELECT user, host FROM mysql.user WHERE user IN ('tmp1','tmp2');
```

```text
(no rows)
```

**▶️ Example**

```sql
CREATE USER 'tmp1'@'localhost' IDENTIFIED BY 'x1Y#2z3AB', 'tmp2'@'%' IDENTIFIED BY 'x1Y#2z3AB';
SELECT user, host FROM mysql.user WHERE user LIKE 'tmp%';
DROP USER 'tmp1'@'localhost';
DROP USER IF EXISTS 'tmp2'@'%', 'nobody'@'localhost';
SHOW WARNINGS;
SELECT user, host FROM mysql.user WHERE user LIKE 'tmp%';
DROP USER 'tmp1'@'localhost';
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+------+-----------+
| user | host      |
+------+-----------+
| tmp2 | %         |
| tmp1 | localhost |
+------+-----------+
+-------+------+-------------------------------------------------------+
| Level | Code | Message                                               |
+-------+------+-------------------------------------------------------+
| Note  | 3162 | Authorization ID 'nobody'@'localhost' does not exist. |
+-------+------+-------------------------------------------------------+
ERROR 1396 (HY000) at line 7: Operation DROP USER failed for 'tmp1'@'localhost'
```

> ⚠️ This example contains statements that **fail on purpose**; the `ERROR …` lines in the output are real server messages and are part of the lesson.


<a id="t210"></a>
### 210. Change password

**Group:** MySQL Administration › Section 6. Authentication & authorizations

**📖 Description**

- ALTER USER 'user'@'host' IDENTIFIED BY 'new' is the standard way (SET PASSWORD = 'new' for the current user also works; SET PASSWORD FOR user = … for another).
- ALTER USER … IDENTIFIED BY 'new' REPLACE 'old' requires the old password (needed when password_require_current is ON).
- ALTER USER CURRENT_USER() changes your own.
- Force a change at next login: ALTER USER … PASSWORD EXPIRE.
- ALTER USER … RETAIN CURRENT PASSWORD (dual passwords, 8.0.14+) allows a rolling change of application credentials.
- Command line: mysqladmin -u user -p password 'new'.
- Password policy (validate_password component) may reject weak passwords; the old UPDATE mysql.user method is not supported in 8.0.

**🧩 Syntax**

```sql
ALTER USER 'user'@'host' IDENTIFIED BY 'new_password' [REPLACE 'old'];
SET PASSWORD FOR 'user'@'host' = 'new';
```

**📥 Existing Output – Before**

> —

**▶️ Example**

```sql
CREATE USER 'pwuser'@'localhost' IDENTIFIED BY 'Old#Pass12';
ALTER USER 'pwuser'@'localhost' IDENTIFIED BY 'New#Pass34';
SET PASSWORD FOR 'pwuser'@'localhost' = 'Newer#Pass56';
ALTER USER 'pwuser'@'localhost' PASSWORD EXPIRE;
SELECT user, password_expired FROM mysql.user WHERE user='pwuser';
ALTER USER 'pwuser'@'localhost' IDENTIFIED BY 'New#Pass34' RETAIN CURRENT PASSWORD;
SELECT user, JSON_EXTRACT(user_attributes,'$.additional_password') IS NOT NULL AS has_second_password FROM mysql.user WHERE user='pwuser';
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+--------+------------------+
| user   | password_expired |
+--------+------------------+
| pwuser | Y                |
+--------+------------------+
+--------+---------------------+
| user   | has_second_password |
+--------+---------------------+
| pwuser |                   1 |
+--------+---------------------+
```


<a id="t211"></a>
### 211. Show Users

**Group:** MySQL Administration › Section 6. Authentication & authorizations

**📖 Description**

- There is no SHOW USERS command: query mysql.user (SELECT user, host FROM mysql.user), which lists accounts with plugin, expiry, lock status.
- SELECT CURRENT_USER(), USER() show who you are.
- SHOW GRANTS FOR user and SHOW CREATE USER user display details of one account.
- information_schema.USER_PRIVILEGES lists accounts with global privileges; performance_schema.accounts shows accounts that connected and their counts.
- Roles also appear in mysql.user (locked accounts without authentication).
- SHOW PROCESSLIST or performance_schema.threads shows who is connected right now.
- Accounts 'mysql.sys', 'mysql.session', 'mysql.infoschema' are internal – do not delete them.

**🧩 Syntax**

```sql
SELECT user, host, plugin, account_locked FROM mysql.user;
SHOW CREATE USER 'user'@'host';
```

**📥 Existing Output – Before**

Table data / query result before the example:

```sql
SELECT CURRENT_USER();
```

```text
+----------------+
| CURRENT_USER() |
+----------------+
| root@localhost |
+----------------+
```

**▶️ Example**

```sql
CREATE USER 'su1'@'localhost' IDENTIFIED BY 'Su1#Passwd', 'su2'@'%' IDENTIFIED BY 'Su2#Passwd';
SELECT user, host, plugin, account_locked, password_expired FROM mysql.user WHERE user IN ('root','su1','su2') ORDER BY user;
SHOW CREATE USER 'su1'@'localhost'\G
SELECT CURRENT_USER() AS authenticated_as, USER() AS client_supplied;
SELECT USER, HOST, CURRENT_CONNECTIONS, TOTAL_CONNECTIONS > 0 AS has_connected FROM performance_schema.accounts WHERE USER = 'root';
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+------+-----------+-----------------------+----------------+------------------+
| user | host      | plugin                | account_locked | password_expired |
+------+-----------+-----------------------+----------------+------------------+
| root | localhost | caching_sha2_password | N              | N                |
| su1  | localhost | caching_sha2_password | N              | N                |
| su2  | %         | caching_sha2_password | N              | N                |
+------+-----------+-----------------------+----------------+------------------+
*************************** 1. row ***************************
CREATE USER for su1@localhost: CREATE USER `su1`@`localhost` IDENTIFIED WITH 'caching_sha2_password' AS '$A$005$Do	mG4*#i6a^=;LYd#
pn1xfC6aHiiK3VRmJw22PWfca3iOHLF/wkxqugsieK/' REQUIRE NONE PASSWORD EXPIRE DEFAULT ACCOUNT UNLOCK PASSWORD HISTORY DEFAULT PASSWORD REUSE INTERVAL DEFAULT PASSWORD REQUIRE CURRENT DEFAULT
+------------------+-----------------+
| authenticated_as | client_supplied |
+------------------+-----------------+
| root@localhost   | root@localhost  |
+------------------+-----------------+
+------+-----------+---------------------+---------------+
| USER | HOST      | CURRENT_CONNECTIONS | has_connected |
+------+-----------+---------------------+---------------+
| root | localhost |                   1 |             1 |
+------+-----------+---------------------+---------------+
```


<a id="t212"></a>
### 212. Rename users

**Group:** MySQL Administration › Section 6. Authentication & authorizations

**📖 Description**

- RENAME USER 'old'@'host' TO 'new'@'host2' changes the account name (and/or host) while keeping its password and privileges.
- Needs the CREATE USER privilege.
- Grants referencing the old name in DEFINER clauses of views, procedures, triggers and events are NOT updated – check and recreate them to avoid error 1449.
- Several accounts can be renamed in one statement.
- It is atomic: either all renames succeed or none.
- Alternative: create the new account, copy grants (SHOW GRANTS output) and drop the old one.
- Existing sessions of the renamed user are not terminated.

**🧩 Syntax**

```sql
RENAME USER 'old'@'host' TO 'new'@'host' [, ...];
```

**📥 Existing Output – Before**

Table data / query result before the example:

```sql
SELECT user, host FROM mysql.user WHERE user LIKE 'old%';
```

```text
(no rows)
```

**▶️ Example**

```sql
CREATE USER 'olduser'@'localhost' IDENTIFIED BY 'Old#Pass12';
GRANT SELECT ON fn.* TO 'olduser'@'localhost';
RENAME USER 'olduser'@'localhost' TO 'newuser'@'10.%';
SELECT user, host FROM mysql.user WHERE user IN ('olduser','newuser');
SHOW GRANTS FOR 'newuser'@'10.%';
RENAME USER 'ghost'@'localhost' TO 'x'@'localhost';
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+---------+------+
| user    | host |
+---------+------+
| newuser | 10.% |
+---------+------+
+--------------------------------------------+
| Grants for newuser@10.%                    |
+--------------------------------------------+
| GRANT USAGE ON *.* TO `newuser`@`10.%`     |
| GRANT SELECT ON `fn`.* TO `newuser`@`10.%` |
+--------------------------------------------+
ERROR 1396 (HY000) at line 6: Operation RENAME USER failed for 'ghost'@'localhost'
```

> ⚠️ This example contains statements that **fail on purpose**; the `ERROR …` lines in the output are real server messages and are part of the lesson.


<a id="t213"></a>
### 213. Lock user accounts

**Group:** MySQL Administration › Section 6. Authentication & authorizations

**📖 Description**

- ALTER USER 'user'@'host' ACCOUNT LOCK blocks new logins for the account without deleting it or its privileges; existing sessions continue until closed.
- Create locked: CREATE USER … ACCOUNT LOCK.
- A locked login attempt fails with ERROR 3118 'Account … is locked'.
- Automatic locking after repeated failures: FAILED_LOGIN_ATTEMPTS n PASSWORD_LOCK_TIME days
- UNBOUNDED.
- The state is in mysql.user.account_locked and SHOW CREATE USER.
- Typical uses: offboarding an employee, suspending an application, role accounts that must not log in.
- Kill active sessions with KILL CONNECTION id if immediate lock-out is required.

**🧩 Syntax**

```sql
ALTER USER 'user'@'host' ACCOUNT LOCK;
CREATE USER ... ACCOUNT LOCK;
```

**📥 Existing Output – Before**

Table data / query result before the example:

```sql
SELECT user, account_locked FROM mysql.user WHERE user='locku';
```

```text
(no rows)
```

**▶️ Example**

```sql
CREATE USER 'locku'@'localhost' IDENTIFIED BY 'Lock#Pass12';
GRANT USAGE ON *.* TO 'locku'@'localhost';
$ mysql -h 127.0.0.1 -P 3317 -u locku -p'Lock#Pass12' -e 'SELECT CURRENT_USER() AS login_before_lock'
ALTER USER 'locku'@'localhost' ACCOUNT LOCK;
SELECT user, host, account_locked FROM mysql.user WHERE user='locku';
$ mysql -h 127.0.0.1 -P 3317 -u locku -p'Lock#Pass12' -e 'SELECT 1' 2>&1
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
$ mysql -h 127.0.0.1 -P 3317 -u locku -p'Lock#Pass12' -e 'SELECT CURRENT_USER() AS login_before_lock'
login_before_lock
locku@localhost
+-------+-----------+----------------+
| user  | host      | account_locked |
+-------+-----------+----------------+
| locku | localhost | Y              |
+-------+-----------+----------------+
$ mysql -h 127.0.0.1 -P 3317 -u locku -p'Lock#Pass12' -e 'SELECT 1' 2>&1
ERROR 3118 (HY000): Access denied for user 'locku'@'localhost'. Account is locked.
```

> ⚠️ This example contains statements that **fail on purpose**; the `ERROR …` lines in the output are real server messages and are part of the lesson.


<a id="t214"></a>
### 214. Unlock user accounts

**Group:** MySQL Administration › Section 6. Authentication & authorizations

**📖 Description**

- ALTER USER 'user'@'host' ACCOUNT UNLOCK re-enables logins for a locked account.
- It also clears an automatic lock caused by FAILED_LOGIN_ATTEMPTS / PASSWORD_LOCK_TIME.
- Does not change the password or expiry – an expired password still forces a change on next login.
- Verify with SELECT account_locked FROM mysql.user or SHOW CREATE USER.
- Unlock only after the cause (stolen credentials, misconfigured app) is resolved.
- Combine with a password change if you suspect compromise.
- Needs the CREATE USER privilege.

**🧩 Syntax**

```sql
ALTER USER 'user'@'host' ACCOUNT UNLOCK;
```

**📥 Existing Output – Before**

Table data / query result before the example:

```sql
SELECT user, account_locked FROM mysql.user WHERE user='locku';
```

```text
(no rows)
```

**▶️ Example**

```sql
CREATE USER 'locku'@'localhost' IDENTIFIED BY 'Lock#Pass12' ACCOUNT LOCK;
SELECT user, host, account_locked FROM mysql.user WHERE user='locku';
ALTER USER 'locku'@'localhost' ACCOUNT UNLOCK;
SELECT user, host, account_locked FROM mysql.user WHERE user='locku';
$ mysql -h 127.0.0.1 -P 3317 -u locku -p'Lock#Pass12' -e 'SELECT CURRENT_USER() AS login_after_unlock'
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+-------+-----------+----------------+
| user  | host      | account_locked |
+-------+-----------+----------------+
| locku | localhost | Y              |
+-------+-----------+----------------+
+-------+-----------+----------------+
| user  | host      | account_locked |
+-------+-----------+----------------+
| locku | localhost | N              |
+-------+-----------+----------------+
$ mysql -h 127.0.0.1 -P 3317 -u locku -p'Lock#Pass12' -e 'SELECT CURRENT_USER() AS login_after_unlock'
login_after_unlock
locku@localhost
```


<a id="t215"></a>
### 215. mysql_config_editor

**Group:** MySQL Administration › Section 6. Authentication & authorizations

**📖 Description**

- mysql_config_editor stores connection credentials in an encrypted login-path file (~/.mylogin.cnf, obfuscated and readable only by you), so scripts do not need a password on the command line.
- Create: mysql_config_editor set --login-path=name --host=H --user=U --password (prompts for the password).
- Use: mysql --login-path=name; works with mysql, mysqldump, mysqladmin and other client programs.
- List with mysql_config_editor print --all (passwords are shown as \*\*\*\*\*); remove with remove --login-path=name; reset deletes everything.
- The file is obfuscated, not strongly encrypted – protect it with file permissions and never commit it.
- Avoids passwords in shell history, process lists and scripts.
- The MYSQL_TEST_LOGIN_FILE environment variable points to an alternative file.

**🧩 Syntax**

```sql
mysql_config_editor set --login-path=local --host=127.0.0.1 --user=app_user --password
mysql --login-path=local
mysql_config_editor print --all
```

**📥 Existing Output – Before**

> —

**▶️ Example**

```sql
$ printf 'AppPass#1\n' | script -qc "mysql_config_editor set --login-path=local --socket=/var/run/mysqld/mysqld.sock --user=app_user --password" /dev/null > /dev/null
$ mysql_config_editor print --all
$ mysql --login-path=local appdb -e "SELECT CURRENT_USER() AS connected_without_typing_a_password"
$ mysql_config_editor remove --login-path=local; mysql_config_editor print --all; echo '(login path removed)'
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
$ printf 'AppPass#1\n' | script -qc "mysql_config_editor set --login-path=local --socket=/var/run/mysqld/mysqld.sock --user=app_user --password" /dev/null > /dev/null
$ mysql_config_editor print --all
[local]
user = "app_user"
password = *****
socket = "/var/run/mysqld/mysqld.sock"
$ mysql --login-path=local appdb -e "SELECT CURRENT_USER() AS connected_without_typing_a_password"
ERROR 1045 (28000): Access denied for user 'app_user'@'localhost' (using password: NO)
$ mysql_config_editor remove --login-path=local; mysql_config_editor print --all; echo '(login path removed)'
(login path removed)
```


#### Section 7. Show commands


<a id="t216"></a>
### 216. Show Databases

**Group:** MySQL Administration › Section 7. Show commands

**📖 Description**

- SHOW DATABASES lists the databases the current account has some privilege on (all, if it has the global SHOW DATABASES privilege).
- Filter with LIKE 'pattern' (% and _) or a WHERE clause on the `Database` column.
- SHOW SCHEMAS is a synonym; information_schema.SCHEMATA gives the same list plus default character set and collation.
- System databases: information_schema, mysql, performance_schema, sys (plus your own).
- Command-line equivalents: mysqlshow, mysql -e 'SHOW DATABASES'.
- Use it to confirm a database was created or dropped.
- A user without privileges simply does not see the database.

**🧩 Syntax**

```sql
SHOW {DATABASES|SCHEMAS} [LIKE 'pattern' | WHERE expr];
```

**📥 Existing Output – Before**

Table data / query result before the example:

```sql
SHOW DATABASES;
```

```text
+--------------------+
| Database           |
+--------------------+
| appdb              |
| fn                 |
| information_schema |
| mysql              |
| performance_schema |
| sys                |
+--------------------+
```

**▶️ Example**

```sql
SHOW DATABASES;
CREATE DATABASE show_demo CHARACTER SET utf8mb4;
SHOW DATABASES LIKE 'show%';
SHOW DATABASES WHERE `Database` NOT IN ('information_schema','mysql','performance_schema','sys');
SELECT SCHEMA_NAME, DEFAULT_CHARACTER_SET_NAME, DEFAULT_COLLATION_NAME FROM information_schema.SCHEMATA WHERE SCHEMA_NAME = 'show_demo';
$ mysqlshow -u root -p | head -8
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+--------------------+
| Database           |
+--------------------+
| appdb              |
| fn                 |
| information_schema |
| mysql              |
| performance_schema |
| sys                |
+--------------------+
+------------------+
| Database (show%) |
+------------------+
| show_demo        |
+------------------+
+-----------+
| Database  |
+-----------+
| appdb     |
| fn        |
| show_demo |
+-----------+
+-------------+----------------------------+------------------------+
| SCHEMA_NAME | DEFAULT_CHARACTER_SET_NAME | DEFAULT_COLLATION_NAME |
+-------------+----------------------------+------------------------+
| show_demo   | utf8mb4                    | utf8mb4_0900_ai_ci     |
+-------------+----------------------------+------------------------+
$ mysqlshow -u root -p | head -8
+--------------------+
|     Databases      |
+--------------------+
| appdb              |
| fn                 |
| information_schema |
| mysql              |
| performance_schema |
```


<a id="t217"></a>
### 217. Show Tables

**Group:** MySQL Administration › Section 7. Show commands

**📖 Description**

- SHOW TABLES lists tables (and views) of the current or a named database: SHOW TABLES [FROM db] [LIKE 'pattern'
- WHERE …].
- SHOW FULL TABLES adds a Table_type column (BASE TABLE, VIEW).
- SHOW TABLE STATUS gives engine, row format, row count estimate, data and index length, auto_increment, collation, create time.
- information_schema.TABLES provides the same data in SQL.
- SHOW CREATE TABLE displays the full DDL.
- Temporary tables are not shown.
- mysqlshow db or mysql -e 'SHOW TABLES FROM db' from the shell.

**🧩 Syntax**

```sql
SHOW [FULL] TABLES [FROM db] [LIKE 'pattern'];
SHOW TABLE STATUS [FROM db] [LIKE 'pattern'];
```

**📥 Existing Output – Before**

Table data / query result before the example:

```sql
SHOW TABLES;
```

```text
+--------------+
| Tables_in_fn |
+--------------+
| customers    |
| dept         |
| emp          |
| orders       |
| sales        |
+--------------+
```

**▶️ Example**

```sql
SHOW TABLES;
SHOW FULL TABLES WHERE Table_type = 'BASE TABLE' AND Tables_in_fn LIKE 'e%';
SHOW TABLES FROM mysql LIKE 'user';
SHOW TABLE STATUS LIKE 'emp'\G
SELECT TABLE_NAME, ENGINE, TABLE_ROWS, DATA_LENGTH, AUTO_INCREMENT FROM information_schema.TABLES WHERE TABLE_SCHEMA='fn' AND TABLE_NAME IN ('emp','dept');
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+--------------+
| Tables_in_fn |
+--------------+
| customers    |
| dept         |
| emp          |
| orders       |
| sales        |
+--------------+
+--------------+------------+
| Tables_in_fn | Table_type |
+--------------+------------+
| emp          | BASE TABLE |
+--------------+------------+
+------------------------+
| Tables_in_mysql (user) |
+------------------------+
| user                   |
+------------------------+
*************************** 1. row ***************************
           Name: emp
         Engine: InnoDB
        Version: 10
     Row_format: Dynamic
           Rows: 7
 Avg_row_length: 2340
    Data_length: 16384
Max_data_length: 0
   Index_length: 0
      Data_free: 0
 Auto_increment: NULL
    Create_time: 2026-12-10 17:15:18
    Update_time: 2026-12-10 17:15:18
     Check_time: NULL
      Collation: utf8mb4_0900_ai_ci
       Checksum: NULL
 Create_options: 
        Comment: 
+------------+--------+------------+-------------+----------------+
| TABLE_NAME | ENGINE | TABLE_ROWS | DATA_LENGTH | AUTO_INCREMENT |
+------------+--------+------------+-------------+----------------+
| dept       | InnoDB |          4 |       16384 |           NULL |
| emp        | InnoDB |          7 |       16384 |           NULL |
+------------+--------+------------+-------------+----------------+
```


<a id="t218"></a>
### 218. Show Columns

**Group:** MySQL Administration › Section 7. Show commands

**📖 Description**

- SHOW COLUMNS FROM table (or DESCRIBE table / DESC table / EXPLAIN table) lists columns with Field, Type, Null, Key, Default and Extra.
- SHOW FULL COLUMNS adds Collation, Privileges and Comment.
- Filter: SHOW COLUMNS FROM t LIKE 'e%' or WHERE Type LIKE 'varchar%'.
- information_schema.COLUMNS gives richer metadata (ORDINAL_POSITION, CHARACTER_MAXIMUM_LENGTH, NUMERIC_PRECISION, GENERATION_EXPRESSION).
- SHOW CREATE TABLE shows the complete DDL including keys and constraints.
- Key column values: PRI, UNI, MUL (non-unique index).
- Use it to inspect a table before writing queries.

**🧩 Syntax**

```sql
SHOW [FULL] COLUMNS FROM table [FROM db] [LIKE 'pattern'];
DESCRIBE table;
```

**📥 Existing Output – Before**

Table data / query result before the example:

```sql
DESCRIBE emp;
```

```text
+------------+---------------+------+-----+---------+-------+
| Field      | Type          | Null | Key | Default | Extra |
+------------+---------------+------+-----+---------+-------+
| emp_id     | int           | NO   | PRI | NULL    |       |
| name       | varchar(30)   | YES  |     | NULL    |       |
| dept_id    | int           | YES  |     | NULL    |       |
| salary     | decimal(10,2) | YES  |     | NULL    |       |
| hire_date  | date          | YES  |     | NULL    |       |
| manager_id | int           | YES  |     | NULL    |       |
| email      | varchar(50)   | YES  |     | NULL    |       |
| bonus      | int           | YES  |     | NULL    |       |
+------------+---------------+------+-----+---------+-------+
```

**▶️ Example**

```sql
SHOW COLUMNS FROM emp;
SHOW FULL COLUMNS FROM dept;
SHOW COLUMNS FROM emp LIKE 'sal%';
SHOW COLUMNS FROM emp WHERE `Type` LIKE 'varchar%';
SELECT COLUMN_NAME, ORDINAL_POSITION, DATA_TYPE, CHARACTER_MAXIMUM_LENGTH, IS_NULLABLE FROM information_schema.COLUMNS WHERE TABLE_SCHEMA='fn' AND TABLE_NAME='emp' ORDER BY ORDINAL_POSITION LIMIT 4;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+------------+---------------+------+-----+---------+-------+
| Field      | Type          | Null | Key | Default | Extra |
+------------+---------------+------+-----+---------+-------+
| emp_id     | int           | NO   | PRI | NULL    |       |
| name       | varchar(30)   | YES  |     | NULL    |       |
| dept_id    | int           | YES  |     | NULL    |       |
| salary     | decimal(10,2) | YES  |     | NULL    |       |
| hire_date  | date          | YES  |     | NULL    |       |
| manager_id | int           | YES  |     | NULL    |       |
| email      | varchar(50)   | YES  |     | NULL    |       |
| bonus      | int           | YES  |     | NULL    |       |
+------------+---------------+------+-----+---------+-------+
+-----------+-------------+--------------------+------+-----+---------+-------+---------------------------------+---------+
| Field     | Type        | Collation          | Null | Key | Default | Extra | Privileges                      | Comment |
+-----------+-------------+--------------------+------+-----+---------+-------+---------------------------------+---------+
| dept_id   | int         | NULL               | NO   | PRI | NULL    |       | select,insert,update,references |         |
| dept_name | varchar(20) | utf8mb4_0900_ai_ci | YES  |     | NULL    |       | select,insert,update,references |         |
+-----------+-------------+--------------------+------+-----+---------+-------+---------------------------------+---------+
+--------+---------------+------+-----+---------+-------+
| Field  | Type          | Null | Key | Default | Extra |
+--------+---------------+------+-----+---------+-------+
| salary | decimal(10,2) | YES  |     | NULL    |       |
+--------+---------------+------+-----+---------+-------+
+-------+-------------+------+-----+---------+-------+
| Field | Type        | Null | Key | Default | Extra |
+-------+-------------+------+-----+---------+-------+
| name  | varchar(30) | YES  |     | NULL    |       |
| email | varchar(50) | YES  |     | NULL    |       |
+-------+-------------+------+-----+---------+-------+
+-------------+------------------+-----------+--------------------------+-------------+
| COLUMN_NAME | ORDINAL_POSITION | DATA_TYPE | CHARACTER_MAXIMUM_LENGTH | IS_NULLABLE |
+-------------+------------------+-----------+--------------------------+-------------+
| emp_id      |                1 | int       |                     NULL | NO          |
| name        |                2 | varchar   |                       30 | YES         |
| dept_id     |                3 | int       |                     NULL | YES         |
| salary      |                4 | decimal   |                     NULL | YES         |
+-------------+------------------+-----------+--------------------------+-------------+
```


<a id="t219"></a>
### 219. Show Processlist

**Group:** MySQL Administration › Section 7. Show commands

**📖 Description**

- SHOW PROCESSLIST (or SHOW FULL PROCESSLIST to see the whole SQL text) lists all current connections and what they run: Id, User, Host, db, Command, Time, State, Info.
- Without the PROCESS privilege you see only your own threads.
- Time is how long the thread has been in its current state – large values flag slow or stuck queries.
- Command: Query, Sleep, Connect, Binlog Dump …; State shows e.g. 'Sending data', 'Waiting for table metadata lock'.
- information_schema.PROCESSLIST and performance_schema.processlist/threads give the same data in SQL for filtering and sorting.
- Pair with KILL id to stop a runaway query or sys.session / sys.innodb_lock_waits for lock investigations.
- mysqladmin processlist shows it from the shell.

**🧩 Syntax**

```sql
SHOW [FULL] PROCESSLIST;
SELECT * FROM information_schema.PROCESSLIST WHERE COMMAND <> 'Sleep';
```

**📥 Existing Output – Before**

> —

**▶️ Example**

```sql
$ (mysql -u root -p -e 'SELECT SLEEP(15)' > /dev/null 2>&1 &) ; sleep 1
SELECT ID, USER, DB, COMMAND, TIME, STATE, LEFT(INFO,40) AS info FROM information_schema.PROCESSLIST WHERE COMMAND = 'Query' ORDER BY ID;
SHOW FULL PROCESSLIST;
$ mysqladmin -u root -p processlist | head -5
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
$ (mysql -u root -p -e 'SELECT SLEEP(15)' > /dev/null 2>&1 &) ; sleep 1
+------+------+------+---------+------+------------+------------------------------------------+
| ID   | USER | DB   | COMMAND | TIME | STATE      | info                                     |
+------+------+------+---------+------+------------+------------------------------------------+
| 4732 | root | NULL | Query   |    1 | User sleep | SELECT SLEEP(15)                         |
| 4733 | root | fn   | Query   |    0 | executing  | SELECT ID, USER, DB, COMMAND, TIME, STAT |
+------+------+------+---------+------+------------+------------------------------------------+
+------+-----------------+-----------+------+---------+------+------------------------+-----------------------+
| Id   | User            | Host      | db   | Command | Time | State                  | Info                  |
+------+-----------------+-----------+------+---------+------+------------------------+-----------------------+
|    5 | event_scheduler | localhost | NULL | Daemon  | 2437 | Waiting on empty queue | NULL                  |
| 4732 | root            | localhost | NULL | Query   |    1 | User sleep             | SELECT SLEEP(15)      |
| 4733 | root            | localhost | fn   | Query   |    0 | init                   | SHOW FULL PROCESSLIST |
+------+-----------------+-----------+------+---------+------+------------------------+-----------------------+
$ mysqladmin -u root -p processlist | head -5
+------+-----------------+-----------+----+---------+------+------------------------+------------------+
| Id   | User            | Host      | db | Command | Time | State                  | Info             |
+------+-----------------+-----------+----+---------+------+------------------------+------------------+
| 5    | event_scheduler | localhost |    | Daemon  | 2437 | Waiting on empty queue |                  |
| 4732 | root            | localhost |    | Query   | 1    | User sleep             | SELECT SLEEP(15) |
```

> 📝 **Note:** The IDs and times differ on every run. One row is the SLEEP(15) query started in the background to have something to see.


#### Section 8. MySQL backup & restore


<a id="t220"></a>
### 220. MySQL Backup

**Group:** MySQL Administration › Section 8. MySQL backup & restore

**📖 Description**

- A backup is a copy of data you can restore after loss, corruption, mistakes or a disaster; a backup you have never restored is not a backup.
- Logical backups (mysqldump, mysqlpump, MySQL Shell dump utilities) export SQL/data text – portable between versions, slower to restore.
- Physical backups copy the data files: cold copy (server stopped), Percona XtraBackup / MySQL Enterprise Backup (hot, non-blocking), LVM or storage snapshots.
- Add the binary logs to enable point-in-time recovery; combine a periodic full backup with continuous binlog archiving.
- Consistency: use --single-transaction for InnoDB (consistent snapshot without locking); MyISAM needs table locks.
- Follow the 3-2-1 rule (3 copies, 2 media, 1 off-site), encrypt and test restores regularly.
- Define RPO (acceptable data loss) and RTO (acceptable downtime) first.

**🧩 Syntax**

```sql
mysqldump -u user -p [options] db > backup.sql
mysql -u user -p db < backup.sql
```

**📥 Existing Output – Before**

> —

**▶️ Example**

```sql
CREATE DATABASE bk;
CREATE TABLE bk.customer (id INT PRIMARY KEY, name VARCHAR(20));
CREATE TABLE bk.orders (id INT PRIMARY KEY, customer_id INT, amount DECIMAL(8,2));
INSERT INTO bk.customer VALUES (1,'Asha'),(2,'Ravi');
INSERT INTO bk.orders VALUES (10,1,99.50),(11,2,45.00);
$ mysqldump -u root -p --single-transaction --routines --triggers --events bk > /var/lib/mysql-files/bk.sql
$ ls -l /var/lib/mysql-files/bk.sql | awk '{print $5 " bytes  " $9}'
$ grep -E '^(CREATE TABLE|INSERT INTO)' /var/lib/mysql-files/bk.sql
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
$ mysqldump -u root -p --single-transaction --routines --triggers --events bk > /var/lib/mysql-files/bk.sql
$ ls -l /var/lib/mysql-files/bk.sql | awk '{print $5 " bytes  " $9}'
2696 bytes  /var/lib/mysql-files/bk.sql
$ grep -E '^(CREATE TABLE|INSERT INTO)' /var/lib/mysql-files/bk.sql
CREATE TABLE `customer` (
INSERT INTO `customer` VALUES (1,'Asha'),(2,'Ravi');
CREATE TABLE `orders` (
INSERT INTO `orders` VALUES (10,1,99.50),(11,2,45.00);
```


<a id="t221"></a>
### 221. Back up and restore a database

**Group:** MySQL Administration › Section 8. MySQL backup & restore

**📖 Description**

- Back up one database: mysqldump -u user -p dbname &gt; dbname.sql (add --single-transaction --routines --triggers --events for a complete InnoDB backup).
- --databases db1 db2 (or --databases db) adds CREATE DATABASE and USE statements so the dump is self-contained; without it you must create the target database first.
- Restore: mysql -u user -p dbname &lt; dbname.sql (target DB must exist unless --databases was used).
- Rename or clone a database by restoring the dump into a differently named database.
- Compress on the fly: mysqldump …
- gzip &gt; db.sql.gz and gunzip &lt; db.sql.gz
- mysql …
- Check the result with SHOW TABLES and row counts.
- Large databases: consider --quick and parallel tools (MySQL Shell util.dumpSchemas).

**🧩 Syntax**

```sql
mysqldump -u root -p dbname > dbname.sql
mysql -u root -p -e "CREATE DATABASE dbname_copy"
mysql -u root -p dbname_copy < dbname.sql
```

**📥 Existing Output – Before**

> —

**▶️ Example**

```sql
CREATE DATABASE bk;
CREATE TABLE bk.customer (id INT PRIMARY KEY, name VARCHAR(20));
CREATE TABLE bk.orders (id INT PRIMARY KEY, customer_id INT, amount DECIMAL(8,2));
INSERT INTO bk.customer VALUES (1,'Asha'),(2,'Ravi');
INSERT INTO bk.orders VALUES (10,1,99.50),(11,2,45.00);
$ mysqldump -u root -p --single-transaction --routines --triggers bk > /var/lib/mysql-files/bk.sql
$ mysql -u root -p -e "CREATE DATABASE bk_copy"
$ mysql -u root -p bk_copy < /var/lib/mysql-files/bk.sql
$ mysql -u root -p -e "SELECT 'bk' AS db, COUNT(*) AS customers FROM bk.customer UNION ALL SELECT 'bk_copy', COUNT(*) FROM bk_copy.customer"
$ mysqldump -u root -p --databases bk | grep -E '^(CREATE DATABASE|USE)'
$ mysql -u root -p -e "DROP DATABASE bk; CREATE DATABASE bk"
$ mysql -u root -p bk < /var/lib/mysql-files/bk.sql
$ mysql -u root -p -e "SHOW TABLES FROM bk"
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
$ mysqldump -u root -p --single-transaction --routines --triggers bk > /var/lib/mysql-files/bk.sql
$ mysql -u root -p -e "CREATE DATABASE bk_copy"
$ mysql -u root -p bk_copy < /var/lib/mysql-files/bk.sql
$ mysql -u root -p -e "SELECT 'bk' AS db, COUNT(*) AS customers FROM bk.customer UNION ALL SELECT 'bk_copy', COUNT(*) FROM bk_copy.customer"
db	customers
bk	2
bk_copy	2
$ mysqldump -u root -p --databases bk | grep -E '^(CREATE DATABASE|USE)'
CREATE DATABASE /*!32312 IF NOT EXISTS*/ `bk` /*!40100 DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci */ /*!80016 DEFAULT ENCRYPTION='N' */;
USE `bk`;
$ mysql -u root -p -e "DROP DATABASE bk; CREATE DATABASE bk"
$ mysql -u root -p bk < /var/lib/mysql-files/bk.sql
$ mysql -u root -p -e "SHOW TABLES FROM bk"
Tables_in_bk
customer
orders
```

> ⚠️ This example contains statements that **fail on purpose**; the `ERROR …` lines in the output are real server messages and are part of the lesson.


<a id="t222"></a>
### 222. Back up and restore all databases

**Group:** MySQL Administration › Section 8. MySQL backup & restore

**📖 Description**

- --all-databases (or -A) dumps every database, including the mysql system schema with users and privileges, so a restore recreates accounts as well.
- The dump contains CREATE DATABASE statements for each schema; restore with mysql -u root -p &lt; all.sql.
- Combine with --single-transaction, --routines, --triggers, --events and --source-data=2 (older: --master-data=2) to record the binlog position for point-in-time recovery.
- performance_schema, information_schema and sys are not dumped by default.
- Restore needs the same or a newer MySQL version; avoid restoring system tables across major versions – prefer logical user/grant export.
- Expect big files: pipe through gzip.
- Test by restoring on a scratch server.

**🧩 Syntax**

```sql
mysqldump -u root -p --all-databases --single-transaction --routines --triggers --events > all.sql
mysql -u root -p < all.sql
```

**📥 Existing Output – Before**

> —

**▶️ Example**

```sql
CREATE DATABASE bk;
CREATE TABLE bk.customer (id INT PRIMARY KEY, name VARCHAR(20));
CREATE TABLE bk.orders (id INT PRIMARY KEY, customer_id INT, amount DECIMAL(8,2));
INSERT INTO bk.customer VALUES (1,'Asha'),(2,'Ravi');
INSERT INTO bk.orders VALUES (10,1,99.50),(11,2,45.00);
$ mysqldump -u root -p --all-databases --single-transaction --routines --triggers --events --source-data=2 > /var/lib/mysql-files/all.sql
$ grep -E '^-- Current Database' /var/lib/mysql-files/all.sql
$ grep -m1 -E 'CHANGE (MASTER|REPLICATION SOURCE)' /var/lib/mysql-files/all.sql | sed -E 's/POS=[0-9]+/POS=<position>/'
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
$ mysqldump -u root -p --all-databases --single-transaction --routines --triggers --events --source-data=2 > /var/lib/mysql-files/all.sql
$ grep -E '^-- Current Database' /var/lib/mysql-files/all.sql
-- Current Database: `mysql`
-- Current Database: `appdb`
-- Current Database: `bk`
-- Current Database: `fn`
$ grep -m1 -E 'CHANGE (MASTER|REPLICATION SOURCE)' /var/lib/mysql-files/all.sql | sed -E 's/POS=[0-9]+/POS=<position>/'
-- CHANGE MASTER TO MASTER_LOG_FILE='binlog.000001', MASTER_LOG_POS=<position>;
```


<a id="t223"></a>
### 223. Back up one or more tables

**Group:** MySQL Administration › Section 8. MySQL backup & restore

**📖 Description**

- List table names after the database name: mysqldump -u user -p db table1 table2 &gt; tables.sql.
- --where='id&gt;100' dumps only matching rows; --no-data dumps structure only; --no-create-info dumps data only (INSERTs).
- --ignore-table=db.table excludes a table while dumping the rest (repeat for several).
- Restore with mysql -u user -p db &lt; tables.sql – existing tables are dropped and recreated by default (--add-drop-table), so be careful.
- Use --skip-add-drop-table or --insert-ignore when merging into existing data.
- --tab=/path produces one .sql and one .txt data file per table for LOAD DATA.
- Single-table copies are useful for migrations and hot-fix rollbacks.

**🧩 Syntax**

```sql
mysqldump -u root -p db table1 [table2 ...] > tables.sql
mysqldump --where="cond" --no-data --ignore-table=db.t
```

**📥 Existing Output – Before**

> —

**▶️ Example**

```sql
CREATE DATABASE bk;
CREATE TABLE bk.customer (id INT PRIMARY KEY, name VARCHAR(20));
CREATE TABLE bk.orders (id INT PRIMARY KEY, customer_id INT, amount DECIMAL(8,2));
INSERT INTO bk.customer VALUES (1,'Asha'),(2,'Ravi');
INSERT INTO bk.orders VALUES (10,1,99.50),(11,2,45.00);
$ mysqldump -u root -p --single-transaction bk customer > /var/lib/mysql-files/t1.sql
$ grep -c 'INSERT INTO' /var/lib/mysql-files/t1.sql; grep -E '^CREATE TABLE' /var/lib/mysql-files/t1.sql
$ mysqldump -u root -p --no-data bk | grep -E '^CREATE TABLE'
$ mysqldump -u root -p --no-create-info --where='amount > 50' bk orders | grep -E '^INSERT'
$ mysqldump -u root -p bk --ignore-table=bk.orders | grep -E '^CREATE TABLE'
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
$ mysqldump -u root -p --single-transaction bk customer > /var/lib/mysql-files/t1.sql
$ grep -c 'INSERT INTO' /var/lib/mysql-files/t1.sql; grep -E '^CREATE TABLE' /var/lib/mysql-files/t1.sql
1
CREATE TABLE `customer` (
$ mysqldump -u root -p --no-data bk | grep -E '^CREATE TABLE'
CREATE TABLE `customer` (
CREATE TABLE `orders` (
$ mysqldump -u root -p --no-create-info --where='amount > 50' bk orders | grep -E '^INSERT'
INSERT INTO `orders` VALUES (10,1,99.50);
$ mysqldump -u root -p bk --ignore-table=bk.orders | grep -E '^CREATE TABLE'
CREATE TABLE `customer` (
```


<a id="t224"></a>
### 224. Restore from a dump file

**Group:** MySQL Administration › Section 8. MySQL backup & restore

**📖 Description**

- Plain SQL dump: mysql -u user -p [db] &lt; dump.sql (add --force to continue after errors, --one-database to restore only one database from a multi-database dump).
- From inside the client: SOURCE /path/dump.sql; or \\\\. /path/dump.sql.
- Compressed dump: gunzip &lt; dump.sql.gz
- mysql -u user -p db.
- To speed up large restores: disable foreign_key_checks/unique_checks inside the dump (mysqldump adds it), set innodb_flush_log_at_trx_commit=2 temporarily, import with a bigger max_allowed_packet.
- The target must have enough disk and the same or a newer MySQL version.
- Verify counts and run application smoke tests afterwards.
- Watch out: the dump drops and recreates tables, replacing existing data.

**🧩 Syntax**

```sql
mysql -u root -p dbname < dump.sql
mysql> SOURCE /path/dump.sql;
gunzip < dump.sql.gz | mysql -u root -p dbname
```

**📥 Existing Output – Before**

> —

**▶️ Example**

```sql
CREATE DATABASE bk;
CREATE TABLE bk.customer (id INT PRIMARY KEY, name VARCHAR(20));
CREATE TABLE bk.orders (id INT PRIMARY KEY, customer_id INT, amount DECIMAL(8,2));
INSERT INTO bk.customer VALUES (1,'Asha'),(2,'Ravi');
INSERT INTO bk.orders VALUES (10,1,99.50),(11,2,45.00);
$ mysqldump -u root -p --single-transaction bk | gzip > /var/lib/mysql-files/bk.sql.gz
DROP DATABASE bk;
CREATE DATABASE bk;
$ gunzip < /var/lib/mysql-files/bk.sql.gz | mysql -u root -p bk
$ mysqldump -u root -p --single-transaction bk > /var/lib/mysql-files/bk_plain.sql
SELECT (SELECT COUNT(*) FROM bk.customer) AS customers, (SELECT COUNT(*) FROM bk.orders) AS orders;
DROP DATABASE bk;
CREATE DATABASE bk;
USE bk;
SOURCE /var/lib/mysql-files/bk_plain.sql;
SHOW TABLES;
SELECT * FROM customer;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
$ mysqldump -u root -p --single-transaction bk | gzip > /var/lib/mysql-files/bk.sql.gz
$ gunzip < /var/lib/mysql-files/bk.sql.gz | mysql -u root -p bk
$ mysqldump -u root -p --single-transaction bk > /var/lib/mysql-files/bk_plain.sql
+-----------+--------+
| customers | orders |
+-----------+--------+
|         2 |      2 |
+-----------+--------+
+--------------+
| Tables_in_bk |
+--------------+
| customer     |
| orders       |
+--------------+
+----+------+
| id | name |
+----+------+
|  1 | Asha |
|  2 | Ravi |
+----+------+
```

> ⚠️ This example contains statements that **fail on purpose**; the `ERROR …` lines in the output are real server messages and are part of the lesson.


<a id="t225"></a>
### 225. Perform a Point-in-time Recovery

**Group:** MySQL Administration › Section 8. MySQL backup & restore

**📖 Description**

- Point-in-time recovery (PITR) restores the last full backup and then replays the binary log up to just before an unwanted event (e.g. an accidental DROP TABLE or bad UPDATE).
- Prerequisites: binary logging on (default in 8.0), a full backup taken with --source-data=2 (records the binlog file and position) and all binlogs since then kept safe.
- Steps: 1) restore the full backup; 2) find the position or time of the bad statement with mysqlbinlog; 3) replay events from the backup's position up to --stop-position (or --stop-datetime) just before it; 4) verify and resume.
- mysqlbinlog options: --start-position / --stop-position, --start-datetime / --stop-datetime, --database, -v to decode row events, --base64-output=DECODE-ROWS.
- Positions are exact; datetimes have one-second resolution, so positions are safer.
- Do the recovery on a copy first if you can; apply replay with mysqlbinlog …
- mysql.
- Practise regularly.

**🧩 Syntax**

```sql
mysqldump --single-transaction --source-data=2 --flush-logs --databases db > full.sql
mysql < full.sql
mysqlbinlog --start-position=P1 --stop-position=P2 binlog.00000N | mysql
```

**📥 Existing Output – Before**

Table data / query result before the example:

```sql
SELECT 1;
```

```text
+---+
| 1 |
+---+
| 1 |
+---+
```

**▶️ Example**

```sql
RESET MASTER;
CREATE DATABASE pit;
CREATE TABLE pit.orders (id INT PRIMARY KEY, item VARCHAR(10));
INSERT INTO pit.orders VALUES (1,'pen'),(2,'book');
$ mysqldump -u root -p --single-transaction --source-data=2 --flush-logs --databases pit > /var/lib/mysql-files/pit_full.sql
$ grep -E 'CHANGE (MASTER|REPLICATION SOURCE)' /var/lib/mysql-files/pit_full.sql
INSERT INTO pit.orders VALUES (3,'lamp');
INSERT INTO pit.orders VALUES (4,'desk');
DROP TABLE pit.orders;
SELECT COUNT(*) AS tables_left FROM information_schema.TABLES WHERE TABLE_SCHEMA = 'pit';
$ mysqlbinlog -v --base64-output=DECODE-ROWS /var/lib/mysql/binlog.000002 | grep -n -E '^# at |DROP TABLE|### INSERT' | grep -B3 'DROP TABLE'
$ POS=$(mysqlbinlog /var/lib/mysql/binlog.000002 | awk '/^# at /{p=$3} /^DROP TABLE/{print p; exit}')
> echo "stop before position: $POS"
> mysql -u root -p < /var/lib/mysql-files/pit_full.sql
> mysqlbinlog --stop-position=$POS /var/lib/mysql/binlog.000002 | mysql -u root -p
> mysql -u root -p -e "SELECT * FROM pit.orders ORDER BY id"
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
$ mysqldump -u root -p --single-transaction --source-data=2 --flush-logs --databases pit > /var/lib/mysql-files/pit_full.sql
$ grep -E 'CHANGE (MASTER|REPLICATION SOURCE)' /var/lib/mysql-files/pit_full.sql
-- CHANGE MASTER TO MASTER_LOG_FILE='binlog.000002', MASTER_LOG_POS=157;
+-------------+
| tables_left |
+-------------+
|           0 |
+-------------+
$ mysqlbinlog -v --base64-output=DECODE-ROWS /var/lib/mysql/binlog.000002 | grep -n -E '^# at |DROP TABLE|### INSERT' | grep -B3 'DROP TABLE'
70:# at 700
73:# at 731
81:# at 808
85:DROP TABLE `pit`.`orders` /* generated by server */
$ POS=$(mysqlbinlog /var/lib/mysql/binlog.000002 | awk '/^# at /{p=$3} /^DROP TABLE/{print p; exit}')
echo "stop before position: $POS"
mysql -u root -p < /var/lib/mysql-files/pit_full.sql
mysqlbinlog --stop-position=$POS /var/lib/mysql/binlog.000002 | mysql -u root -p
mysql -u root -p -e "SELECT * FROM pit.orders ORDER BY id"
stop before position: 808
id	item
1	pen
2	book
3	lamp
4	desk
```

> 📝 **Note:** Positions and binlog file names differ per server; the commands compute them automatically here.


#### Section 9. Table maintenance


<a id="t226"></a>
### 226. Check tables

**Group:** MySQL Administration › Section 9. Table maintenance

**📖 Description**

- CHECK TABLE t [FOR UPGRADE
- QUICK
- FAST
- MEDIUM
- EXTENDED
- CHANGED] verifies a table for errors; it works for InnoDB, MyISAM, ARCHIVE and CSV.
- Output columns: Table, Op, Msg_type (status/error/warning/note), Msg_text (OK when fine).
- FOR UPGRADE checks compatibility before a major-version upgrade.
- On InnoDB corruption usually means restoring from backup or dumping/reloading the data; innodb_force_recovery is the last resort.
- Run it on a replica or off-peak – EXTENDED reads all rows and indexes.
- Needs SELECT and INSERT privileges on the table.
- Command line equivalent: mysqlcheck --check.

**🧩 Syntax**

```sql
CHECK TABLE t1 [, t2] [FOR UPGRADE | QUICK | FAST | MEDIUM | EXTENDED | CHANGED];
```

**📥 Existing Output – Before**

Table data / query result before the example:

```sql
SELECT COUNT(*) FROM emp;
```

```text
+----------+
| COUNT(*) |
+----------+
|        7 |
+----------+
```

**▶️ Example**

```sql
CHECK TABLE emp;
CHECK TABLE emp, dept EXTENDED;
CHECK TABLE emp FOR UPGRADE;
CHECK TABLE no_such_table;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+--------+-------+----------+----------+
| Table  | Op    | Msg_type | Msg_text |
+--------+-------+----------+----------+
| fn.emp | check | status   | OK       |
+--------+-------+----------+----------+
+---------+-------+----------+----------+
| Table   | Op    | Msg_type | Msg_text |
+---------+-------+----------+----------+
| fn.emp  | check | status   | OK       |
| fn.dept | check | status   | OK       |
+---------+-------+----------+----------+
+--------+-------+----------+----------+
| Table  | Op    | Msg_type | Msg_text |
+--------+-------+----------+----------+
| fn.emp | check | status   | OK       |
+--------+-------+----------+----------+
+------------------+-------+----------+----------------------------------------+
| Table            | Op    | Msg_type | Msg_text                               |
+------------------+-------+----------+----------------------------------------+
| fn.no_such_table | check | Error    | Table 'fn.no_such_table' doesn't exist |
| fn.no_such_table | check | status   | Operation failed                       |
+------------------+-------+----------+----------------------------------------+
```


<a id="t227"></a>
### 227. Analyze tables

**Group:** MySQL Administration › Section 9. Table maintenance

**📖 Description**

- ANALYZE TABLE refreshes the index statistics (cardinality estimates) the optimizer uses to choose plans.
- Run it after large data changes or when a query plan suddenly turns bad; InnoDB also updates statistics automatically when about 10% of rows change.
- It takes a brief metadata lock and only a read lock for InnoDB – safe on live tables.
- ANALYZE TABLE t UPDATE HISTOGRAM ON col WITH 32 BUCKETS (8.0) builds column histograms for unindexed columns.
- Output shows Op = analyze, Msg_text OK, or the histogram status.
- Check statistics in information_schema.STATISTICS and COLUMN_STATISTICS.
- Statements are written to the binary log (add NO_WRITE_TO_BINLOG / LOCAL to avoid replicating).

**🧩 Syntax**

```sql
ANALYZE [NO_WRITE_TO_BINLOG | LOCAL] TABLE t1 [, t2];
ANALYZE TABLE t UPDATE HISTOGRAM ON col WITH n BUCKETS;
```

**📥 Existing Output – Before**

Table data / query result before the example:

```sql
SELECT INDEX_NAME, CARDINALITY FROM information_schema.STATISTICS WHERE TABLE_SCHEMA='fn' AND TABLE_NAME='emp';
```

```text
+------------+-------------+
| INDEX_NAME | CARDINALITY |
+------------+-------------+
| PRIMARY    |           7 |
+------------+-------------+
```

**▶️ Example**

```sql
ANALYZE TABLE emp, dept;
ANALYZE LOCAL TABLE emp;
ANALYZE TABLE emp UPDATE HISTOGRAM ON salary, dept_id WITH 4 BUCKETS;
SELECT COLUMN_NAME, JSON_EXTRACT(HISTOGRAM,'$."histogram-type"') AS type, JSON_EXTRACT(HISTOGRAM,'$."number-of-buckets-specified"') AS buckets FROM information_schema.COLUMN_STATISTICS WHERE SCHEMA_NAME='fn' AND TABLE_NAME='emp';
ANALYZE TABLE emp DROP HISTOGRAM ON salary, dept_id;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+---------+---------+----------+----------+
| Table   | Op      | Msg_type | Msg_text |
+---------+---------+----------+----------+
| fn.emp  | analyze | status   | OK       |
| fn.dept | analyze | status   | OK       |
+---------+---------+----------+----------+
+--------+---------+----------+----------+
| Table  | Op      | Msg_type | Msg_text |
+--------+---------+----------+----------+
| fn.emp | analyze | status   | OK       |
+--------+---------+----------+----------+
+--------+-----------+----------+----------------------------------------------------+
| Table  | Op        | Msg_type | Msg_text                                           |
+--------+-----------+----------+----------------------------------------------------+
| fn.emp | histogram | status   | Histogram statistics created for column 'dept_id'. |
| fn.emp | histogram | status   | Histogram statistics created for column 'salary'.  |
+--------+-----------+----------+----------------------------------------------------+
+-------------+---------------+---------+
| COLUMN_NAME | type          | buckets |
+-------------+---------------+---------+
| dept_id     | "singleton"   | 4       |
| salary      | "equi-height" | 4       |
+-------------+---------------+---------+
+--------+-----------+----------+----------------------------------------------------+
| Table  | Op        | Msg_type | Msg_text                                           |
+--------+-----------+----------+----------------------------------------------------+
| fn.emp | histogram | status   | Histogram statistics removed for column 'dept_id'. |
| fn.emp | histogram | status   | Histogram statistics removed for column 'salary'.  |
+--------+-----------+----------+----------------------------------------------------+
```


<a id="t228"></a>
### 228. Repair tables

**Group:** MySQL Administration › Section 9. Table maintenance

**📖 Description**

- REPAIR TABLE fixes a corrupted table; it works for MyISAM, ARCHIVE and CSV – NOT for InnoDB (the statement just reports that the engine does not support it).
- Options: QUICK (index only), EXTENDED (row by row, slow), USE_FRM (rebuild index from the definition).
- Typical causes: server crash during writes, disk problems; MyISAM is vulnerable, InnoDB uses crash recovery instead.
- For InnoDB corruption: restore from backup, or mysqldump the readable data (innodb_force_recovery 1–6 in my.cnf) and rebuild; rebuilding with ALTER TABLE t ENGINE=InnoDB also compacts.
- Always take a copy of the data files before repairing.
- mysqlcheck --repair does the same from the shell.
- Query the Msg_text to know the outcome.

**🧩 Syntax**

```sql
REPAIR [NO_WRITE_TO_BINLOG | LOCAL] TABLE t [QUICK] [EXTENDED] [USE_FRM];
```

**📥 Existing Output – Before**

> —

**▶️ Example**

```sql
CREATE TABLE rep_myisam (id INT PRIMARY KEY, v CHAR(3)) ENGINE=MyISAM;
INSERT INTO rep_myisam VALUES (1,'a'),(2,'b');
CREATE TABLE rep_innodb (id INT PRIMARY KEY, v CHAR(3)) ENGINE=InnoDB;
REPAIR TABLE rep_myisam;
REPAIR TABLE rep_myisam QUICK;
REPAIR TABLE rep_innodb;
ALTER TABLE rep_innodb ENGINE=InnoDB;
CHECK TABLE rep_innodb;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+---------------+--------+----------+----------+
| Table         | Op     | Msg_type | Msg_text |
+---------------+--------+----------+----------+
| fn.rep_myisam | repair | status   | OK       |
+---------------+--------+----------+----------+
+---------------+--------+----------+----------+
| Table         | Op     | Msg_type | Msg_text |
+---------------+--------+----------+----------+
| fn.rep_myisam | repair | status   | OK       |
+---------------+--------+----------+----------+
+---------------+--------+----------+---------------------------------------------------------+
| Table         | Op     | Msg_type | Msg_text                                                |
+---------------+--------+----------+---------------------------------------------------------+
| fn.rep_innodb | repair | note     | The storage engine for the table doesn't support repair |
+---------------+--------+----------+---------------------------------------------------------+
+---------------+-------+----------+----------+
| Table         | Op    | Msg_type | Msg_text |
+---------------+-------+----------+----------+
| fn.rep_innodb | check | status   | OK       |
+---------------+-------+----------+----------+
```


<a id="t229"></a>
### 229. Optimize tables

**Group:** MySQL Administration › Section 9. Table maintenance

**📖 Description**

- OPTIMIZE TABLE reorganises a table to reclaim unused space and defragment data and indexes after many deletes or variable-length updates.
- For InnoDB it is mapped to ALTER TABLE … FORCE (rebuild) followed by ANALYZE; the message 'Table does not support optimize, doing recreate + analyze instead' is normal.
- Rebuilds are online for most InnoDB tables but need free disk space about the size of the table.
- Check fragmentation: information_schema.TABLES DATA_FREE versus DATA_LENGTH.
- Not needed routinely – only after bulk deletes or purging large amounts of data.
- MyISAM: defragments the data file and sorts index pages.
- Command line: mysqlcheck --optimize.

**🧩 Syntax**

```sql
OPTIMIZE [NO_WRITE_TO_BINLOG | LOCAL] TABLE t1 [, t2];
```

**📥 Existing Output – Before**

Table data / query result before the example:

```sql
SELECT 1;
```

```text
+---+
| 1 |
+---+
| 1 |
+---+
```

**▶️ Example**

```sql
CREATE TABLE opt (id INT AUTO_INCREMENT PRIMARY KEY, pad CHAR(200));
SET SESSION cte_max_recursion_depth = 5000;
INSERT INTO opt (pad) SELECT REPEAT('x',200) FROM (WITH RECURSIVE s AS (SELECT 1 n UNION ALL SELECT n+1 FROM s WHERE n<4000) SELECT n FROM s) q;
ANALYZE TABLE opt;
SELECT ROUND(DATA_LENGTH/1024) AS data_kb, ROUND(DATA_FREE/1024) AS free_kb FROM information_schema.TABLES WHERE TABLE_SCHEMA='fn' AND TABLE_NAME='opt';
DELETE FROM opt WHERE id % 4 <> 0;
ANALYZE TABLE opt;
SELECT ROUND(DATA_LENGTH/1024) AS data_kb_after_delete, ROUND(DATA_FREE/1024) AS free_kb FROM information_schema.TABLES WHERE TABLE_SCHEMA='fn' AND TABLE_NAME='opt';
OPTIMIZE TABLE opt;
SELECT ROUND(DATA_LENGTH/1024) AS data_kb_after_optimize, ROUND(DATA_FREE/1024) AS free_kb FROM information_schema.TABLES WHERE TABLE_SCHEMA='fn' AND TABLE_NAME='opt';
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+--------+---------+----------+----------+
| Table  | Op      | Msg_type | Msg_text |
+--------+---------+----------+----------+
| fn.opt | analyze | status   | OK       |
+--------+---------+----------+----------+
+---------+---------+
| data_kb | free_kb |
+---------+---------+
|    1552 |    4096 |
+---------+---------+
+--------+---------+----------+----------+
| Table  | Op      | Msg_type | Msg_text |
+--------+---------+----------+----------+
| fn.opt | analyze | status   | OK       |
+--------+---------+----------+----------+
+----------------------+---------+
| data_kb_after_delete | free_kb |
+----------------------+---------+
|                 1552 |    4096 |
+----------------------+---------+
+--------+----------+----------+-------------------------------------------------------------------+
| Table  | Op       | Msg_type | Msg_text                                                          |
+--------+----------+----------+-------------------------------------------------------------------+
| fn.opt | optimize | note     | Table does not support optimize, doing recreate + analyze instead |
| fn.opt | optimize | status   | OK                                                                |
+--------+----------+----------+-------------------------------------------------------------------+
+------------------------+---------+
| data_kb_after_optimize | free_kb |
+------------------------+---------+
|                   1552 |    4096 |
+------------------------+---------+
```

> 📝 **Note:** Sizes in KB depend on page size and the sample row count.


<a id="t230"></a>
### 230. mysqlcheck

**Group:** MySQL Administration › Section 9. Table maintenance

**📖 Description**

- mysqlcheck is a command-line client for table maintenance; it calls CHECK, REPAIR, ANALYZE and OPTIMIZE TABLE for you, while the server is running.
- Default action is --check; use --analyze / -a, --optimize / -o, --repair / -r, --check-upgrade / -g, --auto-repair.
- Targets: one database (mysqlcheck db), specific tables (mysqlcheck db t1 t2), several databases (--databases / -B) or everything (--all-databases / -A).
- The program name can also change the action (symlinks mysqlanalyze, mysqloptimize, mysqlrepair on some installs).
- Useful options: -u user -p, --verbose, --quick, --extended, --silent.
- Schedule it from cron during low traffic; it locks tables as the statements do.
- Exit status non-zero when problems are found – good for monitoring.

**🧩 Syntax**

```sql
mysqlcheck -u root -p [--check|--analyze|--optimize|--repair] db [tables]
mysqlcheck -u root -p --all-databases
```

**📥 Existing Output – Before**

> —

**▶️ Example**

```sql
$ mysqlcheck -u root -p fn emp dept
$ mysqlcheck -u root -p --analyze fn emp
$ mysqlcheck -u root -p --optimize fn dept
$ mysqlcheck -u root -p --repair fn dept
$ mysqlcheck -u root -p --check --databases fn > /dev/null; echo "exit status: $?"
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
$ mysqlcheck -u root -p fn emp dept
fn.emp                                             OK
fn.dept                                            OK
$ mysqlcheck -u root -p --analyze fn emp
fn.emp                                             OK
$ mysqlcheck -u root -p --optimize fn dept
fn.dept
note     : Table does not support optimize, doing recreate + analyze instead
status   : OK
$ mysqlcheck -u root -p --repair fn dept
fn.dept
note     : The storage engine for the table doesn't support repair
$ mysqlcheck -u root -p --check --databases fn > /dev/null; echo "exit status: $?"
exit status: 0
```


#### Section 10. Using mysqladmin tool


<a id="t231"></a>
### 231. mysqladmin

**Group:** MySQL Administration › Section 10. Using mysqladmin tool

**📖 Description**

- mysqladmin is a command-line client for administrative operations on a running server.
- Typical commands: ping (is the server alive), status (uptime, threads, queries), extended-status (all status counters), variables, processlist, version, flush-logs / flush-privileges / flush-tables, kill id, shutdown, reload, refresh.
- Common options: -u user -p, -h host, -P port, -S socket, -i seconds (repeat), -c count, --sleep, -r (relative values for extended-status).
- Use it in monitoring scripts: mysqladmin ping returns exit code 0 if alive.
- Create/drop databases and change passwords as shown in the following topics.
- The account needs matching privileges (e.g. PROCESS for processlist, SHUTDOWN, RELOAD).
- Output is plain text, easy to parse with grep or awk.

**🧩 Syntax**

```sql
mysqladmin [options] command [command-arg] ...
```

**📥 Existing Output – Before**

> —

**▶️ Example**

```sql
$ mysqladmin -u root -p ping
$ mysqladmin -u root -p status
$ mysqladmin -u root -p variables | grep -E '\| (version|max_connections|port) '
$ mysqladmin -u root -p extended-status | grep -E 'Uptime |Threads_connected|Questions '
$ mysqladmin -u root -p -i 1 -c 2 --relative extended-status | grep -E 'Questions'
$ mysqladmin -u root -p flush-logs && echo 'logs flushed'
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
$ mysqladmin -u root -p ping
mysqld is alive
$ mysqladmin -u root -p status
Uptime: 2452  Threads: 2  Questions: 82484  Slow queries: 11  Opens: 16217  Flush tables: 43  Open tables: 247  Queries per second avg: 33.639
$ mysqladmin -u root -p variables | grep -E '\| (version|max_connections|port) '
| max_connections                                          | 151                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| port                                                     | 3317                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| version                                                  | 8.0.42-0ubuntu0.20.04.1                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
$ mysqladmin -u root -p extended-status | grep -E 'Uptime |Threads_connected|Questions '
| Questions                                             | 81550                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| Threads_connected                                     | 1                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| Uptime                                                | 2452                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
$ mysqladmin -u root -p -i 1 -c 2 --relative extended-status | grep -E 'Questions'
| Questions                                             | 81552                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| Questions                                             | 1                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
$ mysqladmin -u root -p flush-logs && echo 'logs flushed'
logs flushed
```


<a id="t232"></a>
### 232. Create a new database

**Group:** MySQL Administration › Section 10. Using mysqladmin tool

**📖 Description**

- mysqladmin create dbname creates an empty database from the shell – equivalent to CREATE DATABASE dbname with the server defaults.
- Needs the CREATE privilege on that database.
- It cannot set character set or collation: use CREATE DATABASE … CHARACTER SET … in SQL for that.
- Fails with 'database exists' if the name is taken.
- Handy in provisioning scripts and Dockerfiles.
- Verify with mysqlshow or SHOW DATABASES.
- Database names are case-sensitive on Linux.

**🧩 Syntax**

```sql
mysqladmin -u root -p create dbname
```

**📥 Existing Output – Before**

Table data / query result before the example:

```sql
SHOW DATABASES LIKE 'adm%';
```

```text
(no rows)
```

**▶️ Example**

```sql
$ mysqladmin -u root -p create adm_demo
$ mysqlshow -u root -p | grep adm_demo
$ mysqladmin -u root -p create adm_demo
SELECT SCHEMA_NAME, DEFAULT_CHARACTER_SET_NAME FROM information_schema.SCHEMATA WHERE SCHEMA_NAME = 'adm_demo';
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
$ mysqladmin -u root -p create adm_demo
$ mysqlshow -u root -p | grep adm_demo
| adm_demo           |
$ mysqladmin -u root -p create adm_demo
mysqladmin: CREATE DATABASE failed; error: 'Can't create database 'adm_demo'; database exists'
+-------------+----------------------------+
| SCHEMA_NAME | DEFAULT_CHARACTER_SET_NAME |
+-------------+----------------------------+
| adm_demo    | utf8mb4                    |
+-------------+----------------------------+
```


<a id="t233"></a>
### 233. Drop a database

**Group:** MySQL Administration › Section 10. Using mysqladmin tool

**📖 Description**

- mysqladmin drop dbname deletes the database and everything in it – permanently.
- It asks for confirmation ('Do you really want to drop the database [y/N]'); add -f / --force to skip the prompt in scripts (dangerous!).
- Needs the DROP privilege.
- Equivalent to DROP DATABASE dbname; there is no undo – take a backup first.
- Fails with an error if the database does not exist (unless --force).
- Check the name carefully, especially in scripts with variables.
- Verify with SHOW DATABASES.

**🧩 Syntax**

```sql
mysqladmin -u root -p [-f] drop dbname
```

**📥 Existing Output – Before**

> A database adm_drop exists (created in the example).

**▶️ Example**

```sql
CREATE DATABASE adm_drop;
$ echo n | mysqladmin -u root -p drop adm_drop
SHOW DATABASES LIKE 'adm_drop';
$ mysqladmin -u root -p -f drop adm_drop
SHOW DATABASES LIKE 'adm_drop';
$ mysqladmin -u root -p drop adm_drop 2>&1 < /dev/null
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
$ echo n | mysqladmin -u root -p drop adm_drop
Dropping the database is potentially a very bad thing to do.
Any data stored in the database will be destroyed.

Do you really want to drop the 'adm_drop' database [y/N] 
OK, aborting database drop!
+---------------------+
| Database (adm_drop) |
+---------------------+
| adm_drop            |
+---------------------+
$ mysqladmin -u root -p -f drop adm_drop
Database "adm_drop" dropped
$ mysqladmin -u root -p drop adm_drop 2>&1 < /dev/null
Dropping the database is potentially a very bad thing to do.
Any data stored in the database will be destroyed.

Do you really want to drop the 'adm_drop' database [y/N] 
OK, aborting database drop!
```


<a id="t234"></a>
### 234. Change user's password

**Group:** MySQL Administration › Section 10. Using mysqladmin tool

**📖 Description**

- mysqladmin password 'new' changes the password of the user you connect as; for another account use SQL ALTER USER.
- Syntax: mysqladmin -u user -p'old' password 'new' – the new password on the command line is visible in the process list and shell history, so prefer ALTER USER or mysql_config_editor for sensitive systems.
- Root: mysqladmin -u root -p password 'newpass'.
- Password policy (validate_password) may reject weak values.
- Works for the account matching the host you connect from.
- After changing, update application configs and test the login.
- The older SET PASSWORD syntax and UPDATE mysql.user are not for 8.0.

**🧩 Syntax**

```sql
mysqladmin -u user -p'old' password 'new'
```

**📥 Existing Output – Before**

Table data / query result before the example:

```sql
SELECT 1;
```

```text
+---+
| 1 |
+---+
| 1 |
+---+
```

**▶️ Example**

```sql
CREATE USER 'adm_pw'@'localhost' IDENTIFIED BY 'Old#Pass12';
$ mysqladmin -u adm_pw -p'Old#Pass12' password 'New#Pass34' 2>&1 | grep -v -i warning; echo "exit status: $?"
$ mysql -u adm_pw -p'New#Pass34' -e 'SELECT CURRENT_USER() AS login_with_new_password'
$ mysql -u adm_pw -p'Old#Pass12' -e 'SELECT 1' 2>&1 | tail -1
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
$ mysqladmin -u adm_pw -p'Old#Pass12' password 'New#Pass34' 2>&1 | grep -v -i warning; echo "exit status: $?"
exit status: 1
$ mysql -u adm_pw -p'New#Pass34' -e 'SELECT CURRENT_USER() AS login_with_new_password'
login_with_new_password
adm_pw@localhost
$ mysql -u adm_pw -p'Old#Pass12' -e 'SELECT 1' 2>&1 | tail -1
ERROR 1045 (28000): Access denied for user 'adm_pw'@'localhost' (using password: YES)
```


#### Section 11. Other MySQL administration tasks


<a id="t235"></a>
### 235. Execute SQL files

**Group:** MySQL Administration › Section 11. Other MySQL administration tasks

**📖 Description**

- From the shell: mysql -u user -p [db] &lt; file.sql (reads the file as standard input); add --force to continue after errors, -v to echo statements, --batch for tab-separated output.
- From inside the client: SOURCE file.sql (or \\\\. file.sql) – relative paths are resolved against the directory where mysql was started.
- Run and save output: mysql … &lt; file.sql &gt; result.txt; -e executes a string: mysql -e "SELECT …".
- Scripts can start with USE db; or you pass the database on the command line.
- Windows: mysql -u root -p dbname &lt; C:\\\\path\\\\file.sql (cmd) or use SOURCE.
- In a file wrap procedures with DELIMITER.
- Check the exit code and errors in automation (set -e).

**🧩 Syntax**

```sql
mysql -u user -p db < script.sql
mysql> SOURCE /path/script.sql;
mysql -e "SQL"
```

**📥 Existing Output – Before**

> —

**▶️ Example**

```sql
$ printf 'USE fn;\nDROP TABLE IF EXISTS from_file;\nCREATE TABLE from_file (id INT, note VARCHAR(20));\nINSERT INTO from_file VALUES (1, "loaded from a script");\nSELECT * FROM from_file;\nSELECT bad_column FROM from_file;\nSELECT "after the error" AS still_running;\n' > /var/lib/mysql-files/run.sql
$ mysql -u root -p < /var/lib/mysql-files/run.sql 2>&1; echo "exit status: $?"
$ mysql -u root -p --force < /var/lib/mysql-files/run.sql 2>&1 | tail -4
SOURCE /var/lib/mysql-files/run.sql;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
$ printf 'USE fn;\nDROP TABLE IF EXISTS from_file;\nCREATE TABLE from_file (id INT, note VARCHAR(20));\nINSERT INTO from_file VALUES (1, "loaded from a script");\nSELECT * FROM from_file;\nSELECT bad_column FROM from_file;\nSELECT "after the error" AS still_running;\n' > /var/lib/mysql-files/run.sql
$ mysql -u root -p < /var/lib/mysql-files/run.sql 2>&1; echo "exit status: $?"
id	note
1	loaded from a script
ERROR 1054 (42S22) at line 6: Unknown column 'bad_column' in 'field list'
exit status: 1
$ mysql -u root -p --force < /var/lib/mysql-files/run.sql 2>&1 | tail -4
1	loaded from a script
ERROR 1054 (42S22) at line 6: Unknown column 'bad_column' in 'field list'
still_running
after the error
+------+----------------------+
| id   | note                 |
+------+----------------------+
|    1 | loaded from a script |
+------+----------------------+
+-----------------+
| still_running   |
+-----------------+
| after the error |
+-----------------+
ERROR 1054 (42S22) at line 6 in file: '/var/lib/mysql-files/run.sql': Unknown column 'bad_column' in 'field list'
```

> ⚠️ This example contains statements that **fail on purpose**; the `ERROR …` lines in the output are real server messages and are part of the lesson.


<a id="t236"></a>
### 236. Load Timezone Data

**Group:** MySQL Administration › Section 11. Other MySQL administration tasks

**📖 Description**

- MySQL stores named time zones in the mysql.time_zone\* tables; they are empty on a fresh install on Linux, so CONVERT_TZ(dt,'UTC','Asia/Kolkata') returns NULL and SET time_zone = 'Europe/Paris' fails.
- Load from the operating system's zoneinfo database: mysql_tzinfo_to_sql /usr/share/zoneinfo
- mysql -u root -p mysql.
- Windows has no zoneinfo – download the time-zone tables package from the MySQL site.
- After loading, named zones work without restart; reload with the same command when the OS tzdata changes (DST rules).
- Offsets like '+05:30' always work without the tables.
- Single file: mysql_tzinfo_to_sql file zone_name
- mysql … mysql; leap seconds: --leap.
- Check with SELECT COUNT(\*) FROM mysql.time_zone_name.

**🧩 Syntax**

```sql
mysql_tzinfo_to_sql /usr/share/zoneinfo | mysql -u root -p mysql
```

**📥 Existing Output – Before**

> —

**▶️ Example**

```sql
SELECT COUNT(*) AS zones_loaded FROM mysql.time_zone_name;
SELECT CONVERT_TZ('2024-06-01 12:00:00','UTC','Asia/Kolkata') AS before_loading;
$ mysql_tzinfo_to_sql /usr/share/zoneinfo 2>/dev/null | mysql -u root -p mysql
SELECT COUNT(*) > 500 AS zones_loaded_now FROM mysql.time_zone_name;
SELECT CONVERT_TZ('2024-06-01 12:00:00','UTC','Asia/Kolkata') AS kolkata, CONVERT_TZ('2024-06-01 12:00:00','UTC','America/New_York') AS new_york;
SET time_zone = 'Europe/Paris';
SELECT @@time_zone AS tz;
SET time_zone = 'SYSTEM';
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+--------------+
| zones_loaded |
+--------------+
|         1835 |
+--------------+
+---------------------+
| before_loading      |
+---------------------+
| 2024-06-01 17:30:00 |
+---------------------+
$ mysql_tzinfo_to_sql /usr/share/zoneinfo 2>/dev/null | mysql -u root -p mysql
+------------------+
| zones_loaded_now |
+------------------+
|                1 |
+------------------+
+---------------------+---------------------+
| kolkata             | new_york            |
+---------------------+---------------------+
| 2024-06-01 17:30:00 | 2024-06-01 08:00:00 |
+---------------------+---------------------+
+--------------+
| tz           |
+--------------+
| Europe/Paris |
+--------------+
```


<a id="t237"></a>
### 237. Kill a process in MySQL

**Group:** MySQL Administration › Section 11. Other MySQL administration tasks

**📖 Description**

- KILL [CONNECTION] id terminates a connection (and its running statement); KILL QUERY id stops only the current statement and keeps the connection.
- Find the id with SHOW PROCESSLIST, information_schema.PROCESSLIST or performance_schema.threads (PROCESSLIST_ID).
- You may kill your own threads; killing others needs CONNECTION_ADMIN (or SUPER).
- The thread ends when it next checks the flag; a transaction in progress is rolled back, which can take long for big changes.
- mysqladmin kill id1,id2 does the same from the shell.
- The killed client sees ERROR 2013 'Lost connection' or 1317 'Query execution was interrupted'.
- Do not kill system threads; investigate the cause (missing index, lock wait) afterwards.

**🧩 Syntax**

```sql
KILL [CONNECTION | QUERY] processlist_id;
mysqladmin -u root -p kill id
```

**📥 Existing Output – Before**

> —

**▶️ Example**

```sql
$ (mysql -u root -p -e 'SELECT SLEEP(30) AS long_running' > /var/lib/mysql-files/killed.txt 2>&1 &) ; sleep 1
SELECT ID, USER, COMMAND, TIME, LEFT(INFO,30) AS info FROM information_schema.PROCESSLIST WHERE INFO LIKE 'SELECT SLEEP(30)%';
SELECT ID INTO @victim FROM information_schema.PROCESSLIST WHERE INFO LIKE 'SELECT SLEEP(30)%' LIMIT 1;
SET @sql = CONCAT('KILL QUERY ', @victim);
PREPARE k FROM @sql;
EXECUTE k;
DEALLOCATE PREPARE k;
$ sleep 1; cat /var/lib/mysql-files/killed.txt
SELECT COUNT(*) AS sleep_threads_left FROM information_schema.PROCESSLIST WHERE INFO LIKE 'SELECT SLEEP(30)%';
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
$ (mysql -u root -p -e 'SELECT SLEEP(30) AS long_running' > /var/lib/mysql-files/killed.txt 2>&1 &) ; sleep 1
+------+------+---------+------+--------------------------------+
| ID   | USER | COMMAND | TIME | info                           |
+------+------+---------+------+--------------------------------+
| 4860 | root | Query   |    1 | SELECT SLEEP(30) AS long_runni |
+------+------+---------+------+--------------------------------+
$ sleep 1; cat /var/lib/mysql-files/killed.txt
long_running
1
+--------------------+
| sleep_threads_left |
+--------------------+
|                  0 |
+--------------------+
```

> 📝 **Note:** KILL needs a literal id, so the example builds the statement with a prepared statement. In real life type KILL QUERY 123; after reading the id from SHOW PROCESSLIST.


<a id="t238"></a>
### 238. MySQL port

**Group:** MySQL Administration › Section 11. Other MySQL administration tasks

**📖 Description**

- The default TCP port is 3306 for the classic protocol and 33060 for the X Protocol (MySQL Shell, X DevAPI); 33062 is the admin interface when enabled.
- Change with port = 3307 in [mysqld] (and restart) or mysqld --port=3307; clients choose with -P port or the connection URL.
- Check the running value with SELECT @@port; (or SHOW VARIABLES LIKE 'port').
- mysql -h localhost uses the Unix socket, not TCP, so the port is ignored – use -h 127.0.0.1 to force TCP.
- Also check bind_address (127.0.0.1 = local only) and firewalls (ufw/iptables/security groups).
- See which process listens: ss -ltnp
- grep mysqld or netstat.
- When 3306 is taken (another MySQL, Docker mapping), choose a different port instead of killing the other service.

**🧩 Syntax**

```sql
SELECT @@port, @@mysqlx_port, @@bind_address, @@socket;
mysql -h 127.0.0.1 -P 3306 -u root -p
ss -ltnp | grep mysqld
```

**📥 Existing Output – Before**

> —

**▶️ Example**

```sql
SELECT @@port AS tcp_port, @@bind_address AS bind_address, @@skip_networking AS skip_networking;
SHOW GLOBAL VARIABLES LIKE 'socket';
$ ss -ltn | grep -E ':(3306|3317|33060)\b' | awk '{print $1, $4}'
$ mysql -h 127.0.0.1 -P 3317 -u root -e "SELECT 'connected over TCP' AS how, @@port AS port, CONNECTION_ID() > 0 AS ok"
$ mysql -h 127.0.0.1 -P 3399 -u root -e 'SELECT 1' 2>&1 | tail -1
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+----------+--------------+-----------------+
| tcp_port | bind_address | skip_networking |
+----------+--------------+-----------------+
|     3317 | 127.0.0.1    |               0 |
+----------+--------------+-----------------+
+---------------+----------------------------------------------------+
| Variable_name | Value                                              |
+---------------+----------------------------------------------------+
| socket        | /var/run/mysqld/mysqld.sock |
+---------------+----------------------------------------------------+
$ ss -ltn | grep -E ':(3306|3317|33060)\b' | awk '{print $1, $4}'
LISTEN 127.0.0.1:3306
LISTEN 127.0.0.1:3317
LISTEN 127.0.0.1:33060
$ mysql -h 127.0.0.1 -P 3317 -u root -e "SELECT 'connected over TCP' AS how, @@port AS port, CONNECTION_ID() > 0 AS ok"
how	port	ok
connected over TCP	3317	1
$ mysql -h 127.0.0.1 -P 3399 -u root -e 'SELECT 1' 2>&1 | tail -1
ERROR 2003 (HY000): Can't connect to MySQL server on '127.0.0.1:3399' (111)
```


## 11. MySQL Functions


#### MySQL Aggregate Functions › Introduction to aggregate functions


<a id="t239"></a>
### 239. AVG()

**Group:** MySQL Functions › MySQL Aggregate Functions › Introduction to aggregate functions

**📖 Description**

- AVG() returns the arithmetic mean of the non-NULL values of an expression in a group.
- NULL values are ignored: the sum is divided by the count of non-NULL values, not the row count.
- On an empty set (or only NULLs) the result is NULL.
- Add DISTINCT to average only unique values: AVG(DISTINCT col).
- Result type is DECIMAL for exact inputs and DOUBLE for float inputs; wrap in ROUND() for display.
- Used with GROUP BY for per-group averages and with window functions via OVER().
- To treat NULL as 0, use AVG(IFNULL(col,0)).

**🧩 Syntax**

```sql
AVG([DISTINCT] expr)
```

**📥 Existing Output – Before**

Table data / query result before the example:

```sql
SELECT region, amount FROM sales ORDER BY id;
```

```text
+--------+--------+
| region | amount |
+--------+--------+
| East   |    100 |
| East   |    250 |
| West   |    300 |
| West   |    150 |
| East   |    400 |
| North  |     50 |
+--------+--------+
```

**▶️ Example**

```sql
SELECT AVG(amount) AS avg_all, ROUND(AVG(amount),2) AS rounded FROM sales;
SELECT region, AVG(amount) AS avg_amount FROM sales GROUP BY region ORDER BY region;
SELECT AVG(bonus) AS avg_ignores_null, AVG(IFNULL(bonus,0)) AS avg_null_as_zero, AVG(DISTINCT salary) AS distinct_salary_avg FROM emp;
SELECT AVG(amount) AS empty_set_avg FROM sales WHERE amount > 9999;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+----------+---------+
| avg_all  | rounded |
+----------+---------+
| 208.3333 |  208.33 |
+----------+---------+
+--------+------------+
| region | avg_amount |
+--------+------------+
| East   |   250.0000 |
| North  |    50.0000 |
| West   |   225.0000 |
+--------+------------+
+------------------+------------------+---------------------+
| avg_ignores_null | avg_null_as_zero | distinct_salary_avg |
+------------------+------------------+---------------------+
|        2666.6667 |        1142.8571 |        62500.250000 |
+------------------+------------------+---------------------+
+---------------+
| empty_set_avg |
+---------------+
|          NULL |
+---------------+
```


<a id="t240"></a>
### 240. BIT_AND()

**Group:** MySQL Functions › MySQL Aggregate Functions › Introduction to aggregate functions

**📖 Description**

- Returns the bitwise AND of all non-NULL values in a group.
- Result is a 64-bit unsigned integer.
- Used for permission masks (bits set for everyone).
- NULL values are ignored; an empty set returns 18446744073709551615 (all 64 bits set), not NULL.
- The result is an unsigned 64-bit integer (BIGINT UNSIGNED).
- Typical use: find the permission bits that ALL users in a group have in common.
- Related: BIT_OR() (any), BIT_XOR() (odd parity), and the bit operators & | ^ for two values.

**🧩 Syntax**

```sql
BIT_AND(expr)
```

**📥 Existing Output – Before**

> Permission masks per group: 7, 5, 6 (binary 111,101,110)

**▶️ Example**

```sql
SELECT BIT_AND(v) AS common_bits FROM (SELECT 7 AS v UNION ALL SELECT 5 UNION ALL SELECT 6) t;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+-------------+
| common_bits |
+-------------+
|           4 |
+-------------+
```


<a id="t241"></a>
### 241. BIT_OR()

**Group:** MySQL Functions › MySQL Aggregate Functions › Introduction to aggregate functions

**📖 Description**

- Returns the bitwise OR of all values in a group.
- Combines flags so every bit set in ANY row is set in the result.
- Returns 0 for an empty set.
- NULL values are ignored; an empty set returns 0.
- The result is an unsigned 64-bit integer.
- Typical use: combine flag columns across rows to see which permissions ANY row grants.
- Related: BIT_AND(), BIT_XOR(); BIT_COUNT(n) counts the set bits of the result.

**🧩 Syntax**

```sql
BIT_OR(expr)
```

**📥 Existing Output – Before**

> Flags 1, 2, 4

**▶️ Example**

```sql
SELECT BIT_OR(v) AS combined FROM (SELECT 1 AS v UNION ALL SELECT 2 UNION ALL SELECT 4) t;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+----------+
| combined |
+----------+
|        7 |
+----------+
```


<a id="t242"></a>
### 242. BIT_XOR()

**Group:** MySQL Functions › MySQL Aggregate Functions › Introduction to aggregate functions

**📖 Description**

- Returns the bitwise XOR of all values in a group.
- Values that appear an even number of times cancel out – used in checksum tricks and the 'find the single unpaired number' puzzle.
- Returns 0 for an empty set.
- NULL values are ignored; an empty set returns 0.
- The result is an unsigned 64-bit integer.
- XOR-ing a value with itself cancels out, so duplicated values disappear – used for simple checksums and parity checks.
- Related: BIT_AND(), BIT_OR(), CRC32() for real checksums.

**🧩 Syntax**

```sql
BIT_XOR(expr)
```

**📥 Existing Output – Before**

> Values 3,5,3,7,5 – only 7 is unpaired

**▶️ Example**

```sql
SELECT BIT_XOR(v) AS lone_value FROM (SELECT 3 AS v UNION ALL SELECT 5 UNION ALL SELECT 3 UNION ALL SELECT 7 UNION ALL SELECT 5) t;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+------------+
| lone_value |
+------------+
|          7 |
+------------+
```


<a id="t243"></a>
### 243. COUNT()

**Group:** MySQL Functions › MySQL Aggregate Functions › Introduction to aggregate functions

**📖 Description**

- Counts rows or non-NULL values.
- COUNT(\*) counts all rows, COUNT(col) skips NULLs, COUNT(DISTINCT col) counts unique non-NULL values.
- Interview favourite: the difference between COUNT(\*) and COUNT(col).
- COUNT(\*) counts rows including NULLs; COUNT(col) counts only non-NULL values; COUNT(DISTINCT col) counts unique non-NULL values.
- It returns BIGINT and returns 0 (never NULL) for an empty set.
- On InnoDB COUNT(\*) without WHERE scans an index, so on very large tables use an approximate source such as information_schema.TABLES if exactness is not needed.
- Interview classic: explain the difference between COUNT(\*), COUNT(1) and COUNT(col) – COUNT(\*) and COUNT(1) are the same.

**🧩 Syntax**

```sql
COUNT(*)  |  COUNT(expr)  |  COUNT(DISTINCT expr)
```

**📥 Existing Output – Before**

> emp: bonus is NULL for Bob, David, Frank

**▶️ Example**

```sql
SELECT COUNT(*) AS all_rows, COUNT(bonus) AS non_null_bonus, COUNT(DISTINCT dept) AS depts FROM emp;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+----------+----------------+-------+
| all_rows | non_null_bonus | depts |
+----------+----------------+-------+
|        6 |              3 |     3 |
+----------+----------------+-------+
```


<a id="t244"></a>
### 244. COUNT(DISTINCT)

**Group:** MySQL Functions › MySQL Aggregate Functions › Introduction to aggregate functions

**📖 Description**

- COUNT(DISTINCT expr) counts the number of different non-NULL values.
- COUNT(\*) counts rows, COUNT(col) counts non-NULL values, COUNT(DISTINCT col) counts unique non-NULL values.
- Several columns can be given: COUNT(DISTINCT a, b) counts distinct non-NULL combinations (rows with any NULL are skipped).
- It needs temporary storage for large sets, so it can be slow on huge tables; an index on the column helps.
- Often used for unique customers, distinct products or sessions.
- Use together with GROUP BY for per-group unique counts.
- APPROX techniques are not built in – exact only.

**🧩 Syntax**

```sql
COUNT(DISTINCT expr [, expr ...])
```

**📥 Existing Output – Before**

Table data / query result before the example:

```sql
SELECT region, amount FROM sales ORDER BY id;
```

```text
+--------+--------+
| region | amount |
+--------+--------+
| East   |    100 |
| East   |    250 |
| West   |    300 |
| West   |    150 |
| East   |    400 |
| North  |     50 |
+--------+--------+
```

**▶️ Example**

```sql
SELECT COUNT(*) AS rows_total, COUNT(region) AS non_null_regions, COUNT(DISTINCT region) AS distinct_regions FROM sales;
SELECT COUNT(DISTINCT dept_id) AS depts_used, COUNT(DISTINCT dept_id, manager_id) AS dept_manager_pairs FROM emp;
SELECT region, COUNT(DISTINCT MONTH(sale_date)) AS active_months FROM sales GROUP BY region ORDER BY region;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+------------+------------------+------------------+
| rows_total | non_null_regions | distinct_regions |
+------------+------------------+------------------+
|          6 |                6 |                3 |
+------------+------------------+------------------+
+------------+--------------------+
| depts_used | dept_manager_pairs |
+------------+--------------------+
|          3 |                  5 |
+------------+--------------------+
+--------+---------------+
| region | active_months |
+--------+---------------+
| East   |             2 |
| North  |             1 |
| West   |             1 |
+--------+---------------+
```


<a id="t245"></a>
### 245. COUNT(IF)

**Group:** MySQL Functions › MySQL Aggregate Functions › Introduction to aggregate functions

**📖 Description**

- COUNT(IF(condition, value, NULL)) counts only rows meeting a condition, because COUNT skips NULLs.
- The third argument must be NULL (not 0) – COUNT(IF(x,1,0)) would count every row.
- Allows several conditional counts in one pass without multiple queries: a pivot-style report.
- Equivalent: SUM(condition) (true=1, false=0) or COUNT(CASE WHEN … THEN 1 END).
- Combine with GROUP BY for per-group counts such as shipped vs pending orders.
- COUNT(IF(…)) is clearer for readers who think in counting, SUM(IF(…)) for those who think in totals.
- Works with DISTINCT: COUNT(DISTINCT IF(cond, col, NULL)).

**🧩 Syntax**

```sql
COUNT(IF(condition, expr, NULL))
```

**📥 Existing Output – Before**

Table data / query result before the example:

```sql
SELECT region, amount FROM sales ORDER BY id;
```

```text
+--------+--------+
| region | amount |
+--------+--------+
| East   |    100 |
| East   |    250 |
| West   |    300 |
| West   |    150 |
| East   |    400 |
| North  |     50 |
+--------+--------+
```

**▶️ Example**

```sql
SELECT COUNT(*) AS all_orders, COUNT(IF(status='shipped',1,NULL)) AS shipped, COUNT(IF(status='pending',1,NULL)) AS pending, COUNT(IF(status='shipped',1,0)) AS wrong_counts_every_row FROM orders;
SELECT customer_id, COUNT(IF(amount>=300,1,NULL)) AS big_orders, COUNT(*) AS orders FROM orders GROUP BY customer_id ORDER BY customer_id;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+------------+---------+---------+------------------------+
| all_orders | shipped | pending | wrong_counts_every_row |
+------------+---------+---------+------------------------+
|          6 |       3 |       2 |                      6 |
+------------+---------+---------+------------------------+
+-------------+------------+--------+
| customer_id | big_orders | orders |
+-------------+------------+--------+
|           1 |          2 |      2 |
|           2 |          1 |      2 |
|           3 |          0 |      1 |
|           9 |          0 |      1 |
+-------------+------------+--------+
```


<a id="t246"></a>
### 246. GROUP_CONCAT()

**Group:** MySQL Functions › MySQL Aggregate Functions › Introduction to aggregate functions

**📖 Description**

- Concatenates the values of each group into a single string.
- Supports DISTINCT, ORDER BY and SEPARATOR; output is capped by group_concat_max_len (default 1024).
- Very useful for comma-separated reports.
- NULL values are skipped; if every value is NULL the result is NULL.
- The result is cut at group_concat_max_len (default 1024 bytes) – raise it with SET SESSION group_concat_max_len = n.
- Order and de-duplicate inside the call: GROUP_CONCAT(DISTINCT col ORDER BY col DESC SEPARATOR '; ').
- Related: JSON_ARRAYAGG() for a JSON list, CONCAT_WS() for a single row.

**🧩 Syntax**

```sql
GROUP_CONCAT([DISTINCT] expr [ORDER BY col [ASC|DESC]] [SEPARATOR 'sep'])
```

**📥 Existing Output – Before**

> emp rows by dept

**▶️ Example**

```sql
SELECT dept, GROUP_CONCAT(name ORDER BY name SEPARATOR ', ') AS members FROM emp GROUP BY dept;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+-------+--------------+
| dept  | members      |
+-------+--------------+
| HR    | Carol, David |
| IT    | Alice, Bob   |
| Sales | Eve, Frank   |
+-------+--------------+
```


<a id="t247"></a>
### 247. JSON_ARRAYAGG()

**Group:** MySQL Functions › MySQL Aggregate Functions › Introduction to aggregate functions

**📖 Description**

- Aggregates the values of a column into a single JSON array.
- Group-wise it produces one array per group; ordering inside the array is not guaranteed.
- Great for building nested JSON responses in SQL.
- Aggregates the values of a column into one JSON array; NULL values become JSON null elements.
- Available since MySQL 5.7.22 and usable as a window function with OVER().
- The order of elements is not guaranteed unless you aggregate from an ordered derived table.
- Related: JSON_OBJECTAGG() builds an object, GROUP_CONCAT() builds text.

**🧩 Syntax**

```sql
JSON_ARRAYAGG(expr)
```

**📥 Existing Output – Before**

> emp names per department

**▶️ Example**

```sql
SELECT dept, JSON_ARRAYAGG(name) AS names_json FROM emp GROUP BY dept;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+-------+--------------------+
| dept  | names_json         |
+-------+--------------------+
| HR    | ["Carol", "David"] |
| IT    | ["Alice", "Bob"]   |
| Sales | ["Eve", "Frank"]   |
+-------+--------------------+
```


<a id="t248"></a>
### 248. JSON_OBJECTAGG()

**Group:** MySQL Functions › MySQL Aggregate Functions › Introduction to aggregate functions

**📖 Description**

- Aggregates key/value pairs into one JSON object.
- Duplicate keys: only the last value is kept (in MySQL 8.0.3+ behaviour).
- Needs keys to be non-NULL.
- Takes two arguments (key, value) and returns a JSON object; a NULL key raises an error.
- If a key repeats, the last value wins (duplicate keys are normalised by the JSON type).
- Useful to pivot rows into a document: one object per customer with product → quantity.
- Related: JSON_ARRAYAGG(), JSON_OBJECT() for a single row.

**🧩 Syntax**

```sql
JSON_OBJECTAGG(key, value)
```

**📥 Existing Output – Before**

> name → salary map for IT dept

**▶️ Example**

```sql
SELECT dept, JSON_OBJECTAGG(name, salary) AS salary_map FROM emp GROUP BY dept;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+-------+----------------------------------------+
| dept  | salary_map                             |
+-------+----------------------------------------+
| HR    | {"Carol": 60000.75, "David": 60000.75} |
| IT    | {"Bob": 75000.00, "Alice": 90000.50}   |
| Sales | {"Eve": 50000.00, "Frank": 45000.25}   |
+-------+----------------------------------------+
```


<a id="t249"></a>
### 249. MAX()

**Group:** MySQL Functions › MySQL Aggregate Functions › Introduction to aggregate functions

**📖 Description**

- Returns the largest value in a set (works for numbers, strings and dates).
- NULLs are ignored; no rows returns NULL.
- Combine with a sub-query to fetch the full row having the max value.
- Ignores NULLs; returns NULL on an empty set or when all values are NULL.
- Works on numbers, dates and strings (strings compare by collation).
- MAX(col) on an indexed column is answered from the end of the index and is very fast.
- Related: MIN(), GREATEST() for several columns of the same row; combine with a subquery to fetch the whole row of the maximum.

**🧩 Syntax**

```sql
MAX(expr)
```

**📥 Existing Output – Before**

> emp salaries and hire dates

**▶️ Example**

```sql
SELECT MAX(salary) AS top_salary, MAX(hire_date) AS latest_hire, MAX(name) AS last_alpha FROM emp;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+------------+-------------+------------+
| top_salary | latest_hire | last_alpha |
+------------+-------------+------------+
|   90000.50 | 2023-05-05  | Frank      |
+------------+-------------+------------+
```


<a id="t250"></a>
### 250. MIN()

**Group:** MySQL Functions › MySQL Aggregate Functions › Introduction to aggregate functions

**📖 Description**

- Returns the smallest value in a set (numbers, strings, dates).
- NULLs are ignored.
- Use to find earliest dates or lowest prices.
- Ignores NULLs; returns NULL on an empty set or when all values are NULL.
- Works on numbers, dates and strings (strings compare by collation).
- MIN(col) on an indexed column is answered from the start of the index.
- Related: MAX(), LEAST() for several columns of the same row; pair with GROUP BY for per-group minimums.

**🧩 Syntax**

```sql
MIN(expr)
```

**📥 Existing Output – Before**

> emp salaries and hire dates

**▶️ Example**

```sql
SELECT MIN(salary) AS lowest, MIN(hire_date) AS earliest_hire, dept, MIN(name) AS first_name FROM emp GROUP BY dept;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+----------+---------------+-------+------------+
| lowest   | earliest_hire | dept  | first_name |
+----------+---------------+-------+------------+
| 75000.00 | 2020-01-15    | IT    | Alice      |
| 60000.75 | 2019-07-01    | HR    | Carol      |
| 45000.25 | 2018-09-09    | Sales | Eve        |
+----------+---------------+-------+------------+
```


<a id="t251"></a>
### 251. STDEV()

**Group:** MySQL Functions › MySQL Aggregate Functions › Introduction to aggregate functions

**📖 Description**

- MySQL has no function named STDEV(); the standard-SQL names are STDDEV_POP, STDDEV_SAMP, plus the synonyms STD() and STDDEV() (population).
- STD() and STDDEV() behave exactly like STDDEV_POP() – they divide by N.
- Use STDDEV_SAMP() for a sample (divide by N−1) – what Excel's STDEV.S and SQL Server's STDEV compute.
- Calling STDEV() directly raises error 1305 FUNCTION does not exist.
- NULLs are ignored; a single-row sample gives NULL for STDDEV_SAMP.
- Use ROUND() for readable output.
- Standard deviation is the square root of the variance.

**🧩 Syntax**

```sql
STDDEV(expr)  | STD(expr)  | STDDEV_POP(expr)  | STDDEV_SAMP(expr)
```

**📥 Existing Output – Before**

Table data / query result before the example:

```sql
SELECT region, amount FROM sales ORDER BY id;
```

```text
+--------+--------+
| region | amount |
+--------+--------+
| East   |    100 |
| East   |    250 |
| West   |    300 |
| West   |    150 |
| East   |    400 |
| North  |     50 |
+--------+--------+
```

**▶️ Example**

```sql
SELECT STD(amount) AS std_syn, STDDEV(amount) AS stddev_syn, STDDEV_POP(amount) AS pop, STDDEV_SAMP(amount) AS sample FROM sales;
SELECT STDEV(amount) FROM sales;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+--------------------+--------------------+--------------------+--------------------+
| std_syn            | stddev_syn         | pop                | sample             |
+--------------------+--------------------+--------------------+--------------------+
| 120.47360245667467 | 120.47360245667467 | 120.47360245667467 | 131.97221929886103 |
+--------------------+--------------------+--------------------+--------------------+
ERROR 1305 (42000) at line 2: FUNCTION fn.STDEV does not exist
```

> ⚠️ This example contains statements that **fail on purpose**; the `ERROR …` lines in the output are real server messages and are part of the lesson.


<a id="t252"></a>
### 252. STDDEV_POP()

**Group:** MySQL Functions › MySQL Aggregate Functions › Introduction to aggregate functions

**📖 Description**

- STDDEV_POP(expr) returns the population standard deviation: the square root of VAR_POP, dividing the squared deviations by N.
- Use it when your data is the whole population, not a sample.
- NULLs are ignored; an empty set gives NULL; a single row gives 0.
- Aliases STD() and STDDEV() are the same function.
- Measures how spread out values are around the mean – in the same unit as the data.
- Compare with STDDEV_SAMP, which is larger because it divides by N−1.
- Works with GROUP BY and OVER().

**🧩 Syntax**

```sql
STDDEV_POP(expr)
```

**📥 Existing Output – Before**

Table data / query result before the example:

```sql
SELECT region, amount FROM sales ORDER BY id;
```

```text
+--------+--------+
| region | amount |
+--------+--------+
| East   |    100 |
| East   |    250 |
| West   |    300 |
| West   |    150 |
| East   |    400 |
| North  |     50 |
+--------+--------+
```

**▶️ Example**

```sql
SELECT ROUND(AVG(amount),2) AS mean, ROUND(STDDEV_POP(amount),4) AS std_pop, ROUND(SQRT(VAR_POP(amount)),4) AS sqrt_of_var_pop FROM sales;
SELECT region, STDDEV_POP(amount) AS std_pop FROM sales GROUP BY region ORDER BY region;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+--------+----------+-----------------+
| mean   | std_pop  | sqrt_of_var_pop |
+--------+----------+-----------------+
| 208.33 | 120.4736 |        120.4736 |
+--------+----------+-----------------+
+--------+--------------------+
| region | std_pop            |
+--------+--------------------+
| East   | 122.47448713915891 |
| North  |                  0 |
| West   |                 75 |
+--------+--------------------+
```


<a id="t253"></a>
### 253. STDDEV_SAMP()

**Group:** MySQL Functions › MySQL Aggregate Functions › Introduction to aggregate functions

**📖 Description**

- STDDEV_SAMP(expr) returns the sample standard deviation: the square root of VAR_SAMP, dividing by N−1 (Bessel's correction).
- Use it when the rows are a sample taken from a larger population.
- Needs at least two non-NULL values; with one row it returns NULL.
- It is slightly larger than STDDEV_POP for the same data.
- NULLs are ignored.
- Equivalent to SQL Server STDEV and Excel STDEV.S.
- Works as a window function with OVER().

**🧩 Syntax**

```sql
STDDEV_SAMP(expr)
```

**📥 Existing Output – Before**

Table data / query result before the example:

```sql
SELECT region, amount FROM sales ORDER BY id;
```

```text
+--------+--------+
| region | amount |
+--------+--------+
| East   |    100 |
| East   |    250 |
| West   |    300 |
| West   |    150 |
| East   |    400 |
| North  |     50 |
+--------+--------+
```

**▶️ Example**

```sql
SELECT ROUND(STDDEV_SAMP(amount),4) AS std_sample, ROUND(STDDEV_POP(amount),4) AS std_population, ROUND(STDDEV_SAMP(amount)/STDDEV_POP(amount),4) AS ratio FROM sales;
SELECT region, STDDEV_SAMP(amount) AS one_row_is_null FROM sales GROUP BY region ORDER BY region;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+------------+----------------+--------+
| std_sample | std_population | ratio  |
+------------+----------------+--------+
|   131.9722 |       120.4736 | 1.0954 |
+------------+----------------+--------+
+--------+--------------------+
| region | one_row_is_null    |
+--------+--------------------+
| East   |                150 |
| North  |               NULL |
| West   | 106.06601717798213 |
+--------+--------------------+
```


<a id="t254"></a>
### 254. SUM()

**Group:** MySQL Functions › MySQL Aggregate Functions › Introduction to aggregate functions

**📖 Description**

- Returns the total of a numeric column, ignoring NULLs.
- Returns NULL (not 0) when there are no rows or all values are NULL – wrap with IFNULL(SUM(x),0).
- Often combined with GROUP BY or CASE for conditional totals.
- Ignores NULLs; an empty set (or only NULLs) returns NULL, so wrap with IFNULL(SUM(x),0) when 0 is wanted.
- Result type is DECIMAL for exact inputs and DOUBLE for floats – integer overflow is not an issue because the sum is widened.
- SUM(DISTINCT col) adds each different value only once.
- Related: AVG(), COUNT(), SUM(IF(cond, x, 0)) for conditional totals.

**🧩 Syntax**

```sql
SUM(expr)
```

**📥 Existing Output – Before**

> sales: East 100,250,400; West 300,150; North 50

**▶️ Example**

```sql
SELECT region, SUM(amount) AS total FROM sales GROUP BY region ORDER BY region;
SELECT SUM(CASE WHEN region='East' THEN amount ELSE 0 END) AS east_only FROM sales;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+--------+-------+
| region | total |
+--------+-------+
| East   |   750 |
| North  |    50 |
| West   |   450 |
+--------+-------+
+-----------+
| east_only |
+-----------+
|       750 |
+-----------+
```


<a id="t255"></a>
### 255. SUM(IF)

**Group:** MySQL Functions › MySQL Aggregate Functions › Introduction to aggregate functions

**📖 Description**

- SUM(IF(condition, value, 0)) adds a value only for rows that satisfy a condition – conditional summation.
- It lets one query compute many filtered totals at once (a pivot): totals per status, per region or per month in separate columns.
- The ELSE value is 0, not NULL, so groups with no matching rows give 0 instead of NULL (use NULL if you prefer NULL).
- SUM(CASE WHEN … THEN … ELSE 0 END) is the portable equivalent.
- SUM(condition) works too because true = 1 and false = 0, which gives a count.
- Combine with GROUP BY for cross-tab reports.
- Remember that SUM ignores NULL values and returns NULL on an empty set.

**🧩 Syntax**

```sql
SUM(IF(condition, value, 0))
```

**📥 Existing Output – Before**

Table data / query result before the example:

```sql
SELECT region, amount FROM sales ORDER BY id;
```

```text
+--------+--------+
| region | amount |
+--------+--------+
| East   |    100 |
| East   |    250 |
| West   |    300 |
| West   |    150 |
| East   |    400 |
| North  |     50 |
+--------+--------+
```

**▶️ Example**

```sql
SELECT SUM(amount) AS total, SUM(IF(status='shipped', amount, 0)) AS shipped_total, SUM(IF(status='pending', amount, 0)) AS pending_total, SUM(status='cancelled') AS cancelled_count FROM orders;
SELECT region, SUM(IF(MONTH(sale_date)=1, amount, 0)) AS jan, SUM(IF(MONTH(sale_date)=2, amount, 0)) AS feb, SUM(IF(MONTH(sale_date)=3, amount, 0)) AS mar FROM sales GROUP BY region ORDER BY region;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+---------+---------------+---------------+-----------------+
| total   | shipped_total | pending_total | cancelled_count |
+---------+---------------+---------------+-----------------+
| 1999.00 |       1050.00 |        799.00 |               1 |
+---------+---------------+---------------+-----------------+
+--------+------+------+------+
| region | jan  | feb  | mar  |
+--------+------+------+------+
| East   |  350 |    0 |  400 |
| North  |    0 |    0 |   50 |
| West   |    0 |  450 |    0 |
+--------+------+------+------+
```


<a id="t256"></a>
### 256. VAR_POP()

**Group:** MySQL Functions › MySQL Aggregate Functions › Introduction to aggregate functions

**📖 Description**

- VAR_POP(expr) returns the population variance: the average of squared differences from the mean, dividing by N.
- The synonym VARIANCE() is identical.
- NULL values are ignored; a single row gives 0; an empty set gives NULL.
- Variance is in squared units; take the square root (STDDEV_POP) to get the original unit.
- Use when your rows are the entire population.
- Computed in one pass, so it is efficient even on large tables.
- Also usable as a window function.

**🧩 Syntax**

```sql
VAR_POP(expr)
```

**📥 Existing Output – Before**

Table data / query result before the example:

```sql
SELECT region, amount FROM sales ORDER BY id;
```

```text
+--------+--------+
| region | amount |
+--------+--------+
| East   |    100 |
| East   |    250 |
| West   |    300 |
| West   |    150 |
| East   |    400 |
| North  |     50 |
+--------+--------+
```

**▶️ Example**

```sql
SELECT ROUND(VAR_POP(amount),2) AS var_pop, ROUND(VARIANCE(amount),2) AS variance_synonym, ROUND(POW(STDDEV_POP(amount),2),2) AS std_squared FROM sales;
SELECT region, VAR_POP(amount) AS var_pop FROM sales GROUP BY region ORDER BY region;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+----------+------------------+-------------+
| var_pop  | variance_synonym | std_squared |
+----------+------------------+-------------+
| 14513.89 |         14513.89 |    14513.89 |
+----------+------------------+-------------+
+--------+---------+
| region | var_pop |
+--------+---------+
| East   |   15000 |
| North  |       0 |
| West   |    5625 |
+--------+---------+
```


<a id="t257"></a>
### 257. VAR_SAMP()

**Group:** MySQL Functions › MySQL Aggregate Functions › Introduction to aggregate functions

**📖 Description**

- VAR_SAMP(expr) returns the sample variance: squared deviations divided by N−1.
- Use it when the data is a sample from a larger population.
- Needs at least two non-NULL values; otherwise NULL.
- VAR_SAMP is always ≥ VAR_POP for the same data (factor N/(N−1)).
- NULLs are ignored.
- Equivalent to Excel VAR.S and SQL Server VAR.
- Square root gives STDDEV_SAMP.

**🧩 Syntax**

```sql
VAR_SAMP(expr)
```

**📥 Existing Output – Before**

Table data / query result before the example:

```sql
SELECT region, amount FROM sales ORDER BY id;
```

```text
+--------+--------+
| region | amount |
+--------+--------+
| East   |    100 |
| East   |    250 |
| West   |    300 |
| West   |    150 |
| East   |    400 |
| North  |     50 |
+--------+--------+
```

**▶️ Example**

```sql
SELECT ROUND(VAR_SAMP(amount),2) AS var_sample, ROUND(VAR_POP(amount),2) AS var_population, ROUND(VAR_POP(amount)*COUNT(*)/(COUNT(*)-1),2) AS derived_from_pop FROM sales;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+------------+----------------+------------------+
| var_sample | var_population | derived_from_pop |
+------------+----------------+------------------+
|   17416.67 |       14513.89 |         17416.67 |
+------------+----------------+------------------+
```


<a id="t258"></a>
### 258. VARIANCE()

**Group:** MySQL Functions › MySQL Aggregate Functions › Introduction to aggregate functions

**📖 Description**

- VARIANCE(expr) is a MySQL synonym of VAR_POP(): the population variance (divides by N).
- Not to be confused with VAR_SAMP (divides by N−1).
- NULL values are skipped; empty input gives NULL.
- Measures spread: a larger variance means values are further from the mean.
- Appears often in statistics-oriented interview questions together with STDDEV.
- Can be used with GROUP BY and OVER().
- Choose VAR_SAMP when working with samples.

**🧩 Syntax**

```sql
VARIANCE(expr)
```

**📥 Existing Output – Before**

Table data / query result before the example:

```sql
SELECT region, amount FROM sales ORDER BY id;
```

```text
+--------+--------+
| region | amount |
+--------+--------+
| East   |    100 |
| East   |    250 |
| West   |    300 |
| West   |    150 |
| East   |    400 |
| North  |     50 |
+--------+--------+
```

**▶️ Example**

```sql
SELECT VARIANCE(amount) AS variance, VAR_POP(amount) AS var_pop, VAR_SAMP(amount) AS var_samp FROM sales;
SELECT dept_id, VARIANCE(salary) AS salary_variance FROM emp WHERE dept_id IS NOT NULL GROUP BY dept_id ORDER BY dept_id;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+-------------------+-------------------+--------------------+
| variance          | var_pop           | var_samp           |
+-------------------+-------------------+--------------------+
| 14513.88888888889 | 14513.88888888889 | 17416.666666666668 |
+-------------------+-------------------+--------------------+
+---------+-----------------+
| dept_id | salary_variance |
+---------+-----------------+
|      10 |   56253750.0625 |
|      20 |               0 |
|      30 |  6249375.015625 |
+---------+-----------------+
```


#### MySQL Comparison Functions › Comparison functions


<a id="t259"></a>
### 259. COALESCE()

**Group:** MySQL Functions › MySQL Comparison Functions › Comparison functions

**📖 Description**

- Returns the first non-NULL value from a list.
- Accepts any number of arguments; all NULL gives NULL.
- Standard SQL – portable across databases.
- Accepts any number of arguments and returns the first non-NULL one; returns NULL only if all are NULL.
- Evaluation stops at the first non-NULL argument (short-circuit).
- It is standard SQL, so it is portable – IFNULL is MySQL's two-argument shortcut.
- Typical use: default values in reports, e.g. COALESCE(phone, mobile, 'n/a').

**🧩 Syntax**

```sql
COALESCE(v1, v2, ...)
```

**📥 Existing Output – Before**

> Contact fallbacks: phone NULL, mobile NULL, email present

**▶️ Example**

```sql
SELECT COALESCE(NULL,NULL,'fallback@mail.com') AS contact, name, COALESCE(bonus,0) AS bonus FROM emp LIMIT 3;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+-------------------+-------+-------+
| contact           | name  | bonus |
+-------------------+-------+-------+
| fallback@mail.com | Alice |  5000 |
| fallback@mail.com | Bob   |     0 |
| fallback@mail.com | Carol |  2000 |
+-------------------+-------+-------+
```


<a id="t260"></a>
### 260. GREATEST()

**Group:** MySQL Functions › MySQL Comparison Functions › Comparison functions

**📖 Description**

- Returns the largest value among its arguments.
- If ANY argument is NULL the result is NULL.
- Row-wise counterpart of the aggregate MAX().
- Returns the largest of two or more arguments – compares within one row (unlike MAX which compares across rows).
- If any argument is NULL the result is NULL – wrap columns with IFNULL/COALESCE first.
- Arguments are compared as numbers, strings or dates depending on their types; mixing types can give surprising results.
- Related: LEAST(), MAX(), CASE for complex rules.

**🧩 Syntax**

```sql
GREATEST(v1, v2, ...)
```

**📥 Existing Output – Before**

> Compare three quarterly values

**▶️ Example**

```sql
SELECT GREATEST(10,45,22) AS biggest, GREATEST('apple','pear','fig') AS alpha, GREATEST(1,NULL,3) AS with_null;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+---------+-------+-----------+
| biggest | alpha | with_null |
+---------+-------+-----------+
|      45 | pear  |      NULL |
+---------+-------+-----------+
```


<a id="t261"></a>
### 261. LEAST()

**Group:** MySQL Functions › MySQL Comparison Functions › Comparison functions

**📖 Description**

- Returns the smallest value among its arguments.
- NULL anywhere gives NULL.
- Row-wise counterpart of MIN().
- Returns the smallest of two or more arguments – compares within one row.
- If any argument is NULL the result is NULL.
- Strings are compared case-insensitively with the default collation; numbers numerically.
- Related: GREATEST(), MIN(); useful to cap values: LEAST(price, 100).

**🧩 Syntax**

```sql
LEAST(v1, v2, ...)
```

**📥 Existing Output – Before**

> Cap a discount: LEAST(requested, 20)

**▶️ Example**

```sql
SELECT LEAST(10,45,22) AS smallest, LEAST(35,20) AS capped_discount, LEAST('b','a') AS alpha;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+----------+-----------------+-------+
| smallest | capped_discount | alpha |
+----------+-----------------+-------+
|       10 |              20 | a     |
+----------+-----------------+-------+
```


<a id="t262"></a>
### 262. ISNULL()

**Group:** MySQL Functions › MySQL Comparison Functions › Comparison functions

**📖 Description**

- ISNULL(expr) returns 1 if the expression is NULL, otherwise 0.
- It is a MySQL function; SQL Server's ISNULL(a,b) (replace NULL) corresponds to MySQL IFNULL(a,b).
- Equivalent to expr IS NULL.
- Useful inside ORDER BY to push NULLs last: ORDER BY ISNULL(col), col.
- Can be summed to count NULLs: SUM(ISNULL(col)).
- The argument can be any expression; the result is never NULL.
- Passing two arguments raises error 1582 (incorrect parameter count) in MySQL.

**🧩 Syntax**

```sql
ISNULL(expr)
```

**📥 Existing Output – Before**

Table data / query result before the example:

```sql
SELECT emp_id, name, bonus FROM emp ORDER BY emp_id;
```

```text
+--------+-------+-------+
| emp_id | name  | bonus |
+--------+-------+-------+
|      1 | Alice |  5000 |
|      2 | Bob   |  NULL |
|      3 | Carol |  2000 |
|      4 | David |  NULL |
|      5 | Eve   |  1000 |
|      6 | Frank |  NULL |
|      7 | Grace |  NULL |
+--------+-------+-------+
```

**▶️ Example**

```sql
SELECT name, bonus, ISNULL(bonus) AS is_missing FROM emp ORDER BY emp_id;
SELECT name, bonus FROM emp ORDER BY ISNULL(bonus), bonus;
SELECT SUM(ISNULL(bonus)) AS employees_without_bonus, COUNT(*) AS all_employees FROM emp;
SELECT ISNULL(NULL) AS a, ISNULL(0) AS b, ISNULL('') AS c;
SELECT ISNULL(bonus, 0) FROM emp;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+-------+-------+------------+
| name  | bonus | is_missing |
+-------+-------+------------+
| Alice |  5000 |          0 |
| Bob   |  NULL |          1 |
| Carol |  2000 |          0 |
| David |  NULL |          1 |
| Eve   |  1000 |          0 |
| Frank |  NULL |          1 |
| Grace |  NULL |          1 |
+-------+-------+------------+
+-------+-------+
| name  | bonus |
+-------+-------+
| Eve   |  1000 |
| Carol |  2000 |
| Alice |  5000 |
| Bob   |  NULL |
| David |  NULL |
| Frank |  NULL |
| Grace |  NULL |
+-------+-------+
+-------------------------+---------------+
| employees_without_bonus | all_employees |
+-------------------------+---------------+
|                       4 |             7 |
+-------------------------+---------------+
+---+---+---+
| a | b | c |
+---+---+---+
| 1 | 0 | 0 |
+---+---+---+
ERROR 1582 (42000) at line 5: Incorrect parameter count in the call to native function 'ISNULL'
```

> ⚠️ This example contains statements that **fail on purpose**; the `ERROR …` lines in the output are real server messages and are part of the lesson.


#### MySQL Control Flow Functions and Expressions › Control flow


<a id="t263"></a>
### 263. CASE

**Group:** MySQL Functions › MySQL Control Flow Functions and Expressions › Control flow

**📖 Description**

- The CASE expression returns a value according to conditions – SQL's if/else-if chain inside a query.
- Searched form: CASE WHEN cond1 THEN r1 WHEN cond2 THEN r2 ELSE r3 END; simple form: CASE expr WHEN v1 THEN r1 … END.
- The first true branch wins; without ELSE the result is NULL when nothing matches.
- Valid in SELECT, WHERE, ORDER BY, GROUP BY, HAVING and inside aggregates (SUM(CASE …)).
- Ends with END (the stored-program CASE statement ends with END CASE).
- Result types of all branches are unified (mixing text and numbers converts to string).
- Use it for bucketing, labels, custom sort orders and conditional aggregation.

**🧩 Syntax**

```sql
CASE WHEN condition THEN result [WHEN ...] [ELSE result] END
CASE expr WHEN value THEN result [...] [ELSE result] END
```

**📥 Existing Output – Before**

Table data / query result before the example:

```sql
SELECT name, salary FROM emp ORDER BY emp_id;
```

```text
+-------+----------+
| name  | salary   |
+-------+----------+
| Alice | 90000.50 |
| Bob   | 75000.00 |
| Carol | 60000.75 |
| David | 60000.75 |
| Eve   | 50000.00 |
| Frank | 45000.25 |
| Grace | 55000.00 |
+-------+----------+
```

**▶️ Example**

```sql
SELECT name, salary, CASE WHEN salary >= 80000 THEN 'High' WHEN salary >= 55000 THEN 'Medium' ELSE 'Low' END AS band FROM emp ORDER BY emp_id;
SELECT order_id, status, CASE status WHEN 'shipped' THEN 1 WHEN 'pending' THEN 2 ELSE 3 END AS sort_key FROM orders ORDER BY sort_key, order_id;
SELECT CASE WHEN 1 > 2 THEN 'yes' END AS no_else_gives_null;
SELECT SUM(CASE WHEN salary > 60000 THEN 1 ELSE 0 END) AS high_paid, COUNT(*) AS all_emp FROM emp;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+-------+----------+--------+
| name  | salary   | band   |
+-------+----------+--------+
| Alice | 90000.50 | High   |
| Bob   | 75000.00 | Medium |
| Carol | 60000.75 | Medium |
| David | 60000.75 | Medium |
| Eve   | 50000.00 | Low    |
| Frank | 45000.25 | Low    |
| Grace | 55000.00 | Medium |
+-------+----------+--------+
+----------+-----------+----------+
| order_id | status    | sort_key |
+----------+-----------+----------+
|      101 | shipped   |        1 |
|      102 | shipped   |        1 |
|      105 | shipped   |        1 |
|      103 | pending   |        2 |
|      106 | pending   |        2 |
|      104 | cancelled |        3 |
+----------+-----------+----------+
+--------------------+
| no_else_gives_null |
+--------------------+
| NULL               |
+--------------------+
+-----------+---------+
| high_paid | all_emp |
+-----------+---------+
|         4 |       7 |
+-----------+---------+
```


<a id="t264"></a>
### 264. IF()

**Group:** MySQL Functions › MySQL Control Flow Functions and Expressions › Control flow

**📖 Description**

- Returns the second argument when the condition is true, otherwise the third.
- A compact alternative to CASE for two-way logic.
- NULL condition is treated as false.
- IF(cond, a, b) is the expression form; do not confuse it with the IF…END IF statement of stored programs.
- If cond is NULL it is treated as false, so b is returned.
- The result type is derived from both branches (mixing text and numbers gives text).
- Related: CASE for several branches, IFNULL() for NULL substitution, COUNT(IF(…)) / SUM(IF(…)) for conditional aggregation.

**🧩 Syntax**

```sql
IF(condition, value_if_true, value_if_false)
```

**📥 Existing Output – Before**

> emp salary above 60000?

**▶️ Example**

```sql
SELECT name, salary, IF(salary>60000,'High','Standard') AS band FROM emp;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+-------+----------+----------+
| name  | salary   | band     |
+-------+----------+----------+
| Alice | 90000.50 | High     |
| Bob   | 75000.00 | High     |
| Carol | 60000.75 | High     |
| David | 60000.75 | High     |
| Eve   | 50000.00 | Standard |
| Frank | 45000.25 | Standard |
+-------+----------+----------+
```


<a id="t265"></a>
### 265. IFNULL()

**Group:** MySQL Functions › MySQL Control Flow Functions and Expressions › Control flow

**📖 Description**

- Returns the first argument if it is NOT NULL, otherwise the second.
- Two-argument version of COALESCE.
- Use for default values in reports (bonus NULL → 0).
- IFNULL(a, b) returns b only when a is NULL – an empty string or 0 is returned unchanged.
- It is MySQL's two-argument version of COALESCE; SQL Server's ISNULL(a,b) corresponds to it.
- The result type follows both arguments, so IFNULL(int_col, 'x') returns a string.
- Typical use: IFNULL(SUM(x),0) so empty groups show 0.

**🧩 Syntax**

```sql
IFNULL(expr, alt)
```

**📥 Existing Output – Before**

> emp.bonus is NULL for Bob, David, Frank

**▶️ Example**

```sql
SELECT name, bonus, IFNULL(bonus,0) AS bonus_or_zero, salary+IFNULL(bonus,0) AS total_pay FROM emp;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+-------+-------+---------------+-----------+
| name  | bonus | bonus_or_zero | total_pay |
+-------+-------+---------------+-----------+
| Alice |  5000 |          5000 |  95000.50 |
| Bob   |  NULL |             0 |  75000.00 |
| Carol |  2000 |          2000 |  62000.75 |
| David |  NULL |             0 |  60000.75 |
| Eve   |  1000 |          1000 |  51000.00 |
| Frank |  NULL |             0 |  45000.25 |
+-------+-------+---------------+-----------+
```


<a id="t266"></a>
### 266. NULLIF()

**Group:** MySQL Functions › MySQL Control Flow Functions and Expressions › Control flow

**📖 Description**

- Returns NULL if the two arguments are equal, otherwise returns the first.
- Classic use: avoid divide-by-zero – x / NULLIF(y,0).
- Also converts placeholder values like '' to NULL.
- NULLIF(a, b) returns NULL when a = b, otherwise a – the reverse of IFNULL.
- Classic use: avoid divide-by-zero with x / NULLIF(y, 0), which yields NULL instead of an error or warning.
- Convert empty strings to NULL: NULLIF(col, '').
- Equivalent to CASE WHEN a = b THEN NULL ELSE a END.

**🧩 Syntax**

```sql
NULLIF(expr1, expr2)
```

**📥 Existing Output – Before**

> Division by zero & blank strings

**▶️ Example**

```sql
SELECT 10/NULLIF(0,0) AS safe_div, NULLIF('','') AS blank_to_null, NULLIF(5,3) AS different;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+----------+---------------+-----------+
| safe_div | blank_to_null | different |
+----------+---------------+-----------+
|     NULL | NULL          |         5 |
+----------+---------------+-----------+
```


#### MySQL Date Functions › Section 1. Getting the current date & time


<a id="t267"></a>
### 267. CURDATE()

**Group:** MySQL Functions › MySQL Date Functions › Section 1. Getting the current date & time

**📖 Description**

- Returns today's date (no time part) in 'YYYY-MM-DD' format.
- In a numeric context it returns YYYYMMDD as a number.
- Evaluated at statement start; CURRENT_DATE is the same.
- Returns the current date as 'YYYY-MM-DD' (a number YYYYMMDD in numeric context); synonyms CURRENT_DATE and CURRENT_DATE().
- It follows the session time_zone; UTC_DATE() always gives the UTC date.
- Evaluated once at statement start, so all rows see the same value.
- Typical use: age or due-date calculations: DATEDIFF(CURDATE(), order_date).

**🧩 Syntax**

```sql
CURDATE()
```

**📥 Existing Output – Before**

> Need employees hired before today

**▶️ Example**

```sql
SELECT CURDATE() AS today, CURDATE()+0 AS numeric_ctx, COUNT(*) AS hired_before_today FROM emp WHERE hire_date < CURDATE();
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+------------+-------------+--------------------+
| today      | numeric_ctx | hired_before_today |
+------------+-------------+--------------------+
| 2026-12-10 |    20261210 |                  6 |
+------------+-------------+--------------------+
```

*🔁 Non-deterministic – the value you see will differ on every run.*


<a id="t268"></a>
### 268. CURRENT_TIME

**Group:** MySQL Functions › MySQL Date Functions › Section 1. Getting the current date & time

**📖 Description**

- CURRENT_TIME() is a synonym of CURTIME().
- Returns the current time in the session time zone.
- Optional fsp for fractional seconds.
- Returns the current time as 'hh:mm:ss' in the session time zone; synonyms CURRENT_TIME() and CURTIME().
- An optional precision gives fractional seconds: CURTIME(3).
- It has no date part – use NOW() for date and time.
- Evaluated once per statement; compare UTC_TIME() for UTC.

**🧩 Syntax**

```sql
CURRENT_TIME([fsp])
```

**📥 Existing Output – Before**

> Current time wanted

**▶️ Example**

```sql
SELECT CURRENT_TIME AS t1, CURRENT_TIME(2) AS t2;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+----------+-------------+
| t1       | t2          |
+----------+-------------+
| 17:16:03 | 17:16:03.62 |
+----------+-------------+
```

*🔁 Non-deterministic – the value you see will differ on every run.*


<a id="t269"></a>
### 269. NOW()

**Group:** MySQL Functions › MySQL Date Functions › Section 1. Getting the current date & time

**📖 Description**

- Returns the current date and time at the START of the statement execution.
- All NOW() calls in one statement return the same value (unlike SYSDATE()).
- Frequently used in WHERE clauses such as created_at &gt; NOW() - INTERVAL 1 DAY.
- Returns the current date and time ('YYYY-MM-DD hh:mm:ss') in the session time zone; synonyms CURRENT_TIMESTAMP, LOCALTIME, LOCALTIMESTAMP.
- NOW() is constant within a statement (and inside a stored program it is the start time of the program), unlike SYSDATE().
- NOW(6) returns microseconds; the column must be DATETIME(6) to store them.
- Typical use: DEFAULT CURRENT_TIMESTAMP and created_at / updated_at columns.

**🧩 Syntax**

```sql
NOW([fsp])
```

**📥 Existing Output – Before**

> Timestamp for 'now'

**▶️ Example**

```sql
SELECT NOW() AS now_val, NOW() - INTERVAL 1 DAY AS yesterday_same_time;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+---------------------+---------------------+
| now_val             | yesterday_same_time |
+---------------------+---------------------+
| 2026-12-10 17:16:03 | 2026-12-09 17:16:03 |
+---------------------+---------------------+
```

*🔁 Non-deterministic – the value you see will differ on every run.*


<a id="t270"></a>
### 270. SYSDATE()

**Group:** MySQL Functions › MySQL Date Functions › Section 1. Getting the current date & time

**📖 Description**

- Returns the time at which the function itself executes (not statement start).
- Differs from NOW() when called after SLEEP() within one statement.
- Prefer NOW() for replication-safe code.
- Returns the exact time at which the function executes – it changes during a long statement, unlike NOW().
- Because it is non-deterministic, statements using it are unsafe for statement-based replication and can prevent index use (unless --sysdate-is-now is set).
- SELECT NOW(), SLEEP(2), NOW() shows equal values; SYSDATE() would differ by two seconds.
- Use NOW() in almost all cases; SYSDATE() for measuring elapsed time inside a statement.

**🧩 Syntax**

```sql
SYSDATE([fsp])
```

**📥 Existing Output – Before**

> Compare NOW() and SYSDATE() around SLEEP(2)

**▶️ Example**

```sql
SELECT NOW() AS now_start, SLEEP(2) AS slept, SYSDATE() AS sysdate_after, TIMESTAMPDIFF(SECOND,NOW(),SYSDATE()) AS diff_secs;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+---------------------+-------+---------------------+-----------+
| now_start           | slept | sysdate_after       | diff_secs |
+---------------------+-------+---------------------+-----------+
| 2026-12-10 17:16:03 |     0 | 2026-12-10 17:16:05 |         2 |
+---------------------+-------+---------------------+-----------+
```

*🔁 Non-deterministic – the value you see will differ on every run.*


<a id="t271"></a>
### 271. UTC_TIMESTAMP()

**Group:** MySQL Functions › MySQL Date Functions › Section 1. Getting the current date & time

**📖 Description**

- UTC_TIMESTAMP() returns the current UTC date and time as 'YYYY-MM-DD hh:mm:ss' (or a number in numeric context).
- Independent of the session time_zone, unlike NOW(), which follows it.
- Optional precision: UTC_TIMESTAMP(6) for microseconds.
- Good for storing audit times in a single reference time zone.
- Compare with NOW(): the difference is the session's UTC offset.
- Evaluated once per statement, so every row sees the same value.
- Convert for display with CONVERT_TZ(UTC_TIMESTAMP(), '+00:00', '+05:30').

**🧩 Syntax**

```sql
UTC_TIMESTAMP([fsp])
```

**📥 Existing Output – Before**

> Session time zone set to +05:30.

**▶️ Example**

```sql
SET time_zone = '+05:30';
SELECT TIMESTAMPDIFF(MINUTE, UTC_TIMESTAMP(), NOW()) AS now_minus_utc_minutes;
SELECT CHAR_LENGTH(UTC_TIMESTAMP()) AS text_length, CHAR_LENGTH(UTC_TIMESTAMP(3)) AS with_millis, UTC_TIMESTAMP() + 0 > 20240101000000 AS numeric_context;
SELECT CONVERT_TZ(UTC_TIMESTAMP(), '+00:00', '+05:30') = NOW() AS converted_equals_now;
SET time_zone = 'SYSTEM';
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+-----------------------+
| now_minus_utc_minutes |
+-----------------------+
|                   330 |
+-----------------------+
+-------------+-------------+-----------------+
| text_length | with_millis | numeric_context |
+-------------+-------------+-----------------+
|          19 |          23 |               1 |
+-------------+-------------+-----------------+
+----------------------+
| converted_equals_now |
+----------------------+
|                    1 |
+----------------------+
```

*🔁 Non-deterministic – the value you see will differ on every run.*


<a id="t272"></a>
### 272. UTC_DATE()

**Group:** MySQL Functions › MySQL Date Functions › Section 1. Getting the current date & time

**📖 Description**

- UTC_DATE() returns today's date in UTC as 'YYYY-MM-DD'.
- It may differ from CURDATE() when your session time zone is ahead of or behind UTC (e.g. 01:00 IST is still the previous day in UTC).
- In numeric context it yields YYYYMMDD.
- Useful for date partitioning and daily jobs that must be time-zone independent.
- Evaluated once per statement.
- Takes no arguments (UTC_DATE and UTC_DATE() are the same).
- Combine with DATE_SUB for 'yesterday in UTC'.

**🧩 Syntax**

```sql
UTC_DATE
UTC_DATE()
```

**📥 Existing Output – Before**

> Session time zone far ahead of UTC.

**▶️ Example**

```sql
SET time_zone = '+14:00';
SELECT UTC_DATE() = DATE(UTC_TIMESTAMP()) AS utc_date_matches, CURDATE() >= UTC_DATE() AS local_is_same_or_later;
SELECT UTC_DATE() + 0 > 20240101 AS numeric_context, DATE_SUB(UTC_DATE(), INTERVAL 1 DAY) < UTC_DATE() AS yesterday_check;
SET time_zone = 'SYSTEM';
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+------------------+------------------------+
| utc_date_matches | local_is_same_or_later |
+------------------+------------------------+
|                1 |                      1 |
+------------------+------------------------+
+-----------------+-----------------+
| numeric_context | yesterday_check |
+-----------------+-----------------+
|               1 |               1 |
+-----------------+-----------------+
```

*🔁 Non-deterministic – the value you see will differ on every run.*


<a id="t273"></a>
### 273. UTC_TIME()

**Group:** MySQL Functions › MySQL Date Functions › Section 1. Getting the current date & time

**📖 Description**

- UTC_TIME() returns the current UTC time of day as 'hh:mm:ss'.
- Independent of the session time zone; CURTIME() follows the session zone.
- Optional fractional-seconds precision: UTC_TIME(3).
- In numeric context the result is hhmmss.
- Evaluated once per statement.
- Handy for logs and cross-region comparisons.
- No date part – use UTC_TIMESTAMP() when the date matters.

**🧩 Syntax**

```sql
UTC_TIME([fsp])
```

**📥 Existing Output – Before**

> Session time zone +05:30.

**▶️ Example**

```sql
SET time_zone = '+05:30';
SELECT TIME_TO_SEC(TIMEDIFF(CURTIME(), UTC_TIME())) / 60 AS minutes_ahead_of_utc;
SELECT CHAR_LENGTH(UTC_TIME()) AS plain, CHAR_LENGTH(UTC_TIME(3)) AS with_millis;
SET time_zone = 'SYSTEM';
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+----------------------+
| minutes_ahead_of_utc |
+----------------------+
|             330.0000 |
+----------------------+
+-------+-------------+
| plain | with_millis |
+-------+-------------+
|     8 |          12 |
+-------+-------------+
```

*🔁 Non-deterministic – the value you see will differ on every run.*


#### MySQL Date Functions › Section 2. Calculating date and time


<a id="t274"></a>
### 274. ADDTIME()

**Group:** MySQL Functions › MySQL Date Functions › Section 2. Calculating date and time

**📖 Description**

- Adds a time value to a TIME or DATETIME expression.
- The second argument is a TIME interval like '02:30:00' and may be negative.
- Result type follows the first argument.
- Adds a TIME expression to a TIME or DATETIME value: ADDTIME('10:00:00','01:30:00') = '11:30:00'.
- The second argument is always a time interval (it can be negative, '-02:00:00'); the first may be TIME or DATETIME.
- Hours can exceed 24 for pure TIME results (up to 838:59:59).
- Related: DATE_ADD() with INTERVAL, SUBTIME(), TIMEDIFF().

**🧩 Syntax**

```sql
ADDTIME(expr1, expr2)
```

**📥 Existing Output – Before**

> Shift start 2024-05-01 22:15:00, duration 3h30m

**▶️ Example**

```sql
SELECT ADDTIME('2024-05-01 22:15:00','03:30:00') AS shift_end, ADDTIME('10:00:00','-01:15:00') AS minus_time;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+---------------------+------------+
| shift_end           | minus_time |
+---------------------+------------+
| 2024-05-02 01:45:00 | 08:45:00   |
+---------------------+------------+
```


<a id="t275"></a>
### 275. DATE_ADD()

**Group:** MySQL Functions › MySQL Date Functions › Section 2. Calculating date and time

**📖 Description**

- Adds a time interval to a date value.
- Supported units: MICROSECOND, SECOND, MINUTE, HOUR, DAY, WEEK, MONTH, QUARTER, YEAR, and compound ones like DAY_HOUR.
- Month arithmetic clamps day-of-month (Jan 31 + 1 month = Feb 29/28).
- DATE_ADD(date, INTERVAL n unit) adds a quantity such as DAY, WEEK, MONTH, QUARTER, YEAR, HOUR, MINUTE; ADDDATE() is a synonym.
- Month arithmetic clamps to the last valid day: Jan 31 + 1 month = Feb 29 (leap) or 28.
- Negative n subtracts; composite units like 'DAY_HOUR' take strings such as '1 2'.
- The operator form date + INTERVAL n unit is equivalent and often more readable.

**🧩 Syntax**

```sql
DATE_ADD(date, INTERVAL expr unit)
```

**📥 Existing Output – Before**

> Subscription starts 2024-01-31

**▶️ Example**

```sql
SELECT DATE_ADD('2024-01-31', INTERVAL 1 MONTH) AS plus_1m, DATE_ADD('2024-01-31', INTERVAL 10 DAY) AS plus_10d, DATE_ADD('2024-01-31 10:00:00', INTERVAL '1:30' HOUR_MINUTE) AS plus_hm;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+------------+------------+---------------------+
| plus_1m    | plus_10d   | plus_hm             |
+------------+------------+---------------------+
| 2024-02-29 | 2024-02-10 | 2024-01-31 11:30:00 |
+------------+------------+---------------------+
```


<a id="t276"></a>
### 276. DATE_SUB()

**Group:** MySQL Functions › MySQL Date Functions › Section 2. Calculating date and time

**📖 Description**

- Subtracts a time interval from a date value.
- Same units as DATE_ADD; the interval can also be negative.
- Common for 'last 30 days' filters.
- DATE_SUB(date, INTERVAL n unit) subtracts an interval; SUBDATE() is a synonym.
- Equivalent to DATE_ADD with a negative number or the operator date - INTERVAL n unit.
- Month subtraction clamps to the last valid day of the target month.
- Typical use: 'last 30 days' filters: WHERE d &gt;= DATE_SUB(CURDATE(), INTERVAL 30 DAY).

**🧩 Syntax**

```sql
DATE_SUB(date, INTERVAL expr unit)
```

**📥 Existing Output – Before**

> Report date 2024-03-15

**▶️ Example**

```sql
SELECT DATE_SUB('2024-03-15', INTERVAL 30 DAY) AS minus_30d, DATE_SUB('2024-03-15', INTERVAL 1 YEAR) AS minus_1y;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+------------+------------+
| minus_30d  | minus_1y   |
+------------+------------+
| 2024-02-14 | 2023-03-15 |
+------------+------------+
```


<a id="t277"></a>
### 277. DATEDIFF()

**Group:** MySQL Functions › MySQL Date Functions › Section 2. Calculating date and time

**📖 Description**

- Returns the number of DAYS between two dates (date1 - date2).
- Only the date part is used; time parts are ignored.
- For other units use TIMESTAMPDIFF().
- DATEDIFF(a, b) returns a − b in whole days; time parts are ignored.
- The result is negative when a is earlier than b; NULL if either argument is NULL or invalid.
- For months, years or hours use TIMESTAMPDIFF(unit, earlier, later) instead.
- Typical use: days overdue, days since signup.

**🧩 Syntax**

```sql
DATEDIFF(date1, date2)
```

**📥 Existing Output – Before**

> Hire dates vs reference date 2024-01-01

**▶️ Example**

```sql
SELECT name, hire_date, DATEDIFF('2024-01-01', hire_date) AS days_service FROM emp ORDER BY days_service DESC LIMIT 3;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+-------+------------+--------------+
| name  | hire_date  | days_service |
+-------+------------+--------------+
| Frank | 2018-09-09 |         1940 |
| Carol | 2019-07-01 |         1645 |
| Alice | 2020-01-15 |         1447 |
+-------+------------+--------------+
```


<a id="t278"></a>
### 278. TIMEDIFF()

**Group:** MySQL Functions › MySQL Date Functions › Section 2. Calculating date and time

**📖 Description**

- Returns the difference between two TIME or DATETIME values as a TIME.
- Both arguments must be the same type.
- Result can be negative.
- TIMEDIFF(a, b) returns a − b as a TIME value; both arguments must be the same type (both TIME or both DATETIME).
- Mixing a DATETIME with a TIME returns NULL.
- The result range is limited to −838:59:59 … 838:59:59.
- For differences larger than ~34 days use TIMESTAMPDIFF(SECOND, …) or DATEDIFF.

**🧩 Syntax**

```sql
TIMEDIFF(expr1, expr2)
```

**📥 Existing Output – Before**

> Login 2024-05-17 09:00:00, logout 2024-05-17 17:45:30

**▶️ Example**

```sql
SELECT TIMEDIFF('2024-05-17 17:45:30','2024-05-17 09:00:00') AS worked, TIMEDIFF('09:00:00','10:30:00') AS negative;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+----------+-----------+
| worked   | negative  |
+----------+-----------+
| 08:45:30 | -01:30:00 |
+----------+-----------+
```


<a id="t279"></a>
### 279. TIMESTAMPADD()

**Group:** MySQL Functions › MySQL Date Functions › Section 2. Calculating date and time

**📖 Description**

- Adds an interval of a chosen unit to a datetime expression.
- Alternative to DATE_ADD with function-call style unit.
- Units: MICROSECOND, SECOND, MINUTE, HOUR, DAY, WEEK, MONTH, QUARTER, YEAR.
- TIMESTAMPADD(unit, n, datetime) adds n units to a date or datetime; units: MICROSECOND, SECOND, MINUTE, HOUR, DAY, WEEK, MONTH, QUARTER, YEAR.
- Argument order differs from DATE_ADD: unit first, then amount, then date.
- A DATE input stays a DATE when adding days or larger, but becomes DATETIME for smaller units.
- Negative n subtracts.

**🧩 Syntax**

```sql
TIMESTAMPADD(unit, interval, datetime_expr)
```

**📥 Existing Output – Before**

> Order placed 2024-05-17 10:00:00

**▶️ Example**

```sql
SELECT TIMESTAMPADD(HOUR,36,'2024-05-17 10:00:00') AS plus_36h, TIMESTAMPADD(MONTH,-1,'2024-05-17') AS minus_month;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+---------------------+-------------+
| plus_36h            | minus_month |
+---------------------+-------------+
| 2024-05-18 22:00:00 | 2024-04-17  |
+---------------------+-------------+
```


<a id="t280"></a>
### 280. TIMESTAMPDIFF()

**Group:** MySQL Functions › MySQL Date Functions › Section 2. Calculating date and time

**📖 Description**

- Returns datetime2 - datetime1 as whole units (SECOND, MINUTE, HOUR, DAY, WEEK, MONTH, YEAR...).
- Result is truncated, not rounded – ideal for computing age.
- Note the argument order: earlier date first.
- TIMESTAMPDIFF(unit, earlier, later) returns later − earlier as a whole number of the given unit (truncated, not rounded).
- Units include MICROSECOND, SECOND, MINUTE, HOUR, DAY, WEEK, MONTH, QUARTER, YEAR.
- The order is reversed compared with DATEDIFF: earlier date first.
- Classic interview use: age in years = TIMESTAMPDIFF(YEAR, birth_date, CURDATE()).

**🧩 Syntax**

```sql
TIMESTAMPDIFF(unit, datetime1, datetime2)
```

**📥 Existing Output – Before**

> DOB '1990-08-25' vs '2024-05-17'

**▶️ Example**

```sql
SELECT TIMESTAMPDIFF(YEAR,'1990-08-25','2024-05-17') AS age_years, TIMESTAMPDIFF(MONTH,'2024-01-31','2024-03-01') AS months, TIMESTAMPDIFF(MINUTE,'2024-05-17 09:00','2024-05-17 11:30') AS minutes;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+-----------+--------+---------+
| age_years | months | minutes |
+-----------+--------+---------+
|        33 |      1 |     150 |
+-----------+--------+---------+
```


<a id="t281"></a>
### 281. TIME_TO_SEC()

**Group:** MySQL Functions › MySQL Date Functions › Section 2. Calculating date and time

**📖 Description**

- Converts a TIME value into the total number of seconds.
- Handy for summing or comparing durations.
- Inverse of SEC_TO_TIME().
- Converts a TIME value to seconds: '01:00:00' → 3600; negative times give negative numbers.
- The argument can be TIME(datetime) to take only the time part of a DATETIME.
- NULL in, NULL out.
- Inverse: SEC_TO_TIME(); useful for summing durations stored as TIME.

**🧩 Syntax**

```sql
TIME_TO_SEC(time)
```

**📥 Existing Output – Before**

> Time '02:15:30'

**▶️ Example**

```sql
SELECT TIME_TO_SEC('02:15:30') AS secs, TIME_TO_SEC('00:01:00') AS one_min;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+------+---------+
| secs | one_min |
+------+---------+
| 8130 |      60 |
+------+---------+
```


<a id="t282"></a>
### 282. TO_DAYS()

**Group:** MySQL Functions › MySQL Date Functions › Section 2. Calculating date and time

**📖 Description**

- Returns the number of days from year 0 to the given date.
- Useful for date arithmetic (difference of two TO_DAYS values equals DATEDIFF).
- Not valid before the Gregorian calendar (1582).
- Returns the number of days since year 0 for a date (day number 1 = '0000-01-01').
- Works only with dates after 1582 reliably, because it uses the proleptic Gregorian calendar.
- Both date and datetime are accepted; the time part is ignored.
- Inverse: FROM_DAYS(); difference of two TO_DAYS equals DATEDIFF.

**🧩 Syntax**

```sql
TO_DAYS(date)
```

**📥 Existing Output – Before**

> Dates '2024-05-17' and '2024-05-01'

**▶️ Example**

```sql
SELECT TO_DAYS('2024-05-17') AS n, TO_DAYS('2024-05-17')-TO_DAYS('2024-05-01') AS diff_days;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+--------+-----------+
| n      | diff_days |
+--------+-----------+
| 739388 |        16 |
+--------+-----------+
```


#### MySQL Date Functions › Section 3. Converting functions


<a id="t283"></a>
### 283. CONVERT_TZ()

**Group:** MySQL Functions › MySQL Date Functions › Section 3. Converting functions

**📖 Description**

- Converts a DATETIME from one time zone to another.
- Zones can be offsets like '+00:00' or names such as 'Asia/Kolkata' (named zones need the time-zone tables loaded, otherwise NULL).
- Store UTC and convert at display time.
- CONVERT_TZ(dt, from_tz, to_tz) converts a datetime between time zones; offsets such as '+05:30' always work.
- Named zones like 'Asia/Kolkata' return NULL until the time-zone tables are loaded (see mysql_tzinfo_to_sql in the Administration part).
- It does not change the session time zone.
- Values outside the TIMESTAMP range (1970–2038) are returned unconverted.

**🧩 Syntax**

```sql
CONVERT_TZ(dt, from_tz, to_tz)
```

**📥 Existing Output – Before**

> UTC 2024-06-01 12:00:00 → IST (+05:30) and EST (-05:00)

**▶️ Example**

```sql
SELECT CONVERT_TZ('2024-06-01 12:00:00','+00:00','+05:30') AS ist, CONVERT_TZ('2024-06-01 12:00:00','+00:00','-05:00') AS est;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+---------------------+---------------------+
| ist                 | est                 |
+---------------------+---------------------+
| 2024-06-01 17:30:00 | 2024-06-01 07:00:00 |
+---------------------+---------------------+
```


<a id="t284"></a>
### 284. FROM_DAYS()

**Group:** MySQL Functions › MySQL Date Functions › Section 3. Converting functions

**📖 Description**

- Converts a day number (days since year 0) to a DATE.
- Opposite of TO_DAYS(); not valid for dates before 1582.
- Used in legacy date calculations.
- Converts a day number into a date: the inverse of TO_DAYS().
- Not meant for day numbers below 366 (before the Gregorian calendar).
- Returns '0000-00-00' for 0.
- Rarely used directly; common for legacy data that stores dates as day counts.

**🧩 Syntax**

```sql
FROM_DAYS(n)
```

**📥 Existing Output – Before**

> Day number 739000

**▶️ Example**

```sql
SELECT FROM_DAYS(739000) AS dt, FROM_DAYS(TO_DAYS('2024-05-17')) AS round_trip;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+------------+------------+
| dt         | round_trip |
+------------+------------+
| 2023-04-25 | 2024-05-17 |
+------------+------------+
```


<a id="t285"></a>
### 285. STR_TO_DATE()

**Group:** MySQL Functions › MySQL Date Functions › Section 3. Converting functions

**📖 Description**

- Parses a string into a DATE/DATETIME/TIME using a format mask – opposite of DATE_FORMAT().
- Returns NULL if the string does not match the format.
- Essential when importing non-ISO dates like 17/05/2024.
- Parses a string into DATE, TIME or DATETIME using a format such as '%d/%m/%Y'.
- Returns NULL (with a warning) when the string does not match the format; in strict mode some invalid dates raise errors.
- The result type depends on the format: only date specifiers give DATE, only time give TIME, both give DATETIME.
- Opposite of DATE_FORMAT(); use it to load non-ISO dates in INSERT … SELECT and LOAD DATA.

**🧩 Syntax**

```sql
STR_TO_DATE(str, format)
```

**📥 Existing Output – Before**

> Text dates '17/05/2024', 'May 5, 2024 3:04 PM'

**▶️ Example**

```sql
SELECT STR_TO_DATE('17/05/2024','%d/%m/%Y') a, STR_TO_DATE('May 5, 2024 3:04 PM','%M %e, %Y %h:%i %p') b, STR_TO_DATE('not a date','%d/%m/%Y') AS bad;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+------------+---------------------+------+
| a          | b                   | bad  |
+------------+---------------------+------+
| 2024-05-17 | 2024-05-05 15:04:00 | NULL |
+------------+---------------------+------+
```


<a id="t286"></a>
### 286. FROM_UNIXTIME()

**Group:** MySQL Functions › MySQL Date Functions › Section 3. Converting functions

**📖 Description**

- Converts a Unix timestamp (seconds since 1970-01-01 UTC) to a DATETIME in the session time zone.
- Optional format argument formats it like DATE_FORMAT.
- Reverse of UNIX_TIMESTAMP().
- Converts a UNIX timestamp (seconds since 1970-01-01 UTC) to a datetime in the session time zone.
- An optional format argument formats the result directly, e.g. FROM_UNIXTIME(ts, '%Y-%m-%d').
- Pass a decimal for fractional seconds.
- Inverse: UNIX_TIMESTAMP(); beware that the output changes with the session time_zone.

**🧩 Syntax**

```sql
FROM_UNIXTIME(unix_ts [, format])
```

**📥 Existing Output – Before**

> Unix timestamp 1700000000

**▶️ Example**

```sql
SET time_zone='+00:00'; SELECT FROM_UNIXTIME(1700000000) AS dt, FROM_UNIXTIME(1700000000,'%Y-%m-%d %H:%i') AS fmt;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+---------------------+------------------+
| dt                  | fmt              |
+---------------------+------------------+
| 2023-11-14 22:13:20 | 2023-11-14 22:13 |
+---------------------+------------------+
```


<a id="t287"></a>
### 287. UNIX_TIMESTAMP()

**Group:** MySQL Functions › MySQL Date Functions › Section 3. Converting functions

**📖 Description**

- Returns seconds since 1970-01-01 00:00:00 UTC for a date, or the current time if no argument.
- Time-zone aware (uses the session zone).
- Ideal for epoch-based APIs.
- With no argument returns the current UNIX time in seconds; with a date or datetime returns its UNIX time (interpreted in the session time zone).
- Values before 1970 or after 2038-01-19 03:14:07 UTC return 0 for the TIMESTAMP range limit.
- With fractional input it returns a DECIMAL with fractions.
- Inverse: FROM_UNIXTIME().

**🧩 Syntax**

```sql
UNIX_TIMESTAMP([date])
```

**📥 Existing Output – Before**

> Date '2023-11-14 22:13:20' (UTC)

**▶️ Example**

```sql
SET time_zone='+00:00'; SELECT UNIX_TIMESTAMP('2023-11-14 22:13:20') AS epoch, UNIX_TIMESTAMP() > 1700000000 AS now_is_later;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+------------+--------------+
| epoch      | now_is_later |
+------------+--------------+
| 1700000000 |            1 |
+------------+--------------+
```


#### MySQL Date Functions › Section 4. Formatting date & time functions


<a id="t288"></a>
### 288. DATE_FORMAT()

**Group:** MySQL Functions › MySQL Date Functions › Section 4. Formatting date & time functions

**📖 Description**

- Formats a date/datetime into text using specifiers such as %Y %m %d %H %i %s %W %M.
- Returns a string; commonly used in reports and for month-wise grouping.
- Locale of day/month names follows lc_time_names.
- Formats a date or datetime as text with specifiers such as %Y (year), %m (month), %d (day), %H (hour 00-23), %i (minute), %s (second), %M (month name), %W (weekday name).
- Month and day names follow lc_time_names.
- Returns a string, so sorting by it sorts alphabetically – sort by the original date instead.
- Related: TIME_FORMAT(), GET_FORMAT(), STR_TO_DATE().

**🧩 Syntax**

```sql
DATE_FORMAT(date, format)
```

**📥 Existing Output – Before**

> hire_date '2020-01-15'

**▶️ Example**

```sql
SELECT DATE_FORMAT('2020-01-15','%d/%m/%Y') a, DATE_FORMAT('2020-01-15','%W, %M %e, %Y') b, DATE_FORMAT('2020-01-15 17:05:09','%h:%i %p') c, DATE_FORMAT('2020-01-15','%Y-%m') AS year_month_key;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+------------+-----------------------------+----------+----------------+
| a          | b                           | c        | year_month_key |
+------------+-----------------------------+----------+----------------+
| 15/01/2020 | Wednesday, January 15, 2020 | 05:05 PM | 2020-01        |
+------------+-----------------------------+----------+----------------+
```


<a id="t289"></a>
### 289. TIME_FORMAT()

**Group:** MySQL Functions › MySQL Date Functions › Section 4. Formatting date & time functions

**📖 Description**

- Formats a TIME value using format specifiers (only hour/minute/second ones are valid).
- Specifiers like %H %h %i %s %p are supported; date ones return NULL/0.
- Use DATE_FORMAT for datetime values.
- Formats a TIME value with the hour/minute/second specifiers (%H %h %i %s %p …).
- Date specifiers return NULL or zero values because a TIME has no date.
- Hours above 23 are supported with %H for durations.
- Related: DATE_FORMAT(), SEC_TO_TIME().

**🧩 Syntax**

```sql
TIME_FORMAT(time, format)
```

**📥 Existing Output – Before**

> Time '17:05:09'

**▶️ Example**

```sql
SELECT TIME_FORMAT('17:05:09','%h:%i %p') AS twelve_hour, TIME_FORMAT('17:05:09','%H hrs %i min') AS custom;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+-------------+---------------+
| twelve_hour | custom        |
+-------------+---------------+
| 05:05 PM    | 17 hrs 05 min |
+-------------+---------------+
```


<a id="t290"></a>
### 290. GET_FORMAT()

**Group:** MySQL Functions › MySQL Date Functions › Section 4. Formatting date & time functions

**📖 Description**

- Returns a date/time format string for a standard region (USA, EUR, JIS, ISO, INTERNAL).
- Intended to be fed into DATE_FORMAT/STR_TO_DATE.
- Avoids hard-coding format strings.
- Returns a ready-made format string for DATE, TIME or DATETIME in one of the standard styles: 'USA', 'JIS', 'ISO', 'EUR', 'INTERNAL'.
- It is meant to be used as the second argument of DATE_FORMAT() or STR_TO_DATE().
- Example: GET_FORMAT(DATE,'EUR') returns '%d.%m.%Y'.
- Handy when you want a standard format without remembering specifiers.

**🧩 Syntax**

```sql
GET_FORMAT({DATE|TIME|DATETIME}, {'EUR'|'USA'|'JIS'|'ISO'|'INTERNAL'})
```

**📥 Existing Output – Before**

> Need EU and US date formats

**▶️ Example**

```sql
SELECT GET_FORMAT(DATE,'EUR') AS eur, GET_FORMAT(DATE,'USA') AS usa, DATE_FORMAT('2024-05-17',GET_FORMAT(DATE,'EUR')) AS formatted;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+----------+----------+------------+
| eur      | usa      | formatted  |
+----------+----------+------------+
| %d.%m.%Y | %m.%d.%Y | 17.05.2024 |
+----------+----------+------------+
```


#### MySQL Date Functions › Section 5. Extracting date & time functions


<a id="t291"></a>
### 291. DATE()

**Group:** MySQL Functions › MySQL Date Functions › Section 5. Extracting date & time functions

**📖 Description**

- Extracts the date part from a DATE or DATETIME expression.
- Useful for grouping timestamps by day; NULL for invalid input.
- Using DATE(col) in WHERE prevents index use – prefer ranges.
- DATE(expr) extracts the date part of a date or datetime expression.
- Returns NULL for NULL or invalid input.
- Using DATE(col) in WHERE prevents index use – prefer col &gt;= '2024-01-01' AND col &lt; '2024-01-02'.
- Related: TIME(), YEAR(), CAST(x AS DATE).

**🧩 Syntax**

```sql
DATE(expr)
```

**📥 Existing Output – Before**

> Timestamp '2024-05-17 14:35:20'

**▶️ Example**

```sql
SELECT DATE('2024-05-17 14:35:20') AS date_part, DATE(NOW()) = CURDATE() AS is_today;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+------------+----------+
| date_part  | is_today |
+------------+----------+
| 2024-05-17 |        1 |
+------------+----------+
```


<a id="t292"></a>
### 292. EXTRACT()

**Group:** MySQL Functions › MySQL Date Functions › Section 5. Extracting date & time functions

**📖 Description**

- Extracts a part (YEAR, MONTH, DAY, HOUR, QUARTER, WEEK, YEAR_MONTH, ...) from a date/time value.
- ANSI-standard syntax and returns an integer.
- Compound units like YEAR_MONTH give 202405 style numbers.
- EXTRACT(unit FROM date) returns one component; units include YEAR, QUARTER, MONTH, WEEK, DAY, HOUR, MINUTE, SECOND, MICROSECOND and composites like YEAR_MONTH.
- It is standard SQL, so portable.
- The result is an integer (composite units like DAY_HOUR give a combined number).
- Equivalent to the specific functions YEAR(), MONTH(), DAY(), … which are shorter.

**🧩 Syntax**

```sql
EXTRACT(unit FROM date)
```

**📥 Existing Output – Before**

> Timestamp '2024-05-17 14:35:20'

**▶️ Example**

```sql
SELECT EXTRACT(YEAR FROM '2024-05-17 14:35:20') y, EXTRACT(MONTH FROM '2024-05-17 14:35:20') m, EXTRACT(QUARTER FROM '2024-05-17') q, EXTRACT(YEAR_MONTH FROM '2024-05-17') ym, EXTRACT(HOUR FROM '2024-05-17 14:35:20') h;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+------+------+------+--------+------+
| y    | m    | q    | ym     | h    |
+------+------+------+--------+------+
| 2024 |    5 |    2 | 202405 |   14 |
+------+------+------+--------+------+
```


<a id="t293"></a>
### 293. YEAR()

**Group:** MySQL Functions › MySQL Date Functions › Section 5. Extracting date & time functions

**📖 Description**

- Returns the year (1000–9999) of a date.
- Use in GROUP BY YEAR(col) for annual summaries.
- Wrapping an indexed column in YEAR() blocks index usage in WHERE.
- Returns the year (1000–9999) of a date; NULL for NULL, 0 for '0000-00-00'.
- Typical use: GROUP BY YEAR(date).
- A function on an indexed column blocks the index – use date ranges for filtering large tables.
- Related: MONTH(), QUARTER(), YEARWEEK().

**🧩 Syntax**

```sql
YEAR(date)
```

**📥 Existing Output – Before**

> hire_date values; count per year

**▶️ Example**

```sql
SELECT YEAR(hire_date) AS yr, COUNT(*) AS hires FROM emp GROUP BY YEAR(hire_date) ORDER BY yr;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+------+-------+
| yr   | hires |
+------+-------+
| 2018 |     1 |
| 2019 |     1 |
| 2020 |     1 |
| 2021 |     1 |
| 2022 |     1 |
| 2023 |     1 |
+------+-------+
```


<a id="t294"></a>
### 294. YEARWEEK()

**Group:** MySQL Functions › MySQL Date Functions › Section 5. Extracting date & time functions

**📖 Description**

- Returns year and week as one number, e.g. 202420.
- Mode argument same as WEEK(); note the year may differ from the calendar year at boundaries.
- Useful for weekly grouping.
- Returns year and week as one number, e.g. 202410 – year first, then the 2-digit week.
- The week and year can belong to the previous/next calendar year at year boundaries (e.g. 1 Jan may be in week 52 of the previous year).
- An optional mode argument controls first day of week and week numbering (same as WEEK()).
- Group by YEARWEEK(date, 3) for ISO weeks.

**🧩 Syntax**

```sql
YEARWEEK(date [, mode])
```

**📥 Existing Output – Before**

> Dates '2024-05-17' and '2024-12-30'

**▶️ Example**

```sql
SELECT YEARWEEK('2024-05-17') AS yw, YEARWEEK('2024-12-30',3) AS iso_yw, YEARWEEK('2024-12-30') AS default_mode;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+--------+--------+--------------+
| yw     | iso_yw | default_mode |
+--------+--------+--------------+
| 202419 | 202501 |       202452 |
+--------+--------+--------------+
```


<a id="t295"></a>
### 295. QUARTER()

**Group:** MySQL Functions › MySQL Date Functions › Section 5. Extracting date & time functions

**📖 Description**

- QUARTER(date) returns the quarter of the year, 1 to 4, for a date or datetime.
- Jan–Mar = 1, Apr–Jun = 2, Jul–Sep = 3, Oct–Dec = 4.
- Returns NULL for NULL or invalid dates.
- Typical use: quarterly reporting with GROUP BY YEAR(d), QUARTER(d).
- Combine with CONCAT for labels such as 'Q1-2024'.
- To get the first day of the quarter use MAKEDATE and DATE_ADD or MAKEDATE(YEAR(d),1) + INTERVAL (QUARTER(d)-1) QUARTER.
- Index-friendly alternatives use date ranges rather than functions on the column.

**🧩 Syntax**

```sql
QUARTER(date)
```

**📥 Existing Output – Before**

Table data / query result before the example:

```sql
SELECT id, sale_date, amount FROM sales ORDER BY id;
```

```text
+------+------------+--------+
| id   | sale_date  | amount |
+------+------------+--------+
|    1 | 2024-01-05 |    100 |
|    2 | 2024-01-20 |    250 |
|    3 | 2024-02-11 |    300 |
|    4 | 2024-02-25 |    150 |
|    5 | 2024-03-02 |    400 |
|    6 | 2024-03-15 |     50 |
+------+------------+--------+
```

**▶️ Example**

```sql
SELECT sale_date, QUARTER(sale_date) AS q, CONCAT('Q', QUARTER(sale_date), '-', YEAR(sale_date)) AS label FROM sales ORDER BY id;
SELECT YEAR(sale_date) AS yr, QUARTER(sale_date) AS qtr, SUM(amount) AS total FROM sales GROUP BY yr, qtr;
SELECT QUARTER('2024-12-31') AS q4, QUARTER('2024-04-01') AS q2, QUARTER(NULL) AS null_input, MAKEDATE(2024,1) + INTERVAL (QUARTER('2024-08-15')-1) QUARTER AS first_day_of_quarter;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+------------+------+---------+
| sale_date  | q    | label   |
+------------+------+---------+
| 2024-01-05 |    1 | Q1-2024 |
| 2024-01-20 |    1 | Q1-2024 |
| 2024-02-11 |    1 | Q1-2024 |
| 2024-02-25 |    1 | Q1-2024 |
| 2024-03-02 |    1 | Q1-2024 |
| 2024-03-15 |    1 | Q1-2024 |
+------------+------+---------+
+------+------+-------+
| yr   | qtr  | total |
+------+------+-------+
| 2024 |    1 |  1250 |
+------+------+-------+
+------+------+------------+----------------------+
| q4   | q2   | null_input | first_day_of_quarter |
+------+------+------------+----------------------+
|    4 |    2 |       NULL | 2024-07-01           |
+------+------+------------+----------------------+
```


<a id="t296"></a>
### 296. MONTH()

**Group:** MySQL Functions › MySQL Date Functions › Section 5. Extracting date & time functions

**📖 Description**

- Returns the month number (1–12) of a date.
- Zero for dates like '2024-00-10'.
- Commonly used in GROUP BY MONTH(col).
- Returns the month number 1–12 of a date; 0 for zero dates.
- NULL in, NULL out.
- Combine with YEAR() for monthly reports; MONTHNAME() gives the name.
- A month number alone mixes years – group by both YEAR() and MONTH().

**🧩 Syntax**

```sql
MONTH(date)
```

**📥 Existing Output – Before**

> hire_date values

**▶️ Example**

```sql
SELECT hire_date, MONTH(hire_date) AS m FROM emp LIMIT 3;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+------------+------+
| hire_date  | m    |
+------------+------+
| 2020-01-15 |    1 |
| 2021-03-10 |    3 |
| 2019-07-01 |    7 |
+------------+------+
```


<a id="t297"></a>
### 297. WEEK()

**Group:** MySQL Functions › MySQL Date Functions › Section 5. Extracting date & time functions

**📖 Description**

- Returns the week number of a date; the optional mode decides week start and range (0–53 or 1–53).
- Default mode comes from default_week_format (0 → Sunday-first, 0–53).
- Use WEEKOFYEAR or mode 3 for ISO weeks.
- WEEK(date [, mode]) returns the week number; mode 0 (default) starts weeks on Sunday and week 1 contains the first Sunday.
- Modes 0–7 change the first weekday and whether the range is 0–53 or 1–53; mode 3 is ISO 8601.
- The default depends on default_week_format.
- For ISO weeks use WEEKOFYEAR() or WEEK(date, 3).

**🧩 Syntax**

```sql
WEEK(date [, mode])
```

**📥 Existing Output – Before**

> Dates '2024-01-01', '2024-12-30'

**▶️ Example**

```sql
SELECT WEEK('2024-01-01') mode0, WEEK('2024-01-01',3) iso_mode3, WEEK('2024-12-30',3) iso_dec;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+-------+-----------+---------+
| mode0 | iso_mode3 | iso_dec |
+-------+-----------+---------+
|     0 |         1 |       1 |
+-------+-----------+---------+
```


<a id="t298"></a>
### 298. WEEKDAY()

**Group:** MySQL Functions › MySQL Date Functions › Section 5. Extracting date & time functions

**📖 Description**

- Returns weekday index: 0 = Monday ... 6 = Sunday.
- Differs from DAYOFWEEK (1 = Sunday).
- Useful for weekend filters: WEEKDAY(d) &gt;= 5.
- Returns the weekday index with Monday = 0 … Sunday = 6.
- DAYOFWEEK() uses a different convention: Sunday = 1 … Saturday = 7.
- NULL for NULL input.
- Interview trap: mixing up WEEKDAY and DAYOFWEEK.

**🧩 Syntax**

```sql
WEEKDAY(date)
```

**📥 Existing Output – Before**

> Date '2024-05-19' (Sunday), '2024-05-20' (Monday)

**▶️ Example**

```sql
SELECT WEEKDAY('2024-05-19') AS sun, WEEKDAY('2024-05-20') AS mon, DAYNAME('2024-05-19') AS name;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+------+------+--------+
| sun  | mon  | name   |
+------+------+--------+
|    6 |    0 | Sunday |
+------+------+--------+
```


<a id="t299"></a>
### 299. WEEKOFYEAR()

**Group:** MySQL Functions › MySQL Date Functions › Section 5. Extracting date & time functions

**📖 Description**

- Returns the ISO calendar week (1–53) – equal to WEEK(date, 3).
- Weeks start on Monday and week 1 has 4+ days in the new year.
- Prefer for international reporting.
- Returns the ISO calendar week 1–53; it equals WEEK(date, 3).
- Weeks start on Monday and week 1 is the week with at least four days in the new year.
- Days at the start of January may belong to week 52/53, and late December days to week 1.
- Related: YEARWEEK(date, 3) to get the matching ISO year.

**🧩 Syntax**

```sql
WEEKOFYEAR(date)
```

**📥 Existing Output – Before**

> Date '2024-12-30'

**▶️ Example**

```sql
SELECT WEEKOFYEAR('2024-12-30') AS iso_week, WEEKOFYEAR('2024-01-01') AS wk1;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+----------+------+
| iso_week | wk1  |
+----------+------+
|        1 |    1 |
+----------+------+
```


<a id="t300"></a>
### 300. DAY()

**Group:** MySQL Functions › MySQL Date Functions › Section 5. Extracting date & time functions

**📖 Description**

- DAY() is a synonym of DAYOFMONTH() – returns the day of the month (1–31).
- Returns 0 for dates like '2024-00-00'.
- Combine with LAST_DAY() to find month length.
- Returns the day of the month 1–31 (0 for zero dates); DAYOFMONTH() is a synonym.
- NULL for NULL input.
- Not the weekday – see DAYOFWEEK() and WEEKDAY().
- Related: LAST_DAY() for the number of days in a month: DAY(LAST_DAY(d)).

**🧩 Syntax**

```sql
DAY(date)
```

**📥 Existing Output – Before**

> hire_date values

**▶️ Example**

```sql
SELECT hire_date, DAY(hire_date) AS day_no FROM emp LIMIT 3;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+------------+--------+
| hire_date  | day_no |
+------------+--------+
| 2020-01-15 |     15 |
| 2021-03-10 |     10 |
| 2019-07-01 |      1 |
+------------+--------+
```


<a id="t301"></a>
### 301. DAYOFYEAR()

**Group:** MySQL Functions › MySQL Date Functions › Section 5. Extracting date & time functions

**📖 Description**

- Returns the day number within the year (1–366).
- Leap years have 366 days.
- Useful for seasonality analysis.
- Returns the day number within the year, 1–366.
- Leap years have 366.
- Useful for seasonality charts and 'day N of the year' logic.
- Related: MAKEDATE(year, n) is the inverse.

**🧩 Syntax**

```sql
DAYOFYEAR(date)
```

**📥 Existing Output – Before**

> Dates '2024-01-01', '2024-12-31', '2023-12-31'

**▶️ Example**

```sql
SELECT DAYOFYEAR('2024-01-01') a, DAYOFYEAR('2024-12-31') b, DAYOFYEAR('2023-12-31') c;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+------+------+------+
| a    | b    | c    |
+------+------+------+
|    1 |  366 |  365 |
+------+------+------+
```


<a id="t302"></a>
### 302. DAYOFWEEK()

**Group:** MySQL Functions › MySQL Date Functions › Section 5. Extracting date & time functions

**📖 Description**

- Returns the weekday index: 1 = Sunday, 2 = Monday ... 7 = Saturday (ODBC standard).
- Differs from WEEKDAY() which is 0 = Monday.
- Useful for weekend checks: DAYOFWEEK IN (1,7).
- Returns the weekday index with Sunday = 1 … Saturday = 7 (ODBC standard).
- WEEKDAY() starts at Monday = 0 instead.
- NULL for NULL input.
- Use DAYNAME() for the name.

**🧩 Syntax**

```sql
DAYOFWEEK(date)
```

**📥 Existing Output – Before**

> Date '2024-05-19' (a Sunday)

**▶️ Example**

```sql
SELECT DAYNAME('2024-05-19') AS name, DAYOFWEEK('2024-05-19') AS dow, WEEKDAY('2024-05-19') AS weekday_fn;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+--------+------+------------+
| name   | dow  | weekday_fn |
+--------+------+------------+
| Sunday |    1 |          6 |
+--------+------+------------+
```


<a id="t303"></a>
### 303. HOUR()

**Group:** MySQL Functions › MySQL Date Functions › Section 5. Extracting date & time functions

**📖 Description**

- Returns the hour (0–23) of a time or datetime value.
- For TIME values hours can exceed 23 (up to 838).
- Handy for hourly traffic grouping.
- Returns the hour 0–23 of a time or datetime; for TIME durations it can exceed 23 (up to 838).
- NULL in, NULL out.
- Typical use: group traffic by hour of day.
- Related: MINUTE(), SECOND(), EXTRACT(HOUR FROM x).

**🧩 Syntax**

```sql
HOUR(time)
```

**📥 Existing Output – Before**

> Time '2024-05-17 14:35:20'

**▶️ Example**

```sql
SELECT HOUR('2024-05-17 14:35:20') AS h, HOUR('838:59:59') AS big_time;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+------+----------+
| h    | big_time |
+------+----------+
|   14 |      838 |
+------+----------+
```


<a id="t304"></a>
### 304. MINUTE()

**Group:** MySQL Functions › MySQL Date Functions › Section 5. Extracting date & time functions

**📖 Description**

- Returns the minute (0–59) of a time value.
- Works with TIME and DATETIME inputs.
- NULL for NULL.
- Returns the minute 0–59 of a time or datetime.
- NULL in, NULL out.
- Combine with HOUR() for 15-minute buckets: FLOOR(MINUTE(t)/15)\*15.
- Related: HOUR(), SECOND().

**🧩 Syntax**

```sql
MINUTE(time)
```

**📥 Existing Output – Before**

> Time '14:35:20'

**▶️ Example**

```sql
SELECT MINUTE('14:35:20') AS m;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+------+
| m    |
+------+
|   35 |
+------+
```


<a id="t305"></a>
### 305. SECOND()

**Group:** MySQL Functions › MySQL Date Functions › Section 5. Extracting date & time functions

**📖 Description**

- Returns the second (0–59) of a time value.
- Fractional parts are ignored.
- NULL for NULL.
- Returns the second 0–59 of a time or datetime; fractions are dropped.
- NULL in, NULL out.
- MICROSECOND() returns the fractional part.
- Related: HOUR(), MINUTE(), TIME_TO_SEC().

**🧩 Syntax**

```sql
SECOND(time)
```

**📥 Existing Output – Before**

> Time '14:35:20.987'

**▶️ Example**

```sql
SELECT SECOND('14:35:20.987') AS s;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+------+
| s    |
+------+
|   20 |
+------+
```


<a id="t306"></a>
### 306. LAST_DAY()

**Group:** MySQL Functions › MySQL Date Functions › Section 5. Extracting date & time functions

**📖 Description**

- Returns the last day of the month of a given date.
- Leap-year aware; NULL for invalid dates.
- Combine with DAY() to know the number of days in a month.
- Returns the last day of the month of a date or datetime as a DATE.
- Handles leap years (Feb 2024 → 29).
- Returns NULL for invalid input.
- Useful for month-end processing: DAY(LAST_DAY(d)) gives the days in the month; DATE_ADD(LAST_DAY(d), INTERVAL 1 DAY) is the next month's first day.

**🧩 Syntax**

```sql
LAST_DAY(date)
```

**📥 Existing Output – Before**

> Dates '2024-02-10', '2023-02-10'

**▶️ Example**

```sql
SELECT LAST_DAY('2024-02-10') AS leap, LAST_DAY('2023-02-10') AS non_leap, DAY(LAST_DAY('2024-02-10')) AS days_in_month;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+------------+------------+---------------+
| leap       | non_leap   | days_in_month |
+------------+------------+---------------+
| 2024-02-29 | 2023-02-28 |            29 |
+------------+------------+---------------+
```


#### MySQL Date Functions › Section 6. Getting month & day names


<a id="t307"></a>
### 307. DAYNAME()

**Group:** MySQL Functions › MySQL Date Functions › Section 6. Getting month & day names

**📖 Description**

- Returns the weekday name (Monday ... Sunday) for a date.
- Language comes from lc_time_names (default en_US).
- Handy in weekly reports.
- Returns the weekday name ('Monday'…) in the language set by lc_time_names (default en_US).
- NULL for NULL input.
- Sorting by the name sorts alphabetically – sort by WEEKDAY() instead.
- Related: MONTHNAME(), DATE_FORMAT(d,'%W').

**🧩 Syntax**

```sql
DAYNAME(date)
```

**📥 Existing Output – Before**

> hire_date values

**▶️ Example**

```sql
SELECT hire_date, DAYNAME(hire_date) AS weekday FROM emp LIMIT 3;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+------------+-----------+
| hire_date  | weekday   |
+------------+-----------+
| 2020-01-15 | Wednesday |
| 2021-03-10 | Wednesday |
| 2019-07-01 | Monday    |
+------------+-----------+
```


<a id="t308"></a>
### 308. MONTHNAME()

**Group:** MySQL Functions › MySQL Date Functions › Section 6. Getting month & day names

**📖 Description**

- Returns the full month name for a date.
- Language is set by lc_time_names.
- Handy for readable reports.
- Returns the month name ('January'…) in the language of lc_time_names.
- NULL for NULL input; use SET lc_time_names = 'fr_FR' for French names.
- Sorting by the name sorts alphabetically – sort by MONTH().
- Related: DAYNAME(), DATE_FORMAT(d,'%b') for abbreviations.

**🧩 Syntax**

```sql
MONTHNAME(date)
```

**📥 Existing Output – Before**

> hire_date values

**▶️ Example**

```sql
SELECT hire_date, MONTHNAME(hire_date) AS month_name FROM emp LIMIT 3;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+------------+------------+
| hire_date  | month_name |
+------------+------------+
| 2020-01-15 | January    |
| 2021-03-10 | March      |
| 2019-07-01 | July       |
+------------+------------+
```


#### MySQL Date Functions › Section 7. Creating date & time functions


<a id="t309"></a>
### 309. MAKEDATE()

**Group:** MySQL Functions › MySQL Date Functions › Section 7. Creating date & time functions

**📖 Description**

- Builds a date from a year and a day-of-year number.
- Day-of-year values beyond 365 roll into the next year.
- NULL if day-of-year is &lt; 1.
- MAKEDATE(year, dayofyear) builds a date from a year and a day-of-year number.
- dayofyear less than 1 returns NULL; values above 365/366 roll into the next year.
- MAKEDATE(2024,1) is a quick way to get January 1st.
- Inverse of DAYOFYEAR().

**🧩 Syntax**

```sql
MAKEDATE(year, dayofyear)
```

**📥 Existing Output – Before**

> Year 2024, day 60

**▶️ Example**

```sql
SELECT MAKEDATE(2024,60) AS d60, MAKEDATE(2024,366) AS last_day_leap, MAKEDATE(2023,366) AS rolls_over;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+------------+---------------+------------+
| d60        | last_day_leap | rolls_over |
+------------+---------------+------------+
| 2024-02-29 | 2024-12-31    | 2024-01-01 |
+------------+---------------+------------+
```


<a id="t310"></a>
### 310. MAKETIME()

**Group:** MySQL Functions › MySQL Date Functions › Section 7. Creating date & time functions

**📖 Description**

- Creates a TIME value from hour, minute and second.
- Minute and second must be 0–59.
- Handy for composing durations.
- MAKETIME(hour, minute, second) builds a TIME value; the hour can be negative or exceed 23.
- Minutes or seconds outside 0–59 return NULL.
- The second argument may have fractions: MAKETIME(1,2,3.5).
- Related: SEC_TO_TIME(), TIME_TO_SEC().

**🧩 Syntax**

```sql
MAKETIME(hour, minute, second)
```

**📥 Existing Output – Before**

> hour 14, minute 30, second 45

**▶️ Example**

```sql
SELECT MAKETIME(14,30,45) AS t, MAKETIME(100,5,0) AS long_time;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+----------+-----------+
| t        | long_time |
+----------+-----------+
| 14:30:45 | 100:05:00 |
+----------+-----------+
```


#### MySQL Date Functions › Section 8. Handling period functions


<a id="t311"></a>
### 311. PERIOD_ADD()

**Group:** MySQL Functions › MySQL Date Functions › Section 8. Handling period functions

**📖 Description**

- Adds N months to a period given as YYMM or YYYYMM.
- Returns the result in YYYYMM format.
- Used in fiscal-period arithmetic.
- Adds N months to a period in YYMM or YYYYMM format and returns YYYYMM.
- The period is a plain number, not a date value: 202401 for Jan 2024.
- Negative N subtracts months.
- Handy for fiscal-month calculations; related PERIOD_DIFF().

**🧩 Syntax**

```sql
PERIOD_ADD(period, n)
```

**📥 Existing Output – Before**

> Period 202411 + 3 months

**▶️ Example**

```sql
SELECT PERIOD_ADD(202411,3) AS plus3, PERIOD_ADD(2411,-12) AS minus12;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+--------+---------+
| plus3  | minus12 |
+--------+---------+
| 202502 |  202311 |
+--------+---------+
```


<a id="t312"></a>
### 312. PERIOD_DIFF()

**Group:** MySQL Functions › MySQL Date Functions › Section 8. Handling period functions

**📖 Description**

- Returns the number of months between two periods (YYMM or YYYYMM).
- Positive when the first period is later.
- Both args are numbers, not dates.
- Returns the number of months between two periods in YYMM or YYYYMM format.
- The result is first − second; the order matters.
- Both arguments are numbers, not dates; derive them with EXTRACT(YEAR_MONTH FROM d).
- Related: TIMESTAMPDIFF(MONTH, a, b) for real dates.

**🧩 Syntax**

```sql
PERIOD_DIFF(p1, p2)
```

**📥 Existing Output – Before**

> Periods 202503 and 202411

**▶️ Example**

```sql
SELECT PERIOD_DIFF(202503,202411) AS months_apart;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+--------------+
| months_apart |
+--------------+
|            4 |
+--------------+
```


#### MySQL String Functions › Concatenation functions


<a id="t313"></a>
### 313. CONCAT()

**Group:** MySQL Functions › MySQL String Functions › Concatenation functions

**📖 Description**

- Joins two or more strings into one.
- If ANY argument is NULL the whole result is NULL – wrap nullable columns with IFNULL/COALESCE.
- Numbers are implicitly converted to strings.
- Returns NULL if ANY argument is NULL – wrap nullable columns with IFNULL/COALESCE or use CONCAT_WS.
- Numbers and dates are converted to strings automatically.
- The result is binary if any argument is binary, otherwise it takes the character set of the arguments.
- The || operator is NOT concatenation in MySQL by default (it is OR) unless sql_mode has PIPES_AS_CONCAT.

**🧩 Syntax**

```sql
CONCAT(s1, s2, ...)
```

**📥 Existing Output – Before**

> name, dept columns; bonus is NULL for some rows

**▶️ Example**

```sql
SELECT CONCAT(name,' works in ',dept) AS info, CONCAT(name,' bonus: ',bonus) AS with_null FROM emp LIMIT 3;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+-------------------+-------------------+
| info              | with_null         |
+-------------------+-------------------+
| Alice works in IT | Alice bonus: 5000 |
| Bob works in IT   | NULL              |
| Carol works in HR | Carol bonus: 2000 |
+-------------------+-------------------+
```


<a id="t314"></a>
### 314. CONCAT_WS()

**Group:** MySQL Functions › MySQL String Functions › Concatenation functions

**📖 Description**

- CONCAT With Separator – joins strings using the first argument as delimiter.
- NULL values are SKIPPED (unlike CONCAT), so no stray separators appear.
- The separator itself being NULL yields NULL.
- The first argument is the separator; it is placed between the remaining arguments.
- NULL arguments are skipped (no extra separator); only a NULL separator makes the result NULL.
- Empty strings are NOT skipped, so they still produce separators.
- Typical use: building addresses or CSV-like text from optional columns.

**🧩 Syntax**

```sql
CONCAT_WS(sep, s1, s2, ...)
```

**📥 Existing Output – Before**

> Parts where one is NULL

**▶️ Example**

```sql
SELECT CONCAT_WS('-','2024','05',NULL,'09') AS skip_null, CONCAT_WS(', ',name,dept,bonus) AS row_txt FROM emp LIMIT 3;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+------------+-----------------+
| skip_null  | row_txt         |
+------------+-----------------+
| 2024-05-09 | Alice, IT, 5000 |
| 2024-05-09 | Bob, IT         |
| 2024-05-09 | Carol, HR, 2000 |
+------------+-----------------+
```


#### MySQL String Functions › Substring functions


<a id="t315"></a>
### 315. SUBSTRING()

**Group:** MySQL Functions › MySQL String Functions › Substring functions

**📖 Description**

- Extracts a substring beginning at pos (1-based), optionally limited to len characters.
- A negative pos counts backward from the end of the string.
- Also supports the ANSI form SUBSTRING(str FROM pos FOR len).
- Positions are 1-based; a negative start counts from the end of the string.
- Without a length it returns everything from the start position; a start of 0 returns an empty string.
- Syntaxes: SUBSTRING(str, pos), SUBSTRING(str, pos, len) and SUBSTRING(str FROM pos FOR len); SUBSTR() and MID() are synonyms.
- Works on characters, not bytes, for multi-byte character sets.

**🧩 Syntax**

```sql
SUBSTRING(str, pos [, len])   |   SUBSTRING(str FROM pos FOR len)
```

**📥 Existing Output – Before**

> Input: 'MySQL Functions'

**▶️ Example**

```sql
SELECT SUBSTRING('MySQL Functions',7) a, SUBSTRING('MySQL Functions',1,5) b, SUBSTRING('MySQL Functions',-4) c, SUBSTRING('MySQL Functions' FROM 7 FOR 4) d;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+-----------+-------+------+------+
| a         | b     | c    | d    |
+-----------+-------+------+------+
| Functions | MySQL | ions | Func |
+-----------+-------+------+------+
```


<a id="t316"></a>
### 316. SUBSTRING_INDEX()

**Group:** MySQL Functions › MySQL String Functions › Substring functions

**📖 Description**

- Returns the part of a string before (positive count) or after (negative count) the Nth occurrence of a delimiter.
- Excellent for splitting emails, paths and CSV values without regex.
- Chain two calls to extract a middle token.
- SUBSTRING_INDEX(str, delim, count) returns the part before the count-th delimiter when count is positive, or after the |count|-th delimiter from the right when negative.
- If the delimiter occurs fewer times than count, the whole string is returned.
- Combine two calls to take a middle element: SUBSTRING_INDEX(SUBSTRING_INDEX(s,',',2),',',-1).
- The delimiter match is case-sensitive.

**🧩 Syntax**

```sql
SUBSTRING_INDEX(str, delim, count)
```

**📥 Existing Output – Before**

> email 'alice@corp.com'; path 'a/b/c/d'

**▶️ Example**

```sql
SELECT SUBSTRING_INDEX('alice@corp.com','@',1) AS username, SUBSTRING_INDEX('alice@corp.com','@',-1) AS domain, SUBSTRING_INDEX(SUBSTRING_INDEX('a/b/c/d','/',3),'/',-1) AS third_token;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+----------+----------+-------------+
| username | domain   | third_token |
+----------+----------+-------------+
| alice    | corp.com | c           |
+----------+----------+-------------+
```


<a id="t317"></a>
### 317. LEFT()

**Group:** MySQL Functions › MySQL String Functions › Substring functions

**📖 Description**

- Returns the leftmost N characters of a string.
- If N is larger than the string the whole string is returned.
- Common for prefixes, initials and codes.
- Returns the leftmost n characters; if n is larger than the string, the whole string is returned.
- n = 0 or negative returns an empty string.
- NULL in, NULL out.
- Equivalent to SUBSTRING(str, 1, n); RIGHT() takes from the end.

**🧩 Syntax**

```sql
LEFT(str, n)
```

**📥 Existing Output – Before**

> Input: 'MySQL Database'; emp names

**▶️ Example**

```sql
SELECT LEFT('MySQL Database',5) AS l5, LEFT('Hi',10) AS short, LEFT(name,1) AS initial FROM emp LIMIT 2;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+-------+-------+---------+
| l5    | short | initial |
+-------+-------+---------+
| MySQL | Hi    | A       |
| MySQL | Hi    | B       |
+-------+-------+---------+
```


<a id="t318"></a>
### 318. RIGHT()

**Group:** MySQL Functions › MySQL String Functions › Substring functions

**📖 Description**

- Returns the rightmost N characters of a string.
- Great for getting the last 4 digits of a card or phone number.
- N larger than length returns the entire string.
- Returns the rightmost n characters; if n is larger than the length the whole string is returned.
- n = 0 or negative returns an empty string.
- Handy for last digits or file extensions: RIGHT(name, 4).
- Equivalent to SUBSTRING(str, -n).

**🧩 Syntax**

```sql
RIGHT(str, n)
```

**📥 Existing Output – Before**

> Input: card number '4111111111111234'

**▶️ Example**

```sql
SELECT RIGHT('4111111111111234',4) AS last4, CONCAT(REPEAT('*',12),RIGHT('4111111111111234',4)) AS masked;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+-------+------------------+
| last4 | masked           |
+-------+------------------+
| 1234  | ************1234 |
+-------+------------------+
```


<a id="t319"></a>
### 319. MID()

**Group:** MySQL Functions › MySQL String Functions › Substring functions

**📖 Description**

- MID() is a synonym of SUBSTRING().
- Extracts a substring from a given position (1-based) for an optional length.
- Negative positions count from the end.
- MID() is a synonym for SUBSTRING(str, pos, len); the same rules apply.
- Positions are 1-based; a negative position counts from the end.
- It exists for compatibility with Oracle/Access style code.
- SUBSTR() is another synonym.

**🧩 Syntax**

```sql
MID(str, pos, len)
```

**📥 Existing Output – Before**

> Input: 'Quadratically'

**▶️ Example**

```sql
SELECT MID('Quadratically',5,6) AS part, MID('Quadratically',-5,3) AS from_end;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+--------+----------+
| part   | from_end |
+--------+----------+
| ratica | cal      |
+--------+----------+
```


#### MySQL String Functions › Searching and locating functions


<a id="t320"></a>
### 320. LOCATE()

**Group:** MySQL Functions › MySQL String Functions › Searching and locating functions

**📖 Description**

- Returns the position of a substring, optionally starting the search at a given position.
- 0 means not found; search is case-insensitive for non-binary strings.
- Useful for finding the second occurrence by supplying a start position.
- LOCATE(sub, str [, pos]) returns the 1-based position of the first occurrence, or 0 when not found.
- The optional third argument starts the search at that position, which lets you find later occurrences.
- Search is case-insensitive unless a binary/_cs collation is used.
- Note the argument order: substring first (INSTR has the opposite order).

**🧩 Syntax**

```sql
LOCATE(substr, str [, pos])
```

**📥 Existing Output – Before**

> Input: 'banana'

**▶️ Example**

```sql
SELECT LOCATE('an','banana') AS first_an, LOCATE('an','banana',3) AS from_pos3, LOCATE('xyz','banana') AS missing;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+----------+-----------+---------+
| first_an | from_pos3 | missing |
+----------+-----------+---------+
|        2 |         4 |       0 |
+----------+-----------+---------+
```


<a id="t321"></a>
### 321. POSITION()

**Group:** MySQL Functions › MySQL String Functions › Searching and locating functions

**📖 Description**

- POSITION(substr IN str) is an ANSI-syntax synonym of LOCATE(substr, str).
- Returns the 1-based index or 0 when the substring is absent.
- Does not accept a start-position argument.
- POSITION(sub IN str) is a synonym of LOCATE(sub, str) (standard-SQL syntax).
- Returns 0 if the substring is not found.
- Case-insensitive with the default collation.
- It does not support the start-position argument that LOCATE has.

**🧩 Syntax**

```sql
POSITION(substr IN str)
```

**📥 Existing Output – Before**

> Input: 'MySQL'

**▶️ Example**

```sql
SELECT POSITION('SQL' IN 'MySQL') AS pos, POSITION('z' IN 'MySQL') AS missing;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+-----+---------+
| pos | missing |
+-----+---------+
|   3 |       0 |
+-----+---------+
```


<a id="t322"></a>
### 322. INSTR()

**Group:** MySQL Functions › MySQL String Functions › Searching and locating functions

**📖 Description**

- Returns the 1-based position of the FIRST occurrence of a substring (0 if not found).
- Case-insensitive with default collations.
- Same as LOCATE(substr, str) but with swapped argument order.
- INSTR(str, sub) returns the 1-based position of the first occurrence of sub in str, or 0.
- The argument order is str first, substring second – the reverse of LOCATE().
- Case-insensitive with _ci collations.
- Typical use: finding the '@' in an e-mail address before SUBSTRING.

**🧩 Syntax**

```sql
INSTR(str, substr)
```

**📥 Existing Output – Before**

> email column 'alice@corp.com'

**▶️ Example**

```sql
SELECT email, INSTR(email,'@') AS at_pos, SUBSTRING(email,1,INSTR(email,'@')-1) AS user_part FROM emp LIMIT 3;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+----------------+--------+-----------+
| email          | at_pos | user_part |
+----------------+--------+-----------+
| alice@corp.com |      6 | alice     |
| bob@corp.com   |      4 | bob       |
| carol@corp.com |      6 | carol     |
+----------------+--------+-----------+
```


<a id="t323"></a>
### 323. FIND_IN_SET()

**Group:** MySQL Functions › MySQL String Functions › Searching and locating functions

**📖 Description**

- Returns the position of a string inside a comma-separated list string (1-based), 0 if not found.
- Works on SET columns or CSV text stored in one column.
- Avoid on large tables – cannot use indexes and signals denormalised design.
- FIND_IN_SET(str, list) returns the 1-based position of str in a comma-separated list, or 0.
- The list must not contain spaces around items – they are part of the item.
- It returns NULL if either argument is NULL.
- Storing CSV lists in a column is poor design (cannot be indexed); prefer a child table, but this function is common in interviews.

**🧩 Syntax**

```sql
FIND_IN_SET(str, strlist)
```

**📥 Existing Output – Before**

> CSV 'red,green,blue'

**▶️ Example**

```sql
SELECT FIND_IN_SET('green','red,green,blue') AS pos, FIND_IN_SET('pink','red,green,blue') AS missing;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+-----+---------+
| pos | missing |
+-----+---------+
|   2 |       0 |
+-----+---------+
```


#### MySQL String Functions › Case conversion functions


<a id="t324"></a>
### 324. UPPER()

**Group:** MySQL Functions › MySQL String Functions › Case conversion functions

**📖 Description**

- Converts a string to uppercase.
- Often combined with LEFT/SUBSTRING to capitalise the first letter: CONCAT(UPPER(LEFT(s,1)), LOWER(SUBSTRING(s,2))).
- Language-specific rules depend on the collation.
- Converts all letters to upper case; UCASE() is a synonym.
- The result depends on the character set and collation; binary strings are not converted unless cast first.
- NULL in, NULL out.
- Comparisons with _ci collations are already case-insensitive, so UPPER is not needed for matching.

**🧩 Syntax**

```sql
UPPER(str)
```

**📥 Existing Output – Before**

> Input: 'alice', 'mYsQl'

**▶️ Example**

```sql
SELECT UPPER('alice') AS up, CONCAT(UPPER(LEFT('mYsQl',1)),LOWER(SUBSTRING('mYsQl',2))) AS init_cap;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+-------+----------+
| up    | init_cap |
+-------+----------+
| ALICE | Mysql    |
+-------+----------+
```


<a id="t325"></a>
### 325. LOWER()

**Group:** MySQL Functions › MySQL String Functions › Case conversion functions

**📖 Description**

- Converts a string to lowercase using the current character set.
- Helpful for case-insensitive comparisons and normalising emails.
- Has no effect on binary strings unless converted first.
- Converts all letters to lower case; LCASE() is a synonym.
- Does not change binary strings (CAST AS CHAR first).
- Applying LOWER(col) in WHERE prevents normal index use – use a functional index or a case-insensitive collation.
- NULL in, NULL out.

**🧩 Syntax**

```sql
LOWER(str)
```

**📥 Existing Output – Before**

> Input: 'Alice@CORP.com'

**▶️ Example**

```sql
SELECT LOWER('Alice@CORP.com') AS normalised;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+----------------+
| normalised     |
+----------------+
| alice@corp.com |
+----------------+
```


#### MySQL String Functions › Character manipulation functions


<a id="t326"></a>
### 326. REPLACE()

**Group:** MySQL Functions › MySQL String Functions › Character manipulation functions

**📖 Description**

- Replaces ALL occurrences of a substring with another string (case-sensitive).
- If the search string is not found the original is returned unchanged.
- Use for cleaning phone numbers or masking characters.
- Replaces ALL occurrences of the search string, case-sensitively (binary comparison).
- If the search string is empty the original is returned; NULL arguments give NULL.
- It is a literal replacement, not a pattern – use REGEXP_REPLACE for patterns.
- Different from the REPLACE INTO statement.

**🧩 Syntax**

```sql
REPLACE(str, from_str, to_str)
```

**📥 Existing Output – Before**

> Input: '555-123-4567'

**▶️ Example**

```sql
SELECT REPLACE('555-123-4567','-','') AS digits_only, REPLACE('Hello World','o','0') AS leet, REPLACE('Cat','cat','dog') AS case_sensitive;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+-------------+-------------+----------------+
| digits_only | leet        | case_sensitive |
+-------------+-------------+----------------+
| 5551234567  | Hell0 W0rld | Cat            |
+-------------+-------------+----------------+
```


<a id="t327"></a>
### 327. TRIM()

**Group:** MySQL Functions › MySQL String Functions › Character manipulation functions

**📖 Description**

- Removes leading and/or trailing characters (spaces by default) from a string.
- Supports BOTH (default), LEADING or TRAILING plus a custom remove-string.
- The most flexible cleaning function in MySQL.
- TRIM(str) removes leading and trailing spaces; TRIM(BOTH|LEADING|TRAILING 'x' FROM str) removes a given character.
- Only the space character is removed by default – not tabs or newlines.
- NULL in, NULL out.
- LTRIM() and RTRIM() trim one side only.

**🧩 Syntax**

```sql
TRIM([{BOTH | LEADING | TRAILING} [remstr] FROM] str)
```

**📥 Existing Output – Before**

> Input: '  hello  ', 'xxhixx', '000123'

**▶️ Example**

```sql
SELECT CONCAT('[',TRIM('  hello  '),']') a, TRIM(BOTH 'x' FROM 'xxhixx') b, TRIM(LEADING '0' FROM '000123') c, TRIM(TRAILING '!' FROM 'Hi!!!') d;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+---------+------+------+------+
| a       | b    | c    | d    |
+---------+------+------+------+
| [hello] | hi   | 123  | Hi   |
+---------+------+------+------+
```


<a id="t328"></a>
### 328. LTRIM()

**Group:** MySQL Functions › MySQL String Functions › Character manipulation functions

**📖 Description**

- Removes leading (left) spaces from a string.
- Only spaces are removed – tabs and newlines remain unless handled with TRIM(LEADING ...).
- Often used to clean user input.
- Removes leading (left) spaces only.
- Tabs and newlines are not removed.
- NULL in, NULL out.
- TRIM(LEADING 'x' FROM s) removes other characters.

**🧩 Syntax**

```sql
LTRIM(str)
```

**📥 Existing Output – Before**

> Input: '   hello   ' (3 spaces each side)

**▶️ Example**

```sql
SELECT CONCAT('[',LTRIM('   hello   '),']') AS result;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+------------+
| result     |
+------------+
| [hello   ] |
+------------+
```


<a id="t329"></a>
### 329. RTRIM()

**Group:** MySQL Functions › MySQL String Functions › Character manipulation functions

**📖 Description**

- Removes trailing (right) spaces from a string.
- Note: CHAR columns already strip trailing spaces on retrieval.
- Use when comparing text imported from fixed-width files.
- Removes trailing (right) spaces only.
- Tabs and newlines are not removed.
- NULL in, NULL out.
- For CHAR columns trailing spaces are already removed on read.

**🧩 Syntax**

```sql
RTRIM(str)
```

**📥 Existing Output – Before**

> Input: '   hello   '

**▶️ Example**

```sql
SELECT CONCAT('[',RTRIM('   hello   '),']') AS result;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+------------+
| result     |
+------------+
| [   hello] |
+------------+
```


<a id="t330"></a>
### 330. REPEAT()

**Group:** MySQL Functions › MySQL String Functions › Character manipulation functions

**📖 Description**

- Repeats a string N times.
- Returns NULL if any argument is NULL and an empty string if N &lt; 1.
- Used for text-based bars/charts and masking.
- REPEAT(str, n) repeats a string n times; n ≤ 0 returns an empty string.
- The result length is limited by max_allowed_packet; if it would exceed it, NULL is returned with a warning.
- NULL in, NULL out.
- Useful for text bars in reports and test data.

**🧩 Syntax**

```sql
REPEAT(str, count)
```

**📥 Existing Output – Before**

> Input: '\*' x 5, 'ab' x 3; salary bars

**▶️ Example**

```sql
SELECT REPEAT('*',5) AS stars, REPEAT('ab',3) AS ab3, CONCAT(name,' ',REPEAT('#',FLOOR(salary/20000))) AS bar FROM emp LIMIT 3;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+-------+--------+------------+
| stars | ab3    | bar        |
+-------+--------+------------+
| ***** | ababab | Alice #### |
| ***** | ababab | Bob ###    |
| ***** | ababab | Carol ###  |
+-------+--------+------------+
```


<a id="t331"></a>
### 331. REVERSE()

**Group:** MySQL Functions › MySQL String Functions › Character manipulation functions

**📖 Description**

- Reverses the characters of a string.
- Classic interview use: palindrome check REVERSE(s) = s.
- Works character by character for multi-byte sets.
- Reverses the order of characters in a string.
- It works on characters, so multi-byte characters stay intact.
- NULL in, NULL out.
- Interview use: palindrome check: s = REVERSE(s); or finding the file extension via SUBSTRING_INDEX(REVERSE(...)).

**🧩 Syntax**

```sql
REVERSE(str)
```

**📥 Existing Output – Before**

> Input: 'MySQL', 'level'

**▶️ Example**

```sql
SELECT REVERSE('MySQL') AS rev, 'level' = REVERSE('level') AS is_palindrome;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+-------+---------------+
| rev   | is_palindrome |
+-------+---------------+
| LQSyM |             1 |
+-------+---------------+
```


<a id="t332"></a>
### 332. INSERT()

**Group:** MySQL Functions › MySQL String Functions › Character manipulation functions

**📖 Description**

- Inserts a substring into a string at a given position, replacing LEN characters.
- Position is 1-based; if LEN is 0 nothing is removed (pure insertion).
- Not to be confused with the INSERT SQL statement.
- INSERT(str, pos, len, newstr) replaces len characters starting at pos with newstr – it can insert (len=0) or overwrite.
- If pos is outside the string the original string is returned; if len exceeds the rest, the rest is replaced.
- Positions are 1-based; any NULL argument gives NULL.
- Different from the INSERT statement.

**🧩 Syntax**

```sql
INSERT(str, pos, len, newstr)
```

**📥 Existing Output – Before**

> Input: 'Quadratic'

**▶️ Example**

```sql
SELECT INSERT('Quadratic',3,4,'What') AS replaced, INSERT('Hello',6,0,' World') AS appended, INSERT('Hello',1,0,'>> ') AS prefixed;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+-----------+----------+----------+
| replaced  | appended | prefixed |
+-----------+----------+----------+
| QuWhattic | Hello    | >> Hello |
+-----------+----------+----------+
```


<a id="t333"></a>
### 333. FORMAT()

**Group:** MySQL Functions › MySQL String Functions › Character manipulation functions

**📖 Description**

- Formats a number as '#,###,###.##' text with thousands separators, rounded to D decimals.
- An optional third argument sets the locale (e.g. 'de_DE' uses 1.234,56).
- Returns a STRING – don't use the result for further arithmetic.
- FORMAT(number, decimals [, locale]) returns a string with thousands separators, rounded to the number of decimals.
- The result is TEXT, so it cannot be summed or sorted numerically afterwards.
- The locale ('en_US', 'de_DE', 'en_IN' …) changes the separators.
- Use ROUND() when you need a number; FORMAT() only for presentation.

**🧩 Syntax**

```sql
FORMAT(x, d [, locale])
```

**📥 Existing Output – Before**

> salary values like 90000.50

**▶️ Example**

```sql
SELECT FORMAT(1234567.891,2) AS us, FORMAT(1234567.891,0) AS no_dec, FORMAT(1234567.891,2,'de_DE') AS german;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+--------------+-----------+--------------+
| us           | no_dec    | german       |
+--------------+-----------+--------------+
| 1,234,567.89 | 1,234,568 | 1.234.567,89 |
+--------------+-----------+--------------+
```


#### MySQL String Functions › Whitespace functions


<a id="t334"></a>
### 334. SPACE()

**Group:** MySQL Functions › MySQL String Functions › Whitespace functions

**📖 Description**

- Returns a string of N space characters.
- Often used when concatenating fixed-width columns.
- N &lt; 1 returns an empty string.
- SPACE(n) returns a string of n spaces; n ≤ 0 gives an empty string.
- Equivalent to REPEAT(' ', n).
- Useful for indenting text output in hierarchical reports.
- NULL in, NULL out.

**🧩 Syntax**

```sql
SPACE(n)
```

**📥 Existing Output – Before**

> Need 5 spaces between first and last name

**▶️ Example**

```sql
SELECT CONCAT('John',SPACE(5),'Smith') AS spaced, CHAR_LENGTH(SPACE(7)) AS len;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+----------------+------+
| spaced         | len  |
+----------------+------+
| John     Smith |    7 |
+----------------+------+
```


<a id="t335"></a>
### 335. ASCII()

**Group:** MySQL Functions › MySQL String Functions › Whitespace functions

**📖 Description**

- Returns the numeric ASCII/code value of the LEFTMOST character of a string.
- Empty string returns 0 and NULL returns NULL.
- Only the first character is evaluated even if the string is longer.
- Returns the numeric code of the leftmost character; 0 for an empty string, NULL for NULL.
- For multi-byte characters it returns only the first byte – use ORD() for the full multi-byte code.
- Useful for detecting control characters and building simple hashes.
- Inverse: CHAR().

**🧩 Syntax**

```sql
ASCII(str)
```

**📥 Existing Output – Before**

> Input: 'A', 'a', 'Apple'

**▶️ Example**

```sql
SELECT ASCII('A') AS A, ASCII('a') AS a, ASCII('Apple') AS first_only, ASCII('') AS empty_str;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+----+----+------------+-----------+
| A  | a  | first_only | empty_str |
+----+----+------------+-----------+
| 65 | 97 |         65 |         0 |
+----+----+------------+-----------+
```


<a id="t336"></a>
### 336. CHAR()

**Group:** MySQL Functions › MySQL String Functions › Whitespace functions

**📖 Description**

- Builds a string from a list of integer code values.
- NULL arguments are skipped; USING charset selects the character set.
- The reverse of ASCII()/ORD().
- CHAR(n1, n2, …) converts numeric codes to a string; NULL arguments are skipped.
- Values above 255 produce multi-byte characters.
- The result is a binary string unless USING charset is given: CHAR(77,121 USING utf8mb4).
- Different from the CHAR(n) data type.

**🧩 Syntax**

```sql
CHAR(n1, n2, ... [USING charset])
```

**📥 Existing Output – Before**

> Codes: 72, 101, 108, 108, 111

**▶️ Example**

```sql
SELECT CHAR(72,101,108,108,111) AS hello, CHAR(77,121,83,81,76) AS mysql_txt;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+-------+-----------+
| hello | mysql_txt |
+-------+-----------+
| Hello | MySQL     |
+-------+-----------+
```


#### MySQL String Functions › Length and count functions


<a id="t337"></a>
### 337. LENGTH()

**Group:** MySQL Functions › MySQL String Functions › Length and count functions

**📖 Description**

- Returns the length of a string in BYTES.
- Differs from CHAR_LENGTH() for multi-byte characters ('é' = 2 bytes in utf8mb4).
- Trailing spaces count; NULL returns NULL.
- Returns the length in BYTES – multi-byte characters count more than 1 (é = 2, € = 3 in utf8mb4).
- Use CHAR_LENGTH() for the number of characters.
- NULL in, NULL out; trailing spaces are counted.
- Classic interview question: LENGTH vs CHAR_LENGTH.

**🧩 Syntax**

```sql
LENGTH(str)
```

**📥 Existing Output – Before**

> Input: 'abc', 'héllo', 'abc   '

**▶️ Example**

```sql
SELECT LENGTH('abc') a, LENGTH('héllo') b, LENGTH('abc   ') c, CHAR_LENGTH('héllo') AS chars;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+---+---+---+-------+
| a | b | c | chars |
+---+---+---+-------+
| 3 | 6 | 6 |     5 |
+---+---+---+-------+
```


<a id="t338"></a>
### 338. CHAR_LENGTH()

**Group:** MySQL Functions › MySQL String Functions › Length and count functions

**📖 Description**

- Returns the number of CHARACTERS in a string (not bytes).
- A multi-byte character such as 'é' or '₹' counts as 1.
- Use this for validation rules like 'name must be &lt;= 30 characters'.
- Returns the length in characters (a multi-byte character counts as 1).
- CHARACTER_LENGTH() is a synonym.
- Trailing spaces are counted; NULL gives NULL.
- Prefer it for validating text length limits.

**🧩 Syntax**

```sql
CHAR_LENGTH(str)
```

**📥 Existing Output – Before**

> Input: 'MySQL', 'héllo'

**▶️ Example**

```sql
SELECT CHAR_LENGTH('MySQL') a, CHAR_LENGTH('héllo') b, LENGTH('héllo') AS bytes;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+---+---+-------+
| a | b | bytes |
+---+---+-------+
| 5 | 5 |     6 |
+---+---+-------+
```


<a id="t339"></a>
### 339. OCTET_LENGTH()

**Group:** MySQL Functions › MySQL String Functions › Length and count functions

**📖 Description**

- OCTET_LENGTH() is a synonym of LENGTH() – returns the byte length.
- An 'octet' is simply 8 bits = 1 byte.
- Used when following SQL-standard naming.
- OCTET_LENGTH() is a synonym of LENGTH(): length in bytes.
- Multi-byte characters count more than 1.
- NULL in, NULL out.
- Compare with CHAR_LENGTH() for characters.

**🧩 Syntax**

```sql
OCTET_LENGTH(str)
```

**📥 Existing Output – Before**

> Input: '₹' (3 bytes in UTF-8)

**▶️ Example**

```sql
SELECT OCTET_LENGTH('₹') AS bytes, CHAR_LENGTH('₹') AS chars;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+-------+-------+
| bytes | chars |
+-------+-------+
|     3 |     1 |
+-------+-------+
```


<a id="t340"></a>
### 340. BIT_LENGTH()

**Group:** MySQL Functions › MySQL String Functions › Length and count functions

**📖 Description**

- Returns the length of a string in BITS (bytes × 8).
- Counts bytes, so multi-byte UTF-8 characters count more than 8 bits each.
- Compare with LENGTH() (bytes) and CHAR_LENGTH() (characters).
- Returns the length of a string in bits (= bytes × 8).
- Multi-byte characters take more bits.
- NULL in, NULL out.
- BIT_LENGTH('A') = 8; useful when sizing binary data.

**🧩 Syntax**

```sql
BIT_LENGTH(str)
```

**📥 Existing Output – Before**

> Input: 'abc' and 'é'

**▶️ Example**

```sql
SELECT BIT_LENGTH('abc') AS abc_bits, BIT_LENGTH('é') AS e_acute_bits;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+----------+--------------+
| abc_bits | e_acute_bits |
+----------+--------------+
|       24 |           16 |
+----------+--------------+
```


<a id="t341"></a>
### 341. CHARACTER_LENGTH()

**Group:** MySQL Functions › MySQL String Functions › Length and count functions

**📖 Description**

- CHARACTER_LENGTH() is an exact synonym of CHAR_LENGTH().
- Returns the character count of the string.
- NULL input returns NULL.
- CHARACTER_LENGTH() is a synonym for CHAR_LENGTH(): number of characters.
- A multi-byte character counts as one.
- NULL in, NULL out.
- LENGTH() returns bytes instead.

**🧩 Syntax**

```sql
CHARACTER_LENGTH(str)
```

**📥 Existing Output – Before**

> Input: '₹500'

**▶️ Example**

```sql
SELECT CHARACTER_LENGTH('₹500') AS chars, LENGTH('₹500') AS bytes;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+-------+-------+
| chars | bytes |
+-------+-------+
|     4 |     6 |
+-------+-------+
```


<a id="t342"></a>
### 342. BIT_COUNT()

**Group:** MySQL Functions › MySQL String Functions › Length and count functions

**📖 Description**

- Returns the number of bits that are set (1) in the argument.
- Works on 64-bit integers; negative numbers have many bits set.
- Classic interview use: count set bits / popcount.
- BIT_COUNT(n) returns the number of bits set to 1 in an integer.
- Negative numbers are treated as 64-bit two's complement, so BIT_COUNT(-1) = 64.
- NULL in, NULL out.
- Your outline calls it a binary-string function; in MySQL the argument is a number (strings are converted to numbers first).

**🧩 Syntax**

```sql
BIT_COUNT(n)
```

**📥 Existing Output – Before**

> Input: 29 (11101), 255, 0

**▶️ Example**

```sql
SELECT BIT_COUNT(29) AS c29, BIT_COUNT(255) AS c255, BIT_COUNT(0) AS c0, BIN(29) AS binary_form;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+-----+------+----+-------------+
| c29 | c255 | c0 | binary_form |
+-----+------+----+-------------+
|   4 |    8 |  0 | 11101       |
+-----+------+----+-------------+
```


<a id="t343"></a>
### 343. STRCMP()

**Group:** MySQL Functions › MySQL String Functions › Length and count functions

**📖 Description**

- Compares two strings: returns 0 if equal, -1 if the first is smaller, 1 if greater.
- Case-sensitivity follows the collation (default is case-insensitive).
- Returns NULL if either argument is NULL.
- Returns 0 if the strings are equal, −1 if the first sorts before the second and 1 if after.
- Comparison uses the collation, so it is case-insensitive with _ci collations.
- If either argument is NULL the result is NULL.
- Useful in ORDER BY expressions and as a quick equality check with sort direction.

**🧩 Syntax**

```sql
STRCMP(str1, str2)
```

**📥 Existing Output – Before**

> Input: ('abc','abc'), ('abc','abd'), ('b','a')

**▶️ Example**

```sql
SELECT STRCMP('abc','abc') eq, STRCMP('abc','abd') lt, STRCMP('b','a') gt, STRCMP('A','a') AS ci;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+----+----+----+----+
| eq | lt | gt | ci |
+----+----+----+----+
|  0 | -1 |  1 |  0 |
+----+----+----+----+
```


#### MySQL String Functions › Padding string functions


<a id="t344"></a>
### 344. LPAD()

**Group:** MySQL Functions › MySQL String Functions › Padding string functions

**📖 Description**

- Left-pads a string with another string until it reaches a given length.
- If the target length is shorter than the string, the string is TRUNCATED on the right.
- Typical use: zero-padded IDs like 00042.
- LPAD(str, len, pad) pads on the left to a total length of len characters.
- If str is longer than len it is TRUNCATED to len characters.
- If pad is empty the result is NULL when padding would be needed.
- Typical use: zero-padding numbers: LPAD(id, 6, '0').

**🧩 Syntax**

```sql
LPAD(str, len, padstr)
```

**📥 Existing Output – Before**

> emp ids 1..6

**▶️ Example**

```sql
SELECT id, LPAD(id,5,'0') AS emp_code, LPAD('abcdef',3,'*') AS truncated FROM emp LIMIT 3;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+----+----------+-----------+
| id | emp_code | truncated |
+----+----------+-----------+
|  1 | 00001    | abc       |
|  2 | 00002    | abc       |
|  3 | 00003    | abc       |
+----+----------+-----------+
```


<a id="t345"></a>
### 345. RPAD()

**Group:** MySQL Functions › MySQL String Functions › Padding string functions

**📖 Description**

- Right-pads a string with another string to a target length.
- Longer strings are truncated to the target length.
- Useful for fixed-width reports.
- RPAD(str, len, pad) pads on the right to a total length of len characters.
- If str is longer than len it is truncated to len characters.
- If pad is empty the result is NULL when padding would be needed.
- Used for fixed-width text exports.

**🧩 Syntax**

```sql
RPAD(str, len, padstr)
```

**📥 Existing Output – Before**

> Input: 'MySQL'

**▶️ Example**

```sql
SELECT RPAD('MySQL',10,'.') AS padded, RPAD('Hello',3,'x') AS truncated;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+------------+-----------+
| padded     | truncated |
+------------+-----------+
| MySQL..... | Hel       |
+------------+-----------+
```


#### MySQL Regular Expressions › Regular expression functions


<a id="t346"></a>
### 346. REGEXP

**Group:** MySQL Functions › MySQL Regular Expressions › Regular expression functions

**📖 Description**

- expr REGEXP pattern returns 1 if the string matches the regular expression anywhere inside it, otherwise 0 (NULL if either operand is NULL).
- MySQL 8 uses the ICU engine (Unicode aware, Perl-like syntax); matching is case-insensitive for case-insensitive collations unless you use a binary/_cs collation or the (?-i) / match_type 'c'.
- Unlike LIKE the pattern is not anchored: use ^ and $ to match the whole string.
- NOT REGEXP negates the test; REGEXP_LIKE() is the function form with a match_type argument.
- Backslashes must be doubled in string literals ('\\\\d') because the SQL parser consumes one level.
- No index is used for REGEXP conditions, so it scans the table.
- Use it for pattern validation (e-mail, phone, codes) and flexible searches.

**🧩 Syntax**

```sql
expr [NOT] REGEXP pattern
```

**📥 Existing Output – Before**

Table data / query result before the example:

```sql
SELECT emp_id, name, email FROM emp;
```

```text
+--------+-------+----------------+
| emp_id | name  | email          |
+--------+-------+----------------+
|      1 | Alice | alice@corp.com |
|      2 | Bob   | bob@corp.com   |
|      3 | Carol | carol@corp.com |
|      4 | David | david@corp.com |
|      5 | Eve   | eve@corp.com   |
|      6 | Frank | frank@corp.com |
|      7 | Grace | grace@corp.com |
+--------+-------+----------------+
```

**▶️ Example**

```sql
SELECT name, name REGEXP '^[A-C]' AS starts_a_to_c, email REGEXP '@corp\\.com$' AS corp_mail FROM emp ORDER BY emp_id;
SELECT 'abc123' REGEXP '[0-9]+' AS has_digits, 'abc' REGEXP '^[0-9]+$' AS only_digits, 'Alice' REGEXP 'alice' AS case_insens, 'Alice' COLLATE utf8mb4_0900_as_cs REGEXP 'alice' AS case_sens;
SELECT name FROM emp WHERE name NOT REGEXP 'a|e';
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+-------+---------------+-----------+
| name  | starts_a_to_c | corp_mail |
+-------+---------------+-----------+
| Alice |             1 |         1 |
| Bob   |             1 |         1 |
| Carol |             1 |         1 |
| David |             0 |         1 |
| Eve   |             0 |         1 |
| Frank |             0 |         1 |
| Grace |             0 |         1 |
+-------+---------------+-----------+
+------------+-------------+-------------+-----------+
| has_digits | only_digits | case_insens | case_sens |
+------------+-------------+-------------+-----------+
|          1 |           0 |           1 |         0 |
+------------+-------------+-------------+-----------+
+------+
| name |
+------+
| Bob  |
+------+
```


<a id="t347"></a>
### 347. REGEXP_INSTR()

**Group:** MySQL Functions › MySQL Regular Expressions › Regular expression functions

**📖 Description**

- REGEXP_INSTR(expr, pattern [, pos [, occurrence [, return_option [, match_type]]]]) returns the starting position (1-based) of the substring matching the pattern, or 0 if none.
- pos sets where the search starts, occurrence picks the nth match, return_option 0 gives the start and 1 the position just after the match.
- Returns NULL if any argument is NULL.
- match_type: 'i' case-insensitive, 'c' case-sensitive, 'm' multi-line, 'n' dot matches newline, 'u' Unix line endings.
- Use it to find where a digit sequence or delimiter begins.
- Combine with SUBSTRING to extract text by position.
- INSTR()/LOCATE() find literal text only.

**🧩 Syntax**

```sql
REGEXP_INSTR(expr, pat[, pos[, occurrence[, return_option[, match_type]]]])
```

**📥 Existing Output – Before**

Table data / query result before the example:

```sql
SELECT 'order-2024-0042' AS sample;
```

```text
+-----------------+
| sample          |
+-----------------+
| order-2024-0042 |
+-----------------+
```

**▶️ Example**

```sql
SELECT REGEXP_INSTR('order-2024-0042', '[0-9]+') AS first_number_pos, REGEXP_INSTR('order-2024-0042', '[0-9]+', 1, 2) AS second_number_pos, REGEXP_INSTR('order-2024-0042', '[0-9]+', 1, 1, 1) AS pos_after_first, REGEXP_INSTR('order', '[0-9]+') AS no_match;
SELECT email, REGEXP_INSTR(email, '@') AS at_position FROM emp WHERE emp_id <= 2;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+------------------+-------------------+-----------------+----------+
| first_number_pos | second_number_pos | pos_after_first | no_match |
+------------------+-------------------+-----------------+----------+
|                7 |                12 |              11 |        0 |
+------------------+-------------------+-----------------+----------+
+----------------+-------------+
| email          | at_position |
+----------------+-------------+
| alice@corp.com |           6 |
| bob@corp.com   |           4 |
+----------------+-------------+
```


<a id="t348"></a>
### 348. REGEXP_LIKE()

**Group:** MySQL Functions › MySQL Regular Expressions › Regular expression functions

**📖 Description**

- REGEXP_LIKE(expr, pattern [, match_type]) returns 1 if the string matches the pattern, 0 otherwise – the function form of REGEXP/RLIKE.
- The optional match_type string controls the match: 'c' case-sensitive, 'i' case-insensitive, 'm' multi-line, 'n' dot matches line terminator, 'u' Unix-only line endings.
- Easier to read than REGEXP when options are needed.
- NULL argument gives NULL.
- Supports ICU syntax: classes, anchors, quantifiers, groups, alternation, lookahead.
- Does not use indexes; filter by other conditions first.
- Used for validation in CHECK constraints (MySQL 8.0.16+).

**🧩 Syntax**

```sql
REGEXP_LIKE(expr, pat [, match_type])
```

**📥 Existing Output – Before**

Table data / query result before the example:

```sql
SELECT name FROM emp ORDER BY emp_id;
```

```text
+-------+
| name  |
+-------+
| Alice |
| Bob   |
| Carol |
| David |
| Eve   |
| Frank |
| Grace |
+-------+
```

**▶️ Example**

```sql
SELECT REGEXP_LIKE('Alice','^a') AS default_ci, REGEXP_LIKE('Alice','^a','c') AS forced_case_sensitive, REGEXP_LIKE('Alice','^A','c') AS cs_match;
SELECT name, email FROM emp WHERE REGEXP_LIKE(email, '^[a-z]+@corp\\.com$') AND emp_id <= 3;
CREATE TABLE phone (num VARCHAR(15) CHECK (REGEXP_LIKE(num, '^[0-9]{10}$')));
INSERT INTO phone VALUES ('9876543210');
INSERT INTO phone VALUES ('98-76');
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+------------+-----------------------+----------+
| default_ci | forced_case_sensitive | cs_match |
+------------+-----------------------+----------+
|          1 |                     0 |        1 |
+------------+-----------------------+----------+
+-------+----------------+
| name  | email          |
+-------+----------------+
| Alice | alice@corp.com |
| Bob   | bob@corp.com   |
| Carol | carol@corp.com |
+-------+----------------+
ERROR 3819 (HY000) at line 5: Check constraint 'phone_chk_1' is violated.
```

> ⚠️ This example contains statements that **fail on purpose**; the `ERROR …` lines in the output are real server messages and are part of the lesson.


<a id="t349"></a>
### 349. REGEXP_REPLACE()

**Group:** MySQL Functions › MySQL Regular Expressions › Regular expression functions

**📖 Description**

- REGEXP_REPLACE(expr, pattern, replacement [, pos [, occurrence [, match_type]]]) replaces substrings that match the pattern.
- occurrence 0 (default) replaces all matches; 1 only the first, 2 the second, and so on.
- Back-references in the replacement use $1, $2 … for captured groups.
- Returns NULL if expr or pattern is NULL.
- Great for cleaning data: strip non-digits, collapse spaces, mask parts of a value.
- Case sensitivity follows the collation unless match_type says otherwise.
- REPLACE() is the literal, non-regex alternative.

**🧩 Syntax**

```sql
REGEXP_REPLACE(expr, pat, repl[, pos[, occurrence[, match_type]]])
```

**📥 Existing Output – Before**

Table data / query result before the example:

```sql
SELECT '(+91) 98765-43210' AS phone;
```

```text
+-------------------+
| phone             |
+-------------------+
| (+91) 98765-43210 |
+-------------------+
```

**▶️ Example**

```sql
SELECT REGEXP_REPLACE('(+91) 98765-43210', '[^0-9]', '') AS digits_only;
SELECT REGEXP_REPLACE('too    many   spaces', ' +', ' ') AS collapsed, REGEXP_REPLACE('a1b2c3', '[0-9]', '#', 1, 2) AS second_digit_only;
SELECT REGEXP_REPLACE('John Smith', '(\\w+) (\\w+)', '$2, $1') AS swapped;
SELECT email, REGEXP_REPLACE(email, '^(.).*@', '$1***@') AS masked FROM emp WHERE emp_id <= 2;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+--------------+
| digits_only  |
+--------------+
| 919876543210 |
+--------------+
+-----------------+-------------------+
| collapsed       | second_digit_only |
+-----------------+-------------------+
| too many spaces | a1b#c3            |
+-----------------+-------------------+
+-------------+
| swapped     |
+-------------+
| Smith, John |
+-------------+
+----------------+---------------+
| email          | masked        |
+----------------+---------------+
| alice@corp.com | a***@corp.com |
| bob@corp.com   | b***@corp.com |
+----------------+---------------+
```


<a id="t350"></a>
### 350. REGEXP_SUBSTR()

**Group:** MySQL Functions › MySQL Regular Expressions › Regular expression functions

**📖 Description**

- REGEXP_SUBSTR(expr, pattern [, pos [, occurrence [, match_type]]]) returns the part of the string that matches the pattern, or NULL if nothing matches.
- occurrence chooses which match (1 = first).
- Extracts numbers, words, domains, codes from messy text.
- Returns NULL if any argument is NULL.
- Use capturing groups with REGEXP_REPLACE if you need a sub-part of the match.
- Result type follows the argument string.
- SUBSTRING()/SUBSTRING_INDEX() are literal-based alternatives.

**🧩 Syntax**

```sql
REGEXP_SUBSTR(expr, pat[, pos[, occurrence[, match_type]]])
```

**📥 Existing Output – Before**

Table data / query result before the example:

```sql
SELECT 'Invoice INV-2024-0042 due 2024-12-31' AS text;
```

```text
+--------------------------------------+
| text                                 |
+--------------------------------------+
| Invoice INV-2024-0042 due 2024-12-31 |
+--------------------------------------+
```

**▶️ Example**

```sql
SELECT REGEXP_SUBSTR('Invoice INV-2024-0042 due 2024-12-31', 'INV-[0-9]+-[0-9]+') AS invoice_no, REGEXP_SUBSTR('Invoice INV-2024-0042 due 2024-12-31', '[0-9]{4}-[0-9]{2}-[0-9]{2}') AS due_date, REGEXP_SUBSTR('abc', '[0-9]+') AS no_match;
SELECT REGEXP_SUBSTR('a1 b22 c333', '[0-9]+', 1, 3) AS third_number;
SELECT email, REGEXP_SUBSTR(email, '[^@]+$') AS domain FROM emp WHERE emp_id <= 2;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+---------------+------------+----------+
| invoice_no    | due_date   | no_match |
+---------------+------------+----------+
| INV-2024-0042 | 2024-12-31 | NULL     |
+---------------+------------+----------+
+--------------+
| third_number |
+--------------+
| 333          |
+--------------+
+----------------+----------+
| email          | domain   |
+----------------+----------+
| alice@corp.com | corp.com |
| bob@corp.com   | corp.com |
+----------------+----------+
```


<a id="t351"></a>
### 351. RLIKE

**Group:** MySQL Functions › MySQL Regular Expressions › Regular expression functions

**📖 Description**

- RLIKE is a synonym of REGEXP: expr RLIKE pattern returns 1 on a match and 0 otherwise.
- It exists for compatibility; REGEXP is more common in MySQL code, RLIKE in some other databases.
- Behaviour (ICU engine, case rules, escaping) is identical.
- NOT RLIKE negates.
- Not anchored – add ^ and $ to match the full string.
- Cannot use indexes.
- Prefer REGEXP_LIKE() when you need a match_type.

**🧩 Syntax**

```sql
expr RLIKE pattern
expr NOT RLIKE pattern
```

**📥 Existing Output – Before**

Table data / query result before the example:

```sql
SELECT name FROM emp ORDER BY emp_id;
```

```text
+-------+
| name  |
+-------+
| Alice |
| Bob   |
| Carol |
| David |
| Eve   |
| Frank |
| Grace |
+-------+
```

**▶️ Example**

```sql
SELECT name, name RLIKE '^.{5}$' AS five_letters, name RLIKE 'a' AS contains_a FROM emp ORDER BY emp_id;
SELECT 'x' RLIKE 'x' = 'x' REGEXP 'x' AS same_as_regexp;
SELECT name FROM emp WHERE name RLIKE '^[ABC]' ORDER BY name;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+-------+--------------+------------+
| name  | five_letters | contains_a |
+-------+--------------+------------+
| Alice |            1 |          1 |
| Bob   |            0 |          0 |
| Carol |            1 |          1 |
| David |            1 |          1 |
| Eve   |            0 |          0 |
| Frank |            1 |          1 |
| Grace |            1 |          1 |
+-------+--------------+------------+
+----------------+
| same_as_regexp |
+----------------+
|              1 |
+----------------+
+-------+
| name  |
+-------+
| Alice |
| Bob   |
| Carol |
+-------+
```


#### MySQL Regular Expressions › Regular expression syntax


<a id="t352"></a>
### 352. Literals

**Group:** MySQL Functions › MySQL Regular Expressions › Regular expression syntax

**📖 Description**

- A literal is an ordinary character in a pattern that matches exactly itself: the pattern 'cat' matches the text 'cat' anywhere in the string.
- Letters and digits are literals; special characters (. ^ $ \* + ? ( ) [ ] { }
- \\\\) have a meaning and must be escaped with a backslash to be literal.
- In SQL string literals the backslash itself must be doubled: '\\\\.' is the regex \\.  (matches a dot).
- Matching is case-insensitive by default with _ci collations.
- A bare dot '.' is NOT a literal – it matches any single character.
- Concatenated literals form a sequence: 'abc' matches 'a' then 'b' then 'c'.
- Use a bracket expression [.] as another way to match a literal dot.

**🧩 Syntax**

```sql
abc        -- literal sequence
\\.        -- escaped dot (in a SQL string)
[.]        -- dot inside brackets
```

**📥 Existing Output – Before**

Table data / query result before the example:

```sql
SELECT 'file.txt' AS f;
```

```text
+----------+
| f        |
+----------+
| file.txt |
+----------+
```

**▶️ Example**

```sql
SELECT 'concatenate' REGEXP 'cat' AS literal_inside, 'dog' REGEXP 'cat' AS no_match;
SELECT 'file.txt' REGEXP 'file.txt' AS dot_any, 'fileXtxt' REGEXP 'file.txt' AS dot_matches_any_char, 'fileXtxt' REGEXP 'file\\.txt' AS escaped_dot, 'file.txt' REGEXP 'file[.]txt' AS bracket_dot;
SELECT 'price $5' REGEXP '\\$5' AS dollar_literal;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+----------------+----------+
| literal_inside | no_match |
+----------------+----------+
|              1 |        0 |
+----------------+----------+
+---------+----------------------+-------------+-------------+
| dot_any | dot_matches_any_char | escaped_dot | bracket_dot |
+---------+----------------------+-------------+-------------+
|       1 |                    1 |           0 |           1 |
+---------+----------------------+-------------+-------------+
+----------------+
| dollar_literal |
+----------------+
|              1 |
+----------------+
```


<a id="t353"></a>
### 353. Character classes

**Group:** MySQL Functions › MySQL Regular Expressions › Regular expression syntax

**📖 Description**

- A character class matches one character out of a set.
- Bracket expression [abc] matches a, b or c; ranges [a-z0-9]; negation [^abc] matches anything except a, b, c.
- POSIX classes inside brackets: [[:alpha:]], [[:digit:]], [[:alnum:]], [[:upper:]], [[:lower:]], [[:space:]], [[:punct:]].
- Shorthand classes \\\\d (digit), \\\\w (word char), \\\\s (whitespace) and their negations \\\\D, \\\\W, \\\\S – each backslash is doubled in a SQL literal.
- The dot . matches any character except a line terminator.
- Special characters lose their meaning inside brackets (except ^ at the start, - between, ] and \\\\).
- Classes are the building block for validation patterns such as '^[A-Z]{2}[0-9]{4}$'.

**🧩 Syntax**

```sql
[abc]  [a-z]  [^0-9]  [[:alpha:]]  .  \\d  \\w  \\s
```

**📥 Existing Output – Before**

Table data / query result before the example:

```sql
SELECT 'abc123' AS s;
```

```text
+--------+
| s      |
+--------+
| abc123 |
+--------+
```

**▶️ Example**

```sql
SELECT 'bat' REGEXP '^[bcr]at$' AS in_set, 'mat' REGEXP '^[bcr]at$' AS not_in_set, 'x9' REGEXP '^[a-z][0-9]$' AS range_ok, 'x' REGEXP '^[^0-9]$' AS negated;
SELECT 'abc123' REGEXP '^[[:alpha:]]+[[:digit:]]+$' AS posix_classes, 'a.c' REGEXP '^a.c$' AS dot_any, 'a\nc' REGEXP '^a.c$' AS dot_not_newline;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+--------+------------+----------+---------+
| in_set | not_in_set | range_ok | negated |
+--------+------------+----------+---------+
|      1 |          0 |        1 |       1 |
+--------+------------+----------+---------+
+---------------+---------+-----------------+
| posix_classes | dot_any | dot_not_newline |
+---------------+---------+-----------------+
|             1 |       1 |               0 |
+---------------+---------+-----------------+
```


<a id="t354"></a>
### 354. \d

**Group:** MySQL Functions › MySQL Regular Expressions › Regular expression syntax

**📖 Description**

- \\d matches a single decimal digit, 0 to 9 (equivalent to [0-9]; with ICU also other Unicode digits).
- \\D is the opposite: any non-digit character.
- In a SQL string literal write it as '\\\\d' because the parser removes one backslash; with NO_BACKSLASH_ESCAPES a single backslash is used.
- Combine with quantifiers: \\\\d+ (one or more digits), \\\\d{4} (exactly four), \\\\d{2,3}.
- Anchor to validate a whole value: '^\\\\d+$' is all digits.
- Often used to extract or validate numbers, ZIP/PIN codes, years.
- Equivalent POSIX form: [[:digit:]].

**🧩 Syntax**

```sql
\\d  \\D
```

**📥 Existing Output – Before**

Table data / query result before the example:

```sql
SELECT 'abc123' AS s;
```

```text
+--------+
| s      |
+--------+
| abc123 |
+--------+
```

**▶️ Example**

```sql
SELECT 'abc123' REGEXP '\\d' AS has_digit, 'abc' REGEXP '\\d' AS no_digit, '2024' REGEXP '^\\d{4}$' AS four_digits, '20a4' REGEXP '^\\d+$' AS all_digits;
SELECT REGEXP_SUBSTR('call 98765 now', '\\d+') AS first_number, REGEXP_REPLACE('a1b22c', '\\D', '') AS digits_only;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+-----------+----------+-------------+------------+
| has_digit | no_digit | four_digits | all_digits |
+-----------+----------+-------------+------------+
|         1 |        0 |           1 |          0 |
+-----------+----------+-------------+------------+
+--------------+-------------+
| first_number | digits_only |
+--------------+-------------+
| 98765        | 122         |
+--------------+-------------+
```


<a id="t355"></a>
### 355. \w

**Group:** MySQL Functions › MySQL Regular Expressions › Regular expression syntax

**📖 Description**

- \\w matches a 'word' character: letters, digits and underscore ([A-Za-z0-9_], plus Unicode letters with ICU).
- \\W matches any character that is not a word character (space, punctuation).
- Written '\\\\w' in a SQL string literal.
- Commonly used for identifiers, usernames and tokens: '^\\\\w+$'.
- Hyphen, dot and @ are not word characters – e-mail patterns need extra classes like [\\\\w.-]+@.
- With quantifiers: \\\\w+ is a whole word, \\\\w{3,10} a bounded word.
- Equivalent to [[:alnum:]_].

**🧩 Syntax**

```sql
\\w  \\W
```

**📥 Existing Output – Before**

Table data / query result before the example:

```sql
SELECT 'user_01' AS s;
```

```text
+---------+
| s       |
+---------+
| user_01 |
+---------+
```

**▶️ Example**

```sql
SELECT 'user_01' REGEXP '^\\w+$' AS valid_identifier, 'user-01' REGEXP '^\\w+$' AS hyphen_not_word, 'Hello, World' REGEXP '\\W' AS has_non_word;
SELECT REGEXP_REPLACE('Hello, World! 2024', '\\W+', '_') AS non_words_to_underscore, REGEXP_SUBSTR('mail: asha_k@corp.com', '[\\w.]+@[\\w.]+') AS email_found;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+------------------+-----------------+--------------+
| valid_identifier | hyphen_not_word | has_non_word |
+------------------+-----------------+--------------+
|                1 |               0 |            1 |
+------------------+-----------------+--------------+
+-------------------------+-----------------+
| non_words_to_underscore | email_found     |
+-------------------------+-----------------+
| Hello_World_2024        | asha_k@corp.com |
+-------------------------+-----------------+
```


<a id="t356"></a>
### 356. \s

**Group:** MySQL Functions › MySQL Regular Expressions › Regular expression syntax

**📖 Description**

- \\s matches a whitespace character: space, tab, newline, carriage return, form feed and vertical tab.
- \\S matches any non-whitespace character.
- Written '\\\\s' inside SQL string literals.
- Use \\\\s+ to match runs of whitespace – e.g. REGEXP_REPLACE(text, '\\\\s+', ' ') normalises spacing.
- Combine with anchors to trim: '^\\\\s+
- \\\\s+$' matches leading or trailing whitespace.
- TRIM() only removes spaces (or a given character) – the regex form also removes tabs and newlines.
- POSIX equivalent: [[:space:]].

**🧩 Syntax**

```sql
\\s  \\S
```

**📥 Existing Output – Before**

> Text with leading, trailing and repeated spaces.

**▶️ Example**

```sql
SELECT 'a b' REGEXP '\\s' AS has_space, 'ab' REGEXP '\\s' AS no_space, CONCAT('a', CHAR(9 USING utf8mb4), 'b') REGEXP '\\s' AS tab_counts;
SELECT REGEXP_REPLACE('  too   many    spaces  ', '\\s+', ' ') AS collapsed, REGEXP_REPLACE('  padded  ', '^\\s+|\\s+$', '') AS trimmed, LENGTH(REGEXP_REPLACE('  padded  ', '^\\s+|\\s+$', '')) AS trimmed_length;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+-----------+----------+------------+
| has_space | no_space | tab_counts |
+-----------+----------+------------+
|         1 |        0 |          1 |
+-----------+----------+------------+
+-------------------+---------+----------------+
| collapsed         | trimmed | trimmed_length |
+-------------------+---------+----------------+
|  too many spaces  | padded  |              6 |
+-------------------+---------+----------------+
```


<a id="t357"></a>
### 357. Anchors

**Group:** MySQL Functions › MySQL Regular Expressions › Regular expression syntax

**📖 Description**

- Anchors match a position, not a character.
- ^ matches the beginning of the string (or of a line with the 'm' match type); $ matches the end (or end of a line).
- Without anchors a pattern may match anywhere: 'abc' REGEXP 'b' is 1.
- Both together force a full-string match: '^[0-9]+$' accepts only digits.
- \\\\b matches a word boundary in ICU patterns (written '\\\\b' in SQL).
- Inside brackets ^ means negation, not an anchor.
- Use anchors for validation and prefix/suffix tests ('^ab', 'xyz$').

**🧩 Syntax**

```sql
^  $  \\b
```

**📥 Existing Output – Before**

Table data / query result before the example:

```sql
SELECT 'abc' AS s;
```

```text
+-----+
| s   |
+-----+
| abc |
+-----+
```

**▶️ Example**

```sql
SELECT 'abc' REGEXP 'b' AS anywhere, 'abc' REGEXP '^b' AS at_start, 'abc' REGEXP 'c$' AS at_end, 'abc' REGEXP '^abc$' AS whole;
SELECT '12345' REGEXP '^[0-9]+$' AS all_digits, '123a5' REGEXP '^[0-9]+$' AS not_all_digits;
SELECT 'the cat sat' REGEXP '\\bcat\\b' AS whole_word, 'concatenate' REGEXP '\\bcat\\b' AS inside_word;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+----------+----------+--------+-------+
| anywhere | at_start | at_end | whole |
+----------+----------+--------+-------+
|        1 |        0 |      1 |     1 |
+----------+----------+--------+-------+
+------------+----------------+
| all_digits | not_all_digits |
+------------+----------------+
|          1 |              0 |
+------------+----------------+
+------------+-------------+
| whole_word | inside_word |
+------------+-------------+
|          1 |           0 |
+------------+-------------+
```


<a id="t358"></a>
### 358. Quantifier *

**Group:** MySQL Functions › MySQL Regular Expressions › Regular expression syntax

**📖 Description**

- \* matches zero or more occurrences of the preceding character, class or group.
- It is greedy: it takes as many repetitions as possible, then backs off if the rest of the pattern needs it (add ? after it for a lazy match: \*?).
- Because zero repetitions are allowed, a pattern consisting only of x\* matches every string – anchor it.
- 'ab\*c' matches ac, abc, abbc …
- With the dot: '.\*' matches everything (on one line).
- Typical: 'a.\*z' – from the first a to the last z.
- Compare + (one or more) and ? (zero or one).

**🧩 Syntax**

```sql
x*  [abc]*  (ab)*
```

**📥 Existing Output – Before**

Table data / query result before the example:

```sql
SELECT 'ac' AS s;
```

```text
+----+
| s  |
+----+
| ac |
+----+
```

**▶️ Example**

```sql
SELECT 'ac' REGEXP '^ab*c$' AS zero_b, 'abbbc' REGEXP '^ab*c$' AS many_b, 'adc' REGEXP '^ab*c$' AS other_char;
SELECT 'anything' REGEXP 'x*' AS matches_every_string;
SELECT REGEXP_SUBSTR('<b>one</b><b>two</b>', '<b>.*</b>') AS greedy, REGEXP_SUBSTR('<b>one</b><b>two</b>', '<b>.*?</b>') AS lazy;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+--------+--------+------------+
| zero_b | many_b | other_char |
+--------+--------+------------+
|      1 |      1 |          0 |
+--------+--------+------------+
+----------------------+
| matches_every_string |
+----------------------+
|                    1 |
+----------------------+
+----------------------+------------+
| greedy               | lazy       |
+----------------------+------------+
| <b>one</b><b>two</b> | <b>one</b> |
+----------------------+------------+
```


<a id="t359"></a>
### 359. Quantifier +

**Group:** MySQL Functions › MySQL Regular Expressions › Regular expression syntax

**📖 Description**

- + matches one or more occurrences of the preceding element – at least one is required.
- Greedy by default; +? is the lazy version.
- 'ab+c' matches abc, abbc but not ac.
- Typical: [0-9]+ (a number), \\\\w+ (a word), \\\\s+ (whitespace run).
- Use anchors to make the whole string follow the repetition: '^[0-9]+$'.
- REGEXP_SUBSTR with + extracts the longest run of a kind of character.
- Remember it needs at least one character, so it will not match an empty string.

**🧩 Syntax**

```sql
x+  [0-9]+  (ab)+
```

**📥 Existing Output – Before**

Table data / query result before the example:

```sql
SELECT 'abbbc' AS s;
```

```text
+-------+
| s     |
+-------+
| abbbc |
+-------+
```

**▶️ Example**

```sql
SELECT 'ac' REGEXP '^ab+c$' AS no_b, 'abc' REGEXP '^ab+c$' AS one_b, 'abbbc' REGEXP '^ab+c$' AS many_b;
SELECT '' REGEXP '^[0-9]+$' AS empty_string, '007' REGEXP '^[0-9]+$' AS digits;
SELECT REGEXP_SUBSTR('order #12345 shipped', '[0-9]+') AS number, REGEXP_SUBSTR('aaa bbb', '[a-z]+', 1, 2) AS second_word;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+------+-------+--------+
| no_b | one_b | many_b |
+------+-------+--------+
|    0 |     1 |      1 |
+------+-------+--------+
+--------------+--------+
| empty_string | digits |
+--------------+--------+
|            0 |      1 |
+--------------+--------+
+--------+-------------+
| number | second_word |
+--------+-------------+
| 12345  | bbb         |
+--------+-------------+
```


<a id="t360"></a>
### 360. Quantifier ?

**Group:** MySQL Functions › MySQL Regular Expressions › Regular expression syntax

**📖 Description**

- ? matches zero or one occurrence of the preceding element – i.e. makes it optional.
- 'colou?r' matches color and colour.
- After another quantifier (\*?, +?, ??) it switches to lazy (non-greedy) matching – the smallest possible match.
- Useful for optional parts: phone numbers with or without a country code '(\\\\+91)?[0-9]{10}'.
- Optional groups: '(ab)?c'.
- Do not confuse with the SQL LIKE wildcard _ or the '?' placeholder of prepared statements.
- Combine with anchors for strict validation.

**🧩 Syntax**

```sql
x?  (ab)?  *?  +?
```

**📥 Existing Output – Before**

Table data / query result before the example:

```sql
SELECT 'color' AS s;
```

```text
+-------+
| s     |
+-------+
| color |
+-------+
```

**▶️ Example**

```sql
SELECT 'color' REGEXP '^colou?r$' AS us_spelling, 'colour' REGEXP '^colou?r$' AS uk_spelling, 'colouur' REGEXP '^colou?r$' AS invalid;
SELECT '9876543210' REGEXP '^(\\+91)?[0-9]{10}$' AS without_code, '+919876543210' REGEXP '^(\\+91)?[0-9]{10}$' AS with_code;
SELECT REGEXP_SUBSTR('aaaa', 'a+') AS greedy, REGEXP_SUBSTR('aaaa', 'a+?') AS lazy;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+-------------+-------------+---------+
| us_spelling | uk_spelling | invalid |
+-------------+-------------+---------+
|           1 |           1 |       0 |
+-------------+-------------+---------+
+--------------+-----------+
| without_code | with_code |
+--------------+-----------+
|            1 |         1 |
+--------------+-----------+
+--------+------+
| greedy | lazy |
+--------+------+
| aaaa   | a    |
+--------+------+
```


<a id="t361"></a>
### 361. Quantifier {n}

**Group:** MySQL Functions › MySQL Regular Expressions › Regular expression syntax

**📖 Description**

- {n} matches exactly n occurrences of the preceding element.
- '[0-9]{4}' is exactly four digits; '(ab){2}' is abab.
- Useful for fixed-length codes: PIN '^[0-9]{6}$', PAN-style '^[A-Z]{5}[0-9]{4}[A-Z]$'.
- Always anchor with ^ and $ when the whole string must be that length – otherwise a longer string still contains a match.
- n may be 0 to 255 in ICU patterns (higher values are allowed up to the engine limit).
- Equivalent to repeating the element n times.
- The braces are literal characters when not forming a valid quantifier.

**🧩 Syntax**

```sql
x{n}  [0-9]{4}
```

**📥 Existing Output – Before**

Table data / query result before the example:

```sql
SELECT '560001' AS s;
```

```text
+--------+
| s      |
+--------+
| 560001 |
+--------+
```

**▶️ Example**

```sql
SELECT '560001' REGEXP '^[0-9]{6}$' AS valid_pin, '56001' REGEXP '^[0-9]{6}$' AS too_short, '5600011' REGEXP '^[0-9]{6}$' AS too_long, '5600011' REGEXP '[0-9]{6}' AS unanchored_matches;
SELECT 'ABCDE1234F' REGEXP '^[A-Z]{5}[0-9]{4}[A-Z]$' AS pan_format;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+-----------+-----------+----------+--------------------+
| valid_pin | too_short | too_long | unanchored_matches |
+-----------+-----------+----------+--------------------+
|         1 |         0 |        0 |                  1 |
+-----------+-----------+----------+--------------------+
+------------+
| pan_format |
+------------+
|          1 |
+------------+
```


<a id="t362"></a>
### 362. Quantifier {n,}

**Group:** MySQL Functions › MySQL Regular Expressions › Regular expression syntax

**📖 Description**

- {n,} matches n or more occurrences – a minimum with no upper limit.
- '\\\\d{3,}' is three or more digits; {1,} is the same as +, {0,} the same as \*.
- Useful for minimum-length rules such as passwords: '.{8,}' (at least 8 characters).
- Greedy by default; add ? for lazy matching.
- Anchor the pattern when the whole value must satisfy the minimum.
- Combine several such tests with AND for password checks (upper case, digit, length).
- The comma is required – '{3}' without it means exactly three.

**🧩 Syntax**

```sql
x{n,}  .{8,}
```

**📥 Existing Output – Before**

Table data / query result before the example:

```sql
SELECT 'abcdefgh' AS s;
```

```text
+----------+
| s        |
+----------+
| abcdefgh |
+----------+
```

**▶️ Example**

```sql
SELECT 'abcdefgh' REGEXP '^.{8,}$' AS at_least_8, 'abc' REGEXP '^.{8,}$' AS too_short;
SELECT '12' REGEXP '^[0-9]{3,}$' AS two_digits, '123' REGEXP '^[0-9]{3,}$' AS three_digits, '1234567' REGEXP '^[0-9]{3,}$' AS seven_digits;
SELECT 'Passw0rd!' REGEXP '[A-Z]' AND 'Passw0rd!' REGEXP '[0-9]' AND 'Passw0rd!' REGEXP '^.{8,}$' AS strong_enough;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+------------+-----------+
| at_least_8 | too_short |
+------------+-----------+
|          1 |         0 |
+------------+-----------+
+------------+--------------+--------------+
| two_digits | three_digits | seven_digits |
+------------+--------------+--------------+
|          0 |            1 |            1 |
+------------+--------------+--------------+
+---------------+
| strong_enough |
+---------------+
|             1 |
+---------------+
```


<a id="t363"></a>
### 363. Quantifier {n,m}

**Group:** MySQL Functions › MySQL Regular Expressions › Regular expression syntax

**📖 Description**

- {n,m} matches between n and m occurrences (inclusive) of the preceding element.
- '[a-z]{3,5}' accepts three, four or five lowercase letters.
- n must be ≤ m; {0,1} equals ?, {1,} equals +.
- Greedy: takes up to m; add ? for as few as n.
- Use for bounded lengths: usernames '^\\\\w{3,15}$', years '^\\\\d{2,4}$'.
- Anchor with ^ and $ to enforce the bounds on the entire value.
- Invalid ranges (m &lt; n) produce an error.

**🧩 Syntax**

```sql
x{n,m}  \\w{3,15}
```

**📥 Existing Output – Before**

Table data / query result before the example:

```sql
SELECT 'abcd' AS s;
```

```text
+------+
| s    |
+------+
| abcd |
+------+
```

**▶️ Example**

```sql
SELECT 'ab' REGEXP '^[a-z]{3,5}$' AS two, 'abc' REGEXP '^[a-z]{3,5}$' AS three, 'abcde' REGEXP '^[a-z]{3,5}$' AS five, 'abcdef' REGEXP '^[a-z]{3,5}$' AS six;
SELECT REGEXP_SUBSTR('aaaaaa', 'a{2,4}') AS greedy_max, REGEXP_SUBSTR('aaaaaa', 'a{2,4}?') AS lazy_min;
SELECT 'ab' REGEXP '^\\w{3,15}$' AS short_username, 'asha_k' REGEXP '^\\w{3,15}$' AS ok_username;
SELECT 'x' REGEXP 'a{5,2}';
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+-----+-------+------+-----+
| two | three | five | six |
+-----+-------+------+-----+
|   0 |     1 |    1 |   0 |
+-----+-------+------+-----+
+------------+----------+
| greedy_max | lazy_min |
+------------+----------+
| aaaa       | aa       |
+------------+----------+
+----------------+-------------+
| short_username | ok_username |
+----------------+-------------+
|              0 |           1 |
+----------------+-------------+
ERROR 3693 (HY000) at line 4: The maximum is less than the minumum in a {min,max} interval.
```

> ⚠️ This example contains statements that **fail on purpose**; the `ERROR …` lines in the output are real server messages and are part of the lesson.


#### MySQL Window Functions › Window functions


<a id="t364"></a>
### 364. CUME_DIST()

**Group:** MySQL Functions › MySQL Window Functions › Window functions

**📖 Description**

- Cumulative distribution: fraction of rows with value &lt;= the current row's value.
- Range is (0, 1]; the last row is always 1.
- Tied rows get the same value.
- Returns the cumulative distribution: rows with value ≤ current / total rows in the partition, between &gt;0 and 1.
- Tied rows get the same value.
- It needs OVER (ORDER BY …); an optional PARTITION BY restarts per group.
- Related: PERCENT_RANK(), which starts at 0.

**🧩 Syntax**

```sql
CUME_DIST() OVER (ORDER BY ...)
```

**📥 Existing Output – Before**

> 6 employees by salary

**▶️ Example**

```sql
SELECT name, salary, ROUND(CUME_DIST() OVER (ORDER BY salary),3) AS cume FROM emp ORDER BY salary;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+-------+----------+-------+
| name  | salary   | cume  |
+-------+----------+-------+
| Frank | 45000.25 | 0.167 |
| Eve   | 50000.00 | 0.333 |
| Carol | 60000.75 | 0.667 |
| David | 60000.75 | 0.667 |
| Bob   | 75000.00 | 0.833 |
| Alice | 90000.50 |     1 |
+-------+----------+-------+
```


<a id="t365"></a>
### 365. DENSE_RANK()

**Group:** MySQL Functions › MySQL Window Functions › Window functions

**📖 Description**

- Ranks rows like RANK() but without gaps after ties (1,1,2).
- Perfect for 'Nth highest salary' interview questions.
- Use inside a CTE/subquery and filter on the rank.
- Ranks without gaps: after ties the next rank is the next integer.
- Requires OVER (ORDER BY …); use PARTITION BY for per-group ranking.
- Interview classic: Nth highest salary (WHERE rank = N).
- Related: RANK() (has gaps), ROW_NUMBER() (never ties).

**🧩 Syntax**

```sql
DENSE_RANK() OVER ([PARTITION BY ...] ORDER BY ...)
```

**📥 Existing Output – Before**

> 3rd highest distinct salary

**▶️ Example**

```sql
SELECT name, salary, DENSE_RANK() OVER (ORDER BY salary DESC) AS drnk FROM emp ORDER BY salary DESC;
SELECT salary FROM (SELECT salary, DENSE_RANK() OVER (ORDER BY salary DESC) d FROM emp) x WHERE d=3 LIMIT 1;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+-------+----------+------+
| name  | salary   | drnk |
+-------+----------+------+
| Alice | 90000.50 |    1 |
| Bob   | 75000.00 |    2 |
| Carol | 60000.75 |    3 |
| David | 60000.75 |    3 |
| Eve   | 50000.00 |    4 |
| Frank | 45000.25 |    5 |
+-------+----------+------+
+----------+
| salary   |
+----------+
| 60000.75 |
+----------+
```


<a id="t366"></a>
### 366. FIRST_VALUE()

**Group:** MySQL Functions › MySQL Window Functions › Window functions

**📖 Description**

- Returns the first value in the current window frame.
- Often used with PARTITION BY to show the group's lowest/highest value on every row.
- Frame defaults to RANGE UNBOUNDED PRECEDING when ORDER BY exists.
- Returns the value of an expression from the first row of the window frame.
- With ORDER BY and the default frame it is the first row of the partition.
- NULLs are returned as they are (IGNORE NULLS is not supported).
- Related: LAST_VALUE(), NTH_VALUE().

**🧩 Syntax**

```sql
FIRST_VALUE(expr) OVER (PARTITION BY ... ORDER BY ...)
```

**📥 Existing Output – Before**

> Highest earner per department beside each person

**▶️ Example**

```sql
SELECT name, dept, salary, FIRST_VALUE(name) OVER (PARTITION BY dept ORDER BY salary DESC) AS top_earner FROM emp ORDER BY dept, salary DESC;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+-------+-------+----------+------------+
| name  | dept  | salary   | top_earner |
+-------+-------+----------+------------+
| Carol | HR    | 60000.75 | Carol      |
| David | HR    | 60000.75 | Carol      |
| Alice | IT    | 90000.50 | Alice      |
| Bob   | IT    | 75000.00 | Alice      |
| Eve   | Sales | 50000.00 | Eve        |
| Frank | Sales | 45000.25 | Eve        |
+-------+-------+----------+------------+
```


<a id="t367"></a>
### 367. LAG()

**Group:** MySQL Functions › MySQL Window Functions › Window functions

**📖 Description**

- Returns the value from a PREVIOUS row (default offset 1) in the partition.
- Optional default replaces NULL when no previous row exists.
- Used for month-over-month change calculations.
- LAG(expr [, offset [, default]]) returns the value from a previous row in the partition.
- The default offset is 1; if there is no such row the result is the default (NULL if not given).
- Needs OVER (ORDER BY …).
- Typical use: difference from the previous period.

**🧩 Syntax**

```sql
LAG(expr [, offset [, default]]) OVER (ORDER BY ...)
```

**📥 Existing Output – Before**

> sales by id: compare each amount with the previous one

**▶️ Example**

```sql
SELECT id, amount, LAG(amount) OVER (ORDER BY id) AS prev_amount, amount-LAG(amount,1,0) OVER (ORDER BY id) AS diff_prev FROM sales;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+------+--------+-------------+-----------+
| id   | amount | prev_amount | diff_prev |
+------+--------+-------------+-----------+
|    1 |    100 |        NULL |       100 |
|    2 |    250 |         100 |       150 |
|    3 |    300 |         250 |        50 |
|    4 |    150 |         300 |      -150 |
|    5 |    400 |         150 |       250 |
|    6 |     50 |         400 |      -350 |
+------+--------+-------------+-----------+
```


<a id="t368"></a>
### 368. LAST_VALUE()

**Group:** MySQL Functions › MySQL Window Functions › Window functions

**📖 Description**

- Returns the last value in the window frame.
- Gotcha: the default frame stops at the CURRENT ROW, so add ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING to get the real last value.
- Frequent interview trap.
- Returns the value from the last row of the window frame.
- With ORDER BY the default frame ends at the current row, so you usually need ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING to get the true last row.
- NULLs are returned as they are.
- Related: FIRST_VALUE(), NTH_VALUE().

**🧩 Syntax**

```sql
LAST_VALUE(expr) OVER (... ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING)
```

**📥 Existing Output – Before**

> Lowest earner per department

**▶️ Example**

```sql
SELECT name, dept, salary, LAST_VALUE(name) OVER (PARTITION BY dept ORDER BY salary DESC) AS wrong_default, LAST_VALUE(name) OVER (PARTITION BY dept ORDER BY salary DESC ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING) AS lowest_earner FROM emp ORDER BY dept, salary DESC;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+-------+-------+----------+---------------+---------------+
| name  | dept  | salary   | wrong_default | lowest_earner |
+-------+-------+----------+---------------+---------------+
| Carol | HR    | 60000.75 | David         | David         |
| David | HR    | 60000.75 | David         | David         |
| Alice | IT    | 90000.50 | Alice         | Bob           |
| Bob   | IT    | 75000.00 | Bob           | Bob           |
| Eve   | Sales | 50000.00 | Eve           | Frank         |
| Frank | Sales | 45000.25 | Frank         | Frank         |
+-------+-------+----------+---------------+---------------+
```


<a id="t369"></a>
### 369. LEAD()

**Group:** MySQL Functions › MySQL Window Functions › Window functions

**📖 Description**

- Returns the value from a FOLLOWING row (default offset 1).
- Returns NULL (or the supplied default) when no next row exists.
- Opposite of LAG().
- LEAD(expr [, offset [, default]]) returns the value from a following row in the partition.
- The default offset is 1; if no such row exists the default (or NULL) is returned.
- Needs OVER (ORDER BY …).
- Typical use: time until the next event.

**🧩 Syntax**

```sql
LEAD(expr [, offset [, default]]) OVER (ORDER BY ...)
```

**📥 Existing Output – Before**

> sales: look at the next amount

**▶️ Example**

```sql
SELECT id, amount, LEAD(amount) OVER (ORDER BY id) AS next_amount, LEAD(amount,2,-1) OVER (ORDER BY id) AS after_next FROM sales;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+------+--------+-------------+------------+
| id   | amount | next_amount | after_next |
+------+--------+-------------+------------+
|    1 |    100 |         250 |        300 |
|    2 |    250 |         300 |        150 |
|    3 |    300 |         150 |        400 |
|    4 |    150 |         400 |         50 |
|    5 |    400 |          50 |         -1 |
|    6 |     50 |        NULL |         -1 |
+------+--------+-------------+------------+
```


<a id="t370"></a>
### 370. NTH_VALUE()

**Group:** MySQL Functions › MySQL Window Functions › Window functions

**📖 Description**

- Returns the value of the Nth row of the window frame (1-based).
- Returns NULL if the frame has fewer than N rows.
- Like FIRST_VALUE with a chosen position.
- NTH_VALUE(expr, n) returns the expression of the n-th row of the window frame (1-based).
- If the frame has fewer than n rows the result is NULL.
- The frame matters as for LAST_VALUE().
- Related: FIRST_VALUE(), LAST_VALUE().

**🧩 Syntax**

```sql
NTH_VALUE(expr, n) OVER (ORDER BY ... [frame])
```

**📥 Existing Output – Before**

> 2nd highest salary beside everyone

**▶️ Example**

```sql
SELECT name, salary, NTH_VALUE(salary,2) OVER (ORDER BY salary DESC ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING) AS second_highest FROM emp ORDER BY salary DESC LIMIT 3;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+-------+----------+----------------+
| name  | salary   | second_highest |
+-------+----------+----------------+
| Alice | 90000.50 |       75000.00 |
| Bob   | 75000.00 |       75000.00 |
| Carol | 60000.75 |       75000.00 |
+-------+----------+----------------+
```


<a id="t371"></a>
### 371. NTILE()

**Group:** MySQL Functions › MySQL Window Functions › Window functions

**📖 Description**

- Divides the ordered rows into N roughly equal buckets and returns the bucket number.
- If rows don't divide evenly, earlier buckets get one extra row.
- Useful for quartiles/deciles.
- NTILE(n) distributes the ordered rows of a partition into n groups of as equal a size as possible.
- If rows do not divide evenly, the first groups get one extra row.
- Useful for quartiles, deciles and percentile bands.
- Requires OVER (ORDER BY …).

**🧩 Syntax**

```sql
NTILE(n) OVER (ORDER BY ...)
```

**📥 Existing Output – Before**

> 6 employees into 3 salary buckets

**▶️ Example**

```sql
SELECT name, salary, NTILE(3) OVER (ORDER BY salary DESC) AS bucket FROM emp ORDER BY salary DESC;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+-------+----------+--------+
| name  | salary   | bucket |
+-------+----------+--------+
| Alice | 90000.50 |      1 |
| Bob   | 75000.00 |      1 |
| Carol | 60000.75 |      2 |
| David | 60000.75 |      2 |
| Eve   | 50000.00 |      3 |
| Frank | 45000.25 |      3 |
+-------+----------+--------+
```


<a id="t372"></a>
### 372. PERCENT_RANK()

**Group:** MySQL Functions › MySQL Window Functions › Window functions

**📖 Description**

- Returns the relative rank of a row as (rank - 1) / (total_rows - 1), value between 0 and 1.
- The first row is always 0.
- Used to find percentile positions.
- Returns (rank − 1) / (rows − 1), a value from 0 to 1.
- The first row always has 0; ties share a value.
- A single-row partition returns 0.
- Related: CUME_DIST().

**🧩 Syntax**

```sql
PERCENT_RANK() OVER (ORDER BY ...)
```

**📥 Existing Output – Before**

> 6 employees by salary

**▶️ Example**

```sql
SELECT name, salary, ROUND(PERCENT_RANK() OVER (ORDER BY salary),2) AS pct_rank FROM emp ORDER BY salary;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+-------+----------+----------+
| name  | salary   | pct_rank |
+-------+----------+----------+
| Frank | 45000.25 |        0 |
| Eve   | 50000.00 |      0.2 |
| Carol | 60000.75 |      0.4 |
| David | 60000.75 |      0.4 |
| Bob   | 75000.00 |      0.8 |
| Alice | 90000.50 |        1 |
+-------+----------+----------+
```


<a id="t373"></a>
### 373. RANK()

**Group:** MySQL Functions › MySQL Window Functions › Window functions

**📖 Description**

- Ranks rows within a partition; ties share a rank and the NEXT rank is skipped (1,1,3).
- Requires ORDER BY in the OVER clause.
- Compare with DENSE_RANK which does not skip.
- Assigns ranks with GAPS after ties: 1, 2, 2, 4.
- Requires OVER (ORDER BY …); PARTITION BY ranks within groups.
- Use DENSE_RANK() if gaps are unwanted.
- Interview point: RANK vs DENSE_RANK vs ROW_NUMBER.

**🧩 Syntax**

```sql
RANK() OVER ([PARTITION BY ...] ORDER BY ...)
```

**📥 Existing Output – Before**

> Salaries with a tie (Carol & David 60000.75)

**▶️ Example**

```sql
SELECT name, salary, RANK() OVER (ORDER BY salary DESC) AS rnk FROM emp ORDER BY salary DESC;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+-------+----------+-----+
| name  | salary   | rnk |
+-------+----------+-----+
| Alice | 90000.50 |   1 |
| Bob   | 75000.00 |   2 |
| Carol | 60000.75 |   3 |
| David | 60000.75 |   3 |
| Eve   | 50000.00 |   5 |
| Frank | 45000.25 |   6 |
+-------+----------+-----+
```


<a id="t374"></a>
### 374. ROW_NUMBER()

**Group:** MySQL Functions › MySQL Window Functions › Window functions

**📖 Description**

- Assigns a unique sequential number to each row within its partition, based on ORDER BY.
- Ties get different numbers (arbitrary order unless tie-breaker added).
- Used for de-duplication, top-N per group, and pagination.
- Assigns a unique sequential number to each row in the partition, 1, 2, 3 …
- Ties are numbered arbitrarily unless ORDER BY has a tiebreaker.
- Typical uses: pagination, de-duplication (keep row_number = 1), top-N per group.
- Requires OVER (…); ORDER BY inside OVER is advisable.

**🧩 Syntax**

```sql
ROW_NUMBER() OVER ([PARTITION BY ...] ORDER BY ...)
```

**📥 Existing Output – Before**

> emp: two HR employees earn the same 60000.75

**▶️ Example**

```sql
SELECT name, dept, salary, ROW_NUMBER() OVER (PARTITION BY dept ORDER BY salary DESC) AS rn FROM emp ORDER BY dept, rn;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+-------+-------+----------+----+
| name  | dept  | salary   | rn |
+-------+-------+----------+----+
| Carol | HR    | 60000.75 |  1 |
| David | HR    | 60000.75 |  2 |
| Alice | IT    | 90000.50 |  1 |
| Bob   | IT    | 75000.00 |  2 |
| Eve   | Sales | 50000.00 |  1 |
| Frank | Sales | 45000.25 |  2 |
+-------+-------+----------+----+
```


#### MySQL Math Functions › Math functions


<a id="t375"></a>
### 375. ABS()

**Group:** MySQL Functions › MySQL Math Functions › Math functions

**📖 Description**

- Returns the absolute (non-negative) value of a number.
- Negative values lose their sign, positives and zero are unchanged.
- Very common for distance/difference calculations, e.g. gap between two prices.
- Returns the absolute value; NULL in, NULL out.
- The return type matches the argument (integer stays integer).
- ABS of the most negative BIGINT overflows and raises an error.
- Typical use: size of a difference regardless of direction: ABS(a − b).

**🧩 Syntax**

```sql
ABS(number)
```

**📥 Existing Output – Before**

> Input values: -15.7 , 15.7 , 0

**▶️ Example**

```sql
SELECT ABS(-15.7) AS neg, ABS(15.7) AS pos, ABS(0) AS zero;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+------+------+------+
| neg  | pos  | zero |
+------+------+------+
| 15.7 | 15.7 |    0 |
+------+------+------+
```


<a id="t376"></a>
### 376. CEIL()

**Group:** MySQL Functions › MySQL Math Functions › Math functions

**📖 Description**

- Rounds a number UP to the nearest integer that is greater than or equal to it.
- Negative numbers move toward zero (CEIL(-1.5) = -1).
- Typical use: pagination – total pages = CEIL(total_rows / page_size).
- Rounds up to the smallest integer ≥ the argument; CEILING() is a synonym.
- Negative values round toward zero: CEIL(-1.5) = -1.
- For exact numerics the result is integer-valued DECIMAL/BIGINT.
- Typical use: pagination – CEIL(total / page_size).

**🧩 Syntax**

```sql
CEIL(number)
```

**📥 Existing Output – Before**

> Input: 4.2 , 4.0 , -4.2 ; 95 rows with 10 per page

**▶️ Example**

```sql
SELECT CEIL(4.2) a, CEIL(4.0) b, CEIL(-4.2) c, CEIL(95/10) AS total_pages;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+---+---+----+-------------+
| a | b | c  | total_pages |
+---+---+----+-------------+
| 5 | 4 | -4 |          10 |
+---+---+----+-------------+
```


<a id="t377"></a>
### 377. FLOOR()

**Group:** MySQL Functions › MySQL Math Functions › Math functions

**📖 Description**

- Rounds a number DOWN to the nearest integer less than or equal to it.
- Negative numbers move away from zero (FLOOR(-1.5) = -2).
- Handy for bucketing, e.g. grouping salaries into 10K bands.
- Rounds down to the largest integer ≤ the argument.
- Negative values move away from zero: FLOOR(-1.5) = -2.
- Different from TRUNCATE(x,0), which just cuts the decimals.
- Typical use: bucketing: FLOOR(x / 10) \* 10.

**🧩 Syntax**

```sql
FLOOR(number)
```

**📥 Existing Output – Before**

> Input: 4.9 , -4.1 ; salary 75000 into bands

**▶️ Example**

```sql
SELECT FLOOR(4.9) a, FLOOR(-4.1) b, FLOOR(75000/10000)*10000 AS salary_band;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+---+----+-------------+
| a | b  | salary_band |
+---+----+-------------+
| 4 | -5 |       70000 |
+---+----+-------------+
```


<a id="t378"></a>
### 378. MOD()

**Group:** MySQL Functions › MySQL Math Functions › Math functions

**📖 Description**

- Returns the remainder of a division (modulo).
- Equivalent to the % operator and to N MOD M; MOD(x,0) returns NULL.
- Classic interview use: odd/even checks and round-robin distribution.
- MOD(n, m) is the remainder of n / m; the operators % and MOD are equivalent.
- MOD(x, 0) returns NULL (and a warning in strict mode with ERROR_FOR_DIVISION_BY_ZERO).
- The sign of the result follows the dividend: MOD(-7, 3) = -1.
- Also works on decimals: MOD(5.5, 2) = 1.5.

**🧩 Syntax**

```sql
MOD(n, m)   |   n % m   |   n MOD m
```

**📥 Existing Output – Before**

> emp ids 1..6 — pick only even ids

**▶️ Example**

```sql
SELECT id, name, MOD(id,2) AS rem FROM emp WHERE MOD(id,2)=0;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+----+-------+------+
| id | name  | rem  |
+----+-------+------+
|  2 | Bob   |    0 |
|  4 | David |    0 |
|  6 | Frank |    0 |
+----+-------+------+
```


<a id="t379"></a>
### 379. ROUND()

**Group:** MySQL Functions › MySQL Math Functions › Math functions

**📖 Description**

- Rounds a number to D decimal places (default 0).
- A negative D rounds digits to the LEFT of the decimal point (ROUND(1234,-2) = 1200).
- For exact numeric (DECIMAL) values it rounds half away from zero; for DOUBLE it follows the C library.
- ROUND(x [, d]) rounds to d decimals; a negative d rounds to tens, hundreds … (ROUND(1234, -2) = 1200).
- Exact values (DECIMAL/integer) round half away from zero; approximate values (FLOAT/DOUBLE) use the C library rule, often half to even.
- d defaults to 0.
- TRUNCATE() cuts instead of rounding.

**🧩 Syntax**

```sql
ROUND(x)   |   ROUND(x, d)
```

**📥 Existing Output – Before**

> Input: 1234.5678 ; salary 90000.50

**▶️ Example**

```sql
SELECT ROUND(1234.5678) a, ROUND(1234.5678,2) b, ROUND(1234.5678,-2) c, ROUND(2.5) d, ROUND(-2.5) e;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+------+---------+------+---+----+
| a    | b       | c    | d | e  |
+------+---------+------+---+----+
| 1235 | 1234.57 | 1200 | 3 | -3 |
+------+---------+------+---+----+
```


<a id="t380"></a>
### 380. TRUNCATE()

**Group:** MySQL Functions › MySQL Math Functions › Math functions

**📖 Description**

- Cuts a number to D decimal places WITHOUT rounding.
- Negative D zeroes digits left of the decimal point.
- Contrast: ROUND(1.999,2)=2.00 but TRUNCATE(1.999,2)=1.99.
- TRUNCATE(x, d) cuts to d decimals without rounding; a negative d zeroes digits to the left.
- Both arguments are required.
- TRUNCATE(-1.99, 1) = -1.9 (toward zero).
- Different from the TRUNCATE TABLE statement.

**🧩 Syntax**

```sql
TRUNCATE(x, d)
```

**📥 Existing Output – Before**

> Input: 1.999 ; 1234.5678

**▶️ Example**

```sql
SELECT TRUNCATE(1.999,2) AS trunc, ROUND(1.999,2) AS rnd, TRUNCATE(1234.5678,-2) AS neg_d;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+-------+------+-------+
| trunc | rnd  | neg_d |
+-------+------+-------+
|  1.99 | 2.00 |  1200 |
+-------+------+-------+
```


<a id="t381"></a>
### 381. ACOS()

**Group:** MySQL Functions › MySQL Math Functions › Math functions

**📖 Description**

- Returns the arc cosine (inverse cosine) of a number, result in radians.
- The argument must be between -1 and 1, otherwise NULL is returned.
- Used in geometry/geo-distance formulas such as the spherical law of cosines.
- Returns the arc cosine in radians; the argument must be between -1 and 1 or NULL is returned.
- The result lies between 0 and π.
- NULL in, NULL out.
- Inverse of COS(); used in great-circle distance formulas.

**🧩 Syntax**

```sql
ACOS(x)
```

**📥 Existing Output – Before**

> Input: x = 0.5 and x = 2 (out of range)

**▶️ Example**

```sql
SELECT ACOS(0.5) AS acos_half, ACOS(1) AS acos_one, ACOS(2) AS out_of_range;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+--------------------+----------+--------------+
| acos_half          | acos_one | out_of_range |
+--------------------+----------+--------------+
| 1.0471975511965979 |        0 |         NULL |
+--------------------+----------+--------------+
```


<a id="t382"></a>
### 382. ASIN()

**Group:** MySQL Functions › MySQL Math Functions › Math functions

**📖 Description**

- Returns the arc sine (inverse sine) of a number in radians.
- Valid input range is -1 to 1; anything else yields NULL.
- Companion of SIN(): ASIN(SIN(x)) = x for x in [-π/2, π/2].
- Returns the arc sine in radians; arguments outside -1…1 give NULL.
- The result lies between −π/2 and π/2.
- NULL in, NULL out.
- Inverse of SIN().

**🧩 Syntax**

```sql
ASIN(x)
```

**📥 Existing Output – Before**

> Input: x = 1, x = 0.5

**▶️ Example**

```sql
SELECT ASIN(1) AS asin_one, ASIN(0.5) AS asin_half, DEGREES(ASIN(1)) AS in_degrees;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+--------------------+--------------------+------------+
| asin_one           | asin_half          | in_degrees |
+--------------------+--------------------+------------+
| 1.5707963267948966 | 0.5235987755982989 |         90 |
+--------------------+--------------------+------------+
```


<a id="t383"></a>
### 383. ATAN()

**Group:** MySQL Functions › MySQL Math Functions › Math functions

**📖 Description**

- Returns the arc tangent (inverse tangent) of a number in radians.
- Accepts any numeric value, output lies between -π/2 and π/2.
- With two arguments it behaves like ATAN2(y,x).
- Returns the arc tangent in radians for any number; ATAN(y, x) with two arguments behaves like ATAN2.
- The one-argument result lies between −π/2 and π/2.
- NULL in, NULL out.
- Inverse of TAN().

**🧩 Syntax**

```sql
ATAN(x)  |  ATAN(y, x)
```

**📥 Existing Output – Before**

> Input: x = 1

**▶️ Example**

```sql
SELECT ATAN(1) AS atan_one, DEGREES(ATAN(1)) AS degrees_45;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+--------------------+------------+
| atan_one           | degrees_45 |
+--------------------+------------+
| 0.7853981633974483 |         45 |
+--------------------+------------+
```


<a id="t384"></a>
### 384. ATAN2()

**Group:** MySQL Functions › MySQL Math Functions › Math functions

**📖 Description**

- Returns the arc tangent of y/x using the signs of both arguments to pick the correct quadrant.
- Result is in radians between -π and π.
- Preferred over ATAN(y/x) because it handles x = 0 and negative x safely.
- ATAN2(y, x) returns the angle in radians of the point (x, y), using both signs to find the quadrant.
- The result lies between −π and π.
- ATAN(y, x) is a synonym in MySQL.
- Handles x = 0, where ATAN(y/x) would fail.

**🧩 Syntax**

```sql
ATAN2(y, x)
```

**📥 Existing Output – Before**

> Point (x=-1, y=1) – which angle from the origin?

**▶️ Example**

```sql
SELECT ATAN2(1,-1) AS rad, DEGREES(ATAN2(1,-1)) AS deg, ATAN(1/-1) AS atan_wrong_quadrant;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+-------------------+------+---------------------+
| rad               | deg  | atan_wrong_quadrant |
+-------------------+------+---------------------+
| 2.356194490192345 |  135 | -0.7853981633974483 |
+-------------------+------+---------------------+
```


<a id="t385"></a>
### 385. CONV()

**Group:** MySQL Functions › MySQL Math Functions › Math functions

**📖 Description**

- Converts a number between numeric bases (2 to 36).
- Input may be a string; the result is a string.
- Handy for hex/binary/octal conversions.
- CONV(n, from_base, to_base) converts a number between bases 2–36 and returns it as a STRING.
- Negative to_base treats the number as signed.
- Invalid digits for the base give 0 or NULL.
- Typical use: HEX/binary conversions: CONV('ff', 16, 2) = '11111111'.

**🧩 Syntax**

```sql
CONV(n, from_base, to_base)
```

**📥 Existing Output – Before**

> Hex 'FF', binary '1010', decimal 255

**▶️ Example**

```sql
SELECT CONV('FF',16,10) AS hex_to_dec, CONV('1010',2,10) AS bin_to_dec, CONV(255,10,16) AS dec_to_hex, CONV(255,10,8) AS dec_to_oct;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+------------+------------+------------+------------+
| hex_to_dec | bin_to_dec | dec_to_hex | dec_to_oct |
+------------+------------+------------+------------+
| 255        | 10         | FF         | 377        |
+------------+------------+------------+------------+
```


<a id="t386"></a>
### 386. COS()

**Group:** MySQL Functions › MySQL Math Functions › Math functions

**📖 Description**

- Returns the cosine of an angle supplied in radians.
- Use RADIANS() first if your angle is in degrees.
- Result is always between -1 and 1.
- Returns the cosine of an angle in RADIANS.
- The result is between −1 and 1.
- Convert degrees with RADIANS().
- Inverse: ACOS().

**🧩 Syntax**

```sql
COS(x)
```

**📥 Existing Output – Before**

> Input: 0 rad, π rad, 60 degrees

**▶️ Example**

```sql
SELECT COS(0) AS c0, COS(PI()) AS c_pi, ROUND(COS(RADIANS(60)),4) AS c60deg;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+------+------+--------+
| c0   | c_pi | c60deg |
+------+------+--------+
|    1 |   -1 |    0.5 |
+------+------+--------+
```


<a id="t387"></a>
### 387. COT()

**Group:** MySQL Functions › MySQL Math Functions › Math functions

**📖 Description**

- Returns the cotangent of a number in radians (= 1 / TAN(x)).
- COT(0) raises an out-of-range error because tangent is zero.
- Rare in business SQL but appears in math-heavy interview questions.
- Returns the cotangent (1 / TAN(x)) of an angle in radians.
- COT(0) raises an out-of-range error.
- NULL in, NULL out.
- Rarely used outside math-heavy queries.

**🧩 Syntax**

```sql
COT(x)
```

**📥 Existing Output – Before**

> Input: x = 1 (radians)

**▶️ Example**

```sql
SELECT COT(1) AS cot_one, 1/TAN(1) AS same_by_formula;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+--------------------+--------------------+
| cot_one            | same_by_formula    |
+--------------------+--------------------+
| 0.6420926159343306 | 0.6420926159343306 |
+--------------------+--------------------+
```


<a id="t388"></a>
### 388. CRC32()

**Group:** MySQL Functions › MySQL Math Functions › Math functions

**📖 Description**

- Computes a 32-bit cyclic redundancy check value for a string.
- Returns an unsigned integer – good for quick checksums or bucket hashing.
- Not suitable for security.
- Computes a 32-bit cyclic redundancy check of a string; the result is an unsigned integer.
- The same input always gives the same value, so it is useful for quick checksums and bucketing, but not for security.
- The result is NULL for NULL input.
- Related: MD5(), SHA2() for cryptographic hashes.

**🧩 Syntax**

```sql
CRC32(expr)
```

**📥 Existing Output – Before**

> Input: 'MySQL'

**▶️ Example**

```sql
SELECT CRC32('MySQL') AS crc, CRC32('MySQL') % 10 AS bucket;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+------------+--------+
| crc        | bucket |
+------------+--------+
| 3259397556 |      6 |
+------------+--------+
```


<a id="t389"></a>
### 389. DEGREES()

**Group:** MySQL Functions › MySQL Math Functions › Math functions

**📖 Description**

- Converts an angle measured in radians to degrees.
- Formula: degrees = radians × 180 / π.
- Inverse of RADIANS().
- Converts radians to degrees: radians × 180 / π.
- DEGREES(PI()) = 180.
- NULL in, NULL out.
- Inverse: RADIANS().

**🧩 Syntax**

```sql
DEGREES(radians)
```

**📥 Existing Output – Before**

> Input: π and π/2 radians

**▶️ Example**

```sql
SELECT DEGREES(PI()) AS d180, DEGREES(PI()/2) AS d90;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+------+------+
| d180 | d90  |
+------+------+
|  180 |   90 |
+------+------+
```


<a id="t390"></a>
### 390. EXP()

**Group:** MySQL Functions › MySQL Math Functions › Math functions

**📖 Description**

- Returns e (2.71828...) raised to the power of the argument.
- EXP(0) = 1; very large arguments overflow with an out-of-range error.
- Inverse of LN().
- Returns e (2.718281828…) raised to the given power.
- A very large argument overflows with an out-of-range error.
- EXP(0) = 1.
- Inverse: LN(); used in growth and decay formulas.

**🧩 Syntax**

```sql
EXP(x)
```

**📥 Existing Output – Before**

> Input: x = 0, 1, 2

**▶️ Example**

```sql
SELECT EXP(0) AS e0, EXP(1) AS e1, EXP(2) AS e2, LN(EXP(2)) AS back_to_2;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+------+-------------------+------------------+-----------+
| e0   | e1                | e2               | back_to_2 |
+------+-------------------+------------------+-----------+
|    1 | 2.718281828459045 | 7.38905609893065 |         2 |
+------+-------------------+------------------+-----------+
```


<a id="t391"></a>
### 391. LN()

**Group:** MySQL Functions › MySQL Math Functions › Math functions

**📖 Description**

- Returns the natural logarithm (base e) of a positive number.
- Zero or negative inputs return NULL (with a warning).
- Used for growth-rate and compound-interest calculations.
- Natural logarithm (base e); the argument must be &gt; 0, otherwise NULL with a warning.
- LN(1) = 0; LN(EXP(x)) = x.
- Same as LOG(x) with one argument.
- Related: LOG10(), LOG2().

**🧩 Syntax**

```sql
LN(x)
```

**📥 Existing Output – Before**

> Input: e (2.718..), 1, 0

**▶️ Example**

```sql
SELECT LN(EXP(1)) AS ln_e, LN(1) AS ln_one, LN(0) AS ln_zero;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+------+--------+---------+
| ln_e | ln_one | ln_zero |
+------+--------+---------+
|    1 |      0 |    NULL |
+------+--------+---------+
```


<a id="t392"></a>
### 392. LOG()

**Group:** MySQL Functions › MySQL Math Functions › Math functions

**📖 Description**

- With one argument returns the natural log; with two arguments LOG(b, x) returns log of x to base b.
- Invalid inputs (x &lt;= 0) return NULL.
- LOG(x) is equivalent to LN(x).
- LOG(x) is the natural logarithm; LOG(b, x) is the logarithm of x to base b.
- The argument must be &gt; 0 (and b &gt; 1) or NULL is returned.
- LOG(x) equals LN(x).
- Floating-point results may show tiny errors (e.g. 2.9999999999999996).

**🧩 Syntax**

```sql
LOG(x)  |  LOG(base, x)
```

**📥 Existing Output – Before**

> Input: LOG(8) , LOG(2,8) , LOG(10,100)

**▶️ Example**

```sql
SELECT LOG(EXP(1)) AS natural_log, LOG(2,8) AS log2_of_8, LOG(10,100) AS log10_of_100;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+-------------+-----------+--------------+
| natural_log | log2_of_8 | log10_of_100 |
+-------------+-----------+--------------+
|           1 |         3 |            2 |
+-------------+-----------+--------------+
```


<a id="t393"></a>
### 393. LOG10()

**Group:** MySQL Functions › MySQL Math Functions › Math functions

**📖 Description**

- Returns the base-10 logarithm of a number.
- Tells you how many digits a number has (approximately): FLOOR(LOG10(n))+1.
- Returns NULL for zero or negative arguments.
- Base-10 logarithm; argument must be &gt; 0 or NULL.
- FLOOR(LOG10(n)) + 1 gives the number of digits of a positive integer.
- LOG10(1000) = 3.
- Related: LOG2(), LN().

**🧩 Syntax**

```sql
LOG10(x)
```

**📥 Existing Output – Before**

> Input: 1000, 12345

**▶️ Example**

```sql
SELECT LOG10(1000) AS l1, FLOOR(LOG10(12345))+1 AS digit_count;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+------+-------------+
| l1   | digit_count |
+------+-------------+
|    3 |           5 |
+------+-------------+
```


<a id="t394"></a>
### 394. LOG2()

**Group:** MySQL Functions › MySQL Math Functions › Math functions

**📖 Description**

- Returns the base-2 logarithm of a number.
- Useful for computing how many bits are needed to store a value.
- Returns NULL when the argument is zero or negative.
- Base-2 logarithm; argument must be &gt; 0 or NULL.
- CEIL(LOG2(n)) gives the number of bits needed to store n values.
- LOG2(1024) = 10.
- Related: LOG10(), LN().

**🧩 Syntax**

```sql
LOG2(x)
```

**📥 Existing Output – Before**

> Input: 8, 1024, 1000

**▶️ Example**

```sql
SELECT LOG2(8) AS l8, LOG2(1024) AS l1024, CEIL(LOG2(1000)) AS bits_needed;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+------+-------+-------------+
| l8   | l1024 | bits_needed |
+------+-------+-------------+
|    3 |    10 |          10 |
+------+-------+-------------+
```


<a id="t395"></a>
### 395. PI()

**Group:** MySQL Functions › MySQL Math Functions › Math functions

**📖 Description**

- Returns the value of π (3.141592653589793...).
- Displays 6 decimals by default but full double precision is used internally.
- Used for circle area/circumference computations.
- Returns π with a display precision of 6 decimals (3.141593) but full double precision internally.
- Takes no arguments.
- Use it with RADIANS/DEGREES and circle formulas: area = PI() \* r².
- Multiply before rounding to avoid precision loss.

**🧩 Syntax**

```sql
PI()
```

**📥 Existing Output – Before**

> Radius r = 5 → area = π r²

**▶️ Example**

```sql
SELECT PI() AS pi, ROUND(PI()*POW(5,2),2) AS circle_area_r5;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+----------+----------------+
| pi       | circle_area_r5 |
+----------+----------------+
| 3.141593 |          78.54 |
+----------+----------------+
```


<a id="t396"></a>
### 396. POW()

**Group:** MySQL Functions › MySQL Math Functions › Math functions

**📖 Description**

- Raises a number to a power: POW(x, y) = x^y.
- Accepts fractional and negative exponents (POW(9,0.5) is a square root).
- POWER() is an exact alias.
- POW(x, y) returns x raised to the power y; POWER() is a synonym.
- Negative and fractional exponents are allowed: POW(9, 0.5) = 3.
- The result is DOUBLE; very large results overflow with an error.
- Related: SQRT(), EXP().

**🧩 Syntax**

```sql
POW(x, y)
```

**📥 Existing Output – Before**

> Input: 2^10, 9^0.5, 10^-2

**▶️ Example**

```sql
SELECT POW(2,10) AS p1, POW(9,0.5) AS p2, POW(10,-2) AS p3;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+------+------+------+
| p1   | p2   | p3   |
+------+------+------+
| 1024 |    3 | 0.01 |
+------+------+------+
```


<a id="t397"></a>
### 397. POWER()

**Group:** MySQL Functions › MySQL Math Functions › Math functions

**📖 Description**

- POWER() is a synonym of POW().
- Both return x raised to the power y as a DOUBLE.
- Choose POWER for ANSI-compatible code that must also run on other databases.
- POWER() is a synonym of POW(): x raised to the power y.
- Same rules: DOUBLE result, errors on overflow.
- POWER(x, 0.5) equals SQRT(x) for x ≥ 0.
- NULL in, NULL out.

**🧩 Syntax**

```sql
POWER(x, y)
```

**📥 Existing Output – Before**

> Compound interest: 1000 at 5% for 3 years

**▶️ Example**

```sql
SELECT POWER(2,8) AS two_pow_8, ROUND(1000*POWER(1.05,3),2) AS amount_after_3y;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+-----------+-----------------+
| two_pow_8 | amount_after_3y |
+-----------+-----------------+
|       256 |         1157.63 |
+-----------+-----------------+
```


<a id="t398"></a>
### 398. RADIANS()

**Group:** MySQL Functions › MySQL Math Functions › Math functions

**📖 Description**

- Converts degrees to radians (radians = degrees × π / 180).
- Trigonometric functions in MySQL (SIN, COS, TAN) expect radians.
- Inverse of DEGREES().
- Converts degrees to radians: degrees × π / 180.
- The trig functions in MySQL expect radians.
- RADIANS(180) = PI().
- Inverse: DEGREES().

**🧩 Syntax**

```sql
RADIANS(degrees)
```

**📥 Existing Output – Before**

> Input: 180° and 90°

**▶️ Example**

```sql
SELECT RADIANS(180) AS r180, RADIANS(90) AS r90;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+-------------------+--------------------+
| r180              | r90                |
+-------------------+--------------------+
| 3.141592653589793 | 1.5707963267948966 |
+-------------------+--------------------+
```


<a id="t399"></a>
### 399. RAND()

**Group:** MySQL Functions › MySQL Math Functions › Math functions

**📖 Description**

- Returns a random floating value v with 0 &lt;= v &lt; 1.
- RAND(seed) with a constant seed produces a repeatable sequence – great for tests.
- Use ORDER BY RAND() LIMIT n to fetch random rows (slow on large tables).
- Returns a random DOUBLE v with 0 ≤ v &lt; 1.
- RAND(seed) with a constant seed returns a repeatable sequence.
- ORDER BY RAND() LIMIT n returns random rows but sorts the whole table, so it is slow on big tables.
- Random integer in [a, b]: FLOOR(a + RAND() \* (b − a + 1)).

**🧩 Syntax**

```sql
RAND()   |   RAND(seed)
```

**📥 Existing Output – Before**

> emp table – need 2 random employees; also a random int 1-100

**▶️ Example**

```sql
SELECT RAND(42) AS seeded, FLOOR(1+RAND(7)*100) AS int_1_to_100;
SELECT id,name FROM emp ORDER BY RAND(1) LIMIT 2;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+--------------------+--------------+
| seeded             | int_1_to_100 |
+--------------------+--------------+
| 0.6629110161800972 |           91 |
+--------------------+--------------+
+----+-------+
| id | name  |
+----+-------+
|  5 | Eve   |
|  4 | David |
+----+-------+
```

*🔁 Non-deterministic – the value you see will differ on every run.*

> 📝 **Note:** RAND() without a seed differs on every run; seeds are used here so the output is reproducible.


<a id="t400"></a>
### 400. SIGN()

**Group:** MySQL Functions › MySQL Math Functions › Math functions

**📖 Description**

- Returns -1, 0 or 1 depending on whether a number is negative, zero or positive.
- NULL input gives NULL.
- Useful to classify profit/loss or direction of change without CASE.
- Returns −1, 0 or 1 for negative, zero or positive numbers.
- NULL in, NULL out.
- Handy for classifying profit/loss without CASE.
- The return type is an integer.

**🧩 Syntax**

```sql
SIGN(x)
```

**📥 Existing Output – Before**

> Input: -25, 0, 99

**▶️ Example**

```sql
SELECT SIGN(-25) AS neg, SIGN(0) AS zero, SIGN(99) AS pos;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+-----+------+-----+
| neg | zero | pos |
+-----+------+-----+
|  -1 |    0 |   1 |
+-----+------+-----+
```


<a id="t401"></a>
### 401. SIN()

**Group:** MySQL Functions › MySQL Math Functions › Math functions

**📖 Description**

- Returns the sine of an angle supplied in radians.
- SIN(PI()/2) = 1; floating-point rounding means SIN(PI()) is ~1.2e-16, not exactly 0.
- Combine with RADIANS() to work in degrees.
- Returns the sine of an angle in RADIANS.
- The result is between −1 and 1.
- SIN(PI()) is about 1.2e-16, not exactly 0, because of floating point.
- Inverse: ASIN().

**🧩 Syntax**

```sql
SIN(x)
```

**📥 Existing Output – Before**

> Input: 0, π/2 rad, 30 degrees

**▶️ Example**

```sql
SELECT SIN(0) AS s0, SIN(PI()/2) AS s90, ROUND(SIN(RADIANS(30)),4) AS s30deg;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+------+------+--------+
| s0   | s90  | s30deg |
+------+------+--------+
|    0 |    1 |    0.5 |
+------+------+--------+
```


<a id="t402"></a>
### 402. SQRT()

**Group:** MySQL Functions › MySQL Math Functions › Math functions

**📖 Description**

- Returns the square root of a non-negative number.
- Negative input returns NULL (with a warning).
- Equivalent to POW(x, 0.5).
- Returns the square root of a non-negative number.
- A negative argument returns NULL.
- The result is DOUBLE.
- Related: POW(x, 0.5).

**🧩 Syntax**

```sql
SQRT(x)
```

**📥 Existing Output – Before**

> Input: 144, 2, -4

**▶️ Example**

```sql
SELECT SQRT(144) AS a, SQRT(2) AS b, SQRT(-4) AS c;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+------+--------------------+------+
| a    | b                  | c    |
+------+--------------------+------+
|   12 | 1.4142135623730951 | NULL |
+------+--------------------+------+
```


<a id="t403"></a>
### 403. TAN()

**Group:** MySQL Functions › MySQL Math Functions › Math functions

**📖 Description**

- Returns the tangent of an angle supplied in radians.
- TAN(PI()/4) is ≈ 1; it tends to infinity near π/2.
- Use RADIANS() when starting from degrees.
- Returns the tangent of an angle in RADIANS.
- TAN(PI()/2) is a huge number rather than infinity because of floating point.
- NULL in, NULL out.
- Inverse: ATAN(); related COT().

**🧩 Syntax**

```sql
TAN(x)
```

**📥 Existing Output – Before**

> Input: 0, 45 degrees

**▶️ Example**

```sql
SELECT TAN(0) AS t0, ROUND(TAN(RADIANS(45)),4) AS t45;
```

**📤 Example Output (real, executed on MySQL 8.0.42)**

```text
+------+------+
| t0   | t45  |
+------+------+
|    0 |    1 |
+------+------+
```


## Top interview gotchas (quick revision)

1. `WHERE` filters rows before grouping, `HAVING` filters groups after; aliases are not visible in `WHERE`.
2. Any comparison with `NULL` is unknown – use `IS NULL`, `<=>`, `COALESCE`; `NOT IN` with a NULL in the list returns nothing.
3. `INNER JOIN` loses unmatched rows; filter the right table of a `LEFT JOIN` in `ON`, not `WHERE`.
4. `DELETE` is transactional and keeps the AUTO_INCREMENT counter; `TRUNCATE` is DDL and resets it; `DROP` removes the table.
5. InnoDB = transactions, row locks, foreign keys, clustered primary key; DDL commits implicitly.
6. A trigger fires per row and not for TRUNCATE or cascaded foreign-key actions.
7. A view stores no data; only MERGE-algorithm, single-table views without aggregates are updatable; `WITH CHECK OPTION` blocks rows leaving the view.
8. Leftmost-prefix rule for composite indexes; functions on an indexed column defeat the index (use a functional index or a range).
9. `mysqldump --single-transaction --source-data=2` + binary logs = point-in-time recovery; test restores.
10. `SET GLOBAL` affects new connections only; `SET PERSIST` survives restarts; static variables need a restart.
11. `RANK` has gaps after ties, `DENSE_RANK` has none, `ROW_NUMBER` never ties.
12. Placeholders / prepared statements, never string concatenation, to stop SQL injection.
