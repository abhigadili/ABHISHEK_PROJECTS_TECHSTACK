# MySQL ENUM

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-basics/mysql-enum/ |
| **Category** | MySQL Basics › MySQL data types |
| **Sample database** | none (own demo table `tickets`) |
| **MySQL version notes** | None stated in source |

## Overview
This tutorial explains the `ENUM` data type, which lets a column hold only one value out of a fixed list of strings that you declare when the column is created. It covers defining an `ENUM` column, inserting values (by name and by index), default behaviour, invalid values, filtering, sorting, and the pros and cons of the type.

## Introduction to MySQL ENUM data type
- An `ENUM` is a string object. The value stored must be one of the allowed values listed in the column definition.
- Syntax:

```sql
column_name ENUM('value1', 'value2', ..., 'valueN')
```

- `column_name` is the column that uses the `ENUM` type.
- `'value1'`, `'value2'`, … `'valueN'` form the comma-separated list of values the column is allowed to contain.

## MySQL ENUM data type example
The scenario: tickets need a priority of low, medium or high, so the `priority` column is declared as an `ENUM`.

### Example 1: Create a table with an ENUM column
```sql
CREATE TABLE tickets (
    id INT PRIMARY KEY AUTO_INCREMENT,
    title VARCHAR(255) NOT NULL,
    priority ENUM('Low', 'Medium', 'High') NOT NULL
);
```
- `priority` can only hold `Low`, `Medium` or `High`.
- Internally MySQL gives each member a numeric index: `Low` = 1, `Medium` = 2, `High` = 3.

### Example 2: Insert using an enumeration value
```sql
INSERT INTO tickets(title, priority)
VALUES('Scan virus for computer A', 'High');
```
The literal `'High'` is one of the declared members, so it is accepted.

### Example 3: Insert using the numeric index
```sql
INSERT INTO tickets(title, priority)
VALUES('Upgrade Windows OS for all computers', 1);
```
Instead of the word `Low`, the index `1` is supplied. Because `Low` maps to 1, the row gets priority `Low`.

### Example 4: Insert several rows
```sql
INSERT INTO tickets(title, priority)
VALUES('Install Google Chrome for Mr. John', 'Medium'),
      ('Create a new user for the new employee David', 'High');     
```

### Example 5: Default value when the ENUM column is omitted
Since `priority` is `NOT NULL`, leaving it out of an insert makes MySQL use the first member of the list as the default.

```sql
INSERT INTO tickets(title)
VALUES('Refresh the computer of Ms. Lily');
```

Contents of `tickets` afterwards:

```text
+----+----------------------------------------------+----------+
| id | title                                        | priority |
+----+----------------------------------------------+----------+
|  1 | Scan virus for computer A                    | High     |
|  2 | Upgrade Windows OS for all computers         | Low      |
|  3 | Install Google Chrome for Mr. John           | Medium   |
|  4 | Create a new user for the new employee David | High     |
|  5 | Refresh the computer of Ms. Lily             | Low      |
+----+----------------------------------------------+----------+
5 rows in set (0.00 sec)
```

Row 5 received `Low`, the first member.

### Example 6: Inserting an invalid value
- In non-strict SQL mode, an invalid value is stored as the empty string `''`, whose index is `0`.
- In strict SQL mode, an invalid value raises an error:

```sql
INSERT INTO tickets(title, priority)
VALUES('Invalid ticket',-1);
```

**Output:**
```text
ERROR 1265 (01000): Data truncated for column 'priority' at row 1
```

- An `ENUM` column may hold `NULL` if it is declared as nullable.

## Filtering MySQL ENUM values

### Example 7: Filter by member name
```sql
SELECT 
  * 
FROM 
  tickets 
WHERE 
  priority = 'High';
```

**Output:**
```text
+----+----------------------------------------------+----------+
| id | title                                        | priority |
+----+----------------------------------------------+----------+
|  1 | Scan virus for computer A                    | High     |
|  4 | Create a new user for the new employee David | High     |
+----+----------------------------------------------+----------+
```

### Example 8: Filter by index
`'High'` has index 3, so this query gives the same result as the previous one:

```sql
SELECT 
  * 
FROM 
  tickets 
WHERE 
  priority = 3;
```

## Sorting MySQL ENUM values
- `ENUM` values are sorted by their index numbers, not alphabetically. The sort order therefore follows the order in which members were declared.

### Example 9: Sort tickets from High to Low
```sql
SELECT 
  title, 
  priority 
FROM 
  tickets 
ORDER BY 
  priority DESC;
```

**Output:**
```text
+----------------------------------------------+----------+
| title                                        | priority |
+----------------------------------------------+----------+
| Scan virus for computer A                    | High     |
| Create a new user for the new employee David | High     |
| Install Google Chrome for Mr. John           | Medium   |
| Upgrade Windows OS for all computers         | Low      |
| Refresh the computer of Ms. Lily             | Low      |
+----------------------------------------------+----------+
5 rows in set (0.01 sec)
```

- Recommended practice: declare the members in the order you want them to sort.

## Advantages of ENUM data type
- **Data validation:** only the predefined options can be stored, which protects data integrity.
- **Readability:** the stored values are meaningful words, so the data is easy to understand.
- **Space efficiency:** values are kept internally as integers, which take less room than the strings themselves.

## Limitations of ENUM data type
- **Limited flexibility:** adding or removing members usually means altering the table, which can be an involved operation.
- **Portability:** `ENUM` is MySQL-specific and other database systems may not support it.
- **Maintenance:** as an application changes, keeping the list of members up to date can make the schema harder to maintain.

## Key takeaways
- Use `ENUM` for columns that must hold one of a small, fixed set of allowed values.

## Additional explanation (not from source)
- Because sorting and numeric comparison use the index, `priority = 3` and `priority = 'High'` are equivalent only as long as the member order in the definition does not change.
