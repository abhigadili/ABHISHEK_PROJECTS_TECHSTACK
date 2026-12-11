MySQL Basics
	Section 1. Querying data
		SELECT FROM
		SELECT –
	Section 2. Sorting data
		ORDER BY
	Section 3. Filtering data
		WHERE
		SELECT DISTINCT
		AND
		OR
		IN
		NOT IN
		BETWEEN
		LIKE
		LIMIT
		IS NULL
	Section 4. Joining tables #
		Table & Column Aliases –
		Joins  –
		INNER JOIN –
		LEFT JOIN –
		RIGHT JOIN –
		Self-join –
		CROSS JOIN –
	Section 5. Grouping data 
		GROUP BY
		HAVING –
		HAVING COUNT – 
		ROLLUP –
	Section 6. Subqueries #
		Subquery –
		Derived table –
		EXISTS –
	Section 7. Set operators #
		UNION –
		EXCEPT – 
		INTERSECT –
	Section 8. Managing databases #
		Selecting a database – 
		CREATE DATABASE –
		DROP DATABASE –
	Section 9. Working with tables #
		MySQL storage engines–
		CREATE TABLE – 
		MySQL data types –
		AUTO_INCREMENT –
		ALTER TABLE –
		Renaming tables –
		Removing a column from a table –
		Adding a new column to a table –
		DROP TABLE –
		Temporary tables – 
		TRUNCATE TABLE –
		Generated columns –
	Section 10. MySQL constraints #
		Primary key –
		Foreign key –
		Disable foreign key checks –
		NOT NULL–
		UNIQUE constraint –
		CHECK constraint –
		DEFAULT –
	Section 11. MySQL data types #
		BIT –
		INT – 
		BOOLEAN – 
		DECIMAL – 
		CHAR –
		VARCHAR –
		TEXT –
		DATETIME –
		TIMESTAMP –
		DATE –
		TIME –
		BINARY –
		VARBINARY – 
		BLOB –
		ENUM – 
		JSON – 
		MySQL UUID Smackdown: UUID vs. INT for Primary Key – 
	Section 12. Modifying data in MySQL #
		INSERT –
		INSERT Multiple Rows –
		INSERT INTO SELECT –
		INSERT IGNORE  –
		Insert datetime values –
		Insert date values –
		UPDATE –
		UPDATE JOIN – 
		DELETE –
		ON DELETE CASCADE –
		DELETE JOIN –
		REPLACE –
	Section 13. Common Table Expressions #
		Common Table Expression –
		Recursive CTE –
	Section 14. MySQL Locking #
		Table locking –
	Section 15. MySQL globalization #
		Character Set –
		Collation –
	Section 16. User-defined variables #
		Import CSV File Into MySQL Table –
		Export MySQL Table to CSV –
	Section 17. MySQL import & export CSV #
		User-defined Variables –
		SELECT INTO Variable –
	Section 18. Advanced techniques #
		Natural sorting –
		Get Row Count in MySQL –
		Compare Two Tables –
		Find Duplicate Values –
		Delete Duplicate Rows –
		Copy Tables –
		Compare Successive Rows within the same table –
		Select Random Records – 
		Select The nth Highest Record –
		Reset Auto Increment Values –
		MySQL Comments –
		MySQL NULL –
		Map NULL to Meaningful Values –
		Managing Hierarchical Data in MySQL Using the Adjacency List Model –
		MySQL Interval –
		MySQL commands –

MySQL Stored Procedures
	Section 1. Basic MySQL Stored procedures #
		Introduction to MySQL stored Procedures– 
		Changing the default delimiter –
		Creating new stored procedures –
		Removing stored procedures –
		Variables –
		Parameters –
		Altering stored procedure – 
		Listing stored procedures –
	Section 2. Conditional Statements #
		IF statement –
		CASE statement –
	Section 3. Loops #
		LOOP –
		WHILE Loop –
		REPEAT Loop –
		LEAVE statement –
	Section 4. Error Handling #
		Show Warnings –
		Show Errors –
		DECLARE … HANDLER –
		DECLARE … CONDITION –
		SIGNAL –
		RESIGNAL –
	Section 5. Cursors #
		Cursors –
		Prepared Statements –
	Section 6. Stored Functions #
		Creating a stored function –
		Removing a stored function –
		Listing stored functions – 
	Section 7. Stored Program Security #
		Stored object access control –
	Section 8. Transactions #
		Transactions –

