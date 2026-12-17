# MySQL LPAD() Function

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-string-functions/mysql-lpad/ |
| **Category** | MySQL String Functions |
| **Sample database** | classicmodels (`employees`) |
| **MySQL version notes** | None stated in source |

## Overview
`LPAD()` pads a string on its left side with a chosen set of characters until it reaches a target length. It is typically used to give values a uniform width, line text up in columns, or prepare data for display.

## Introduction to the MySQL LPAD() function

```sql
LPAD(string, length, pad_string)
```

- `string`: the value to pad.
- `length`: the total length the result should have after padding.
- `pad_string`: the characters used as padding.
- If any argument is `NULL`, the result is `NULL`.

## MySQL LPAD() function examples

### Example 1: Zero-padding numeric strings
Pad `'123'` with zeros to a fixed width of 5 characters:

```sql
SELECT 
  LPAD('123', 5, '0');
```
**Output:**
```text
+---------------------+
| LPAD('123', 5, '0') |
+---------------------+
| 00123               |
+---------------------+
1 row in set (0.00 sec)
```

Several inputs of different lengths all come out 5 characters wide:

```sql
SELECT 
   LPAD('123', 5, '0'),
   LPAD('1234', 5, '0'),
   LPAD('12345', 5, '0');
```
**Output:**
```text
+---------------------+----------------------+-----------------------+
| LPAD('123', 5, '0') | LPAD('1234', 5, '0') | LPAD('12345', 5, '0') |
+---------------------+----------------------+-----------------------+
| 00123               | 01234                | 12345                 |
+---------------------+----------------------+-----------------------+
1 row in set (0.00 sec)
```

### Example 2: Padding with spaces
Add two spaces in front of `MySQL` (5 characters padded to 7):

```sql
SELECT LPAD('MySQL',7, ' ');
```
**Output:**
```text
+----------------------+
| LPAD('MySQL',7, ' ') |
+----------------------+
|   MySQL              |
+----------------------+
1 row in set (0.00 sec)
```

### Example 3: Drawing an employee hierarchy with table data
Using the `employees` table (shown as a diagram in the source), a recursive CTE walks the reporting chain and `LPAD()` produces a row of hyphens whose length equals the employee's level, giving a tree-like display:

```sql
WITH RECURSIVE employee_paths AS
  ( SELECT employeeNumber,
           reportsTo managerNumber,
		   firstName,
           1 lvl
   FROM employees e
   WHERE reportsTo IS NULL
     UNION ALL
     SELECT e.employeeNumber,
            e.reportsTo,
			e.firstName,
            lvl+1
     FROM employees e
     INNER JOIN employee_paths ep ON ep.employeeNumber = e.reportsTo )
SELECT employeeNumber,
       managerNumber,
       lvl,
	   CONCAT_WS(' ',LPAD('',lvl, '-'), firstName) firstName
FROM employee_paths ep
ORDER BY lvl, firstName;
```
**Output:**
```text
+----------------+---------------+------+---------------+
| employeeNumber | managerNumber | lvl  | firstName     |
+----------------+---------------+------+---------------+
|           1002 |          NULL |    1 | - Diane       |
|           1076 |          1002 |    2 | -- Jeff       |
|           1056 |          1002 |    2 | -- Mary       |
|           1143 |          1056 |    3 | --- Anthony   |
|           1102 |          1056 |    3 | --- Gerard    |
|           1621 |          1056 |    3 | --- Mami      |
|           1088 |          1056 |    3 | --- William   |
|           1611 |          1088 |    4 | ---- Andy     |
|           1504 |          1102 |    4 | ---- Barry    |
|           1286 |          1143 |    4 | ---- Foon Yue |
|           1323 |          1143 |    4 | ---- George   |
|           1370 |          1102 |    4 | ---- Gerard   |
|           1188 |          1143 |    4 | ---- Julie    |
|           1501 |          1102 |    4 | ---- Larry    |
|           1165 |          1143 |    4 | ---- Leslie   |
|           1166 |          1143 |    4 | ---- Leslie   |
|           1337 |          1102 |    4 | ---- Loui     |
|           1702 |          1102 |    4 | ---- Martin   |
|           1401 |          1102 |    4 | ---- Pamela   |
|           1612 |          1088 |    4 | ---- Peter    |
|           1216 |          1143 |    4 | ---- Steve    |
|           1619 |          1088 |    4 | ---- Tom      |
|           1625 |          1621 |    4 | ---- Yoshimi  |
+----------------+---------------+------+---------------+
23 rows in set (0.00 sec)
```

How the query works:
- `WITH RECURSIVE employee_paths AS` begins a common table expression named `employee_paths`; `RECURSIVE` allows it to refer to itself.
- **Anchor (base) member:** selects employees whose `reportsTo` is `NULL`, i.e. top management with no manager, and gives them `lvl = 1`.
- `UNION ALL` joins the anchor rows with the rows produced by the recursive member.
- **Recursive member:** joins `employees e` to `employee_paths ep` on `ep.employeeNumber = e.reportsTo`, so each pass adds the direct reports of the employees found so far, with `lvl + 1`.
- The outer `SELECT` reads the finished CTE and returns:
  - `employeeNumber`: the employee's identifier.
  - `managerNumber`: the identifier of the employee's manager.
  - `lvl`: how deep the employee sits in the hierarchy.
  - `CONCAT_WS(' ', LPAD('', lvl, '-'), firstName)`: `LPAD('', lvl, '-')` pads an empty string with `lvl` hyphens to act as indentation, and `CONCAT_WS` joins it to the first name with a space.
- `ORDER BY lvl, firstName` lists rows level by level, alphabetically within each level.

The source refers readers to its MySQL Recursive CTE tutorial for more on recursive CTEs.

## Key takeaways
- `LPAD(string, length, pad_string)` left-pads a string with the given characters to the specified total length.

## Additional explanation (not from source)
- If the input is already longer than `length`, `LPAD()` truncates it to `length` characters.
