# MySQL LIKE

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-basics/mysql-like/ |
| **Category** | MySQL Basics › Filtering data |
| **Sample database** | classicmodels (`employees`, `products`) |
| **MySQL version notes** | None stated in source |

## Overview
This tutorial explains how to filter data by pattern with the `LIKE` operator, using the `%` and `_` wildcards, the
`NOT LIKE` negation, and the `ESCAPE` clause for matching wildcard characters literally.

## Introduction to the MySQL LIKE operator
`LIKE` is a logical operator that checks whether a string matches a pattern:

```sql
expression LIKE pattern ESCAPE escape_character
```

- Returns `1` if `expression` matches `pattern`, otherwise `0`.
- Two wildcards are available:
  - `%` - matches any string of zero or more characters;
  - `_` - matches exactly one character.
- Examples: `s%` matches any string beginning with `s` (e.g. `sun`, `six`); `se_` matches `se` followed by one more
  character (e.g. `see`, `sea`).
- To treat a wildcard character as an ordinary character, use the `ESCAPE` clause.
- `LIKE` usually appears in the `WHERE` clause of `SELECT`, `DELETE` and `UPDATE` statements.

## MySQL LIKE operator examples
Most examples use the `employees` table (diagram in source). All outputs on the source page are screenshots; they are
described rather than reproduced.

### Example 1: `%` - first names starting with "a"
```sql
SELECT 
    employeeNumber, 
    lastName, 
    firstName
FROM
    employees
WHERE
    firstName LIKE 'a%';
```
MySQL scans the whole `employees` table and returns employees whose first name begins with `a`, followed by any
number of characters. (Output shown as a screenshot.)

### Example 2: `%` - last names ending with "on"
Finds names such as `Patterson` and `Thompson`:

```sql
SELECT 
    employeeNumber, 
    lastName, 
    firstName
FROM
    employees
WHERE
    lastName LIKE '%on';
```
(Output shown as a screenshot.)

### Example 3: `%...%` - last names containing "on"
Put `%` both before and after a substring to test whether a string contains it:

```sql
SELECT 
    employeeNumber, 
    lastName, 
    firstName
FROM
    employees
WHERE
    lastname LIKE '%on%';
```
(Output shown as a screenshot.)

### Example 4: `_` - first names like "T?m"
First names that start with `T`, end with `m`, and have exactly one character in between (e.g. `Tom`, `Tim`):

```sql
SELECT 
    employeeNumber, 
    lastName, 
    firstName
FROM
    employees
WHERE
    firstname LIKE 'T_m';
```
(Output shown as a screenshot.)

### Example 5: NOT LIKE - last names not starting with "B"
Combine `NOT` with `LIKE` to find strings that do **not** match a pattern:

```sql
SELECT 
    employeeNumber, 
    lastName, 
    firstName
FROM
    employees
WHERE
    lastName NOT LIKE 'B%';
```
(Output shown as a screenshot.)

The pattern match is not case-sensitive here, so `b%` and `B%` give the same result.

## LIKE with the ESCAPE clause
A pattern sometimes needs to contain a wildcard character literally, e.g. `10%` or `_20`. The `ESCAPE` clause names
an escape character that makes the following wildcard be read as a normal character. If you do not specify one, the
backslash (`\`) is the default escape character.

### Example 6: Default escape character `\`
Products whose code contains the string `_20`, using the pattern `%\_20%`:

```sql
SELECT 
    productCode, 
    productName
FROM
    products
WHERE
    productCode LIKE '%\_20%';
```

### Example 7: Custom escape character with ESCAPE
The same search using `$` as the escape character:

```sql
SELECT 
    productCode, 
    productName
FROM
    products
WHERE
    productCode LIKE '%$_20%' ESCAPE '$';
```
(Output shown as a screenshot.) The pattern `%$_20%` matches any string containing `_20`.

## Key takeaways
- `LIKE` tests whether a value matches a pattern.
- `%` matches zero or more characters; `_` matches a single character.
- `ESCAPE` sets an escape character other than the default `\`.
- `NOT LIKE` negates the match.

## Additional explanation (not from source)
- Case-insensitivity comes from the column's collation (the default collations are case-insensitive); with a binary
  or case-sensitive collation, `b%` and `B%` would differ.
- A pattern beginning with `%` cannot use an index on the column, so such searches scan the table.
