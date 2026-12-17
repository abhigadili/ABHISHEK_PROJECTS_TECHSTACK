# MySQL CONCAT_WS() Function

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-string-functions/mysql-concat_ws/ |
| **Category** | MySQL String Functions |
| **Sample database** | classicmodels (`employees`, `customers`) |
| **MySQL version notes** | None stated in source |

## Overview
`CONCAT_WS` means "concatenate with separator". It joins several strings into one, inserting a chosen separator between them, and is typically used to combine values from different columns.

## Introduction to the CONCAT_WS() function

```sql
CONCAT_WS(separator, string1, string2, string3, ...)
```

- `separator`: the text placed between the joined strings.
- `string1`, `string2`, `string3`, ...: the strings to join.

Behaviour:
- Returns one string with the arguments joined by `separator`.
- If `separator` is `NULL`, the result is `NULL`.
- Empty strings are kept, but `NULL` string arguments are skipped.

## CONCAT_WS() examples

### Example 1: Simple CONCAT_WS
Join two strings with a comma:
```sql
SELECT CONCAT_WS(',', 'John', 'Doe') full_name;
```
**Output:**
```text
+-----------+
| full_name |
+-----------+
| John,Doe  |
+-----------+
1 row in set (0.00 sec)
```
`'John'` and `'Doe'` are joined with `,`, giving `'John,Doe'`.

### Example 2: CONCAT_WS with table data
Using the `employees` table (diagram in the source), join first and last names with a space, sorted by last name:
```sql
SELECT CONCAT_WS(' ', firstName, lastName) full_name
FROM employees
ORDER BY lastName;
```
**Output:**
```text
+-------------------+
| full_name         |
+-------------------+
| Gerard Bondur     |
| Loui Bondur       |
| Larry Bott        |
| Anthony Bow       |
| Pamela Castillo   |
...
```
The result has a single column, `full_name`, with every employee's full name.

### Example 3: CONCAT_WS with NULL values
Using the `customers` table (diagram in the source), join city and state with a comma:
```sql
SELECT 
  customerName, 
  CONCAT_WS(',', city, state) address 
FROM 
  customers 
ORDER BY 
  customerName;
```
**Output:**
```text
+------------------------------------+---------------------------+
| customerName                       | address                   |
+------------------------------------+---------------------------+
| Alpha Cognac                       | Toulouse                  |
| American Souvenirs Inc             | New Haven,CT              |
| Amica Models & Co.                 | Torino                    |
| ANG Resellers                      | Madrid                    |
| Anna's Decorations, Ltd            | North Sydney,NSW          |
| Anton Designs, Ltd.                | Madrid                    |
| Asian Shopping Network, Co         | Singapore                 |
| Asian Treasures, Inc.              | Cork,Co. Cork             |
```
Where `state` is `NULL`, it is simply left out (and no stray comma appears).

## Key takeaways
- `CONCAT_WS(separator, ...)` joins strings with a separator.
- It skips `NULL` arguments (but keeps empty strings); a `NULL` separator makes the result `NULL`.
