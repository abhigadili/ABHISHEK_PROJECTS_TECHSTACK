# MySQL UNIQUE Index

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-index/mysql-unique-index/ |
| **Category** | MySQL Indexes › MySQL Index Types |
| **Sample database** | none (own demo table `contacts`) |
| **MySQL version notes** | None stated in source |

## Overview
A `UNIQUE` index stops duplicate values from being stored in one column or a combination of columns.
Unlike a primary key, a table can have many unique indexes.

## Introduction to the MySQL UNIQUE index
- `PRIMARY KEY` enforces uniqueness, but a table may only have one. For additional unique columns or column
  sets you need something else.
- A `UNIQUE` index fills that role, and you may define as many as you need per table.

Create one with `CREATE UNIQUE INDEX`:

```sql
CREATE UNIQUE INDEX index_name
ON table_name(index_column_1,index_column_2,...);
```

Alternatively, declare a `UNIQUE` constraint; MySQL implements it by creating a `UNIQUE` index. In
`CREATE TABLE`:

```sql
CREATE TABLE table_name(
...
   UNIQUE KEY(index_column_,index_column_2,...) 
);
```

`UNIQUE INDEX` and `UNIQUE KEY` are synonyms here. To add a unique constraint to an existing table:

```sql
ALTER TABLE table_name
ADD CONSTRAINT constraint_name UNIQUE KEY(column_1,column_2,...);
```

## MySQL UNIQUE Index & NULL
- MySQL treats each `NULL` as distinct from every other value, so a `UNIQUE` index may contain multiple
  `NULL`s. Some other database systems behave differently.
- This is intentional design, even though it has been reported as a bug.
- The source adds that the `UNIQUE` constraint does not apply to `NULL` values, except in the BDB storage
  engine.

## MySQL UNIQUE index examples
Scenario: in a contacts application, every contact's email must be unique.

> **Coverage note:** the email addresses in the source were obfuscated by the website's email protection
> and appear as `[email protected]`. They are reproduced exactly; in the original, the first two inserts use
> the same address, and the third uses a different one.

### Example 1: Unique constraint in CREATE TABLE
```sql
CREATE TABLE IF NOT EXISTS contacts (
    id INT AUTO_INCREMENT PRIMARY KEY,
    first_name VARCHAR(50) NOT NULL,
    last_name VARCHAR(50) NOT NULL,
    phone VARCHAR(15) NOT NULL,
    email VARCHAR(100) NOT NULL,
    UNIQUE KEY unique_email (email)
);
```

Check the indexes:

```sql
SHOW INDEXES FROM contacts;
```
The source's screenshot shows that MySQL created a `UNIQUE` index named `unique_email` on `email`.

### Example 2: Duplicate email is rejected
```sql
INSERT INTO contacts(first_name,last_name,phone,email)
VALUES('John','Doe','(408)-999-9765','[email protected]');
```

Inserting another row with the same email fails:

```sql
INSERT INTO contacts(first_name,last_name,phone,email)
VALUES('Johny','Doe','(408)-999-4321','[email protected]');
```
**Output:**
```text
Error Code: 1062. Duplicate entry '[email protected]' for key 'unique_email'
```

### Example 3: Multi-column unique index
Make the combination of `first_name`, `last_name` and `phone` unique as well:

```sql
CREATE UNIQUE INDEX idx_name_phone
ON contacts(first_name,last_name,phone);
```

This insert duplicates an existing name/phone combination and fails:

```sql
INSERT INTO contacts(first_name,last_name,phone,email)
VALUES('john','doe','(408)-999-9765','[email protected]');
```
**Output:**
```text
Error Code: 1062. Duplicate entry 'john-doe-(408)-999-9765' for key 'idx_name_phone'
```
Note that `'john'`/`'doe'` match `'John'`/`'Doe'` because the default collation is case-insensitive.

## Key takeaways
- `UNIQUE` indexes prevent duplicate values in one or more columns; a table can have several.
- Create them with `CREATE UNIQUE INDEX`, a `UNIQUE KEY` in `CREATE TABLE`, or `ALTER TABLE ... ADD
  CONSTRAINT ... UNIQUE KEY`.
- Multiple `NULL`s are allowed in a MySQL unique index.
