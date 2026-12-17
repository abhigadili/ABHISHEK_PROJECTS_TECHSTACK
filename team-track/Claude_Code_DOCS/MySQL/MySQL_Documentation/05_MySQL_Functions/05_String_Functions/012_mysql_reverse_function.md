# MySQL REVERSE() Function

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-string-functions/mysql-reverse-function/ |
| **Category** | MySQL String Functions |
| **Sample database** | classicmodels (`employees`) and own demo table `words` |
| **MySQL version notes** | None stated in source |

## Overview
`REVERSE()` returns a string with its characters in the opposite order.

## Introduction to MySQL REVERSE() function

```sql
REVERSE(string)
```

- `string`: the value to reverse.
- The result is the string read backwards; a `NULL` input returns `NULL`.

## MySQL REVERSE() function examples

### Example 1: Reversing a literal
```sql
SELECT REVERSE('ABC');
```
**Output:**
```text
+----------------+
| REVERSE('ABC') |
+----------------+
| CBA            |
+----------------+
1 row in set (0.00 sec)
```

### Example 2: Reversing table data
Using the `employees` table (shown as an image in the source), reverse each employee's first name:

```sql
SELECT 
  firstName, 
  reverse(firstName) 
FROM
  employees;
```
**Output:**
```text
+-----------+--------------------+
| firstName | reverse(firstName) |
+-----------+--------------------+
| Diane     | enaiD              |
| Mary      | yraM               |
| Jeff      | ffeJ               |
| William   | mailliW            |
| Gerard    | drareG             |
| Anthony   | ynohtnA            |
...
```

### Example 3: Detecting palindromes
A palindrome reads the same in both directions (for example `"level"`). You can test for one by comparing a value with its reversed form.

Step 1, create a table for the words:

```sql
CREATE TABLE words(
  id INT AUTO_INCREMENT PRIMARY KEY,
  word VARCHAR(255) NOT NULL
);
```

Step 2, add some rows:

```sql
INSERT INTO words(word)
VALUES('radar'), ('level'),('deified'),('man'),('12321');
```

Step 3, compare each word with its reverse:

```sql
SELECT 
  word, 
  REVERSE(word), 
  (
    word = REVERSE(word)
  ) palindrome 
FROM 
  words;
```
**Output:**
```text
+---------+---------------+------------+
| word    | REVERSE(word) | palindrome |
+---------+---------------+------------+
| radar   | radar         |          1 |
| level   | level         |          1 |
| deified | deified       |          1 |
| man     | nam           |          0 |
| 12321   | 12321         |          1 |
+---------+---------------+------------+
```
The comparison evaluates to 1 (true) for palindromes and 0 (false) otherwise; only `man` is not a palindrome.

## Key takeaways
- `REVERSE()` reverses the order of characters in a string.
