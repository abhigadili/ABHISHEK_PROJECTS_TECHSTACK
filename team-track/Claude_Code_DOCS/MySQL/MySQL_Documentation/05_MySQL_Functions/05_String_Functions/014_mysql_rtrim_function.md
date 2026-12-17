# MySQL RTRIM() Function

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-string-functions/mysql-rtrim-function/ |
| **Category** | MySQL String Functions |
| **Sample database** | classicmodels (`customers`) |
| **MySQL version notes** | None stated in source |

## Overview
`RTRIM()` removes every trailing space character from a string and returns the cleaned-up string.

## MySQL RTRIM() function overview

```sql
RTRIM(str)
```

- `str` is the string whose trailing spaces should be removed.
- A `NULL` argument returns `NULL`.
- In practice it is used to tidy and format text data.

Related functions: `LTRIM()` removes leading spaces; `TRIM()` removes both leading and trailing spaces.

## MySQL RTRIM() function examples

### Example 1: RTRIM() on a literal string
```sql
SELECT 
    RTRIM('MySQL   ') result;
```
**Output:**
```text
+--------+
| result |
+--------+
| MySQL  |
+--------+
1 row in set (0.00 sec)
```
The trailing spaces after `MySQL` are removed, leaving `'MySQL'`.

### Example 2: Using RTRIM() in an UPDATE
Using the `customers` table (shown as an image in the source), strip trailing spaces from every value in `customerName`:

```sql
UPDATE 
  customers 
SET 
  customerName = RTRIM(customerName);
```
The source shows no output for this statement.

## Key takeaways
- `RTRIM()` removes all trailing spaces from a string.