MySQL Triggers
	What is Trigger #
	Advantages of triggers #
	Disadvantages of triggers #
	Managing MySQL triggers #
		Create triggers  –
		Drop triggers –
		Create a BEFORE INSERT trigger –
		Create an AFTER INSERT trigger –
		Create a BEFORE UPDATE trigger –
		Create an AFTER UPDATE trigger –
		Create a BEFORE DELETE trigger –
		Create an AFTER DELETE trigger –
		Create multiple triggers for a table that has
		Show triggers –

MySQL Views
	Introduction to MySQL Views #
	Advantages of MySQL Views #
	Managing views in MySQL #
		Create views –
		Understand view processing algorithms – 
		Create updatable views –
		WITH CHECK OPTION –
		LOCAL & CASCADED and WITH CHECK OPTION –
		Show views –
		Show create view –
		Rename views –
		Drop views –
		
MySQL Index
	Section 1. Creating and Managing MySQL indexes #
		Creating indexes  –
		Removing indexes –
		Listing table indexes –
	Section 2. MySQL Index Types #
		Unique indexes –
		Prefix indexes –
		Invisible indexes – 
		Descending indexes –
		Composite indexes –
		Clustered indexes –
		Index cardinality –
		Functional index –
	Section 3. MySQL Index Hints #
		USE INDEX hint –
		FORCE INDEX hint –

MySQL Programming Interfaces #
	PHP MySQL Tutorial
	MySQL Node.js
	MySQL JDBC
	Python MySQL
	DotNet MySQL
	
MySQL Tutorial for Database Administrators # - MySQL Administration
	Section 1. Exploring MySQL Server #
		MySQL Architecture –
		mysqld –
		Start MySQL Server –
		Stop MySQL Server –
		Restart MySQL Server –
		MySQL configuration file –
		MySQL Data Directory –
		Customizing MySQL prompt –
	Section 2. System Variables #
		Global variables –
		Session variables –
		Display MySQL version –
	Section 3. MySQL Storage Engines #
		Storage Engines –
		InnoDB –
		MyISAM –
		MERGE –
		ARCHIVE – 
		BLACKHOLE –
		MEMORY –
		CSV –
	Section 4. InnoDB Storage Engine Configuration #
		InnoDB Architecture –
		innodb_buffer_pool_size –
		innodb_buffer_pool_instances –
		innodb_buffer_pool_chunk_size –
		innodb_flush_method –
		innodb_dedicated_server –
	Section 5. MySQL Server Logs #
		Binary Logs –
		Disable Binary Logs –
		Slow Query Logs –
	Section 6. Authentication & Authorizations #
		Create Users –
		Grant Privileges –
		Revoke Privileges –
		Manage Roles –
		Show Granted Privileges –
		Drop users –
		Change password –
		Show Users –
		Rename users –
		Lock user accounts –
		Unlock user accounts –
		mysql_config_editor  –
	Section 7. Show commands #
		Show Databases –
		Show Tables – 
		Show Columns –
		Show Processlist –
	Section 8. MySQL Backup & Restore #
		MySQL Backup –
		Back up and restore a database – 
		Back up and restore all databases –
		Back up one or more tables –
		Restore from a dump file –
		Perform a Point-in-time Recovery –
	Section 9. Table maintenance 
		Check tables –
		Analyze tables –
		Repair tables –
		Optimize tables –
		mysqlcheck –
	Section 10. Using mysqladmin tool #
		mysqladmin –
		Create a new database –
		Drop a database –
		Change user’s password –
	Section 11. Other MySQL Administration Tasks #
		Execute SQL files –
		Load Timezone Data –
		Kill a process in MySQL –
		MySQL port –

# MySQL Functions

