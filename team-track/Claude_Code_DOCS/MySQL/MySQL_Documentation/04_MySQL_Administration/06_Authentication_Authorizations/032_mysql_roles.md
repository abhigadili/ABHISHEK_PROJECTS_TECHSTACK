# The Ultimate Guide to MySQL Roles

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-administration/mysql-roles/ |
| **Category** | MySQL Administration › Authentication & Authorizations |
| **Sample database** | none (own demo database `crm` with table `customers`) |
| **MySQL version notes** | None stated in source |

## Overview
Many users on a server often need the same privileges. Without roles, you had to grant or revoke those privileges
user by user, which is slow and error-prone. A **role** is a named set of privileges: you grant privileges to the
role (and revoke them from it) just as with a user account, then grant the role to users. The source includes a
diagram (image only) of this idea.

Workflow for giving several users the same privileges:
1. Create a role.
2. Grant privileges to the role.
3. Grant the role to the users.

To change those users' privileges later, change the role; every user holding it is affected.

## MySQL roles example: setup
Create a `crm` (Customer Relationship Management) database and switch to it:
```sql
CREATE DATABASE crm;
```
```sql
USE crm;
```
Create a `customers` table:
```sql
CREATE TABLE customers(
    id INT PRIMARY KEY AUTO_INCREMENT,
    first_name VARCHAR(255) NOT NULL, 
    last_name VARCHAR(255) NOT NULL, 
    phone VARCHAR(15) NOT NULL,
    email VARCHAR(255)
);
```
Insert two rows:
```sql
INSERT INTO customers(first_name,last_name,phone,email)
VALUES('John','Doe','(408)-987-7654','[email protected]'),
      ('Lily','Bush','(408)-987-7985','[email protected]');
```
> **Coverage note:** the e-mail values appear as `[email protected]` in the extracted source (an e-mail
> obfuscation artefact of the downloaded page) and are reproduced as found.

Check the data:
```sql
SELECT * FROM customers;
```
The source shows the result only as a screenshot: the two inserted customers, John Doe and Lily Bush.

## Creating roles
Scenario: an application uses the `crm` database. Developers need full access, some users need read-only access,
and others need read and write access. Instead of granting privileges per account, create roles and grant the
right roles to each account:

```sql
CREATE ROLE 
    crm_dev, 
    crm_read, 
    crm_write;
```

Role names have the same two-part form as account names:
```sql
role_name@host_name
```
If the host is omitted, it defaults to `'%'` (any host).

## Granting privileges to roles
All privileges to `crm_dev`:
```sql
GRANT ALL 
ON crm.* 
TO crm_dev;
```
`SELECT` to `crm_read`:
```sql
GRANT SELECT 
ON crm.* 
TO crm_read;
```
`INSERT`, `UPDATE` and `DELETE` to `crm_write`:
```sql
GRANT INSERT, UPDATE, DELETE
ON crm.* 
TO crm_write;
```

## Assigning roles to user accounts
Needed: one developer, one read-only user, two read/write users.
```sql
-- developer user 
CREATE USER crm_dev1@localhost IDENTIFIED BY 'Secure$1782';

-- read access user
CREATE USER crm_read1@localhost IDENTIFIED BY 'Secure$5432';    

-- read/write users
CREATE USER crm_write1@localhost IDENTIFIED BY 'Secure$9075';   
CREATE USER crm_write2@localhost IDENTIFIED BY 'Secure$3452';
```

Roles are assigned with `GRANT`. The `crm_dev` role to `crm_dev1@localhost` (the source's prose calls it
`crm_rev`, a typo):
```sql
GRANT crm_dev 
TO crm_dev1@localhost;
```
The `crm_read` role to `crm_read1@localhost`:
```sql
GRANT crm_read 
TO crm_read1@localhost;
```
Both `crm_read` and `crm_write` to the two read/write accounts:
```sql
GRANT crm_read, 
    crm_write 
TO crm_write1@localhost, 
    crm_write2@localhost;
```

