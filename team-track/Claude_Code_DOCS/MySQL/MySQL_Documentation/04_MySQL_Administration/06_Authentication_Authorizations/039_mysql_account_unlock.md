# How to Unlock User Accounts in MySQL Server

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-administration/mysql-account-unlock/ |
| **Category** | MySQL Administration › Authentication & Authorizations |
| **Sample database** | none (demo user `brad@localhost`) |
| **MySQL version notes** | None stated in source |

## Overview
An account becomes locked when it is created with `CREATE USER ... ACCOUNT LOCK` or changed with
`ALTER USER ... ACCOUNT LOCK`. To allow it to log in again you unlock it with `ALTER USER ... ACCOUNT UNLOCK`.
(The source includes an illustrative image here.)

## Unlock syntax

```sql
ALTER USER [IF EXISTS] account_name
ACCOUNT UNLOCK;
```

- Write the account name after `ALTER USER`.
- Add the `ACCOUNT UNLOCK` clause after the name.
- `IF EXISTS` makes the statement act only if the account exists.

> **Added note (not from source):** the source's introductory sentence names the statement "ALTER USER ACCOUNT
> LOCK"; the unlocking form is `ACCOUNT UNLOCK`, as the syntax block shows.

To unlock several accounts in one go, list them separated by commas:

```sql
ALTER USER [IF EXISTS] 
    account_name1 
    [, account_name2, ...]
ACCOUNT UNLOCK;
```

## Example: unlocking a user account

Create `brad@localhost` in the locked state:

```sql
CREATE USER brad@localhost
IDENTIFIED BY 'Secret!pass1'
ACCOUNT LOCK;
```

Check the account status:

```sql
SELECT 
    user, 
    host, 
    account_locked
FROM 
    mysql.user
WHERE 
    user = 'brad' AND
    host = 'localhost';
```

**Output:** shown as a screenshot in the source, showing the `brad` / `localhost` row and its `account_locked` value.

Unlock the account:

```sql
ALTER USER 'brad'@'localhost'
ACCOUNT UNLOCK;
```

## Key takeaways
- Use `ALTER USER ... ACCOUNT UNLOCK` to unlock one or more accounts; `IF EXISTS` avoids errors for missing accounts.

## Additional explanation (not from source)
- Running the same `SELECT` again after unlocking should show `account_locked` = `N`.
