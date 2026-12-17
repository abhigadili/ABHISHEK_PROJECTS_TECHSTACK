# MySQL Export Table to CSV

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-basics/mysql-export-table-to-csv/ |
| **Category** | MySQL Basics › MySQL import & export CSV |
| **Sample database** | classicmodels (`orders`, `employees`) |
| **MySQL version notes** | None stated in source (paths shown are for MySQL Server 8.0) |

> **Coverage note:** on the site's landing page this tutorial is listed under the Section 16 heading; the site has the Section 16/17 headings swapped, so it is placed here by content.

## Overview
CSV (comma-separated values) is a common format for moving data between applications such as Microsoft Excel, Open Office and Google Docs. Exporting MySQL data to CSV lets you analyse and format it however you like. This tutorial covers `SELECT ... INTO OUTFILE` (which writes the file on the database server), adding a timestamp to the file name, a reusable stored procedure, adding a header row, handling `NULL`, and exporting with MySQL Workbench.

## 1) Exporting a table to CSV with SELECT … INTO OUTFILE
The example exports the `orders` table of `classicmodels` to a CSV file on the MySQL server.

### Example 1: Export orders to orders.csv
Step 1. Open a Command Prompt / Terminal and connect:

```bash
mysql -u root -p
```

Step 2. Switch database:

```sql
USE classicmodels;
```

Step 3. Find the allowed output directory:

```sql
SHOW VARIABLES LIKE "secure_file_priv";
```

**Output (Windows):**
```text
+------------------+------------------------------------------------+
| Variable_name    | Value                                          |
+------------------+------------------------------------------------+
| secure_file_priv | C:\ProgramData\MySQL\MySQL Server 8.0\Uploads\ |
+------------------+------------------------------------------------+
1 row in set (0.02 sec)
```

**Output (Ubuntu):**
```text
+------------------+-----------------------+
| Variable_name    | Value                 |
+------------------+-----------------------+
| secure_file_priv | /var/lib/mysql-files/ |
+------------------+-----------------------+
1 row in set (0.01 sec)
```

`secure_file_priv` is the directory where the server is permitted to write the output file.

Step 4. Export the query result to `orders.csv`:

```sql
SELECT * FROM orders
INTO OUTFILE 'C:/ProgramData/MySQL/MySQL Server 8.0/Uploads/orders.csv' 
FIELDS ENCLOSED BY '"' 
TERMINATED BY ',' 
ESCAPED BY '"' 
LINES TERMINATED BY '\r\n';
```

The target file must not already exist, otherwise you get:

```text
ERROR 1086 (HY000): File 'C:/ProgramData/MySQL/MySQL Server 8.0/Uploads/orders.csv' already exists
```

How the statement is built:

1. The query that produces the data:

```sql
SELECT * FROM orders
```

2. The `INTO OUTFILE` clause naming the output file inside the allowed directory. On Windows, write the path with forward slashes `/` instead of backslashes `\`:

```sql
INTO OUTFILE 'C:/ProgramData/MySQL/MySQL Server 8.0/Uploads/orders.csv' 
```

3. The formatting options that make the output CSV:

```sql
FIELDS ENCLOSED BY '"' 
TERMINATED BY ',' 
ESCAPED BY '"' 
LINES TERMINATED BY '\r\n';
```

- `FIELDS ENCLOSED BY '"'`: every field is wrapped in double quotes.
- `TERMINATED BY ','`: fields are separated by commas.
- `ESCAPED BY '"'`: the escape character for special characters is the double quote.
- `LINES TERMINATED BY '\r\n'`: each line ends with carriage return + newline, the usual Windows line ending.

Excerpt of the resulting file:

```text
"10100","2003-01-06","2003-01-13","2003-01-10","Shipped","N,"363"
"10101","2003-01-09","2003-01-18","2003-01-11","Shipped","Check on availability.","128"
"10102","2003-01-10","2003-01-18","2003-01-14","Shipped","N,"181"
...
```

(The `"N` values are `NULL` comments; see "Mapping NULL to other values" below.)

### Adding a timestamp to the CSV output file
To include the creation time in the file name, build the statement dynamically and run it as a prepared statement.

### Example 2: Timestamped file name
```sql
set @ts = DATE_FORMAT(NOW(),'_%Y_%m_%d_%H_%i_%s');
set @filename = concat(replace(@@secure_file_priv,'\\','/'), 'orders', @ts, '.csv');

select @filename;

set @cmd = CONCAT("SELECT * FROM orders INTO OUTFILE '", 
				   @filename,
				   "' FIELDS ENCLOSED BY '\"' TERMINATED BY ',' ESCAPED BY '\"'",
				   "  LINES TERMINATED BY '\r\n';");

prepare statement from @cmd;

execute statement;

deallocate prepare statement;
```

