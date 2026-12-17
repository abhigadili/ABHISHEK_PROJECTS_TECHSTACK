# Import CSV File into MySQL Table

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-basics/import-csv-file-mysql-table/ |
| **Category** | MySQL Basics › MySQL import & export CSV |
| **Sample database** | classicmodels (new table `discounts` created in it) |
| **MySQL version notes** | None stated in source (paths shown are for MySQL Server 8.0 on Windows) |

> **Coverage note:** on the site's landing page this tutorial is listed under the Section 16 heading; the site has the Section 16/17 headings swapped, so it is placed here by content.

## Overview
Three ways to load a CSV file into a MySQL table:
1. `LOAD DATA INFILE` with a file that sits on the MySQL server.
2. `LOAD DATA LOCAL INFILE` to send a file from your own computer to a remote server.
3. The import wizard in MySQL Workbench.

It also shows how to transform values during the import.

## 1) Importing a CSV file on the MySQL server using LOAD DATA INFILE
`LOAD DATA INFILE` reads a CSV file from a directory on the server and loads its rows into a table.

Prerequisites:
- A target table.
- A CSV file whose columns match the table in number and data type.
- A MySQL account with the `FILE` and `INSERT` privileges.

The source shows the structure of the `discounts` table as an image. The file `discounts.csv` has a header line followed by three data lines:

```text
id,title,expired date,amount
1,Spring Break,2014-01-01,20
2,Back to School,2014-09-01,25
3,Summer Holiday,2014-08-25,10
```

### Example 1: Load discounts.csv
Step 1. Open a Command Prompt (Windows) or Terminal (Unix-like) and connect:

```bash
mysql -u root -p
```

Step 2. Switch to `classicmodels`:

```sql
use classicmodels;
```

Step 3. Create the table:

```sql
CREATE TABLE discounts (
    id INT NOT NULL AUTO_INCREMENT,
    title VARCHAR(255) NOT NULL,
    expired_date DATE NOT NULL,
    amount DECIMAL(10 , 2 ) NULL,
    PRIMARY KEY (id)
);
```

Step 4. Check `@@secure_file_priv`:

```sql
SELECT @@secure_file_priv;
```

**Output:**
```text
+------------------------------------------------+
| @@secure_file_priv                             |
+------------------------------------------------+
| C:\ProgramData\MySQL\MySQL Server 8.0\Uploads\ |
+------------------------------------------------+
1 row in set (0.00 sec)
```

`secure_file_priv` names the directory from which `LOAD DATA INFILE` is allowed to read input files.

Step 5. Copy `discounts.csv` into that directory.

Step 6. Load the file:

```sql
LOAD DATA INFILE 'C:/ProgramData/MySQL/MySQL Server 8.0/Uploads/discounts.csv' 
INTO TABLE discounts 
FIELDS TERMINATED BY ',' 
ENCLOSED BY '"'
LINES TERMINATED BY '\n'
IGNORE 1 ROWS;
```

**Output:**
```text
Query OK, 3 rows affected (0.01 sec)
Records: 3  Deleted: 0  Skipped: 0  Warnings: 0
```

All three data rows were loaded. Clause by clause:
- `LOAD DATA INFILE '...discounts.csv'`: path of the input file.
- `INTO TABLE discounts`: the table that receives the data.
- `FIELDS TERMINATED BY ','`: fields are separated by commas, i.e. a CSV file.
- `ENCLOSED BY '"'`: fields may be wrapped in double quotes, which lets a value contain a comma.
- `LINES TERMINATED BY '\n'`: each record ends with a newline.
- `IGNORE 1 ROWS`: skip the first line, which holds the column headings.

Step 7. Verify:

```sql
SELECT * FROM discounts;
```

**Output:**
```text
+----+----------------+--------------+--------+
| id | title          | expired_date | amount |
+----+----------------+--------------+--------+
|  1 | Spring Break   | 2014-01-01   |  20.00 |
|  2 | Back to School | 2014-09-01   |  25.00 |
|  3 | Summer Holiday | 2014-08-25   |  10.00 |
+----+----------------+--------------+--------+
3 rows in set (0.00 sec)
```

