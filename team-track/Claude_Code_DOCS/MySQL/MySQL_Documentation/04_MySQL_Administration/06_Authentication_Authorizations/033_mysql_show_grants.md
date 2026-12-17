# MySQL SHOW GRANTS

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-administration/mysql-show-grants/ |
| **Category** | MySQL Administration › Authentication & Authorizations |
| **Sample database** | none (own demo database `vehicles` with table `cars`, users `musk@localhost`, `jame@localhost`, role `writer@localhost`) |
| **MySQL version notes** | None stated in source (roles require MySQL 8.0, implied by `CREATE ROLE`) |

## Overview
`SHOW GRANTS` lists the privileges and roles that have been given to a user account or to a role. It is the
standard way to check what an account is actually allowed to do.

## Introduction to the SHOW GRANTS statement

Syntax:

```sql
SHOW GRANTS
[FOR {user | role}
[USING role [, role] ...]]
```

- `FOR {user | role}` names the account or role whose privileges you want to inspect. Leave out the `FOR`
  clause and MySQL reports the privileges of the account you are currently logged in as.
- `USING role [, role] ...` additionally shows the privileges that come from the listed roles. Each role in this
  clause must already have been granted to the user.

**Required privilege:** you need `SELECT` on the `mysql` system database, unless you are only looking at the
privileges and roles of your own (current) account.

## SHOW GRANTS examples

### Example 1: Privileges of the current user

```sql
SHOW GRANTS;
```

In the `mysql` client the result can be hard to read in table form, so you can switch to the vertical layout with `\G`:

```sql
SHOW GRANTS\G
```

These two statements give the same result:

```sql
SHOW GRANTS FOR CURRENT_USER\G
```

```sql
SHOW GRANTS FOR CURRENT_USER()\G
```

`CURRENT_USER` and `CURRENT_USER()` both evaluate to the account that is currently logged in.

### Example 2: Privileges granted to a user

Step 1 – create a database named `vehicles`:

```sql
CREATE DATABASE vehicles;
```

Step 2 – make it the current database:

```sql
USE vehicles;
```

Step 3 – create a `cars` table inside it:

```sql
CREATE TABLE cars (
    id INT AUTO_INCREMENT,
    make VARCHAR(100) NOT NULL,
    model VARCHAR(100) NOT NULL,
    PRIMARY KEY (id)
);
```

Step 4 – create the user `musk@localhost`:

```sql
CREATE USER musk@localhost 
IDENTIFIED BY 'Super1Pass!';
```

Step 5 – check the privileges the new user has by default:

```sql
SHOW GRANTS 
FOR musk@localhost;
```

**Output:** shown as a screenshot in the source. It contains a single `GRANT USAGE ...` line for the user.
`GRANT USAGE` means "no privileges": a freshly created account starts with nothing.

Step 6 – give the user every privilege on the `vehicles` database:

```sql
GRANT ALL 
ON vehicles.* 
TO musk@localhost;
```

Step 7 – check the privileges again:

```sql
SHOW GRANTS 
FOR musk@localhost;
```

**Output:** shown as a screenshot in the source. Besides the `USAGE` line, it now lists the grant of all
privileges on `vehicles.*` to `musk@localhost`.

### Example 3: Privileges granted to a role

Step 1 – create the role `writer@localhost`:

```sql
CREATE ROLE writer@localhost;
```

Step 2 – show its privileges:

```sql
SHOW GRANTS 
FOR writer@localhost;
```

**Output:** shown as a screenshot in the source; a new role, like a new user, only has `USAGE`.

Step 3 – grant `SELECT`, `INSERT`, `UPDATE` and `DELETE` on `vehicles` to the role:

```sql
GRANT 
    SELECT, 
    INSERT, 
    UPDATE, 
    DELETE
ON vehicles.*
TO writer@localhost;
```

Step 4 – show the role's privileges again:

```sql
SHOW GRANTS 
FOR writer@localhost;
```

**Output:** shown as a screenshot in the source; it now includes the four data privileges on `vehicles.*`.

### Example 4: SHOW GRANTS with the USING clause

Step 1 – create the user `jame@localhost`:

```sql
CREATE USER jame@localhost
IDENTIFIED BY 'Secret@Pass1';
```

Step 2 – give that user `EXECUTE` on `vehicles`:

```sql
GRANT EXECUTE 
ON vehicles.* 
TO jame@localhost;
```

Step 3 – grant the `writer@localhost` role to the user:

```sql
GRANT writer@localhost
TO jame@localhost;
```

Step 4 – show the user's grants:

```sql
SHOW GRANTS 
FOR jame@localhost;
```

**Output:** shown as a screenshot in the source. It lists the user's own privileges (`USAGE`, `EXECUTE` on
`vehicles.*`) and the fact that the role `writer@localhost` is granted to the user, but not the role's privileges.

Step 5 – add `USING` to expand the privileges that come from the role:

```sql
SHOW GRANTS 
FOR jame@localhost 
USING writer@localhost;
```

**Output:** shown as a screenshot in the source. Now the role's `SELECT`, `INSERT`, `UPDATE`, `DELETE` privileges
on `vehicles.*` appear alongside the user's own `EXECUTE` privilege.

## Key takeaways
- `SHOW GRANTS` displays the privileges granted to a user or a role.
- Without `FOR`, it shows the current user's privileges; `CURRENT_USER` / `CURRENT_USER()` give the same result.
- `GRANT USAGE` means no privileges.
- `USING role` reveals the privileges a user receives through a granted role.

## Additional explanation (not from source)
- A role granted to a user is not active in a session until it is activated (e.g. `SET ROLE` or default roles);
  `USING` lets you preview its effect without activating it.
