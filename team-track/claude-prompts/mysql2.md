9. Built-in Functions
	String
		CONCAT
		SUBSTRING
		REPLACE
		TRIM
		LOWER
		UPPER
		LENGTH
		LOCATE
		REGEXP

	Numeric
		ROUND
		CEIL
		FLOOR
		ABS
		POWER
		MOD
		RAND

	Date
		NOW
		CURRENT_DATE
		DATEDIFF
		TIMESTAMPDIFF
		DATE_ADD
		DATE_SUB
		LAST_DAY
		EXTRACT

	Conversion
		CAST
		CONVERT
		FORMAT

	Conditional
		CASE
		IF
		IFNULL
		NULLIF
		COALESCE

10. Window Functions
	ROW_NUMBER
	RANK
	DENSE_RANK
	LEAD
	LAG
	NTILE
	FIRST_VALUE
	LAST_VALUE
	OVER()
	PARTITION BY
	Running Total
	Moving Average
	
	Remaining Window Functions
	1. Aggregate Window Functions
		SUM() OVER()
		AVG() OVER()
		COUNT() OVER()
		MIN() OVER()
		MAX() OVER()
	2. Statistical Window Functions (Less Common)
		Ranking / Distribution
			PERCENT_RANK()
			CUME_DIST()
		Percentile Functions (SQL Server / Oracle) Note: These are not available in MySQL as built-in window functions.
			PERCENTILE_CONT()
			PERCENTILE_DISC()

	3. NTH Value Function
		NTH_VALUE()

		Example(s): First highest salary, Second highest salary, Third highest salary within a window

		Supported in MySQL 8+

	4. Window Frame Clauses (Very Important) - Although these are not functions, they are asked frequently in interviews.

		ROWS
		RANGE

		Frame specifications:	UNBOUNDED PRECEDING, UNBOUNDED FOLLOWING, CURRENT ROW, n PRECEDING, n FOLLOWING

11. Subqueries
	Single Row
	Multiple Row
	Correlated
	Nested
	EXISTS
	NOT EXISTS
	Scalar
	Derived Tables

12. Common Table Expressions
	WITH
	Recursive CTE
	Hierarchy Queries
	
13. Views
	Simple View
	Complex View
	Updatable Views
	Materialized View alternatives

14. Indexes
	Primary Index
	Unique Index
	Composite Index
	Clustered Index
	Non-Clustered Index
	Secondary Index
	Invisible Index
	Covering Index
	Full-text Index
	Spatial Index
	Functional Index
	Descending Index
