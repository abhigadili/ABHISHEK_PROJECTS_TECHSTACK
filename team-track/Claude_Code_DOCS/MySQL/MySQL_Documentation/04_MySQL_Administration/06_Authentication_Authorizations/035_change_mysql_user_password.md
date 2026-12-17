# How to Change MySQL User Password

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-administration/change-mysql-user-password/ |
| **Category** | MySQL Administration › Authentication & Authorizations |
| **Sample database** | none (demo user `dolphin@localhost`) |
| **MySQL version notes** | None stated in source |

## Overview
This tutorial shows how to set a new password for a MySQL account with `ALTER USER ... IDENTIFIED BY`.

## Before you change a password
Answer two questions first:
- Which account's password needs to change?
- Which applications log in with that account? If you change the password but not the application's connection
  string, the application will no longer be able to connect.

## The ALTER USER ... IDENTIFIED BY statement

```sql
ALTER USER username
IDENTIFIED BY new_password;
```

- Put the account name after `ALTER USER`.
- Put the new password after `IDENTIFIED BY`.

**Required privilege:** the global `CREATE USER` privilege, or the `UPDATE` privilege on the `mysql` system database.

## Example: changing a user's password

Log in to MySQL from Command Prompt (Windows) or a terminal (Unix-like systems):

```sql
mysql -u root -p
```

Create a demo user named `dolphin`:

```sql
CREATE USER dolphin@localhost
IDENTIFIED BY 'abcd1234';
```

Change its password:

```sql
ALTER USER dolphin@localhost
IDENTIFIED BY 'qDvOD3@L10'; -- new password
```

> **Added note (not from source):** the source's text calls this "ALTER TABLE … IDENTIFIED BY"; that is a typo
> for `ALTER USER ... IDENTIFIED BY`, which is what the code uses.

## Key takeaways
- Use `ALTER USER ... IDENTIFIED BY` to change a MySQL user's password.
- Update any application connection strings that use the account.
