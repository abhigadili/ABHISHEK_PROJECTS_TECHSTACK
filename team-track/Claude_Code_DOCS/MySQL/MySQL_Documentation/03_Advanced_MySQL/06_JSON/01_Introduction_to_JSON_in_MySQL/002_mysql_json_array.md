# MySQL JSON_ARRAY() Function

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-json/mysql-json_array/ |
| **Category** | MySQL JSON › Introduction to JSON in MySQL |
| **Sample database** | classicmodels (`employees`), plus own demo table `contacts` |
| **MySQL version notes** | None stated in source |

## Overview
This tutorial shows how `JSON_ARRAY()` builds a JSON array out of a list of values, both from literal values
and from columns of a table, and how the resulting arrays can be stored in a `JSON` column.

## Introduction to the JSON_ARRAY() function
- A JSON array is an ordered sequence of values wrapped in square brackets, for example:

```sql
["John", "Doe", 25, "MySQL Developer"]
```

- `JSON_ARRAY()` takes any number of values and returns them as one JSON array.

```sql
JSON_ARRAY(value1, value2, …)
```

- The arguments `value1`, `value2`, … are comma-separated values that become the elements of the array.
- The function is handy when you want to turn existing rows of data into JSON arrays.

## Examples

### Example 1: Creating a JSON array from literal values
```sql
SELECT 
    JSON_ARRAY('John','Doe', 25, 'MySQL Developer');
```
**Output:**
```text
+-------------------------------------------------+
| JSON_ARRAY('John','Doe', 25, 'MySQL Developer') |
+-------------------------------------------------+
| ["John", "Doe", 25, "MySQL Developer"]          |
+-------------------------------------------------+
1 row in set (0.00 sec)
```
The four values become the four elements of the array; strings are quoted and the number stays a number.

### Example 2: Creating JSON arrays from table data
The example uses the `employees` table of the sample database (the source shows its structure as a diagram).
It builds an array of first name, email and job title for employees 1002 and 1056:

```sql
SELECT 
  JSON_ARRAY(firstName, email, jobTitle)
FROM 
  employees 
WHERE 
  employeeNumber IN (1002, 1056);
```
**Output:**
```text
+--------------------------------------------------------+
| JSON_ARRAY(firstName, email, jobTitle)                 |
+--------------------------------------------------------+
| ["Diane", "[email protected]", "President"] |
| ["Mary", "[email protected]", "VP Sales"] |
+--------------------------------------------------------+
2 rows in set (0.00 sec)
```

> **Added note (not from source):** the e-mail addresses appear as `[email protected]` because the website
> obfuscates e-mail addresses; in a real query you would see the actual addresses from the `email` column.

To make the arrays easier to read, wrap the call in `JSON_PRETTY()`:

```sql
SELECT 
  JSON_PRETTY(
    JSON_ARRAY(firstName, email, jobTitle)
  ) 
FROM 
  employees 
WHERE 
  employeeNumber IN (1002, 1056);
```
**Output:**
```text
+----------------------------------------------------------------+
| JSON_PRETTY(JSON_ARRAY(firstName, email, jobTitle))            |
+----------------------------------------------------------------+
| [
  "Diane",
  "[email protected]",
  "President"
] |
| [
  "Mary",
  "[email protected]",
  "VP Sales"
] |
+----------------------------------------------------------------+
2 rows in set (0.00 sec)
```

### Example 3: Storing JSON arrays in a table
Step 1 - create a table with a `JSON` column:

```sql
CREATE TABLE contacts(
    employeeNumber INT PRIMARY KEY,
    data JSON
);
```

Step 2 - build an array (first name, extension, email) for every employee and insert it with
`INSERT INTO ... SELECT`:

```sql
INSERT INTO contacts(employeeNumber, data) 
SELECT 
  employeeNumber, 
  JSON_ARRAY(firstName, extension, email) 
FROM 
  employees;
```

`JSON_ARRAY()` produces one array per employee row, and the `INSERT INTO SELECT` statement writes those
arrays into `contacts`.

Step 3 - query the table:

```sql
SELECT * FROM contacts;
```
**Output (partial, as in the source):**
```text
+----------------+---------------------------------------------------------+
| employeeNumber | data                                                    |
+----------------+---------------------------------------------------------+
|           1002 | ["Diane", "x5800", "[email protected]"]      |
|           1056 | ["Mary", "x4611", "[email protected]"]     |
|           1076 | ["Jeff", "x9273", "[email protected]"]     |
|           1088 | ["William", "x4871", "[email protected]"] |
...
```

## Key takeaways
- `JSON_ARRAY()` turns a list of values into a JSON array.
