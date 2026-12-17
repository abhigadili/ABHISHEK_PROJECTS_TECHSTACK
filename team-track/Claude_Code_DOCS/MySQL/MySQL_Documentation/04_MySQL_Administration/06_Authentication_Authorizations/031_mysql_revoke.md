# MySQL REVOKE

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-administration/mysql-revoke/ |
| **Category** | MySQL Administration › Authentication & Authorizations |
| **Sample database** | classicmodels (privilege target only) |
| **MySQL version notes** | None stated in source |

## Overview
`REVOKE` takes one or more privileges away from user accounts. It comes in several forms: revoking specific
privileges, revoking everything, and revoking a proxy privilege. The tutorial also explains when a revoke takes
effect.

## Introduction to the MySQL REVOKE statement

### Revoke one or more privileges
```sql
REVOKE privilegee [,privilege]..
ON [object_type] privilege_level
FROM user1 [, user2] ..;
```
(`privilegee` is a typo in the source's syntax for `privilege`.)

- After `REVOKE`, list the privileges to remove, separated by commas.
- After `ON`, give the object type and privilege level (as described in the `GRANT` tutorial).
- After `FROM`, list the account(s) to revoke them from.

To run this form you need the `GRANT OPTION` privilege, or you must hold the privileges you are revoking.

### Revoke all privileges
```sql
REVOKE 
    ALL [PRIVILEGES], 
    GRANT OPTION 
FROM user1 [, user2];
```
Requires the global `CREATE USER` privilege or the `UPDATE` privilege on the `mysql` system database.

### Revoke proxy
```sql
REVOKE PROXY 
ON proxied_user 
FROM proxy_user1[,proxy_user1]...;
```
A proxy user is a valid MySQL account that can impersonate another user and thus holds all of that user's
privileges.

Before revoking, it is wise to look at the account's current privileges:
```sql
SHOW GRANTS FOR user;
```

## MySQL REVOKE examples

### Example 1: Revoke some privileges from a user account
1. Create the account:
```sql
CREATE USER rfc@localhost 
IDENTIFIED BY 'Secret1Pass!';
```
2. Grant `SELECT`, `UPDATE` and `INSERT` on `classicmodels`:
```sql
GRANT SELECT, UPDATE, INSERT 
ON classicmodels.*
TO rfc@localhost;
```
3. Show its grants:
```sql
SHOW GRANTS FOR rfc@localhost;
```
The source shows the result only as a screenshot; it lists the `SELECT, INSERT, UPDATE` grant on
`classicmodels.*` for `rfc@localhost`.

4. Revoke `UPDATE` and `INSERT`:
```sql
REVOKE INSERT, UPDATE
ON classicmodels.*
FROM rfc@localhost;
```
5. Show the grants again:
```sql
SHOW GRANTS FOR rfc@localhost;
```
The result is shown only as a screenshot in the source; after the revoke, only `SELECT` on `classicmodels.*`
remains.

### Example 2: Revoke all privileges from a user account
1. Grant `EXECUTE` as well:
```sql
GRANT EXECUTE
ON classicmodels.*
TO rfc@localhost;
```
2. The source then shows the account's grants (screenshot only), now including the `EXECUTE` privilege.
3. Revoke everything:
```sql
REVOKE ALL, GRANT OPTION
FROM rfc@localhost;
```
4. Verify:
```sql
SHOW GRANTS FOR rfc@localhost;
```
The screenshot in the source shows that `rfc@localhost` is left with only `USAGE`, which in MySQL means no
privileges.

### Example 3: Revoke the PROXY privilege
1. Grant `PROXY` on `root`:
```sql
GRANT PROXY 
ON root 
TO rfc@localhost;
```
2. Show the grants:
```sql
SHOW GRANTS FOR rfc@localhost;
```
(Screenshot only in the source; it includes the `PROXY` grant on `root`.)

3. Revoke it:
```sql
REVOKE PROXY 
ON root 
FROM rfc@localhost;
```
4. Verify (the source's prose misspells the account as `rfc@lcoalhost`):
```sql
SHOW GRANTS FOR rfc@localhost;
```
(Screenshot only in the source; the `PROXY` grant is gone.)

## When the REVOKE takes effect
It depends on the privilege level:
- **Global level** – applies when the account connects in later sessions; sessions that are already connected are
  not affected.
- **Database level** – applies after the next `USE` statement.
- **Table and column levels** – applies to all subsequent queries.

## Key takeaways
- `REVOKE` removes privileges from user accounts, either selectively, all at once (`REVOKE ALL, GRANT OPTION`), or
  for proxying (`REVOKE PROXY`).