- Build the query text, putting the current timestamp into the file name (backslashes in `@@secure_file_priv` are swapped for forward slashes).
- `PREPARE` compiles the statement text.
- `EXECUTE` runs it (and `DEALLOCATE PREPARE` frees it).

### Creating a stored procedure that exports a query result into a CSV file

### Example 3: ExportToCSV procedure
```sql
DELIMITER //

CREATE PROCEDURE ExportToCSV(
	IN query_text TEXT, 
    IN filename VARCHAR(255)
)
BEGIN
    DECLARE ts VARCHAR(20);
    DECLARE cmd VARCHAR(1000);
    
    -- Construct the full file name
    SET filename = CONCAT(REPLACE(@@secure_file_priv, '\\', '/'), filename);

    -- Construct the SQL command
    SET @cmd = CONCAT(
        query_text,
        " INTO OUTFILE '", filename,
        "' FIELDS ENCLOSED BY '\"' TERMINATED BY ',' ESCAPED BY '\"'",
        "  LINES TERMINATED BY '\r\n';"
    );


    -- Prepare and execute the statement
    PREPARE statement FROM @cmd;
    
    EXECUTE statement;
    
    DEALLOCATE PREPARE statement;
    
    SELECT filename;
END //

DELIMITER ;
```

The procedure takes any query text and a file name, prefixes the file name with the `secure_file_priv` directory, appends the CSV `INTO OUTFILE` options, and executes the result as a prepared statement, finally returning the full file name.

Export the `employees` table:

```sql
CALL ExportToCSV(
    'select * from employees', 
     'employees.csv'
);
```

**Output:**
```text
+--------------------------------------------------------------+
| filename                                                     |
+--------------------------------------------------------------+
| C:/ProgramData/MySQL/MySQL Server 8.0/Uploads/employees.csv  |
+--------------------------------------------------------------+
1 row in set (0.01 sec)

Query OK, 0 rows affected (0.01 sec)
```

The CSV file can be found at the reported path.

### Adding column heading to the CSV output file
A heading line makes the file easier to understand. Prepend it with `UNION`.

### Example 4: Header row via UNION
```sql
SELECT 'Order no', 'Order date', 'Required Date', 'Shipped Date', 'Status', 'Comments', 'Customer No'
UNION 
SELECT * FROM orders
INTO OUTFILE 'C:/ProgramData/MySQL/MySQL Server 8.0/Uploads/orders_heading.csv' 
FIELDS ENCLOSED BY '"' 
TERMINATED BY ',' 
ESCAPED BY '"' 
LINES TERMINATED BY '\r\n';
```

### Mapping NULL to other values
`NULL` values appear in the file as `"N` rather than `NULL`. Replace them with something meaningful such as `N/A` using `IFNULL`.

### Example 5: Replace NULL with N/A
```sql
SELECT 'Order no', 'Order date', 'Required Date', 'Shipped Date', 'Status', 'Comments', 'Customer No'
UNION 
SELECT orderNumber, orderDate, requiredDate, IFNULL(shippedDate,"N/A"), status, IFNULL(comments, "N/A"), customerNumber 
FROM orders
INTO OUTFILE 'C:/ProgramData/MySQL/MySQL Server 8.0/Uploads/orders_full.csv' 
FIELDS ENCLOSED BY '"' 
TERMINATED BY ',' 
ESCAPED BY '"' 
LINES TERMINATED BY '\r\n';
```

`NULL`s in `shippedDate` and `comments` become the string `"N/A"`.

## 2) Exporting data to CSV using MySQL Workbench
If you cannot access the server's file system to pick up the exported file, MySQL Workbench can save a query result to a CSV file on your own computer:
1. Run the query to get its result set.
2. In the result panel, click "export recordset to an external file" (a result set is also called a recordset).
3. In the dialog that appears, enter a file name, choose CSV as the format and click Save.

(The source shows this dialog as a screenshot.)

Workbench's CSV export handles column headings, `NULL` values and other details.

## Key takeaways
- `SELECT ... INTO OUTFILE` exports a table or query result to a CSV file on the MySQL server.
- MySQL Workbench exports a result set to a CSV file on your local computer.

## Additional explanation (not from source)
- In the stored procedure, the declared local variables `ts` and `cmd` are unused; the procedure actually uses the user variable `@cmd`, which is required because `PREPARE` accepts a string literal or user variable.
- MySQL normally writes `NULL` as `\N`; because the escape character here is `"`, it becomes `"N`.
