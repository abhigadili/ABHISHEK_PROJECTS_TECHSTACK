# MySQL RENAME USER

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-administration/mysql-rename-user/ |
| **Category** | MySQL Administration › Authentication & Authorizations |
| **Sample database** | classicmodels (`payments` table, Example 3); demo users |
| **MySQL version notes** | None stated in source |

## Overview
`RENAME USER` changes the name of one or more existing MySQL accounts. Privileges move with the account, but
objects that refer to the old account name (such as a stored procedure's `DEFINER`) are not updated.

## Introduction to the RENAME USER statement

Rename a single account:

```sql
RENAME USER old_user1 
TO new_user;
```

- The first name is the existing account.
- The name after `TO` is the new one; it must not already exist, otherwise MySQL returns an error.

Rename several accounts in one statement:

```sql
RENAME USER 
    old_user1 TO new_user1,
    old_user2 TO new_user2,
    ...;
```

Behaviour to keep in mind:
- All privileges of each old account are carried over to the new account name.
- Database objects that depend on the old account are neither dropped nor invalidated. For instance, a stored
  procedure whose `DEFINER` is the old account and which runs in definer security context will fail with an
  error after the rename.

## RENAME USER examples

### Example 1: Rename one user

Create `john@localhost`:

```sql
CREATE USER john@localhost 
IDENTIFIED BY 'Super!pass1';
```

Rename it to `doe@localhost`:

```sql
RENAME USER john@localhost
TO doe@localhost;
```

Confirm by querying `mysql.user`:

```sql
SELECT host, user
FROM mysql.user
WHERE user = 'doe' and host = 'localhost';
```

(The source shows no output for this query; it should return the `doe` / `localhost` row.)

### Example 2: Rename multiple users

Create `jill@localhost` and `hill@localhost`:

```sql
CREATE USER jill@localhost 
IDENTIFIED BY 'Super!pass1';

CREATE USER hill@localhost 
IDENTIFIED BY 'Super!pass1';
```

Rename both at once:

```sql
RENAME USER     
    jill@localhost TO jin@localhost,
    hill@localhost TO hank@localhost;
```

Verify:

```sql
SELECT host, user
FROM mysql.user
WHERE user IN ('jin','hank');
```

**Output:** shown as a screenshot in the source; it lists the two renamed accounts `jin` and `hank` on host `localhost`.

### Example 3: Renaming a user that is the definer of a stored procedure

Create the account `fx`:

```sql
CREATE USER fx
IDENTIFIED BY 'Super!pass2';
```

Grant it all privileges:

```sql
GRANT ALL ON *.* 
TO fx;
```

Log in as `fx` and create a procedure that returns every row of the `payments` table from the sample database
(the source shows the `payments` table structure as an image):

```sql
DELIMITER $$

CREATE DEFINER=fx PROCEDURE GetPayments()
SQL SECURITY DEFINER
BEGIN
    SELECT * FROM payments;
END$$

DELIMITER ;
```

`DEFINER=fx` makes `fx` the owner of the procedure, and `SQL SECURITY DEFINER` means it runs with `fx`'s privileges.

Log in as `root` and call it:

```sql
CALL GetPayments();
```

**Output:** shown as a screenshot in the source; the call succeeds and returns the rows of `payments`.

Rename `fx` to `fc`:

```sql
RENAME USER fx TO fc;
```

Call the procedure again:

```sql
CALL GetPayments();
```

This time MySQL reports:

```sql
Error Code: 1449. The user specified as a definer ('fx'@'%') does not exist
```

The fix is to edit the procedure manually so that its definer refers to an existing account, then save it.

## Key takeaways
- `RENAME USER` renames one or more existing accounts; the new name must not already exist.
- Privileges are transferred to the new name.
- Objects whose `DEFINER` is the old name break (error 1449) and must be updated by hand.