If the file is not inside the `secure_file_priv` directory, you get:

```text
ERROR 1290 (HY000): The MySQL server is running with the --secure-file-priv option so it cannot execute this statement
```

### Transforming data while importing
When the file's data format does not fit the target column, simple conversions can be done with a `SET` clause in `LOAD DATA INFILE`.

### Example 2: Convert mm/dd/yyyy dates on import
The second file stores the expiry date as `mm/dd/yyyy`:

```text
id,title,expired date,amount
1,Spring Break,01/01/2014,20
2,Back to School,09/01/2014,25
3,Summer Holiday,08/25/2014,10
```

Empty the table first:

```sql
TRUNCATE TABLE discounts;
```

Load the file, reading the date into the user variable `@expired_date` and converting it with `STR_TO_DATE()`:

```sql
LOAD DATA INFILE 'C:/ProgramData/MySQL/MySQL Server 8.0/Uploads/discounts2.csv'
INTO TABLE discounts
FIELDS TERMINATED BY ',' ENCLOSED BY '"'
LINES TERMINATED BY '\n'
IGNORE 1 ROWS
(id, title, @expired_date,amount)
SET expired_date = STR_TO_DATE(@expired_date, '%m/%d/%Y');
```

> **Added note (not from source):** the source's prose calls the file `discount2.csv`, while the statement uses `discounts2.csv`; the name in the statement must match the actual file.

## 2) Importing a CSV file from a local computer to a remote MySQL server
Adding the `LOCAL` option makes `LOAD DATA` read the file from the client computer and send it to a remote server.

### Configuration
- Loading local files is disabled by default and must be enabled on both client and server.
- The `local_infile` setting governs whether `LOCAL` may be used.

Step 1. In the server's configuration file (`my.ini` or `my.cnf`), add:

```ini
[mysqld]
local_infile=1
```

Step 2. Restart the MySQL server.

Step 3. On the local computer, connect with the mysql client (replace `hostname` with the remote server's host):

```bash
mysql -h hostname -u root -p
```

Step 4. Set the global variable `local_infile` to 1 (or `ON`):

```sql
SET GLOBAL local_infile = 1;
```

According to the source, `local_infile` is now configured on both sides.

### Example 3: Load a local file
Switch to the database holding `discounts`:

```sql
USE classicmodels;
```

Load the file from `C:\temp\` on the local machine:

```sql
LOAD DATA LOCAL INFILE  'c:/temp/discounts.csv'
INTO TABLE discounts
FIELDS TERMINATED BY ',' 
ENCLOSED BY '"'
LINES TERMINATED BY '\n'
IGNORE 1 ROWS;
```

- The only change compared with the server-side version is the `LOCAL` keyword.
- Large files take longer, because the file must first be transferred to the server.

If client and server are not both configured, you get:

```text
ERROR 3948 (42000): Loading local data is disabled; this must be enabled on both the client and server sides
```

## 3) Importing CSV files into a table using MySQL Workbench
MySQL Workbench has an import tool. Each step is shown in the source as a screenshot:
1. Open the `discounts` table.
2. Click the import button.
3. Choose the CSV file's path and click Next.
4. Pick the destination table, here `classicmodels.discounts`. You can also create a new table or truncate the existing one before importing.
5. Map the columns of the file to the columns of the table and click Next.
6. Review the steps Workbench will perform and click Next.
7. Review the steps again and click Next (the source repeats the same description for this step).
8. Check the import result and click Finish.
9. Finally, view the contents of the `discounts` table.

## Key takeaways
- `LOAD DATA INFILE` imports a CSV file into a table.
- MySQL Workbench can import a CSV file from the local computer into a table on a remote MySQL server.

## Additional explanation (not from source)
- `SET GLOBAL local_infile = 1` is a server-side setting. On the client side, the `mysql` program must also allow it, e.g. start it with `mysql --local-infile=1 -h hostname -u root -p`.
- CSV files created on Windows often end lines with `\r\n`; in that case use `LINES TERMINATED BY '\r\n'`.
