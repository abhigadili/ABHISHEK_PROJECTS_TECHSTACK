# MySQL INSERT IGNORE Statement

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-basics/mysql-insert-ingore/ |
| **Category** | MySQL Basics › Modifying data in MySQL |
| **Sample database** | none (own demo tables `subscribers`, `tokens`) |
| **MySQL version notes** | None stated in source |

## Overview
A normal multi-row `INSERT` stops at the first error and leaves the table unchanged. `INSERT IGNORE` instead skips the rows that would cause an error, inserts the valid ones, and turns the errors into warnings.

## Introduction to MySQL INSERT IGNORE statement
- With plain `INSERT`, an error in any row aborts the whole statement and no rows are added.
- `INSERT IGNORE` discards the problem rows and keeps the valid ones.

Syntax:

```sql
INSERT IGNORE INTO table(column_list)
VALUES(value_list),
      (value_list),
      ...;
```

- `IGNORE` is a MySQL extension to standard SQL.

> **Coverage note:** the extracted source text shows every e-mail address as `[email protected]` (the site obfuscated them). The SQL below keeps the text exactly as extracted; in the original, the first insert and the first value of the later inserts use the same address, and the second value is a different address.

## MySQL INSERT IGNORE example

### Example 1: Duplicate key with INSERT vs. INSERT IGNORE
Create the table:

```sql
CREATE TABLE subscribers (
    id INT PRIMARY KEY AUTO_INCREMENT,
    email VARCHAR(130) NOT NULL UNIQUE
);
```

The `UNIQUE` constraint prevents duplicate e-mail addresses.

Insert one row (succeeds):

```sql
INSERT INTO subscribers(email)
VALUES('[email protected]');
```

Try to insert two rows, one of them a duplicate:

```sql
INSERT INTO subscribers(email)
VALUES('[email protected]'), 
      ('[email protected]');
```

**Output:**
```text
Error Code: 1062. Duplicate entry '[email protected]' for key 'email'
```

The duplicate address breaks the `UNIQUE` constraint, so the statement fails.

Now use `INSERT IGNORE`:

```sql
INSERT IGNORE INTO subscribers(email)
VALUES('[email protected]'), 
      ('[email protected]');
```

**Output:**
```text
1 row(s) affected, 1 warning(s): 1062 Duplicate entry '[email protected]' for key 'email' Records: 2  Duplicates: 1  Warnings: 1
```

One row went in; the duplicate was skipped. To see the warning details:

```sql
SHOW WARNINGS;
```

The source shows the `SHOW WARNINGS` result as a screenshot: a warning with code 1062 describing the duplicate entry for key `email`.

- In short, with `INSERT IGNORE` MySQL reports a warning rather than an error.
- Querying `subscribers` (shown as a screenshot in the source) confirms that only the valid new row was added and the offending row was not.

## MySQL INSERT IGNORE and STRICT mode
- In strict mode, inserting an invalid value normally produces an error and aborts the `INSERT`.
- With `INSERT IGNORE`, MySQL gives a warning instead and tries to adjust the value so it becomes valid before storing it.

### Example 2: Too-long string
Create the table; column `s` holds at most six characters:

```sql
CREATE TABLE tokens (
    s VARCHAR(6)
);
```

Insert a seven-character string:

```sql
INSERT INTO tokens VALUES('abcdefg');
```

**Output (strict mode on):**
```text
Error Code: 1406. Data too long for column 's' at row 1
```

Repeat with `INSERT IGNORE`:

```sql
INSERT IGNORE INTO tokens VALUES('abcdefg');
```

MySQL cuts the string down to fit the column, stores it, and raises a warning. The source shows this result as a screenshot.

## Key takeaways
- `INSERT IGNORE` inserts rows while skipping the ones that would raise errors, reporting warnings instead.

## Additional explanation (not from source)
- In Example 2 the stored value is `abcdef` (the first six characters).
- Because `INSERT IGNORE` silences many kinds of errors, not only duplicate keys, check `SHOW WARNINGS` after using it.
