# MySQL REGEXP_LIKE() Function

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-regular-expressions/mysql-regexp_like/ |
| **Category** | MySQL Regular Expressions |
| **Sample database** | classicmodels (`products`) and own demo table `contacts` |
| **MySQL version notes** | None stated in source |

## Overview
`REGEXP_LIKE()` checks whether a string matches a regular expression, returning 1 if it does and 0 if it does not.

## Introduction to MySQL REGEXP_LIKE function

```sql
REGEXP_LIKE(string, pattern, match_type)
```

> **Added note (not from source):** the source's syntax line spells the name `REGEX_LIKE`; the function is
> `REGEXP_LIKE`, as used in all its examples, so the syntax above is corrected.

- `string`: the input to test.
- `pattern`: the regular expression.
- `match_type`: optional string of one or more flags; e.g. `c` for case-sensitive and `i` for case-insensitive matching.
- If `string` or `pattern` is `NULL`, the result is `NULL`.

## MySQL REGEXP_LIKE() function examples

### Example 1: Simple checks
Does `MySQL 8.0` contain digits, a dot, then digits (`"\\d+\\.\\d+"`)?

```sql
SELECT REGEXP_LIKE("MySQL 8.0","\\d+\\.\\d+");
```
**Output:**
```text
+----------------------------------------+
| REGEXP_LIKE("MySQL 8.0","\\d+\\.\\d+") |
+----------------------------------------+
|                                      1 |
+----------------------------------------+
1 row in set (0.01 sec)
```
The substring `8.0` satisfies the pattern, so the function returns 1.

Without a decimal part there is no match:

```sql
SELECT REGEXP_LIKE("MySQL 8","\\d+\\.\\d+");
```
**Output:**
```text
+--------------------------------------+
| REGEXP_LIKE("MySQL 8","\\d+\\.\\d+") |
+--------------------------------------+
|                                    0 |
+--------------------------------------+
1 row in set (0.00 sec)
```

### Example 2: Filtering table data
Using the `products` table (shown as a diagram in the source), list products whose name begins with four digits (`"^\\d{4}"`):

```sql
SELECT 
  productName 
FROM 
  products 
WHERE 
  REGEXP_LIKE(productName, "^\\d{4}");
```
**Output:**
```text
+---------------------------------------------+
| productName                                 |
+---------------------------------------------+
| 1969 Harley Davidson Ultimate Chopper       |
| 1952 Alpine Renault 1300                    |
| 1996 Moto Guzzi 1100i                       |
| 2003 Harley-Davidson Eagle Drag Bike        |
| 1972 Alfa Romeo GTA                         |
...
```
In the `WHERE` clause, a row is kept whenever `REGEXP_LIKE()` returns 1 for its product name.

### Example 3: Validating data with a CHECK constraint
Create a `contacts` table with `id`, `name` and `email`:

```sql
CREATE TABLE contacts(
  id INT AUTO_INCREMENT, 
  name VARCHAR(255) NOT NULL, 
  email VARCHAR(300) NOT NULL, 
  PRIMARY KEY(id)
);
```

To make sure only properly formatted e-mails are stored, attach a `CHECK` constraint that calls `REGEXP_LIKE()`. The constraint is evaluated every time a value is inserted into or updated in the `email` column:

```sql
ALTER TABLE 
  contacts 
ADD 
  CONSTRAINT email_validation CHECK (
     REGEXP_LIKE(email, "^\\S+@\\S+\\.\\S+$") = 1
  );
```

The pattern is deliberately simple. For stricter validation, the source offers this regex based on the RFC 2822 standard:

```text
/[a-z0-9!#$%&'*+/=?^_`{|}~-]+(?:\.[a-z0-9!#$%&'*+/=?^_`{|}~-]+)*@(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+[a-z0-9](?:[a-z0-9-]*[a-z0-9])?/g
```

Inserting a row with a valid address succeeds:

```sql
INSERT INTO contacts(name, email) 
VALUES("John Doe", "[email protected]");
```

> **Added note (not from source):** `[email protected]` is how the downloaded page rendered an e-mail address
> hidden by the website's e-mail obfuscation; the original was a valid address. Substitute any address
> such as `john.doe@example.com` when trying this.

Inserting an invalid address violates the constraint and the row is rejected:

```sql
INSERT INTO contacts(name, email) 
VALUES("Jane Doe", "jane.doe@mysqltutorial");
```
**Output:**
```text
ERROR 3819 (HY000): Check constraint 'email_validation' is violated.
```

Updating an existing e-mail to an invalid value is likewise refused:

```sql
UPDATE 
  contacts 
SET 
  email = 'invalid email' 
WHERE 
  id = 1;
```

## Key takeaways
- `REGEXP_LIKE(string, pattern[, match_type])` returns 1 if the string matches the pattern, 0 if not, `NULL` for `NULL` inputs.
- It can be used in `WHERE` clauses and in `CHECK` constraints to validate data.

## Additional explanation (not from source)
- `CHECK` constraints are enforced only from MySQL 8.0.16; in earlier versions they are parsed but ignored.
