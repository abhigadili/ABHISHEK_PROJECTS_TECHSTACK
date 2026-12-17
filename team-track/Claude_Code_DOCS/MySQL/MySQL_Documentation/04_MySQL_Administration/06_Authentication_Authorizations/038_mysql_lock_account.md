# How to Lock User Accounts in MySQL

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-administration/mysql-lock-account/ |
| **Category** | MySQL Administration › Authentication & Authorizations |
| **Sample database** | none (demo users `david@localhost`, `dolphin@localhost`) |
| **MySQL version notes** | None stated in source |

## Overview
A locked account exists but cannot log in. You can create an account already locked with
`CREATE USER ... ACCOUNT LOCK`, or lock an existing one with `ALTER USER ... ACCOUNT LOCK`.

> **Added note (not from source):** the source's summary sentence says "ALTER TABLE .. ACCOUNT LOCK"; the correct
> statement is `ALTER USER ... ACCOUNT LOCK`, as used in the code.

## Locking syntax

Create a new account in the locked state:

```sql
CREATE USER account_name
IDENTIFIED BY 'password'
ACCOUNT LOCK;
```

Without `ACCOUNT LOCK`, `CREATE USER` creates the account unlocked.

Lock an existing account:

```sql
ALTER USER account_name
IDENTIFIED BY 'password'
ACCOUNT LOCK;
```

The lock state is stored in the `account_locked` column of the `mysql.user` table: `Y` means locked, `N` means
unlocked. (The source includes an illustrative image here.)

To unlock an account later, use `ALTER USER ... ACCOUNT UNLOCK`.

## Locking user account examples

### Example 1: Create a new account in the locked state

```sql
CREATE USER david@localhost
IDENTIFIED BY 'Secret!Pass1'
ACCOUNT LOCK;
```

Check its status:

```sql
SELECT 
    user, host, account_locked
FROM
    mysql.user
WHERE
    user = 'david' AND 
    host='localhost';
```

**Output:** shown as a screenshot in the source; the `david` / `localhost` row has `account_locked` = `Y`.

Try to connect as `david`:

```sql
mysql -u david -p
Enter password: ************
```

The login is rejected:

```sql
ERROR 3118 (HY000): Access denied for user 'david'@'localhost'. Account is locked.
```

### Example 2: Lock an existing account

Create `dolphin@localhost`:

```sql
CREATE USER dolphin@localhost
IDENTIFIED BY 'Secret!pass1';
```

Log in with it; this works because the account is not locked yet:

```sql
mysql -u dolphin -p
Enter password: ********
```

Lock the account:

```sql
ALTER USER dolphin@localhost
ACCOUNT LOCK;
```

Check its status:

```sql
SELECT 
    user, host, account_locked
FROM
    mysql.user
WHERE
    user = 'dolphin';
```

**Output:** shown as a screenshot in the source; `dolphin` now shows `account_locked` = `Y`.

## Counting connection attempts to locked accounts

The `Locked_connects` status variable counts how many times someone tried to connect using a locked account;
each such attempt increases it by 1. Display it with:

```sql
SHOW GLOBAL STATUS 
LIKE 'Locked_connects';
```

## Key takeaways
- `CREATE USER ... ACCOUNT LOCK` creates an account that is locked from the start.
- `ALTER USER ... ACCOUNT LOCK` locks an existing account.
- `mysql.user.account_locked` shows `Y`/`N`; locked accounts get error 3118 when they try to log in.
- `Locked_connects` tracks login attempts against locked accounts.

## Additional explanation (not from source)
- Locking an account does not terminate sessions that are already open; it only blocks new logins.
