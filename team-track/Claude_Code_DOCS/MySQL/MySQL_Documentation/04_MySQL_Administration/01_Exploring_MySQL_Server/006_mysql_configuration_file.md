# MySQL Configuration File

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-administration/mysql-configuration-file/ |
| **Category** | MySQL Administration › Exploring MySQL Server |
| **Sample database** | none |
| **MySQL version notes** | None stated in source |

## Overview
MySQL programs (`mysqld`, `mysqladmin`, `mysqldump`, ...) can read frequently used options from **option files**,
also called **configuration files**, so you don't have to type the same command-line options each time. This
tutorial shows how to find which files a program reads, the order they are read in, their syntax, and how to
edit them safely.

## Checking if a MySQL program reads the option files
Open a terminal and run the program with `--verbose --help`:

```bash
program --verbose --help
```

For the server:
```bash
mysqld --verbose --help
```

When the program reads option files, the help text lists the files it looks for and the option groups it accepts.
The output is long, so page it. Linux and macOS:
```bash
mysqld --verbose --help | less
```
Windows:
```bash
mysqld --verbose --help | more
```
Press `q` to leave the pager.

The relevant excerpt of the output:
```text
Default options are read from the following files in the given order:
/etc/my.cnf /etc/mysql/my.cnf ~/.my.cnf
The following groups are read: mysql client
```

## MySQL configuration file processing order
According to that output the files are read in this order:
```text
/etc/my.cnf
/etc/mysql/my.cnf
~/.my.cnf
```
Every file that exists is read, in sequence. Order matters: an option set in a later file overrides the same
option set earlier.

The output also lists two groups, `mysql` and `client`, meaning parameters under the `[mysql]` and `[client]`
sections are read. (The source writes `[mysq]`, an obvious typo for `[mysql]`.)

> **Added note (not from source):** the excerpt reports the groups `mysql client`, which are the groups the
> `mysql` client reads; `mysqld` itself normally reads the `[mysqld]` and `[server]` groups. The excerpt seems to
> come from the client's help output.

### On Windows
Startup options are read from these files, in order:
- `%WINDIR%\my.ini`, `%WINDIR%\my.cnf` – global options
- `C:\my.ini`, `C:\my.cnf` – global options
- `BASEDIR\my.ini`, `BASEDIR\my.cnf` – global options
- `defaults-extra-file` – the file given by `--defaults-extra-file`, if any
- `%APPDATA%\MySQL\.mylogin.cnf` – login path options (clients only)
- `DATADIR\mysqld-auto.cnf` – system variables persisted with `SET PERSIST` or `SET PERSIST_ONLY` (server only)

### On Unix and Unix-like systems
In order:
- `/etc/my.cnf` – global options
- `/etc/mysql/my.cnf` – global options
- `SYSCONFDIR/my.cnf` – global options
- `$MYSQL_HOME/my.cnf` – server-specific options (server only)
- `defaults-extra-file` – the file given by `--defaults-extra-file`, if any
- `~/.my.cnf` – user-specific options
- `~/.mylogin.cnf` – user-specific login path options (clients only)
- `DATADIR/mysqld-auto.cnf` – system variables persisted with `SET PERSIST` or `SET PERSIST_ONLY` (server only)

## MySQL configuration file syntax
A file is made of sections. Each section begins with a name in square brackets and is followed by parameters:

```ini
[mysqld]
datadir=/var/lib/mysql
port=3306
```

- `[mysqld]` – settings for the `mysqld` program.
- `datadir` – where MySQL keeps its data.
- `port` – the port MySQL listens on.

Parameters look like command-line options without the two leading dashes, one per line. So `--port=3306` on the
command line becomes `port=3306` on its own line.

Files can pull in other files with `!include`, or scan whole directories with `!includedir`. Ubuntu's file, for
example:

```ini
!includedir /etc/mysql/conf.d/
!includedir /etc/mysql/mysql.conf.d/
```

MySQL programs don't guarantee in which order files from such directories are read.

Comments start with `#` and are ignored. Commenting each parameter makes the file easier to understand:

```ini
[mysqld]
# The directory where MySQL stores its data files.
datadir=/var/lib/mysql

# The port on which the MySQL server listens for incoming connections.
port=3306
```

Putting `#` in front of an option disables it. Here `datadir` is switched off:

```ini
[mysqld]
# The directory where MySQL stores its data files.
# datadir=/var/lib/mysql

# The port on which the MySQL server listens for incoming connections.
port=3306
```

## Modifying MySQL configuration file
- Make a backup before editing, so an accidental change can be undone, and document every change you make.
- Edit with a text editor such as `nano` or `vim`:
  ```bash
  sudo nano /etc/mysql/my.cnf
  ```
  or
  ```bash
  sudo vi /etc/mysql/my.cnf
  ```
  On Windows a plain editor like Notepad works.
- Validate the syntax, and try changes on a test server before production:
  ```bash
  mysqld --validate-config
  ```
  No output means the configuration is valid.
- After saving, restart the MySQL service so the new settings take effect.

## Key takeaways
- MySQL programs take options from the command line and from configuration files.
- Configuration files save you from retyping options every time a program runs.
