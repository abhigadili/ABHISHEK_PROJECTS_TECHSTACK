# MySQL CHECK TABLE Statement

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-administration/mysql-check-table/ |
| **Category** | MySQL Administration › Table maintenance |
| **Sample database** | classicmodels (`customers`, `products`); own demo database `test` (`employees`, view `contacts`) |
| **MySQL version notes** | None stated in source |

## Overview
`CHECK TABLE` examines one or more tables, or views, for errors and reports what it finds.

## Introduction to the CHECK TABLE statement

```sql
CHECK TABLE tbl_name, [,table_name]...
[option]
```

- List one or more tables to check.
- Optionally add one or more options: `FOR UPGRADE`, `QUICK`, `FAST`, `MEDIUM`, `EXTENDED`, `CHANGED`.

Supported storage engines: InnoDB, MyISAM, ARCHIVE and CSV. Each storage engine may honour or ignore a given option:

| Type | Storage Engines | Meaning |
|---|---|---|
| `QUICK` | Applies to `InnoDB` & MyISAM | Skip scanning rows for incorrect links. |
| `FAST` | Applies to MyISAM. Ignored for `InnoDB`. | Check only tables that were not closed properly. |
| `CHANGED` | Applies to MyISAM. Ignored for `InnoDB`. | Check tables changed since the last check, or not closed properly. |
| `MEDIUM` | Applies to MyISAM. Ignored for `InnoDB`. | Scan rows to verify that deleted links are valid; also compute a key checksum for the rows and compare it with the checksum computed for the keys. |
| `EXTENDED` | Applies to MyISAM. Ignored for `InnoDB`. | Do a full key lookup for every key of every row. Guarantees complete consistency but is slow. |

`CHECK TABLE` also works on views; for instance, it detects a view that refers to tables that no longer exist.

### Result set

| Column | Value |
|---|---|
| `Table` | Name of the checked table |
| `Op` | Always `check` |
| `Msg_type` | `status`, `error`, `info`, `note`, or `warning` |
| `Msg_text` | An informational message |

A single table or view may produce several rows. The final row should have `Msg_type` = `status`, and its
`Msg_text` is normally `OK`.

## CHECK TABLE examples

### Example 1: Checking tables for errors

Log in as root and enter the password:

```bash
mysql -u root -p
```

```text
Enter password: ********
```

Switch to the `classicmodels` sample database:

```sql
use classicmodels;
```

Check `customers` and `products`:

```sql
CHECK TABLE customers, products;
```

**Output:**
```text
+-------------------------+-------+----------+----------+
| Table                   | Op    | Msg_type | Msg_text |
+-------------------------+-------+----------+----------+
| classicmodels.customers | check | status   | OK       |
| classicmodels.products  | check | status   | OK       |
+-------------------------+-------+----------+----------+
2 rows in set (0.03 sec)
```

Both tables are reported `OK` – no errors.

### Example 2: Checking a view for errors

Create and select a `test` database:

```sql
CREATE DATABASE IF NOT EXISTS test;
```

```sql
USE test;
```

Create an `employees` table:

```sql
CREATE TABLE employees(
  id INT AUTO_INCREMENT PRIMARY KEY, 
  first_name VARCHAR(255) NOT NULL, 
  last_name VARCHAR(255) NOT NULL, 
  email VARCHAR(255) NOT NULL, 
  phone VARCHAR(255) NOT NULL
);
```

Create a `contacts` view on top of it:

```sql
CREATE VIEW contacts AS 
SELECT 
  concat_ws(' ', first_name, last_name) as name, 
  email, 
  phone 
FROM 
  employees;
```

Drop the underlying table, which breaks the view:

```sql
DROP TABLE employees;
```

Check the view:

```sql
CHECK TABLE contacts\G;
```

**Output:**
```text
*************************** 1. row ***************************
   Table: test.contacts
      Op: check
Msg_type: Error
Msg_text: View 'test.contacts' references invalid table(s) or column(s) or function(s) or definer/invoker of view lack rights to use them
*************************** 2. row ***************************
   Table: test.contacts
      Op: check
Msg_type: error
Msg_text: Corrupt
2 rows in set (0.00 sec)

ERROR:
No query specified
```

`\G` tells the `mysql` client to print each row vertically instead of as a horizontal table. The first row
reports that the view refers to an invalid table; the second marks the view as corrupt.

> **Added note (not from source):** the trailing `ERROR: No query specified` appears because both `\G` and `;`
> were used; `\G` already ends the statement, so the `;` is sent as an empty query. It is harmless.

## Key takeaways
- `CHECK TABLE` checks one or more tables or views for errors.
- Options such as `QUICK`, `FAST`, `MEDIUM`, `EXTENDED`, `CHANGED` mostly apply to MyISAM; InnoDB ignores most of them.
- A healthy table ends with a `status` / `OK` row.
