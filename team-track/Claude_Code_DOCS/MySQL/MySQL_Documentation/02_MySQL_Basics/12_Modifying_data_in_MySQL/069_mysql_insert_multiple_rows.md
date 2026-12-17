# MySQL Insert Multiple Rows

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-basics/mysql-insert-multiple-rows/ |
| **Category** | MySQL Basics › Modifying data in MySQL |
| **Sample database** | none (own demo table `projects`) |
| **MySQL version notes** | None stated in source |

## Overview
This tutorial covers adding many rows with a single `INSERT` statement, the size limit imposed by `max_allowed_packet`, and how `LAST_INSERT_ID()` behaves after a multi-row insert.

## MySQL INSERT multiple rows statement
Syntax:

```sql
INSERT INTO table_name (column_list) 
VALUES 
  (value_list_1), 
  (value_list_2),
   ... 
  (value_list_n);
```

- Put the target table name after `INSERT INTO`.
- Give the list of columns to fill. The list is optional, but when present every column needs a matching value.
- After `VALUES`, write a comma-separated list of rows. Each row's value count must equal the number of columns in `column_list`.
- To insert rows coming from a query, use `INSERT INTO ... SELECT` instead.

### MySQL INSERT multiple rows limit
- In principle there is no limit on how many rows one `INSERT` can carry.
- In practice, if the statement is larger than the `max_allowed_packet` setting, the server raises a `packet too large` error and closes the connection.

Check the current value:

```sql
SHOW VARIABLES LIKE 'max_allowed_packet';
```

**Output:**
```text
+--------------------+----------+
| Variable_name      | Value    |
+--------------------+----------+
| max_allowed_packet | 67108864 |
+--------------------+----------+
1 row in set (0.01 sec)
```

- The value is in bytes, and may differ on your server.

Change it with `SET GLOBAL`, where `size` is the new maximum packet size in bytes:

```sql
SET GLOBAL max_allowed_packet=size;
```

- `max_allowed_packet` does not limit `INSERT INTO .. SELECT`; that form can insert any number of rows.

## MySQL INSERT multiple rows examples

### Example 1: Insert multiple rows into a table
Create the demo table:

```sql
CREATE TABLE projects(
  project_id INT AUTO_INCREMENT, 
  name VARCHAR(100) NOT NULL, 
  start_date DATE, 
  end_date DATE, 
  PRIMARY KEY(project_id)
);
```

Insert two rows at once:

```sql
INSERT INTO projects(name, start_date, end_date) 
VALUES 
  ('AI for Marketing', '2019-08-01', '2019-12-31'), 
  ('ML for Sales', '2019-05-15', '2019-11-20');
```

**Output:**
```text
Query OK, 2 rows affected (0.01 sec)
```

Verify:

```sql
SELECT * FROM projects;
```

**Output:**
```text
+------------+------------------+------------+------------+
| project_id | name             | start_date | end_date   |
+------------+------------------+------------+------------+
|          1 | AI for Marketing | 2019-08-01 | 2019-12-31 |
|          2 | ML for Sales     | 2019-05-15 | 2019-11-20 |
+------------+------------------+------------+------------+
2 rows in set (0.00 sec)
```

(The source also shows the same result as a screenshot.)

### Example 2: LAST_INSERT_ID() after a multi-row insert
After a multi-row insert, `LAST_INSERT_ID()` gives the `AUTO_INCREMENT` value of the **first** row that statement inserted, not the last.

Insert three rows:

```sql
INSERT INTO projects(name, start_date, end_date) 
VALUES 
  ('NeuroSynthIQ', '2023-12-01', '2024-12-31'), 
  ('QuantumMind Explorer', '2023-05-15', '2024-12-20'), 
  ('SentientBot Assistant', '2023-05-15','2024-10-20');
```

```sql
SELECT * FROM projects;
```

**Output:**
```text
+------------+-----------------------+------------+------------+
| project_id | name                  | start_date | end_date   |
+------------+-----------------------+------------+------------+
|          1 | AI for Marketing      | 2019-08-01 | 2019-12-31 |
|          2 | ML for Sales          | 2019-05-15 | 2019-11-20 |
|          3 | NeuroSynthIQ          | 2023-12-01 | 2024-12-31 |
|          4 | QuantumMind Explorer  | 2023-05-15 | 2024-12-20 |
|          5 | SentientBot Assistant | 2023-05-15 | 2024-10-20 |
+------------+-----------------------+------------+------------+
5 rows in set (0.00 sec)
```

```sql
SELECT LAST_INSERT_ID();
```

**Output:**
```text
+------------------+
| LAST_INSERT_ID() |
+------------------+
|                3 |
+------------------+
1 row in set (0.00 sec)
```

The function returned 3, the id of the first of the three new rows, rather than 5.

## Key takeaways
- A single `INSERT` statement can insert many rows by listing several value tuples after `VALUES`.
- The statement size is capped by `max_allowed_packet`.
- `LAST_INSERT_ID()` reports the first generated id of a multi-row insert.

## Additional explanation (not from source)
- To get the id of the last row in a multi-row insert, add (number of rows - 1) to `LAST_INSERT_ID()`; this holds when ids are allocated consecutively, which is the usual case for a single statement.
