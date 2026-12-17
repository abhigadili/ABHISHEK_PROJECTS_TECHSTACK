# MySQL IFNULL

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-control-flow-functions/mysql-ifnull/ |
| **Category** | MySQL Control Flow Functions and Expressions |
| **Sample database** | none – own demo table `contacts` |
| **MySQL version notes** | None stated in source |

## Overview
`IFNULL` is a convenient control flow function for dealing with NULL values.

## Introduction to MySQL IFNULL function
`IFNULL` takes two arguments (literals or expressions). It returns the first one if it is not NULL; otherwise
it returns the second.

Syntax:
```sql
IFNULL(expression_1,expression_2);
```
- Result: `expression_1` when it is not NULL, else `expression_2`.
- The result is a string or a number depending on the context in which it is used.
- If you need to choose a value based on a general TRUE/FALSE condition (not just NULL-ness), use the `IF`
  function instead.

## MySQL IFNULL function examples

### Example 1: Basic behaviour
```sql
SELECT IFNULL(1,0); -- returns 1
```
```sql
SELECT IFNULL('',1); -- returns ''
```
```sql
SELECT IFNULL(NULL,'IFNULL function'); -- returns IFNULL function
```
How they work:
- `IFNULL(1,0)` gives 1 because 1 is not NULL.
- `IFNULL('',1)` gives the empty string because an empty string is not NULL.
- `IFNULL(NULL,'IFNULL function')` gives the string `IFNULL function` because the first argument is NULL.

### Example 2: Falling back from business phone to home phone
Step 1 – create `contacts`; each contact has a name, a business phone and a home phone:
```sql
CREATE TABLE IF NOT EXISTS contacts (
    contactid INT AUTO_INCREMENT PRIMARY KEY,
    contactname VARCHAR(20) NOT NULL,
    bizphone VARCHAR(15),
    homephone VARCHAR(15)
);
```
Step 2 – insert data (some contacts have only one of the two phones):
```sql
INSERT INTO contacts(contactname,bizphone,homephone)
VALUES('John Doe','(541) 754-3009',NULL),
      ('Cindy Smith',NULL,'(541) 754-3110'),
      ('Sue Greenspan','(541) 754-3010','(541) 754-3011'),
      ('Lily Bush',NULL,'(541) 754-3111');
```
List names and phones:
```sql
SELECT 
    contactName, bizphone, homephone
FROM
    contacts;
```
**Output:** shown in the source only as a screenshot (NULLs where a phone is missing).

Step 3 – return the business phone, or the home phone when no business phone exists:
```sql
SELECT 
    contactname, IFNULL(bizphone, homephone) phone
FROM
    contacts;
```
**Output:** shown in the source only as a screenshot (one `phone` value per contact).

### Performance note
Avoid using `IFNULL` in the `WHERE` clause because it hurts query performance. To test for NULL in a `WHERE`
clause, use `IS NULL` or `IS NOT NULL`.

## Key takeaways
- `IFNULL(a, b)` returns `a` unless it is NULL, in which case it returns `b`.
- An empty string is not NULL.
- Use `IS NULL` / `IS NOT NULL` rather than `IFNULL` for filtering in `WHERE`.

## Additional explanation (not from source)
- Wrapping a column in a function in `WHERE` usually prevents MySQL from using an index on that column, which
  is why the source warns against it.
