# mysqladmin Change User Password

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-administration/mysqladmin-change-user-password/ |
| **Category** | MySQL Administration › Using mysqladmin tool |
| **Sample database** | none (demo user `bob`) |
| **MySQL version notes** | None stated in source |

## Overview
`mysqladmin`'s `password` command sets a new password for the account you used to connect.

## Syntax

```bash
mysqladmin [options] password
```

- `mysqladmin` – runs the program.
- `[options]` – connection details: host name, port, user, password.
- `password` – change the password of the connecting user.

Note that only the password of the account you log in with is changed.

## Example: change bob's password on the local server

Open Command Prompt (Windows) or a terminal (Linux) and run:

```bash
mysqladmin -u bob -p password
```

First you are asked for `bob`'s current password:

```text
Enter password: ********
```

If it is correct, you are asked for the new password twice:

```text
New password: *********
Confirm new password: *********
```

When both entries match and satisfy the server's password policy, the password is changed. From the next login
onward, `bob` must use the new password.

## Security concern

`mysqladmin` also prints this warning:

```text
Warning: Since password will be sent to server in plain text, use ssl connection to ensure password safety.
```

It means the new password travels across the network to the server unencrypted. Anyone able to capture traffic
between your machine and the server could read it. The recommended fix is an SSL connection, which encrypts all
data exchanged with the server and protects the password in transit.

## Key takeaways
- `mysqladmin [options] password` changes the password of the account used to connect.
- Use an SSL/TLS connection so the password is not sent in plain text.
