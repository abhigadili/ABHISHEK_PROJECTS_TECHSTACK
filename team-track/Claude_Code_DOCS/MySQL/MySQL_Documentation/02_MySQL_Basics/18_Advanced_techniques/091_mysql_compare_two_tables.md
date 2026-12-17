# MySQL Compare Two Tables

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-basics/mysql-compare-two-tables/ |
| **Category** | MySQL Basics › Advanced techniques |
| **Sample database** | none (own demo tables `t1`, `t2`) |
| **MySQL version notes** | None stated in source |

## Overview
This tutorial shows how to compare the contents of two tables and pick out the rows that exist in one table
but have no exact counterpart in the other.

A typical use is data migration: when data moves from a legacy database into a new database whose schema
differs, you want to prove that the migration was accurate. To do that, you compare a table in the new
database with its counterpart in the old one and list any rows that do not match.

## The general technique
The tutorial uses two tables, `t1` and `t2`, and works in two steps.

**Step 1 – stack the rows of both tables with `UNION ALL`.** Select only the columns that should be compared:

```sql
SELECT 
  t1.pk, 
  t1.c1 
FROM 
  t1 
UNION ALL 
SELECT 
  t2.pk, 
  t2.c1 
FROM 
  t2
```

- `t1.pk` and `t2.pk` are the primary key columns of the two tables.
- `t1.c1` and `t2.c1` are the columns being compared. (The source text says "t2.c2" in its explanation, but the
  query itself uses `t2.c1`.)

**Step 2 – group by the key plus the compared columns, and keep groups that appear only once.** When a row is
identical in both tables, its group contains two rows, so `COUNT(*)` is 2. When a row exists in only one table
(or differs), its group has a count of 1:

```sql
SELECT pk, c1
FROM
 (
   SELECT t1.pk, t1.c1
   FROM t1
   UNION ALL
   SELECT t2.pk, t2.c1
   FROM t2
)  t
GROUP BY pk, c1
HAVING COUNT(*) = 1
ORDER BY pk
```

If every compared value matches, this query returns no rows at all.

## Comparing two tables example

### Example 1: Create the demo tables
```sql
CREATE TABLE t1(
  id int auto_increment primary key, 
  title varchar(255)
);

CREATE TABLE t2(
  id int auto_increment primary key, 
  title varchar(255), 
  note varchar(255)
);
```
`t2` has an extra `note` column, simulating a new schema that differs from the old one.

### Example 2: Load data into both tables
```sql
INSERT INTO t1(title) 
VALUES 
  ('row 1'), 
  ('row 2'), 
  ('row 3');
  
INSERT INTO t2(title, note) 
SELECT 
  title, 
  'data migration' 
FROM 
  t1;
```
Three rows go into `t1`; they are then copied into `t2`, with the `note` column set to `'data migration'`.

### Example 3: Compare `id` and `title` when the tables match
```sql
SELECT 
  id, 
  title 
FROM 
  (
    SELECT 
      id, 
      title 
    FROM 
      t1 
    UNION ALL 
    SELECT 
      id, 
      title 
    FROM 
      t2
  ) tbl 
GROUP BY 
  id, 
  title 
HAVING 
  count(*) = 1 
ORDER BY 
  id;
```
**Output:**
```text
Empty set (0.00 sec)
```
Nothing is returned because every row has a matching row in the other table.

### Example 4: Add a row to `t2` only and compare again
```sql
INSERT INTO t2(title, note) 
VALUES 
  ('new row 4', 'new');
```

Running the same comparison query again:

```sql
SELECT 
  id, 
  title 
FROM 
  (
    SELECT 
      id, 
      title 
    FROM 
      t1 
    UNION ALL 
    SELECT 
      id, 
      title 
    FROM 
      t2
  ) tbl 
GROUP BY 
  id, 
  title 
HAVING 
  count(*) = 1 
ORDER BY 
  id;
```
**Output:**
```text
+----+-----------+
| id | title     |
+----+-----------+
|  4 | new row 4 |
+----+-----------+
1 row in set (0.00 sec)
```
The new row exists only in `t2`, so its group has a count of 1 and it is reported as unmatched.

## Key takeaways
- Combine both tables with `UNION ALL`, then use `GROUP BY` with `HAVING COUNT(*) = 1` to find rows that are not
  matched in the other table.

## Additional explanation (not from source)
- `UNION ALL` is required here; a plain `UNION` would remove duplicates, so matched rows would collapse to a
  count of 1 and be reported as unmatched.
- The output does not tell you which table the unmatched row came from. You can add a literal column (for
  example `'t1' AS src`) to each half of the union and select `MIN(src)` to find out.
