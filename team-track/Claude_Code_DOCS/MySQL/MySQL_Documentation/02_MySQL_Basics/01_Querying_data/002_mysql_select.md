# MySQL SELECT

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-basics/mysql-select/ |
| **Category** | MySQL Basics › Querying data |
| **Sample database** | none |
| **MySQL version notes** | None stated in source |

## Overview
This tutorial shows that in MySQL a `SELECT` statement does not have to reference a table. You can use it to
evaluate expressions and call built-in functions, and you can rename the output column with a column alias.

## SELECT without a FROM clause
Normally `SELECT` reads from a table:

```sql
SELECT select_list
FROM table_name;
```

In MySQL the `FROM` clause is optional, so this form is valid:

```sql
SELECT select_list;
```

### Example 1: A simple calculation
```sql
SELECT 1 + 1;    
```
**Output:**
```text
+-------+
| 1 + 1 |
+-------+
|     2 |
+-------+
1 row in set (0.00 sec)    
```

### Example 2: Calling a function with no arguments - NOW()
MySQL ships with many built-in functions (string, date, math, ...), and `SELECT` can execute them. `NOW()` returns
the current date and time of the server MySQL is running on:

```sql
SELECT NOW();
```
**Output:**
```text
+---------------------+
| NOW()               |
+---------------------+
| 2021-07-26 08:08:02 |
+---------------------+
1 row in set (0.00 sec)
```
`NOW()` takes no parameters, but you still write the parentheses `()` after its name to call it.

### Example 3: Calling a function with arguments - CONCAT()
When a function has parameters, you pass arguments to it. `CONCAT()` takes one or more strings and joins them into
one string:

```sql
SELECT CONCAT('John',' ','Doe');
```
**Output:**
```text
+--------------------------+
| CONCAT('John',' ','Doe') |
+--------------------------+
| John Doe                 |
+--------------------------+
1 row in set (0.00 sec)
```

## Column alias
By default, the result-set column is named after the expression written in the `SELECT` clause. A **column alias**
gives it a different name:

```sql
SELECT expression AS column_alias;
```

Put `AS` and the alias after the expression. `AS` is optional, so this is equivalent:

```sql
SELECT expression column_alias;
```

### Example 4: Alias without spaces
```sql
SELECT CONCAT('John',' ','Doe') AS name;
```
**Output:**
```text
+----------+
| name     |
+----------+
| John Doe |
+----------+
1 row in set (0.00 sec)
```

### Example 5: Alias containing spaces
If the alias contains spaces, wrap it in quotes:

```sql
SELECT
  CONCAT('Jane', ' ', 'Doe') AS 'Full name';
```
**Output** (exactly as shown in the source):
```text
+-----------+
| Full name |
+-----------+
| John Doe  |
+-----------+
1 row in set (0.00 sec)
```
> **Added note (not from source):** the source's output shows `John Doe`, but the query concatenates `'Jane'`, so the
> actual value returned would be `Jane Doe`. The output above is kept as published.

## Key takeaways
- MySQL's `SELECT` does not require a `FROM` clause; you can use it to evaluate expressions and functions.
- Give a column an alias (with or without `AS`) to make the result more readable; quote aliases that contain spaces.
