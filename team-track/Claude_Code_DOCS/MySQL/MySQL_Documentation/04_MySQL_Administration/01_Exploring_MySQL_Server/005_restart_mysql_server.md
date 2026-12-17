# Restart MySQL Server

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-administration/restart-mysql-server/ |
| **Category** | MySQL Administration › Exploring MySQL Server |
| **Sample database** | none |
| **MySQL version notes** | None stated in source |

## Overview
How to restart MySQL on Windows (through the Services app) and on Linux (with `systemctl restart`).

## Restart MySQL Server on Windows
For a MySQL installation running as a Windows service:
1. Press `Windows+R` to open **Run**.
2. Type `services.msc` and press `Enter`; the **Services** window opens (the source shows it in a screenshot).
3. Find the MySQL service, select it, and click the **Restart the service** button (also shown in a screenshot in the source).

If you prefer the command line, stop the service and then start it again (see the Stop and Start tutorials).

## Restart MySQL Server on Linux
1. Open a terminal.
2. Restart the service:
   ```bash
   sudo systemctl restart mysql.service
   ```
   Substitute your server's actual service name for `mysql.service` if different.
3. Check the result:
   ```bash
   sudo systemctl status mysql.service
   ```
   A successful restart shows `Active: active (running)`.

## Key takeaways
- Windows: restart the MySQL service from the Services app.
- Linux: `sudo systemctl restart mysql`.