MySQL Aggregate Functions
	Introduction to MySQL aggregate functions #

		--------------------------------------------------------------------------------------------------------------------
		Aggregate function		Description
		--------------------------------------------------------------------------------------------------------------------
		AVG()				Return the summation of all non-NULL values in a set.
		BIT_AND()			Perform a bitwise AND of values in a column of a table.
		BIT_OR()			Perform a bitwise OR of values in a column of a table.
		BIT_XOR()			Perform a bitwise XOR of values in a column of a table.
		COUNT()			Return the number of rows in a group, including rows with NULL values.
		COUNT(DISTINCT)		Count the number of unique values of a column in a table.
		COUNT(IF)			Count the number of values that meet a specified condition.
		GROUP_CONCAT()			Return a concatenated string.
		JSON_ARRAYAGG()		Return the result set as a single JSON array.
		JSON_OBJECTAGG()		Return the result set as a single JSON object.
		MAX()				Return the highest value (maximum) in a set of non-NULL values.
		MIN()				Return the lowest value (minimum) in a set of non-NULL values.
		STDEV()			Return the summation of all non-NULL values in a set.
		STDDEV_POP()			Return the population standard deviation.
		STDDEV_SAMP()			Return the sample standard deviation.
		SUM()				Return the summation of all non-NULL values a set.
		SUM(IF)			Perform conditional summation using the SUM and IF functions.
		VAR_POP()			Return the summation of all non-NULL values in a set.
		VAR_SAMP()			Return the sample variance of values in a column of a table.
		VARIANCE()			Return the population standard variance of all non-NULL values in a set.
		--------------------------------------------------------------------------------------------------------------------
	
MySQL Comparison Functions
		COALESCE 		– Return the first non-NULL arguments, which is very handy for substitution ofNULL.
		GREATEST & LEAST 	– Take n arguments and return the greatest and least values of the narguments respectively.
		ISNULL 		– Return 1 if the argument is NULL, otherwise, return zero.
		
MySQL Control Flow Functions and Expressions
		CASE 			– Return the corresponding result in THEN branch if the condition in the WHEN branch is satisfied, otherwise, return the result in the ELSE branch.
		IF 			– Return a value based on a given condition.
		IFNULL			– Return the first argument if it is not NULL , otherwise returns the second argument.
		NULLIF			– Return NULL if the first argument is equal to the second argument, otherwise, returns the first argument.
		
MySQL Date Functions
	Section 1. Getting the current Date & Time #
		CURDATE() 		– Return the current date. ( synonyms: CURRENT_DATE() & CURRENT_DATE).
		CURRENT_TIME 		– Return the current time ( synonyms: CURRENT_TIME() & CURTIME() ).
		NOW() 			– Return the current date and time ( synonyms: CURRENT_TIMESTAMP(), CURRENT_TIMESTAMP, LOCALTIME(), LOCALTIMESTAMP()).
		SYSDATE() 		– Return the time at which it executes.
		UTC_TIMESTAMP() 	– Return the current UTC date and time.
		UTC_DATE() 		– Return the current UTC date.
		UTC_TIME() 		– Return the current UTC time.
	Section 2. Calculating Date and Time #
		ADDTIME() 		– Add a time interval to a time value or datetime value.
		DATE_ADD() 		– Add a time value to a date (synonyms: ADDDATE()).
		DATE_SUB() 		– Subtract a time value (interval) from a date.
		DATEDIFF() 		– Return the difference in days of two date values.
		TIMEDIFF() 		– Return the difference of two time values.
		TIMESTAMPADD() 	– Add or subtract an interval from a timestamp or date.
		TIMESTAMPDIFF() 	– Return the difference between two timestamp values.
		TIME_TO_SEC()		– Return the number of seconds from a time argument.
		TO_DAYS() 		– Return a day number (the number of days since year 0) from a given date.
	Section 3. Converting Functions #
		CONVERT_TZ() 		– Convert a datetime value from one time zone to another.
		FROM_DAYS() 		– Convert a numeric day count into a date.
		STR_TO_DATE() 		– Convert a string to date.
		FROM_UNIXTIME() 	– Convert UNIX timestamps into a readable date and time format.
		UNIX_TIMESTAMP() 	– Convert a datetime to a UNIX timestamp.
	Section 4. Formatting Date & Time functions #
		DATE_FORMAT() 		– Return a string representation of a date based on a format.
		TIME_FORMAT() 		– Return a string representation of a time based on a format.
		GET_FORMAT() 		– Return a format string for a date, time, datetime, or timestamp.
	Section 5. Extracting Date & Time Functions #
		DATE() 		– Extract the date component from a date.
		EXTRACT() 		– Extract a component of a date.
		YEAR() 		– Return the year component of a date.
		YEARWEEK() 		– Return the year and week for a date.
		QUARTER() 		– Return the quarter of the year for a date.
		MONTH() 		– Return the month component of a date.
		WEEK() 		– Return the week component of a date.
		WEEKDAY() 		– Return the weekday index of a date.
		WEEKOFYEAR() 		– Return the calendar week of the date (1-53) – equivalent to WEEK(date, 3).
		DAY() 			– Return the day of the month for a specific date (1-31). DAYOFMONTH is the synonym for DAY.
		DAYOFYEAR() 		– Return the day of the year (1-366).
		DAYOFWEEK() 		– Return the day of the week (1-7).
		HOUR() 		– Return the hour for a time.
		MINUTE() 		– Return the minute for a time.
		SECOND() 		– Return the second for a time.
		LAST_DAY() 		– Return an integer that represents the last day of the month for a specific date.
	Section 6. Getting Month & Day Names # 
		DAYNAME() 		– Return the name of the day for a specific date.
		MONTHNAME() 		– Return the name of the month for a specific date.
	Section 7. Creating Date & Time Functions # 
		MAKEDATE() 		– create a date based on a given year and the number of days.
		MAKETIME() 		– create a time based on hour, minute, and second.
	Section 8. Handling Period Functions # 
		PERIOD_ADD() 		– add a number of months to a period in the format YYMM or YYMMMM.
		PERIOD_DIFF() 		– calculate the difference in months of two periods represented in the format YYMM or YYYYMM.

