# MySQL UUID Smackdown: UUID vs. INT for Primary Key

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-basics/mysql-uuid/ |
| **Category** | MySQL Basics › MySQL data types |
| **Sample database** | none (own demo tables `customers`, `vendors`) |
| **MySQL version notes** | `UUID_TO_BIN()`, `BIN_TO_UUID()`, `IS_UUID()` require MySQL 8.0+ |

## Overview
The tutorial introduces UUIDs in MySQL, compares them with auto-increment integers as primary keys, and shows how to store UUIDs compactly in a `BINARY(16)` column using MySQL 8.0 helper functions.

## Introduction to MySQL UUID
- UUID = Universally Unique IDentifier, specified in RFC 4122 ("a Universally Unique Identifier (UUID) URN Namespace").
- A UUID is meant to be unique across both space and time; two UUIDs produced on separate, independent servers should still differ.
- In MySQL a UUID is a 128-bit number shown as a utf8 string of five groups of hexadecimal digits:

```sql
aaaaaaaa-bbbb-cccc-dddd-eeeeeeeeeeee
```

- Generate one with the `UUID()` function, which produces a version 1 UUID according to RFC 4122:

```sql
UUID()
```

### Example 1: Generate a UUID
```sql
SELECT UUID();
```

**Output:**
```text
+--------------------------------------+
| UUID()                               |
+--------------------------------------+
| e5f96fc2-a700-11ee-9e18-0a0027000003 |
+--------------------------------------+
1 row in set (0.04 sec)
```

## MySQL UUID vs. Auto-Increment INT as the primary key

### Pros
- UUIDs are unique across tables, databases and servers, which makes it possible to merge rows from different databases or spread a database over several servers.
- UUIDs reveal nothing about the data, so they are safer in URLs. With a URL like `http://www.example.com/customers/10/`, an attacker can easily guess that customers 11, 12 and so on exist.
- UUIDs can be generated anywhere, including in the application, avoiding a round trip to the server. For parent/child inserts you normally insert the parent, fetch its generated ID, then insert the children; with UUIDs you can create the parent key in advance and insert parent and child rows together in one transaction.

### Cons
- A UUID needs 16 bytes, compared with 4 bytes for `INT` or 8 bytes for `BIGINT`.
- Debugging is less convenient: compare `WHERE id = 'df3b7cb7-6a95-11e7-8846-b05adad3f0ae'` with `WHERE id = 10`.
- Their size and lack of ordering can lead to performance problems.

## MySQL UUID solution
MySQL can keep UUIDs in a compact `BINARY` form and present them in readable `VARCHAR` form using:

- `UUID_TO_BIN`
- `BIN_TO_UUID`
- `IS_UUID`

**Version note:** `UUID_TO_BIN()`, `BIN_TO_UUID()` and `IS_UUID()` exist only in MySQL 8.0 and later.

- `UUID_TO_BIN()` turns the readable text form into the compact binary form for storage.
- `BIN_TO_UUID()` turns the binary form back into readable text for display.
- `IS_UUID()` returns 1 when its argument is a valid string-format UUID, 0 when it is not, and `NULL` when the argument is `NULL`.

Valid string formats:

```sql
aaaaaaaa-bbbb-cccc-dddd-eeeeeeeeeeee
aaaaaaaabbbbccccddddeeeeeeeeeeee
{aaaaaaaa-bbbb-cccc-dddd-eeeeeeeeeeee}
```

## MySQL UUID examples

### Example 2: Basic UUID primary key
Create the table:

```sql
CREATE TABLE customers (
    id BINARY(16) PRIMARY KEY,
    name VARCHAR(255)
);
```

Insert rows, generating the key with `UUID()` and compacting it with `UUID_TO_BIN()`:

```sql
INSERT INTO customers(id, name)
VALUES(UUID_TO_BIN(UUID()),'John Doe'),
      (UUID_TO_BIN(UUID()),'Will Smith'),
      (UUID_TO_BIN(UUID()),'Mary Jane');
```

Read the data, converting the key back to text with `BIN_TO_UUID()`:

```sql
SELECT 
    BIN_TO_UUID(id) id, 
    name
FROM
    customers;   
```

**Output:**
```text
+--------------------------------------+------------+
| id                                   | name       |
+--------------------------------------+------------+
| 6ab66253-a701-11ee-9e18-0a0027000003 | John Doe   |
| 6ab66917-a701-11ee-9e18-0a0027000003 | Will Smith |
| 6ab66b0e-a701-11ee-9e18-0a0027000003 | Mary Jane  |
+--------------------------------------+------------+
3 rows in set (0.01 sec)
```

### Example 3: UUID as the default value of the primary key
```sql
CREATE TABLE vendors(
    id BINARY(16) DEFAULT (UUID_TO_BIN(UUID())),
    name VARCHAR(255),
    PRIMARY KEY(id)
);
```

The expression `UUID_TO_BIN(UUID())` is the column default, so inserts do not need to supply `id`:

```sql
INSERT INTO vendors(name)
VALUES('ABC Inc.');
```

```sql
SELECT 
    BIN_TO_UUID(id) id, 
    name
FROM
    vendors;   
```

**Output:**
```text
+--------------------------------------+----------+
| id                                   | name     |
+--------------------------------------+----------+
| 2c56abc6-a704-11ee-9e18-0a0027000003 | ABC Inc. |
+--------------------------------------+----------+
1 row in set (0.00 sec)
```

## Key takeaways
- MySQL's `UUID()` creates globally unique identifiers that can serve as primary keys.
- UUID keys help with merging/distributing data and hiding record counts, but cost more storage, are harder to read, and can hurt performance.
- In MySQL 8.0+, store UUIDs as `BINARY(16)` with `UUID_TO_BIN()` and display them with `BIN_TO_UUID()`; validate strings with `IS_UUID()`.

## Additional explanation (not from source)
- Expression defaults such as `DEFAULT (UUID_TO_BIN(UUID()))` (note the parentheses) are supported from MySQL 8.0.13.
- `UUID_TO_BIN()` accepts an optional second argument (`1`) that reorders the time parts so values are more sequential, which can reduce index fragmentation; `BIN_TO_UUID()` must then be called with the same flag.
