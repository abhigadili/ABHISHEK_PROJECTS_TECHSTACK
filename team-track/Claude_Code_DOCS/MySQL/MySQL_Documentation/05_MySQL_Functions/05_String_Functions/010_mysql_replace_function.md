# MySQL Replace String Function

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-string-functions/mysql-replace-function/ |
| **Category** | MySQL String Functions |
| **Sample database** | classicmodels (`products`) |
| **MySQL version notes** | None stated in source |

## Overview
The `REPLACE()` string function substitutes every occurrence of one substring with another. It is commonly used to search-and-replace text stored in a table column.

## Introduction to MySQL REPLACE string function

```sql
REPLACE(str,old_string,new_string);
```

The function takes three arguments: it looks for `old_string` inside `str` and swaps each occurrence for `new_string`.

- Do not mix up this function with the `REPLACE` **statement**, which inserts or updates rows. They share a name but are unrelated.
- Typical uses: fixing outdated URLs, correcting misspellings and similar bulk text edits.

To apply it to stored data, combine it with `UPDATE`:

```sql
UPDATE tbl_name 
SET 
    field_name = REPLACE(field_name,
        string_to_find,
        string_to_replace)
WHERE
    conditions;
```

- The search for the text to replace is **case-sensitive**.

## MySQL REPLACE string function example

### Example 1: Correcting a spelling mistake in the products table
```sql
UPDATE products 
SET 
    productDescription = REPLACE(productDescription,
        'abuot',
        'about');
```
Every occurrence of the typo `abuot` in the `productDescription` column is changed to `about`. The source shows no output.

**Important caution:** the first argument must be the column name written **without quotes**. If you write it as a quoted string such as `'field_name'`, MySQL treats it as a literal, and the column gets overwritten with that literal text, destroying the existing data.

## Limitations
- `REPLACE()` does not understand regular expressions. The source suggests using a user-defined function (UDF) from an external library (it refers to "MySQL UDF with Regex") for pattern-based replacement.

## Key takeaways
- `REPLACE(str, old, new)` replaces all occurrences of `old` with `new`, matching case-sensitively.
- Use it inside `UPDATE ... SET col = REPLACE(col, ...)` for bulk fixes, and never quote the column name.

## Additional explanation (not from source)
- In MySQL 8.0 and later, the built-in `REGEXP_REPLACE()` function handles pattern-based replacement without a UDF.
