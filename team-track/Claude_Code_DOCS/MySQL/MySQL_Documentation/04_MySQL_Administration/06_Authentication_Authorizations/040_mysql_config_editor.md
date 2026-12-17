# A Practical Guide to mysql_config_editor for Password Management

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-administration/mysql_config_editor/ |
| **Category** | MySQL Administration › Authentication & Authorizations |
| **Sample database** | none |
| **MySQL version notes** | None stated in source |

## Overview
`mysql_config_editor` is a command-line utility that stores MySQL connection credentials in an encrypted file so
you do not have to type a password every time you start the `mysql` client.

## Introduction to the mysql_config_editor utility

Normally you must supply a password whenever you connect, for example:

```bash
mysql -u root -p
```

This prompts for the password. `mysql_config_editor` removes that step by encrypting your credentials and saving
them in a file called `.mylogin.cnf`, whose location depends on the operating system:

| Platform | File location |
|---|---|
| Windows | C:\Users\<username>\AppData\Roaming\MySQL\.mylogin.cnf |
| macOS and Linux | ~/.mylogin.cnf |

Key ideas:
- Each stored set of credentials is called a **login path**. It can hold the user name, password, host name and port.
- The `mysql` client reads `.mylogin.cnf` automatically.
- Choose a login path with the client's `--login-path` option. If none is given, the login path named `client`
  is used.

## Defining credentials by creating a new login path

```bash
mysql_config_editor set [options]
```

Options:
- `--login-path=` – the label (name) for this set of credentials.
- `--user=` – the account user name.
- `--password` – a flag that makes the tool prompt for the password securely.
- `--host=` – host name or IP address of the MySQL server.
- `--port=` – port the server listens on.
- `--socket=` – path to the local socket file, when connecting to a local server over Unix sockets.

### Example 1: Default login path for root

```bash
mysql_config_editor set --user=root --password
```

You are asked for the root password, and the `.mylogin.cnf` file is then created. Run `mysql_config_editor`
from Command Prompt (Windows) or a terminal (macOS/Linux). Because no `--login-path` was given, the credentials
are saved under the `client` login path.

Now connecting to the local server needs only:

```bash
mysql
```

No `-u root -p` and no password prompt.

### Example 2: Named login path for a remote user

Store credentials for the remote user `bob` on `dev.mysqltutorial.org`:

```bash
mysql_config_editor set --login-path=testing --user=bob --password --host=dev.mysqltutorial.org --port=5555
```

You are prompted for `bob`'s password.

> **Added note (not from source):** the source's text says port `8888`, but the command (and the later
> output) use `5555`. The command is kept as written.

## Displaying available login paths

Show every configured login path:

```bash
mysql_config_editor print --all
```

**Output:**
```text
[client]
user = "root"
password = *****
[testing]
user = "bob"
password = *****
host = "dev.mysqltutorial.org"
port = 5555
```

Show the default (`client`) login path:

```bash
mysql_config_editor print
```

**Output:**
```text
[client]
user = "root"
password = *****
```

Show one particular login path:

```bash
mysql_config_editor print --login-path=<login_path>
```

For example, for `testing`:

**Output:**
```text
[testing]
user = "bob"
password = *****
host = "dev.mysqltutorial.org"
port = 5555
```

Passwords are always masked as `*****` in the printout.

## Removing connection information

You can delete a single parameter of a login path, a whole login path, or every login path.

### 1) Removing one parameter of a login path

```bash
mysql_config_editor remove --login-path=<loging_path> --port
```

Example – drop the port from `testing`:

```bash
mysql_config_editor remove --login-path=testing --port
```

Check the result:

```bash
 mysql_config_editor print --login-path=testing
```

**Output:**
```text
[testing]
user = "bob"
password = *****
host = "dev.mysqltutorial.org"
```

The `port` line is gone.

### 2) Removing a login path

```bash
mysql_config_editor remove --login-path=<login_path>
```

Example:

```bash
mysql_config_editor remove --login-path=testing
```

### 3) Removing all login paths

```bash
mysql_config_editor reset
```

## Key takeaways
- `mysql_config_editor` stores MySQL credentials securely (encrypted) in `.mylogin.cnf`.
- `set` defines a login path; `print` shows login paths; `remove` deletes a parameter or a whole login path;
  `reset` deletes all login paths.

## Additional explanation (not from source)
- To use a named login path: `mysql --login-path=testing`.
- `.mylogin.cnf` is obfuscated rather than strongly encrypted; protect it with file permissions like any secret.
