# MySQL LTRIM() Function

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-string-functions/mysql-ltrim-function/ |
| **Category** | MySQL String Functions |
| **Sample database** | classicmodels (`customers`) |
| **MySQL version notes** | None stated in source |

## Overview
`LTRIM()` strips every leading space character from a string and returns the result as a new string.

## MySQL LTRIM() function overview

```sql
LTRIM(str)
```

- `str` is the string whose leading spaces should be removed.
- A `NULL` input gives a `NULL` result.

Related functions: `RTRIM()` removes trailing spaces, and `TRIM()` removes spaces on both sides.

## MySQL LTRIM() function examples

### Example 1: LTRIM() on a literal string
```sql
SELECT 
    LTRIM('   MySQL Tutorial') result;
```
**Output:**
```text
+----------------+
| result         |
+----------------+
| MySQL Tutorial |
+----------------+
1 row in set (0.00 sec)
```
The spaces in front of `MySQL Tutorial` are gone.

### Example 2: Using LTRIM() to clean data in a table
The `customers` table (shown as a diagram in the source) is used. This statement removes leading spaces from every value in the `addressLine1` column:

```sql
UPDATE
    customers
SET 
    addressLine1 = LTRIM(addressLine1);
```
The source does not show output for this statement.

## Key takeaways
- `LTRIM()` removes all leading spaces from a string.

## Additional explanation (not from source)
- An `UPDATE` without a `WHERE` clause touches every row; consider testing with a `SELECT` first or working on a backup.
