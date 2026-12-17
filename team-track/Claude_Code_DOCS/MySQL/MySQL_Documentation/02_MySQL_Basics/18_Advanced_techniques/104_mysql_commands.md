# MySQL Commands

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-basics/mysql-commands/ |
| **Category** | MySQL Basics › Advanced techniques |
| **Sample database** | classicmodels (`employees`) |
| **MySQL version notes** | None stated in source |

## Overview
This tutorial is a quick reference for the `mysql` command-line client: how to connect to local and remote
servers, leave the client, change the result layout, run a single statement, run a script file, and save query
output to a file.

## Connect to a MySQL server
A connection needs:
- **Server host** – an IP address or hostname/URL; defaults to `localhost`.
- **Port** – defaults to `3306`.
- **Username** – the MySQL account to log in with.
- **Password** – that account's password.

You may also name a database to use straight away. To avoid typing the user name and password every time, you can
configure one or more *login paths*, which is both convenient and more secure.

### Connect to a local MySQL server
```bash
mysql -u username -p
```
Substitute your MySQL user name; the client then asks for the password.

### Connect to a local MySQL server with a database
```bash
mysql -u username -p db_name
```
`db_name` is the database to select after logging in. You are prompted for the password.

### Connect to a remote MySQL server
```bash
mysql -h remote_host -u username -p
```
`remote_host` is the IP address or hostname of the remote server.

### Connect to a remote MySQL server with a database
```bash
mysql -h remote_host -u username -p db_name
```

### Specify the MySQL server port
```bash
mysql -h remote_host -P port -u username -p
```
`-P` (capital P) gives the port number; the default is 3306.

### Connect using a login path
```bash
mysql --login-path=mypath
```
Replace `mypath` with the name of your login path. Without `--login-path`, the client uses the default login
path:

```bash
mysql
```

### Connect with SSL
```bash
mysql -h remote_host -u username -p --ssl-ca=ca.pem --ssl-cert=client-cert.pem --ssl-key=client-key.pem
```
Supply the host, user name and the file paths of your CA certificate, client certificate and client key.

## Exit MySQL client
Any of these commands leaves the client:

```sql
\q
```

```sql
quit
```

```sql
exit
```
You can also press `Ctrl+D` on Unix-like systems or `Ctrl+Z` on Windows.

## Format query results
Results are normally printed as a horizontal table.

### Example 1: Default (tabular) layout
```sql
SELECT 
  firstName, 
  lastName 
FROM 
  employees 
ORDER BY firstName
LIMIT
  2;
```
**Output:**
```text
+-----------+----------+
| firstName | lastName |
+-----------+----------+
| Andy      | Fixter   |
| Anthony   | Bow      |
+-----------+----------+
2 rows in set (0.00 sec)
```

### Example 2: Vertical layout with `\G`
With many columns the table becomes hard to read. Ending the statement with `\G` instead of `;` prints each row
vertically, one column per line:

```sql
SELECT 
  firstName, 
  lastName 
FROM 
  employees 
ORDER BY firstName
LIMIT
  2\G
```
**Output:**
```text
*************************** 1. row ***************************
firstName: Andy
 lastName: Fixter
*************************** 2. row ***************************
firstName: Anthony
 lastName: Bow
2 rows in set (0.00 sec)
```

## Execute a command and exit
The `-e` option runs one statement and then quits:

```bash
mysql -u username -p -e "SELECT * FROM table_name;" db_name
```
Fill in your user name, statement and database; you are prompted for the password.

### Example 3: Query `classicmodels.employees` from the shell
```bash
 mysql -u root -p -e "SELECT firstName, lastName FROM employees ORDER BY firstName LIMIT 2" classicmodels;
```
**Output:**
```text
+-----------+----------+
| firstName | lastName |
+-----------+----------+
| Andy      | Fixter   |
| Anthony   | Bow      |
+-----------+----------+
```

## Execute queries from a file
Redirect a script file into the client:

```bash
mysql -u username -p db_name < script.sql
```
Fill in the user name, database and script path; the client asks for the password before running it.

### Example 4: Run `query.sql`
```bash
mysql -u root -p classicmodels < query.sql
```
**Output:**
```text
firstName       lastName
Andy    Fixter
Anthony Bow
```
Contents of `query.sql`:

```sql
select firstName, lastName
from employees
order by firstName
limit 2;
```
(In batch mode the output is tab-separated rather than drawn as a table.)

### Example 5: Pipe input into mysql
The output of another command can be piped into `mysql` with `|`; this works on Unix-like systems such as macOS
and Ubuntu:

```bash
cat query.sql | mysql -u root -p classicmodels
```

## Write a query result to a file
Redirect the client's output with `>`:

```bash
mysql -u username -p db_name -e "select * from tblName" > path/to/file
```
Fill in the user name, database, query and output path.

### Example 6: Save all employees to a text file
```bash
mysql -u root -p classicmodels -e "select * from employees" > employees.txt
```
This writes every row of `employees` from `classicmodels` into `employees.txt`.

## Key takeaways
- Connect with `mysql [-h host] [-P port] -u user -p [db_name]`, a login path, or SSL options.
- Leave with `\q`, `quit`, `exit`, or `Ctrl+D` / `Ctrl+Z`.
- End a statement with `\G` for vertical output.
- Use `-e` for one-off statements, `<` or a pipe to run scripts, and `>` to save results to a file.

## Additional explanation (not from source)
- Login paths are created with the `mysql_config_editor` utility, e.g.
  `mysql_config_editor set --login-path=mypath --host=localhost --user=root --password`.
