# How to Disable Binary Logs in MySQL

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-administration/mysql-disable-binary-logs/ |
| **Category** | MySQL Administration › MySQL Server Logs |
| **Sample database** | none |
| **MySQL version notes** | None stated in source |

## Overview
A step-by-step guide to turning off binary logging by adding the `skip-log-bin` option to the MySQL configuration
file.

## Steps

### Step 1: Connect to the server
```bash
myql -u root -p
```
(The source has a typo here: the command is `mysql -u root -p`.)

### Step 2: Check whether binary logging is on
```sql
show global variables like 'log_bin';
```
**Output:**
```text
+---------------+-------+
| Variable_name | Value |
+---------------+-------+
| log_bin       | ON    |
+---------------+-------+
1 row in set (0.00 sec)
```
`ON` means binary logging is active.

### Step 3: Leave the mysql client
```sql
exit
```

### Step 4: Add skip-log-bin to the configuration
Edit `my.cnf` (e.g. with `nano`) and put `skip-log-bin` in the `[mysqld]` section:
```ini
[mysqld]
# ...
# disable binary log
skip-log-bin
```

### Step 5: Save and restart MySQL
```bash
sudo systemctl restart mysql.service
```
Use your system's actual MySQL service name in place of `mysql.service`.

### Step 6: Log in again
```bash
mysql -u root -p
```

### Step 7: Check log_bin again
```sql
show global variables like 'log_bin';
```
**Output:**
```text
+---------------+-------+
| Variable_name | Value |
+---------------+-------+
| log_bin       | OFF   |
+---------------+-------+
1 row in set (0.00 sec)
```
`OFF` confirms binary logging is disabled. Trying to list the binary logs now fails:
```sql
show binary logs;
```
**Error:**
```text
ERROR 1381 (HY000): You are not using binary logging
```

## Key takeaways
- Put `skip-log-bin` in the MySQL configuration file to disable binary logging, then restart MySQL to apply it.

## Additional explanation (not from source)
- `disable-log-bin` is an equivalent option name accepted by MySQL 8.0.