Verify an assignment:
```sql
SHOW GRANTS FOR crm_dev1@localhost;
```
The result (screenshot only in the source) lists just the granted role, not the privileges behind it. To expand
the role's privileges, add `USING` with the role name(s):
```sql
SHOW GRANTS 
FOR crm_write1@localhost 
USING crm_write;
```
The output (screenshot only in the source) shows the privileges that the `crm_write` role provides on `crm.*`.

## Setting default roles
Connecting as `crm_read1` and using the `crm` database fails:
```text
>mysql -u crm_read1 -p
Enter password: ***********
mysql>USE crm;
```
```text
ERROR 1044 (42000): Access denied for user 'crm_read1'@'localhost' to database 'crm'
```
Granting a role does not make it active automatically when the user connects. `CURRENT_ROLE()` confirms that no
role is active:
```sql
SELECT current_role();
```
**Output:**
```text
+----------------+
| current_role() |
+----------------+
| NONE           |
+----------------+
1 row in set (0.00 sec)
```

`SET DEFAULT ROLE` decides which roles become active on every login. Make all of `crm_read1`'s granted roles
default:
```sql
SET DEFAULT ROLE ALL TO crm_read1@localhost;
```
Log in again and check:
```text
>mysql -u crm_read1 -p
Enter password: ***********
mysql> select current_role();
```
**Output:**
```text
+----------------+
| current_role() |
+----------------+
| `crm_read`@`%` |
+----------------+
1 row in set (0.00 sec)
```

Test the read-only privileges with a `SELECT` and a `DELETE`:
```text
mysql> use crm;
Database changed
mysql> SELECT COUNT(*) FROM customers;
+----------+
| COUNT(*) |
+----------+
|        2 |
+----------+
1 row in set (0.00 sec)

mysql> DELETE FROM customers;
ERROR 1142 (42000): DELETE command denied to user 'crm_read1'@'localhost' for table 'customers'
```
The `SELECT` works, and the `DELETE` is refused, since `crm_read1` only has read access.

## Setting active roles
Within a session, a user can change which granted roles are active, and so change their effective privileges.

No active role:
```sql
SET ROLE NONE;
```
All granted roles active:
```sql
SET ROLE ALL;
```
Back to the default roles set by `SET DEFAULT ROLE`:
```sql
SET ROLE DEFAULT;
```
Specific roles active:
```sql
SET ROLE 
    granted_role_1
    [,granted_role_2, ...]
```

## Revoking privileges from roles
`REVOKE` on a role affects the role and every account holding it. To make all read/write users temporarily
read-only:
```sql
REVOKE INSERT, UPDATE, DELETE 
ON crm.* 
FROM crm_write;
```
To restore the privileges, grant them again:
```sql
GRANT INSERT, UPDATE, DELETE 
ON crm.* 
FOR crm_write;
```
(As printed in the source. `FOR` is a typo; the working statement uses `TO crm_write`.)

## Removing roles
```sql
DROP ROLE role_name[, role_name, ...];
```
Like `REVOKE`, `DROP ROLE` also takes the roles away from every account they were granted to. Remove `crm_read`
and `crm_write`:
```sql
DROP ROLE crm_read, crm_write;
```

## Copying privileges from one user account to another
MySQL treats user accounts like roles, so you can grant one account to another, which copies its privileges.

Create a second developer account:
```sql
CREATE USER crm_dev2@localhost 
IDENTIFIED BY 'Secure$6275';
```
Copy `crm_dev1`'s privileges to it:
```sql
GRANT crm_dev1@localhost 
TO crm_dev2@localhost;
```

## Key takeaways
- Roles simplify and streamline privilege management.
- `CREATE ROLE` creates named collections of privileges.
- `GRANT` grants privileges to a role (and roles to users).
- `SHOW GRANTS` shows a role's granted privileges.
- `REVOKE` removes privileges from a role.
- `DROP ROLE` deletes a role.

## Additional explanation (not from source)
- Roles were introduced in MySQL 8.0; they are not available in MySQL 5.7.
- Setting the system variable `activate_all_roles_on_login=ON` activates all granted roles at login, as an
  alternative to `SET DEFAULT ROLE`.
