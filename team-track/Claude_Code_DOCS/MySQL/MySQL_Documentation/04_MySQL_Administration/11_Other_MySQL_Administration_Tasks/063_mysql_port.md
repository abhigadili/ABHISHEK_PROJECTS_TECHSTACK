# MySQL Port

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-administration/mysql-port/ |
| **Category** | MySQL Administration › Other MySQL Administration Tasks |
| **Sample database** | none |
| **MySQL version notes** | None stated in source |

## Overview
Covers MySQL's default port, how to find the port a server is using, how to change it, and how to connect to a
non-default port.

## Default MySQL port
MySQL clients and servers talk over port **3306** by default. If you connect without naming a port, the client uses 3306.

## Finding the MySQL port
Two places tell you the port: the MySQL configuration file and the `port` system variable.

### From the configuration file
The file's location depends on the operating system. Common locations:
- **Linux**: `/etc/my.cnf` or `/etc/mysql/my.cnf`
- **Windows**: `C:\ProgramData\MySQL\MySQL Server X.X\my.ini`
- **macOS**: `/etc/my.cnf` or `/usr/local/mysql/my.cnf`

Look for `port` in the `[mysqld]` section:

```ini
[mysqld]
port=3306
```

### From the port variable
If you are already connected, query the variable:

```sql
show global variables like 'port';
```

**Output:**
```text
+---------------+-------+
| Variable_name | Value |
+---------------+-------+
| port          | 3306  |
+---------------+-------+
1 row in set (0.00 sec)
```

## Changing the MySQL port
1. Open the configuration file in a text editor.
2. Set a new port in the `[mysqld]` section and save:

```ini
[mysqld]
port=3301 # new port
```

3. Restart the MySQL server so the change takes effect.

Make sure no other application is already using the new port.

### Connecting to a non-default port
Pass the port with `-P` (or `--port`; the source writes `--porr`, a typo):

```bash
mysql -h <hostname> -P <port_number> -u <username> -p
```

- `<hostname>` – host of the MySQL server.
- `<port_number>` – port MySQL listens on.
- `<username>` – account to connect as.

You are then prompted for the password. Example – connect as root to the local server on port 3301:

```bash
mysql -h localhost -P 3301 -u root -p
```

## Port security
If port 3306 is opened (e.g. in a firewall), limit which IP addresses may reach it so untrusted hosts cannot
access the MySQL server.

## Key takeaways
- The default MySQL port is 3306.
- The `port` variable shows the port the running server uses.
- The `port` option in the `[mysqld]` section of the configuration file sets the listening port.

## Additional explanation (not from source)
- With `-h localhost` on Unix-like systems, the client uses the local socket file and ignores `-P`; use
  `-h 127.0.0.1` (or `--protocol=TCP`) to force a TCP connection to a specific port.
