# MySQL Recursive CTE

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-basics/mysql-recursive-cte/ |
| **Category** | MySQL Basics › Common Table Expressions |
| **Sample database** | none (own demo table `employees` with `employee_id`, `employee_name`, `manager_id`) |
| **MySQL version notes** | CTEs require MySQL 8.0+ |

## Overview
A recursive CTE refers to itself so it can repeat a query step by step, which makes it suitable for walking through hierarchical data (such as an org chart) or generating sequences.

**Version note:** common table expressions exist only in MySQL 8.0 and later.

## Introduction to MySQL recursive CTE
A recursive CTE is a named temporary result set whose recursive part references the CTE itself, so it keeps iterating over data until a stopping condition is reached.

```sql
WITH RECURSIVE cte_name AS (
    initial_query  -- anchor member
    UNION ALL
    recursive_query -- recursive member that references to the CTE name
)
SELECT * FROM cte_name;
```

Three parts:
- **Anchor member:** the initial query that produces the starting result set.
- **Recursive member:** a query that references the CTE name. It is combined with the anchor via `UNION ALL` or `UNION DISTINCT`.
- **Termination condition:** recursion ends when the recursive member produces no rows.

Execution order:
1. Split the definition into anchor and recursive members.
2. Run the anchor to get the base result `R0`, which feeds the next iteration.
3. Run the recursive member with `Ri` as input to produce `Ri+1`.
4. Repeat step 3 until the recursive member returns an empty set (termination condition met).
5. Combine `R0` through `Rn` with `UNION ALL`.

## Recursive member restrictions
The recursive member may not contain:
- Aggregate functions such as MAX, MIN, SUM, AVG, COUNT
- `GROUP BY`
- `ORDER BY`
- `LIMIT`
- `DISTINCT`

- These limits apply only to the recursive member, not the anchor.
- According to the source, the `DISTINCT` restriction applies when `UNION` is used; with `UNION DISTINCT`, `DISTINCT` is allowed.
- The recursive member may reference the CTE name only once, and only in its `FROM` clause, never inside a subquery.

> **Added note (not from source):** per the MySQL 8.0 reference manual, `LIMIT` became allowed in the recursive member from MySQL 8.0.19; window functions are also not allowed there.

## Basic MySQL recursive CTE example

### Example 1: Count from 1 to 3
```sql
WITH RECURSIVE cte_count (n) 
AS (
      SELECT 1
      UNION ALL
      SELECT n + 1 
      FROM cte_count 
      WHERE n < 3
    )
SELECT n 
FROM cte_count;
```

**Output:**
```text
 n
---
 1
 2
 3
(3 rows)
```

- Anchor member: produces the starting value 1.

```sql
SELECT 1
```

- Recursive member (it references `cte_count`):

```sql
SELECT n + 1
FROM cte_count 
WHERE n < 3
```

- `n < 3` is the termination condition. When `n` reaches 3, the recursive member returns nothing and recursion stops.

The source includes two images: one labelling the parts of this CTE (anchor, recursive member, termination condition) and one showing the output 1, 2, 3.

Step by step:
- The anchor and recursive parts are separated.
- The anchor yields the first row (`SELECT 1`); the first iteration then works on n = 1 and produces 1 + 1 = 2.
- The second iteration works on 2 (n = 2) and produces 2 + 1 = 3.
- Before a third iteration with n = 3, the condition `n < 3` fails, so the query stops.
- The partial results 1, 2 and 3 are combined with `UNION ALL`.

## Using MySQL recursive CTE to traverse the hierarchical data

### Example 2: Walk an employee hierarchy
Create the table:

```sql
CREATE TABLE employees (
    employee_id INT PRIMARY KEY,
    employee_name VARCHAR(50),
    manager_id INT
);
```

Load sample data:

```sql
INSERT INTO employees VALUES
    (1, 'John Doe', NULL),         -- CEO, no manager
    (2, 'Jane Smith', 1),          -- Manager, reports to CEO
    (3, 'Bob Johnson', 2),         -- Employee, reports to Jane Smith
    (4, 'Alice Brown', 2),         -- Employee, reports to Jane Smith
    (5, 'Charlie Davis', 3);       -- Employee, reports to Bob Johnson
```

Traverse the hierarchy:

```sql
WITH RECURSIVE EmployeeHierarchy AS (
    SELECT
        employee_id,
        employee_name,
        manager_id,
        0 AS level
    FROM
        employees
    WHERE
        manager_id IS NULL -- Anchor member (root of the hierarchy)
        
    UNION ALL
    
    SELECT
        e.employee_id,
        e.employee_name,
        e.manager_id,
        eh.level + 1
    FROM
        employees e
    INNER JOIN
        EmployeeHierarchy eh ON e.manager_id = eh.employee_id -- Recursive member
)
-- Final query to select from the CTE
SELECT
    employee_id,
    employee_name,
    manager_id,
    level
FROM
    EmployeeHierarchy
ORDER BY
    level, employee_id;
```

**Output:**
```text
 employee_id | employee_name | manager_id | level
-------------+---------------+------------+-------
           1 | John Doe      |       NULL |     0
           2 | Jane Smith    |          1 |     1
           3 | Bob Johnson   |          2 |     2
           4 | Alice Brown   |          2 |     2
           5 | Charlie Davis |          3 |     3
(5 rows)
```

How it works:
- The CTE is named `EmployeeHierarchy`.
- The anchor selects the employee with no manager (`manager_id IS NULL`), i.e. the CEO at the top, with level 0.
- The recursive member joins `employees` to the CTE where an employee's `manager_id` equals an `employee_id` already in the CTE, moving one level down each time and adding 1 to `level`.
- The final query returns id, name, manager id and level, ordered by level and then employee id.

## Key takeaways
- Use a recursive CTE to traverse hierarchical data.

## Additional explanation (not from source)
- The source's outputs are shown in a plain-table style rather than the mysql client's boxed format; the values are what matter.
- MySQL stops runaway recursion after `cte_max_recursion_depth` iterations (default 1000), so always include a proper termination condition.
