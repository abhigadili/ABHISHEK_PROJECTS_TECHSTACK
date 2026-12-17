# Stop MySQL Server

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-administration/stop-mysql/ |
| **Category** | MySQL Administration › Exploring MySQL Server |
| **Sample database** | none |
| **MySQL version notes** | None stated in source |

## Overview
How to shut down the MySQL server on Windows (`net stop`) and on Linux (`systemctl stop`).

## Stop MySQL Server on Windows
When MySQL is installed as a Windows service:
1. Press `Windows+R` to open **Run**.
2. Enter `cmd` and press `Ctrl+Shift+Enter` to open an administrator Command Prompt.
3. Stop the service (replace `mysql` if your service name differs):
   ```bash
   net stop mysql
   ```
   **Output:**
   ```text
   The MySQL service is stopping.
   The MySQL service was stopped successfully.
   ```

## Stop MySQL Server on Linux
1. Open a terminal.
2. Stop the service (use your real service name if it is not `mysql`):
   ```bash
   sudo systemctl stop mysql
   ```
3. Check that it stopped:
   ```bash
   sudo systemctl status mysql
   ```
   A stopped service shows `Active: inactive (dead)`.

## Key takeaways
- Windows: `net stop <mysql_service>`.
- Linux: the source's summary gives `sudo systemctl stop mysqld`; the body uses the service name `mysql`.
  Use whichever name your system registers.
