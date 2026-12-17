# Connect to MySQL Server

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/getting-started-with-mysql/connect-to-mysql-server/ |
| **Category** | Getting Started with MySQL |
| **Sample database** | none |
| **MySQL version notes** | Example path uses MySQL Server 8.0 on Windows |

## Overview
After MySQL Server is installed you can talk to it with any client program. This tutorial covers two:
the **`mysql` command-line client** and **MySQL Workbench**.

## Connect using the mysql command-line client
- `mysql` is a command-line client that works in both interactive and non-interactive modes.
- It normally lives in the `bin` folder of the MySQL installation, for example
  `C:\Program Files\MySQL\MySQL Server 8.0\bin` on Windows.
- Open **Command Prompt** (Windows) or a **Terminal** (Unix-like systems) and change into that `bin` folder:

```plaintext
C:\Program Files\MySQL\MySQL Server 8.0\bin>
```

- **Command Prompt** is Windows' command-line interpreter: you type text commands to run programs, manage files
  and change system settings.
- If the `bin` folder is on the `PATH`, you can run `mysql` from anywhere without changing directory first.
  On Windows, `PATH` is an environment variable holding a list of folders that Windows searches for executables,
  so you do not have to type a program's full path.

### Example 1: Log in as root
```sql
mysql -u root -p
```
- `-u root` - connect as the user `root`.
- `-p` - make `mysql` ask for the password.

Type the `root` password and press Enter:

```sql
Enter password: ********
```

On success you are connected and see the prompt:

```sql
mysql>
```

### Example 2: List the databases
Type the `SHOW DATABASES` statement, end it with a semicolon (`;`), and press Enter:

```sql
show databases;
```
**Output:**
```text
+--------------------+
| Database           |
+--------------------+
| information_schema |
| mysql              |
| performance_schema |
| sys                |
+--------------------+
4 rows in set (0.01 sec)
```

What happens behind the scenes:
1. The `mysql` client sends the query to the MySQL Server.
2. The server runs the query and returns the result.
3. The client prints the result.

## Connect using MySQL Workbench
The source illustrates each step with a screenshot; the steps are described below.

1. **Launch MySQL Workbench.** You can connect via the menu **Database > Connect to Database…** or by clicking the
   **+** button beside **MySQL Connections**. The tutorial uses the **+** button.
2. **Name the connection**, e.g. `Localhost` (any meaningful name works). The username defaults to `root`; change
   it in the **Username** box if you use another account.
3. Click **Store in Vault ...**, enter the password for that account in the window that appears, and click **OK**.
4. Click **Test Connection** to check that the server can be reached; if it succeeds, click **OK**.
5. Click **OK** to save the connection.
6. Click the new connection under **MySQL Connections** to connect.
7. Workbench opens, showing the current schemas and a pane for typing queries.

To run a query in Workbench, type it into the query tab (1) and click the **Execute** button on the toolbar (2).
Workbench sends the query to the server and displays the returned result (3 + 4). (The source shows this as an
annotated screenshot.)

## Key takeaways
- Use `mysql -u root -p` from the MySQL `bin` folder (or anywhere, if it is on `PATH`) to connect from the
  command line; end statements with `;`.
- In MySQL Workbench, create a saved connection, store its password in the vault, test it, then open it and run
  queries from the query tab.
