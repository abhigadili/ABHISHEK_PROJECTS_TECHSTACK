# Customizing MySQL Prompt

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-administration/mysql-prompt/ |
| **Category** | MySQL Administration › Exploring MySQL Server |
| **Sample database** | classicmodels (only selected with `USE`) |
| **MySQL version notes** | None stated in source |

## Overview
The default `mysql>` prompt tells you nothing about who you are logged in as or which database is active. This
tutorial shows four ways to change the prompt: the `--prompt` option, the `MYSQL_PS1` environment variable, the
configuration file, and the interactive `prompt` command.

## The problem with the default prompt
Connect with the `mysql` client:
```bash
mysql -u root -p
```
After a valid password for `root`, the client shows:
```text
mysql>
```
Switch to `classicmodels`:
```sql
use classicmodels;
```
The prompt is unchanged:
```text
mysql>
```
So the prompt shows neither the logged-in user nor the current database.

## Setting the prompt with the `--prompt` option
```bash
mysql -u root -p --prompt="\u@\h [\d]>"
```
Meaning of `"\u@\h [\d]>"`:
- `\u` – the user name used to connect.
- `@` – a literal `@`.
- `\h` – the host of the connection.
- `\d` – the current database, or `(none)` if none is selected.

After logging in:
```text
root@localhost [(none)]>
```
Select the sample database:
```sql
use classicmodels;
```
The prompt now shows it in brackets:
```text
root@localhost [classicmodels]>
```

## Setting the prompt with an environment variable
Assign a prompt string to `MYSQL_PS1`.

Linux:
```bash
export MYSQL_PS1="(\u@\h) [\d]> "
```
Windows:
```text
setx MYSQL_PS1 "(\u@\h) [\d]> "
SUCCESS: Specified value was saved.
```
On Windows, open a new terminal (Command Prompt) afterwards so the changed variable is picked up.

## Setting the prompt in the configuration file
Add `prompt` to the `[mysql]` group of a configuration file (`my.ini` on Windows, `my.cnf` on Unix-like systems):
```ini
[mysql]
prompt=(\\u@\\h) [\\d]>\\_
```
Inside the configuration file each backslash must be doubled (`\\`).

## Setting the prompt interactively
Inside `mysql`, use the `prompt` command (or its short form `\R`):
```text
mysql> prompt (\u@\h) [\d]>\_
PROMPT set to '(\u@\h) [\d]>\_'
(root@localhost) [(none)]>
```
Typing `prompt` with no argument restores the default:
```text
(root@localhost) [(none)]> prompt
Returning to default PROMPT of mysql>
mysql>
```

## Key takeaways
- The prompt can be customised via `MYSQL_PS1`, the `--prompt` option, the configuration file, or the `prompt`
  command inside `mysql`.

## Additional explanation (not from source)
- `\_` in a prompt string stands for a space character.