MySQL String Functions
	Concatenation Functions # 
		CONCAT()		– Combines two or more strings into a single string.
		CONCAT_WS()		– Combines multiple strings into a single string with a specified separator.
	Substring Functions  # 
		SUBSTRING()		– Extracts a substring from a given string.
		SUBSTRING_INDEX()	– Extracts a substring from a string using a delimiter.
		LEFT()			– Returns a specified number of characters from the beginning of a string.
		RIGHT()		– Returns a specified number of characters from the end of a string.
		MID()			– Extracts a substring from the middle of a string. The MID() function is a synonym for SUBSTRING().
	Searching and Locating Functions  # 
		LOCATE()		– Finds the position of a substring within a string.
		POSITION()		– Finds the position of a substring. The POSITION() is a synonym for the LOCATE() function.
		INSTR()		– Another function for finding the position of a substring.
		FIND_IN_SET()		– Find a string within a comma-separated list of strings.
	Case Conversion Functions  # 
		UPPER()		– Converts a string to uppercase.
		LOWER()		– Converts a string to lowercase.
	Character Manipulation Functions  # 
		REPLACE()		– Replaces all occurrences of a substring in a string.
		TRIM()			– Removes leading and trailing spaces from a string.
		LTRIM()		– Removes leading spaces from a string.
		RTRIM()		– Removes trailing spaces from a string.
		REPEAT()		– Repeats a string a specified number of times.
		REVERSE()		– Reverses the characters in a string.
		INSERT()		– Replaces a substring within a string with a new substring.
		FORMAT()		– Format a number with a specific locale, rounded to the number of decimals.
	Whitespace Functions  # 
		SPACE()		– Returns a string consisting of spaces.
		ASCII()		– Returns the ASCII value of the leftmost character of a string.
		CHAR()			– Converts an ASCII value to a character.
	Length and Count Functions  # 
		LENGTH()		– Returns the length of a string in bytes.
		CHAR_LENGTH()		– Returns the length of a string in characters.
		OCTET_LENGTH()		– Returns the length of a string in bytes.
		BIT_LENGTH()		– Returns the length of a string in bits.
		CHARACTER_LENGTH()	– Returns the length of a string in characters.
		BIT_COUNT()		– Counts the number of bits in a binary string.
		STRCMP()		– Compares two strings and returns their relative order.
	Padding string functions  # 
		LPAD() 		– Left–pads a string with a set of characters to a specified length.
		RPAD() 		– Right–pads a string with a set of characters to a specified length.

