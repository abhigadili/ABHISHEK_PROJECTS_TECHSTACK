# Start MySQL Server

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-administration/start-mysql-server/ |
| **Category** | MySQL Administration › Exploring MySQL Server |
| **Sample database** | none |
| **MySQL version notes** | None stated in source |

## Overview
How to start the MySQL server process on Linux (with `systemctl`) and on Windows (with `sc` and `net start`).

## Start MySQL Server on Linux
1. Open a terminal.
2. Start the service:
   ```bash
   sudo systemctl start mysql
   ```
   If your MySQL service has a different name, use that name instead of `mysql`.
3. Confirm that it started:
   ```bash
   sudo systemctl status mysql
   ```
   A successful start shows `Active: active (running)`.

## Start MySQL Server on Windows
The MySQL installer normally registers MySQL as a Windows service that launches automatically at boot. If it is
not running, start it manually:

1. Press `Windows+R` to open the **Run** dialog.
2. Type `cmd` and press `Ctrl+Shift+Enter` so the Command Prompt runs as administrator.
3. Query the service (here named `mysql`, the name chosen at setup; substitute your own):
   ```bash
   sc query mysql
   ```
   **Output:**
   ```text
   SERVICE_NAME: mysql
           TYPE               : 10  WIN32_OWN_PROCESS
           STATE              : 1  STOPPED
           WIN32_EXIT_CODE    : 0  (0x0)
           SERVICE_EXIT_CODE  : 0  (0x0)
           CHECKPOINT         : 0x0
           WAIT_HINT          : 0x0
   ```
   The `STATE` line reports that the server is `STOPPED`.
4. Start it with `net start`:
   ```bash
   net start mysql
   ```
   **Output:**
   ```text
   The MySQL service is starting.
   The MySQL service was started successfully.
   ```

## Key takeaways
- Linux: `sudo systemctl start mysql`.
- Windows: `net start <mysql_service>`.
