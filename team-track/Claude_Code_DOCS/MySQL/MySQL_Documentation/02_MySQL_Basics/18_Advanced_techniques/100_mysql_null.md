# MySQL NULL: The Beginner’s Guide

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-basics/mysql-null/ |
| **Category** | MySQL Basics › Advanced techniques |
| **Sample database** | none (own demo table `leads`) |
| **MySQL version notes** | None stated in source (mentions the old BDB storage engine treating NULLs as equal in unique indexes) |

## Overview
This guide explains what `NULL` means in MySQL, how it behaves when inserting, updating, sorting, filtering,
grouping and indexing, and which functions (`IFNULL`, `COALESCE`, `NULLIF`) help you deal with it.

> **Added note (not from source):** email values in the extracted source appear as `[email protected]` because of
> the website's email obfuscation; the SQL is kept exactly as extracted.

## Introduction to MySQL NULL values
- `NULL` stands for an *unknown* value. It is not the same as the number `0` or the empty string `''`.
- `NULL` is not equal to anything, including another `NULL`. Comparing `NULL` with any value (or with `NULL`)
  yields `NULL`, because both sides are unknown.
- You typically use `NULL` for data that is missing, unknown or not applicable, e.g. a prospect's phone number
  that will be filled in later.
- When defining a table, the `NOT NULL` constraint controls whether a column may hold `NULL`.

### Example 1: The `leads` table
```sql
DROP TABLE IF EXISTS leads;

CREATE TABLE leads (
    id INT AUTO_INCREMENT PRIMARY KEY,
    first_name VARCHAR(50) NOT NULL,
    last_name VARCHAR(50) NOT NULL,
    source VARCHAR(255) NOT NULL,
    email VARCHAR(100),
    phone VARCHAR(25)
);
```
- `id` is the primary key, so it cannot be `NULL`.
- `first_name`, `last_name` and `source` are `NOT NULL`, so they reject `NULL`.
- `email` and `phone` allow `NULL`.

### Example 2: Insert an explicit NULL
The phone number is unknown, so `NULL` is supplied:

```sql
INSERT INTO leads(first_name,last_name,source,email,phone)
VALUE('John','Doe','Web Search','[email protected]',NULL);
```

### Example 3: Omit a nullable column
Since `email` defaults to `NULL`, it can simply be left out of the column list:

```sql
INSERT INTO leads(first_name,last_name,source,phone)
VALUES
    ('Lily','Bush','Cold Calling','(408)-555-1234'),
    ('David','William','Web Search','(408)-888-6789');
```
The source shows the resulting table as a screenshot: John Doe has an email but a `NULL` phone; Lily Bush and
David William have phones but `NULL` emails.

## MySQL SET NULL in UPDATE statement
Use the ordinary assignment `=` to set a column to `NULL`.

### Example 4: Clear David William's phone
```sql
UPDATE leads 
SET 
    phone = NULL
WHERE
    id = 3;
```

## MySQL ORDER BY with NULL
In ascending order MySQL treats `NULL` as lower than any other value, so `NULL` rows come first.

### Example 5: Sort by phone ascending
```sql
SELECT 
    *
FROM
    leads
ORDER BY phone;
```
The source shows the result as a screenshot, with the `NULL` phone rows at the top.

### Example 6: Sort by phone descending
With `ORDER BY ... DESC`, the `NULL` values appear at the end.

```sql
SELECT 
    *
FROM
    leads
ORDER BY phone DESC;
```
The source shows the result as a screenshot, with the `NULL` phone rows at the bottom.

## Testing for NULL: IS NULL and IS NOT NULL
To test for `NULL` in a `WHERE` clause, use `IS NULL` or `IS NOT NULL` (not `=`).

### Example 7: Leads without a phone number
```sql
SELECT 
    *
FROM
    leads
WHERE
    phone IS NULL;
```
Shown as a screenshot in the source: the leads whose phone is `NULL`.

