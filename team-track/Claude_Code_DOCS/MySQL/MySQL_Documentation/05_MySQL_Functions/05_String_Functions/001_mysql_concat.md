# MySQL CONCAT() Function

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-string-functions/mysql-concat/ |
| **Category** | MySQL String Functions |
| **Sample database** | classicmodels (`employees`, `customers`) |
| **MySQL version notes** | None stated in source |

## Overview
`CONCAT()` glues several strings together into one. The page covers basic use, adjacent string literals, combining columns, and the main gotcha: any `NULL` argument makes the whole result `NULL`, with three ways to deal with it.

## Introduction to the CONCAT() function

```sql
CONCAT(string1, string2, string3, ...)
```

- Takes any number of string arguments.
- Returns one string made by joining them in order.
- Returns `NULL` if any argument is `NULL`.
- Numbers passed in are converted to their string form before joining.

## CONCAT() examples

### Example 1: Simple CONCAT
Join `'John'`, a space and `'Doe'` into a full name:
```sql
SELECT 
  CONCAT('John', ' ', 'Doe') full_name;
```
**Output:**
```text
+-----------+
| full_name |
+-----------+
| John Doe  |
+-----------+
1 row in set (0.01 sec)
```

When the parts are all quoted literals, you can also just write them next to each other:
```sql
SELECT 'John'  ' ' 'Doe' full_name;
```
**Output:**
```text
+-----------+
| full_name |
+-----------+
| John Doe  |
+-----------+
1 row in set (0.00 sec)
```

### Example 2: CONCAT with table data
Using the `employees` table from the sample database (diagram in the source), build each employee's full name:
```sql
SELECT 
  CONCAT(firstName, ' ', lastName) full_name 
FROM 
  employees;
```
**Output:**
```text
+-------------------+
| full_name         |
+-------------------+
| Diane Murphy      |
| Mary Patterson    |
| Jeff Firrelli     |
| William Patterson |
| Gerard Bondur     |
...
```

### Example 3: CONCAT with NULL values
Using the `customers` table (diagram in the source), combine `city` and `state`:
```sql
SELECT 
  city, 
  state, 
  CONCAT(city, ',', state) city_state 
FROM 
  customers;
```
**Output:**
```text
+-------------------+---------------+---------------------------+
| city              | state         | city_state                |
+-------------------+---------------+---------------------------+
| Nantes            | NULL          | NULL                      |
| Las Vegas         | NV            | Las Vegas,NV              |
| Melbourne         | Victoria      | Melbourne,Victoria        |
| Nantes            | NULL          | NULL                      |
| Stavern           | NULL          | NULL                      |
| San Rafael        | CA            | San Rafael,CA             |
...
```
Whenever `state` is `NULL`, the whole `city_state` value becomes `NULL`. Two remedies follow.

#### Remedy A: IF and IFNULL
```sql
SELECT 
  city, 
  state, 
  CONCAT(
    city, 
    IF(state IS NULL, '', ','), 
    IFNULL(state, '')
  ) city_state 
FROM 
  customers;
```
**Output:**
```text
+-------------------+---------------+---------------------------+
| city              | state         | city_state                |
+-------------------+---------------+---------------------------+
| Nantes            | NULL          | Nantes                    |
| Las Vegas         | NV            | Las Vegas,NV              |
| Melbourne         | Victoria      | Melbourne,Victoria        |
| Nantes            | NULL          | Nantes                    |
| Stavern           | NULL          | Stavern                   |
...
```
The three arguments:
- `city`: always included.
- `IF(state IS NULL, '', ',')`: an empty string when there is no state, otherwise a comma.
- `IFNULL(state, '')`: an empty string when there is no state, otherwise the state.

So the result is just the city when `state` is `NULL`, and `city,state` otherwise. (The source describes the empty strings as "a space", but `''` is an empty string.)

#### Remedy B: CONCAT_WS
`CONCAT_WS()` joins strings with a separator and skips `NULL` values:
```sql
SELECT 
  city, 
  state, 
  CONCAT_WS(',', city, state) city_state 
FROM 
  customers;
```
**Output:**
```text
+-------------------+---------------+---------------------------+
| city              | state         | city_state                |
+-------------------+---------------+---------------------------+
| Nantes            | NULL          | Nantes                    |
| Las Vegas         | NV            | Las Vegas,NV              |
| Melbourne         | Victoria      | Melbourne,Victoria        |
| Nantes            | NULL          | Nantes                    |
...
```

## Key takeaways
- `CONCAT()` combines several strings into one.
- If any argument is `NULL`, `CONCAT()` returns `NULL`.
- Handle `NULL`s with `IF`/`IFNULL`, or use `CONCAT_WS()`, which skips them.
