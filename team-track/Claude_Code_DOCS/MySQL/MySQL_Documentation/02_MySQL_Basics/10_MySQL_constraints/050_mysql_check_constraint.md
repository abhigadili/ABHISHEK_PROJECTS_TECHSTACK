# MySQL CHECK Constraint

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-basics/mysql-check-constraint/ |
| **Category** | MySQL Basics › MySQL constraints |
| **Sample database** | none (own demo table `parts`) |
| **MySQL version notes** | CHECK constraints are enforced from MySQL 8.0.16; earlier versions parse and ignore them |

## Overview
A `CHECK` constraint makes sure that the values in a column, or a group of columns, satisfy a Boolean expression.

**Version note:** MySQL implemented SQL check constraints in 8.0.16. On older versions you can imitate them with a
view defined `WITH CHECK OPTION` or with a trigger.

## Introduction to the CHECK constraint
Before 8.0.16, `CREATE TABLE` accepted a table `CHECK` clause but MySQL silently ignored it:

```sql
CHECK(expression)
```

From 8.0.16 onward, `CREATE TABLE` supports the core features of both table and column `CHECK` constraints for all
storage engines. Syntax:

```sql
CONSTRAINT constraint_name 
CHECK (expression) 
[ENFORCED | NOT ENFORCED]
```

- **Name**: given after `CONSTRAINT`. If omitted, MySQL generates one following the pattern

  ```sql
  table_name_chk_n
  ```

  where `n` is 1, 2, 3, …; e.g. `parts_chk_1`, `parts_chk_2` for a `parts` table.
- **Expression**: a Boolean expression inside the parentheses. For every row it must evaluate to `TRUE` or `UNKNOWN`;
  if it evaluates to `FALSE`, the constraint is violated. MySQL treats 1 as true and 0 as false.
- **Enforcement**: `ENFORCED` (or leaving the clause out) creates and enforces the constraint; `NOT ENFORCED` creates
  it without enforcing it.

A `CHECK` constraint can be a table constraint, which may refer to several columns, or a column constraint, which may
refer only to its own column.

## CHECK constraint examples

### Example 1: CHECK constraints as column constraints
```sql
CREATE TABLE parts (
    part_no VARCHAR(18) PRIMARY KEY,
    description VARCHAR(40),
    cost DECIMAL(10,2 ) NOT NULL CHECK (cost >= 0),
    price DECIMAL(10,2) NOT NULL CHECK (price >= 0)
);
```

There are two column checks, one on `cost` and one on `price`. As no names were given, MySQL generated them. View
them with:

```sql
SHOW CREATE TABLE parts;
```

The source showed the output as a screenshot; the generated names are `parts_chk_1` and `parts_chk_2`.

Any insert or update that makes a check expression false is rejected:

```sql
INSERT INTO parts(part_no, description,cost,price) 
VALUES('A-001','Cooler',0,-100);
```

**Output (error):**
```text
Error Code: 3819. Check constraint 'parts_chk_2' is violated.
```

The negative price makes the `price` check false, so the row is rejected. (The source's prose writes the condition
as `price > 0`; the actual constraint is `price >= 0`.)

### Example 2: CHECK constraint as a table constraint
Drop the table:

```sql
DROP TABLE IF EXISTS parts;
```

Recreate it with an extra, named table-level check:

```sql
CREATE TABLE parts (
    part_no VARCHAR(18) PRIMARY KEY,
    description VARCHAR(40),
    cost DECIMAL(10,2 ) NOT NULL CHECK (cost >= 0),
    price DECIMAL(10,2) NOT NULL CHECK (price >= 0),
    CONSTRAINT parts_chk_price_gt_cost 
        CHECK(price >= cost)
);
```

The new clause guarantees that price is never below cost:

```sql
CONSTRAINT parts_chk_price_gt_cost CHECK(price >= cost)
```

Because a name was supplied, MySQL uses it.

```sql
SHOW CREATE TABLE parts;
```

The source showed a screenshot: the table-level check is listed at the end of the definition, after the columns.

Insert a part priced below its cost:

```sql
INSERT INTO parts(part_no, description,cost,price) 
VALUES('A-001','Cooler',200,100);
```

**Output (error):**
```text
Error Code: 3819. Check constraint 'parts_chk_price_gt_cost' is violated.
```

## Adding a CHECK constraint to an existing table
Unnamed:

```sql
ALTER TABLE table_name
ADD CHECK (expression);
```

Named:

```sql
ALTER TABLE table_name
ADD CONSTRAINT contraint_name
CHECK (expression);
```

### Example 3: Preventing `part_no` equal to `description`
```sql
ALTER TABLE parts
ADD CHECK (part_no <> description);
```

This insert is now rejected:

```sql
INSERT INTO parts 
VALUES('A','A',100,120);
```

**Output (error):**
```text
ERROR 3819 (HY000): Check constraint 'parts_chk_3' is violated.
```

## Removing a CHECK constraint

```sql
ALTER TABLE table_name
DROP CHECK constraint_name;
```

### Example 4: Dropping `parts_chk_3`
```sql
ALTER TABLE parts
DROP CHECK parts_chk_3;
```

## Key takeaways
- `CHECK` constraints ensure column values satisfy a Boolean condition (enforced from MySQL 8.0.16).
- Define one with `CHECK(expression)`, optionally named with `CONSTRAINT`.
- Add one with `ALTER TABLE ... ADD CHECK`; remove one with `ALTER TABLE ... DROP CHECK`.
