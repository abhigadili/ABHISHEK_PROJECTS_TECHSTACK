# MySQL REGEXP_REPLACE() Function

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-regular-expressions/mysql-regexp_replace/ |
| **Category** | MySQL Regular Expressions |
| **Sample database** | own demo table `contacts` |
| **MySQL version notes** | None stated in source |

## Overview
`REGEXP_REPLACE()` finds the parts of a string that match a regular expression and substitutes a new substring for them.

## Introduction to the MySQL REGEXP_REPLACE function

```sql
REGEXP_REPLACE(
   string, 
   pattern, 
   replacement, 
   position,  
   occurrence, 
   match_type
)
```

- `string`: the input in which matches are searched.
- `pattern`: the regular expression to match.
- `replacement`: the text that replaces each match.
- `position`: where searching starts; default 1 (beginning of the string).
- `occurrence`: which match to replace; the default 0 means **all** matches.
- `match_type`: a string of one or more flags controlling how matching is performed.

The function returns the string with the selected matches replaced. If `string`, `pattern` or `replacement` is `NULL`, the result is `NULL`.

## MySQL REGEXP_REPLACE function examples

### Example 1: Stripping non-digits from a phone number
```sql
SELECT 
  REGEXP_REPLACE('(212)-456-7890', '\\D', '') phone_number;
```
**Output:**
```text
+--------------+
| phone_number |
+--------------+
| 2124567890   |
+--------------+
1 row in set (0.01 sec)
```
`\\D` matches any non-digit, here `(`, `)` and `-`. Each one is replaced with an empty string, leaving only the digits.

### Example 2: The position argument
Start searching at position 6:

```sql
SELECT 
  REGEXP_REPLACE('(212)-456-7890', '\\D', '', 6) phone_number;
```
**Output:**
```text
+--------------+
| phone_number |
+--------------+
| (212)4567890 |
+--------------+
1 row in set (0.00 sec)
```
The parentheses lie before position 6 and are left alone; only the two `-` characters from position 6 onward are removed.

### Example 3: The occurrence argument
Replace only the first non-digit character:

```sql
SELECT 
 REGEXP_REPLACE('+1(484)-476-0002', '\\D', '', 1, 1) phone_number;
```
**Output:**
```text
+-----------------+
| phone_number    |
+-----------------+
| 1(484)-476-0002 |
+-----------------+
1 row in set (0.00 sec)
```
With `occurrence = 1`, just the first match (the leading `+`) is removed.

> **Added note (not from source):** the source text says the first non-digit is replaced "with a space",
> but the query (and its output) replace it with an empty string.

### Example 4: Cleaning phone numbers stored in a table
Step 1, create a `contacts` table:

```sql
CREATE TABLE contacts(
   id INT AUTO_INCREMENT,
   name VARCHAR(255) NOT NULL,
   phone VARCHAR(25) NOT NULL,
   PRIMARY KEY(id)
);
```

Step 2, insert five contacts:

```sql
INSERT INTO contacts (name, phone)
VALUES
    ('John Doe', '+1(484)-476-0002'),
    ('Jane Smith', '+1(555)-987-6543'),
    ('Bob Johnson', '+1(555)-555-5555'),
    ('Alice Brown', '+1(555)-111-2222'),
    ('Eve White', '+1(555)-999-8888');
```

Step 3, strip every non-digit from the phone numbers:

```sql
UPDATE 
  contacts 
SET 
  phone = REGEXP_REPLACE(phone, '\\D', '');
```
**Output:**
```text
Query OK, 5 rows affected (0.01 sec)
Rows matched: 5  Changed: 5  Warnings: 0
```
All five rows were changed.

Step 4, check the result:

```sql
SELECT * FROM contacts;
```
**Output:**
```text
+----+-------------+-------------+
| id | name        | phone       |
+----+-------------+-------------+
|  1 | John Doe    | 14844760002 |
|  2 | Jane Smith  | 15559876543 |
|  3 | Bob Johnson | 15555555555 |
|  4 | Alice Brown | 15551112222 |
|  5 | Eve White   | 15559998888 |
+----+-------------+-------------+
5 rows in set (0.00 sec)
```

## Key takeaways
- `REGEXP_REPLACE()` replaces regex matches with a new substring; optional `position`, `occurrence` (0 = all) and `match_type` refine the behaviour.