### Example 8: Leads that have an email
```sql
SELECT 
    *
FROM
    leads
WHERE
    email IS NOT NULL;
```
Shown as a screenshot in the source: the leads with a non-`NULL` email.

## NULL and GROUP BY
Although `NULL = NULL` is not true, `GROUP BY` treats all `NULL` values as one group.

### Example 9
```sql
SELECT 
    id, first_name, last_name, email, phone
FROM
    leads
GROUP BY email;
```
The source's screenshot shows only two rows: the rows with a `NULL` email are collapsed into a single group.

> **Added note (not from source):** with the default `ONLY_FULL_GROUP_BY` SQL mode (MySQL 5.7.5+) this query is
> rejected because it selects non-aggregated columns not in `GROUP BY`.

## MySQL NULL and UNIQUE index
A `UNIQUE` constraint or index allows multiple `NULL` values in the column, because MySQL treats `NULL`s as
distinct from each other for uniqueness.

### Example 10: Unique index on `phone`
```sql
CREATE UNIQUE INDEX idx_phone ON leads(phone);
```
This succeeds even though several rows have a `NULL` phone.

**Version/engine note:** with the BDB storage engine, MySQL treats `NULL`s as equal, so a unique column could not
hold more than one `NULL`.

## MySQL NULL functions
MySQL offers `IFNULL`, `COALESCE` and `NULLIF` for handling `NULL`.

### IFNULL
`IFNULL(a, b)` returns `a` when it is not `NULL`, otherwise `b`.

#### Example 11: Show `N/A` for missing phones
```sql
SELECT 
    id, 
    first_name, 
    last_name, 
    IFNULL(phone, 'N/A') phone
FROM
    leads;
```
Shown as a screenshot in the source: phones that are `NULL` display as `N/A`.

### COALESCE
`COALESCE(...)` takes a list of arguments and returns the first one that is not `NULL`.

#### Example 12: Contact by priority phone, then email, then N/A
```sql
SELECT 
    id,
    first_name,
    last_name,
    COALESCE(phone, email, 'N/A') contact
FROM
    leads;
```
Shown as a screenshot in the source: each lead's phone, or the email when the phone is missing.

### NULLIF
`NULLIF(a, b)` returns `NULL` if the two arguments are equal, otherwise it returns `a`. It is handy when a column
mixes `NULL` and empty strings.

#### Example 13: An empty string stored by mistake
```sql
INSERT INTO leads(first_name,last_name,source,email,phone)
VALUE('Thierry','Henry','Web Search','[email protected]','');
```
The phone is `''` rather than `NULL`. The `COALESCE` query now returns an empty contact for this lead instead of
falling back to the email, because `''` is not `NULL`:

```sql
SELECT 
    id,
    first_name,
    last_name,
    COALESCE(phone, email, 'N/A') contact
FROM
    leads;
```
(Shown as a screenshot in the source, with a blank contact for Thierry Henry.)

#### Example 14: Fix it with NULLIF
`NULLIF(phone, '')` turns the empty string into `NULL`, so `COALESCE` moves on to the email:

```sql
SELECT 
    id,
    first_name,
    last_name,
    COALESCE(NULLIF(phone, ''), email, 'N/A') contact
FROM
    leads;
```
Shown as a screenshot in the source: Thierry Henry's contact is now his email.

## Key takeaways
- `NULL` means unknown; it differs from `0` and `''` and is never equal to anything, even `NULL`.
- Use `NOT NULL` to forbid `NULL`; use `= NULL` in `SET` to assign it, but `IS NULL` / `IS NOT NULL` to test it.
- `NULL` sorts first in ascending order and last in descending order.
- `GROUP BY` puts all `NULL`s in one group; `UNIQUE` indexes allow multiple `NULL`s.
- `IFNULL`, `COALESCE` and `NULLIF` help handle `NULL` in queries.
