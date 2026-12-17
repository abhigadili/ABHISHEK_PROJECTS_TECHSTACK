# innodb_dedicated_server: Configure InnoDB Dedicated Server

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-administration/innodb_dedicated_server/ |
| **Category** | MySQL Administration › InnoDB Storage Engine Configuration |
| **Sample database** | none |
| **MySQL version notes** | None stated in source |

## Overview
The `innodb_dedicated_server` option tells InnoDB to configure its key variables automatically.

- Turn it on only when MySQL runs on a dedicated machine and may use all of its resources.
- Don't turn it on when the server shares resources with other applications.

## Enabling innodb_dedicated_server
1. Open the configuration file (`my.ini` or `my.cnf`) in a text editor.
2. Find the `[mysqld]` section with the server settings.
3. Add:
```ini
innodb_dedicated_server=ON
```
4. Save the file.
5. Restart the MySQL server so the change takes effect.

## Verifying the configuration
Connect:
```bash
mysql -u root -p
```
Check the variable:
```sql
SHOW GLOBAL VARIABLES LIKE 'innodb_dedicated_server';
```
**Output:**
```text
+-------------------------+-------+
| Variable_name           | Value |
+-------------------------+-------+
| innodb_dedicated_server | ON    |
+-------------------------+-------+
1 row in set (0.03 sec)
```

## Key takeaways
- Enable `innodb_dedicated_server` to let InnoDB configure its key variables automatically.

## Additional explanation (not from source)
- The option is available from MySQL 8.0.3. It sizes variables such as `innodb_buffer_pool_size` and the redo log
  based on detected server memory; values set explicitly in the configuration file are not overridden.
