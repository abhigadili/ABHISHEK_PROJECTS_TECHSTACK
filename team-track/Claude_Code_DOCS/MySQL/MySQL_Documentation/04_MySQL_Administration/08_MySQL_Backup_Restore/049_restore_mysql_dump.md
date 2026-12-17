# How to Restore MySQL Dump Using mysql Command

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-administration/restore-mysql-dump/ |
| **Category** | MySQL Administration › MySQL Backup & Restore |
| **Sample database** | classicmodels (`payments` table) |
| **MySQL version notes** | None stated in source |

## Overview
`mysqldump` produces a backup as SQL statements that can rebuild a database, which makes it a handy snapshot
tool. To restore such a file you use the `mysql` client: it reads the SQL statements in the dump and executes
them, recreating the database.

## Restoring a dump: the general command

1. Open Command Prompt (Windows) or a terminal (macOS, Linux, Ubuntu and other Unix-like systems).
2. Run:

```bash
mysql -h hostname -P port -u username -p database_name < dump_file.sql
```

Parts of the command:
- `mysql` – the MySQL command-line client.
- `-h hostname` – host name or IP address of the server to connect to.
- `-P port` – port number the server listens on.
- `-u username` – MySQL account to connect as.
- `-p` – prompt for that account's password.
- `database_name` – the database that the data will be restored into.
- `< dump_file.sql` – input redirection: the contents of the dump file become the input to `mysql`, which is how
  the structure and data are loaded into the target database.

You can run this from your own computer against the server or directly on the (remote) server machine.

## Example: restoring classicmodels

Open Command Prompt or a terminal and dump `classicmodels` to `D:\backup\classicmodels.sql`:

```bash
mysqldump -u root -p classicmodels > D:\backup\classicmodels.sql
```

Connect and select the database:

```bash
mysql -u root -p
```

```sql
use classicmodels;
```

Delete every row from `payments`:

```sql
delete from payments;
```

Exit:

```sql
exit
```

Restore from the dump:

```bash
mysql -u root -p classicmodels < d:\backup\classicmodels.sql
```

Reconnect, select the database and count the rows in `payments`:

```bash
mysql -u root -p
```

```sql
use classicmodels;
```

```sql
SELECT COUNT(*) FROM payments;
```

**Output:**
```text
+----------+
| COUNT(*) |
+----------+
|      273 |
+----------+
1 row in set (0.02 sec)
```

The rows are back (273 according to the output; the source's prose says "27 rows", an evident typo), so the
`classicmodels` database was restored from the dump successfully.

## Troubleshooting

During a restore you might see:

```text
ERROR: ASCII '\0' appeared in the statement, but this is not allowed unless option --binary-mode is enabled and mysql is run in non-interactive mode. Set --binary-mode to 1 if ASCII '\0' is expected. Query: ' ■-'.
```

The usual cause is that the dump file is not UTF-8 encoded. Open it in a text editor (e.g. Notepad on Windows,
Nano on Unix-like systems) and save it again with UTF-8 encoding.

## Key takeaways
- Restore a `mysqldump` file with `mysql ... database_name < dump_file.sql`.
- An "ASCII '\0'" error during restore usually points to a non-UTF-8 dump file.

## Additional explanation (not from source)
- On Windows, redirecting `mysqldump` output in PowerShell (`>`) writes UTF-16, a common cause of that error.
  Using `mysqldump ... --result-file=file.sql` avoids it.