MySQL Regular Expressions
		REGEXP			– Return 1 if a string matches a regular expression or 0 otherwise.
		REGEXP_INSTR()		– Return the starting index of a substring that matches a regular expression.
		REGEXP_LIKE()		– Test if a string matches a regular expression.
		REGEXP_REPLACE()	– Replace substrings that match a regular expression.
		REGEXP_SUBSTR()	– Extract a substring that matches a regular expression.
		RLIKE			– Determine if a string matches a regular expression.
	Regular expression syntax #
		Literals #
		Character classes # 
			\d		– Matches a single digit from 0 to 9.
			\w		– Matches a word character set that includes alphabet, digit, and underscore.
			\s		– Matches a whitespace including a space, a tab a new line, a carriage return, and a vertical tab.
		Anchors # – The anchors match the character’s position. The anchors include ^ which matches the beginning of a string and $ which matches the end of a string.
		Quantifiers # 
			*		– Matches zero or more occurrences of the preceding character or class.
			+		– Matches one or more occurrences of the preceding character or class.
			?		– Matches zero or one occurrence of the preceding character or class.
			{n}		– Matches exactly n occurrences of the preceding character or class.
			{n,}		– Matches n or more occurrences of the preceding character or class.
			{n,m}		– Matches between n and m occurrences of the preceding character or class.

MySQL Window Functions
		CUME_DIST		– Calculates the cumulative distribution of a value in a set of values.
		DENSE_RANK		– Assigns a rank to every row within its partition based on the ORDER BY clause. 
					– It assigns the same rank to the rows with equal values. 
					– If two or more rows have the same rank, then there will be no gaps in the sequence of ranked values.
		FIRST_VALUE		– Returns the value of the specified expression with respect to the first row in the window frame.
		LAG			– Returns the value of the Nth row before the current row in a partition. It returns NULL if no preceding row exists.
		LAST_VALUE		– Returns the value of the specified expression with respect to the last row in the window frame.
		LEAD			– Returns the value of the Nth row after the current row in a partition. It returns NULL if no subsequent row exists.
		NTH_VALUE		– Returns value of argument from Nth row of the window frame
		NTILE			– Distributes the rows for each window partition into a specified number of ranked groups.
		PERCENT_RANK		– Calculates the percentile rank of a row in a partition or result set
		RANK			– Similar to the DENSE_RANK() function except that there are gaps in the sequence of ranked values when two or more rows have the same rank.
		ROW_NUMBER		– Assigns a sequential integer to every row within its partition.
		
MySQL Math Functions
		ABS()			– Returns the absolute value of a number
		CEIL()			– Returns the smallest integer value greater than or equal to the input number (n).
		FLOOR()		– Returns the largest integer value not greater than the argument
		MOD()			– Returns the remainder of a number divided by another
		ROUND()		– Rounds a number to a specified number of decimal places.
		TRUNCATE()		– Truncates a number to a specified number of decimal places
		ACOS(n)		– Returns the arc cosine of n or null if n is not in the range -1 and 1.
		ASIN(n)		– Returns the arcsine of n which is the value whose sine is n. It returns null if n is not in the range -1 to 1.
		ATAN()			– Returns the arctangent of n.
		ATAN2(n,m), ATAN(m,n)	– Returns the arctangent of the two variables n and m
		CONV(n,fr_base,to_bse)	– Converts a number between different number bases
		COS(n)			– Returns the cosine of n, where n is in radians
		COT(n)			– Returns the cotangent of n.
		CRC32()		– Computes a cyclic redundancy check value and returns a 32-bit unsigned value
		DEGREES(n)		– Converts radians to degrees of the argument n
		EXP(n)			– Raises to the power of e raised to the power of n
		LN(n)			– Returns the natural logarithm of n
		LOG(n)			– Returns the natural logarithm of the first argument
		LOG10()		– Returns the base-10 logarithm of the argument
		LOG2()			– Returns the base-2 logarithm of the argument
		PI()			– Returns the value of PI
		POW()			– Returns the argument raised to the specified power
		POWER()		– Returns the argument raised to the specified power
		RADIANS()		– Returns argument converted to radians
		RAND()			– Returns a random floating-point value between 0 and 1.
		SIGN(n)		– Returns the sign of n that can be -1, 0, or 1 depending on whether n is negative, zero, or positive.
		SIN(n)			– Returns the sine of n
		SQRT(n)		– Returns the square root of n
		TAN(n)			– Returns the tangent of n





