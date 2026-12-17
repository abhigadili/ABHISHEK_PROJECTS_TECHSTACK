# MySQL Comments

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-basics/mysql-comment/ |
| **Category** | MySQL Basics › Advanced techniques |
| **Sample database** | classicmodels (table names only: `employees`, `customers`, `orders`, `products`) |
| **MySQL version notes** | Version-specific executable comments, e.g. `/*!50110 ... */` runs only on MySQL 5.1.10+ |

## Overview
Comments let you explain database schemas, queries and stored procedures so that you and others can understand
what the code does and why. MySQL supports single-line comments, multi-line comments and a special kind of
"executable" comment.

## 1) Single-Line Comments
A single-line comment covers the rest of one line. MySQL has two styles.

### Using --
Two hyphens start a comment; everything after them on that line is ignored.

```sql
-- This is a single-line comment
SELECT * FROM employees;
```

### Using #
The hash sign works the same way: the rest of the line after `#` is a comment.

```sql
# This is another single-line comment
SELECT * FROM customers;
```

## 2) Multi-Line Comments
Comments can also span several lines, in two ways.

### Delimited by /* ... */
Everything from `/*` to the closing `*/` is a comment.

```sql
/* This is a
   multi-line comment */
SELECT * FROM orders;
```

### Using -- for Multi-Line Comments
`--` is meant for one line, but you can build a multi-line comment by starting each line with `--`.

```sql
-- This is a multi-line comment
-- that spans multiple lines
SELECT * FROM products;
```

## 3) Executable comments
Executable comments help with portability: they hide code inside a comment so that MySQL runs it while other
database systems ignore it.

Syntax:

```sql
/*! MySQL-specific code */
```

### Example 1
```sql
SELECT 1 /*! +1 */
```
In MySQL this returns 2, because `+1` is executed; another database system would treat the comment as a comment
and return 1.

### Version-specific executable comments
You can make the code run only from a given MySQL version upward:

```sql
/*!##### MySQL-specific code */
```
The five digits `#####` encode the minimum version: the first digit is the major version (e.g. 5 or 8), the next
two are the minor version, and the last two are the patch level.

### Example 2
**Version note:** the comment below is only executed by MySQL 5.1.10 or later.

```sql
CREATE TABLE t1 (
    k INT AUTO_INCREMENT,
    KEY (k)
)  /*!50110 KEY_BLOCK_SIZE=1024; */
```

## Key takeaways
- Use comments to document SQL statements, schemas and stored procedures.
- Single-line: `--` or `#`; multi-line: `/* ... */` (or several `--` lines).
- `/*! ... */` runs only in MySQL; `/*!NNNNN ... */` runs only from version NNNNN onward.

## Additional explanation (not from source)
- In MySQL the `--` comment style requires a space (or control character) after the two dashes: `--comment`
  without a space is not treated as a comment.
