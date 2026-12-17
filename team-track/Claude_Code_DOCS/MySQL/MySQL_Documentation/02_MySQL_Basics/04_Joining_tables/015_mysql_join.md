# MySQL Join

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-basics/mysql-join/ |
| **Category** | MySQL Basics › Joining tables |
| **Sample database** | own demo tables `members`, `committees` (plus classicmodels `orders`/`orderdetails` for motivation) |
| **MySQL version notes** | Source states MySQL does not support `FULL OUTER JOIN` |

## Overview
This tutorial surveys the join clauses MySQL offers in a `SELECT` statement - inner, left, right and cross join - and
demonstrates each on two small demo tables.

## Introduction to MySQL join clauses
- A relational database is made of related tables connected through shared columns called **foreign key columns**.
  As a result, each individual table holds only part of the business picture.
- Example: in the sample database, `orders` and `orderdetails` are connected by `orderNumber` (diagram in source).
  Complete order information requires data from both tables - which is what joins are for.
- A **join** links data from one table (a **self-join**) or several tables based on the values of the columns they
  have in common.
- MySQL supports these joins:
  - Inner join
  - Left join
  - Right join
  - Cross join
- The join clause goes in the `SELECT` statement after the `FROM` clause.
- **Version note:** MySQL does not support `FULL OUTER JOIN` (as stated by the source).

## Setting up sample tables
**Step 1 - create `members` and `committees`:**

```sql
CREATE TABLE members (
    member_id INT AUTO_INCREMENT,
    name VARCHAR(100),
    PRIMARY KEY (member_id)
);

CREATE TABLE committees (
    committee_id INT AUTO_INCREMENT,
    name VARCHAR(100),
    PRIMARY KEY (committee_id)
);
```

**Step 2 - insert rows:**

```sql
INSERT INTO members(name)
VALUES('John'),('Jane'),('Mary'),('David'),('Amelia');

INSERT INTO committees(name)
VALUES('John'),('Mary'),('Amelia'),('Joe');
```

**Step 3 - view the data:**

```sql
SELECT * FROM members;
```
**Output:**
```text
+-----------+--------+
| member_id | name   |
+-----------+--------+
|         1 | John   |
|         2 | Jane   |
|         3 | Mary   |
|         4 | David  |
|         5 | Amelia |
+-----------+--------+
5 rows in set (0.00 sec)
```

```sql
SELECT * FROM committees;
```
**Output:**
```text
+--------------+--------+
| committee_id | name   |
+--------------+--------+
|            1 | John   |
|            2 | Mary   |
|            3 | Amelia |
|            4 | Joe    |
+--------------+--------+
4 rows in set (0.00 sec)
```

Some members sit on committees and some do not; likewise, some committee members appear in `members` and some do not.

## MySQL INNER JOIN clause
Syntax for joining `table_1` and `table_2`:

```sql
SELECT column_list
FROM table_1
INNER JOIN table_2 ON join_condition;
```

- The condition is called the **join predicate**.
- Each row of the first table is compared with each row of the second table. When a pair satisfies the condition, a
  new row combining the columns of both is added to the result. So an inner join returns only **matching** rows.
- When the condition is an equality (`=`) on columns with the same name in both tables, `USING` can replace `ON`:

```sql
SELECT column_list
FROM table_1
INNER JOIN table_2 USING (column_name);
```

### Example 1: Members who are also committee members (ON)
```sql
SELECT 
    m.member_id, 
    m.name AS member, 
    c.committee_id, 
    c.name AS committee
FROM
    members m
INNER JOIN committees c ON c.name = m.name;
```
**Output:**
```text
+-----------+--------+--------------+-----------+
| member_id | member | committee_id | committee |
+-----------+--------+--------------+-----------+
|         1 | John   |            1 | John      |
|         3 | Mary   |            2 | Mary      |
|         5 | Amelia |            3 | Amelia    |
+-----------+--------+--------------+-----------+
3 rows in set (0.00 sec)
```
Rows are matched on the `name` column of both tables. (The source shows a Venn diagram: only the overlapping area of
the two tables.)

### Example 2: The same inner join with USING
```sql
SELECT 
    m.member_id, 
    m.name AS member, 
    c.committee_id, 
    c.name AS committee
FROM
    members m
INNER JOIN committees c USING(name);
```
**Output** (exactly as shown in the source):
```text
 member_id | member | committee_id | committee
-----------+--------+--------------+-----------
         1 | John   |            1 | John
         1 | John   |            5 | John
         3 | Mary   |            2 | Mary
         3 | Mary   |            6 | Mary
         5 | Amelia |            3 | Amelia
         5 | Amelia |            7 | Amelia
         6 | John   |            1 | John
         6 | John   |            5 | John
         8 | Mary   |            2 | Mary
         8 | Mary   |            6 | Mary
        10 | Amelia |            3 | Amelia
        10 | Amelia |            7 | Amelia
(12 rows)
```
> **Added note (not from source):** this output does not match the sample data created above; it appears to have
> been captured after the `INSERT` statements had been run twice (duplicate names with ids 6-10 and 5-8). With the
> data as set up above, the `USING` query returns the same three rows as Example 1.

## MySQL LEFT JOIN clause
- A left join also needs a join predicate and introduces the idea of a **left** table and a **right** table.
- It starts from the left table and compares each of its rows with every row in the right table.
- Matching pairs produce a combined row, as with an inner join.
- When a left-table row has no match, a row is still produced, containing the left row's columns and `NULL` for every
  right-table column.
- In short: a left join returns **all** left-table rows, with right-table data where a match exists and `NULL`s
  where it does not.

Syntax:

```sql
SELECT column_list 
FROM table_1 
LEFT JOIN table_2 ON join_condition;
```

With `USING` (when the matching column has the same name in both tables):

```sql
SELECT column_list 
FROM table_1 
LEFT JOIN table_2 USING (column_name);
```

### Example 3: Left join members to committees
```sql
SELECT 
    m.member_id, 
    m.name AS member, 
    c.committee_id, 
    c.name AS committee
FROM
    members m
LEFT JOIN committees c USING(name);
```
**Output:**
```text
+-----------+--------+--------------+-----------+
| member_id | member | committee_id | committee |
+-----------+--------+--------------+-----------+
|         1 | John   |            1 | John      |
|         2 | Jane   |         NULL | NULL      |
|         3 | Mary   |            2 | Mary      |
|         4 | David  |         NULL | NULL      |
|         5 | Amelia |            3 | Amelia    |
+-----------+--------+--------------+-----------+
5 rows in set (0.00 sec)
```
(The source shows a Venn diagram: the whole left circle.) The source then repeats the identical `LEFT JOIN ... USING`
statement as the "USING syntax" example; it is the same query as above, so it is merged here.

### Example 4: Members who are not on any committee
Add `WHERE ... IS NULL` to keep only unmatched left rows:

```sql
SELECT 
    m.member_id, 
    m.name AS member, 
    c.committee_id, 
    c.name AS committee
FROM
    members m
LEFT JOIN committees c USING(name)
WHERE c.committee_id IS NULL;
```
**Output:**
```text
+-----------+--------+--------------+-----------+
| member_id | member | committee_id | committee |
+-----------+--------+--------------+-----------+
|         2 | Jane   |         NULL | NULL      |
|         4 | David  |         NULL | NULL      |
+-----------+--------+--------------+-----------+
2 rows in set (0.00 sec)
```
This pattern generally finds rows in the left table that have no counterpart in the right table. (Venn diagram in
source: the left circle minus the overlap.)

## MySQL RIGHT JOIN clause
- A right join is a left join with the roles reversed: selection starts from the **right** table.
- Every right-table row is returned; when no left-table row matches, the left-table columns are `NULL`.

Syntax:

```sql
SELECT column_list 
FROM table_1 
RIGHT JOIN table_2 ON join_condition;
```

With `USING`:

```sql
SELECT column_list 
FROM table_1 
RIGHT JOIN table_2 USING (column_name);
```

To find right-table rows with no match in the left table, add `WHERE ... IS NULL`:

```sql
SELECT column_list 
FROM table_1 
RIGHT JOIN table_2 USING (column_name)
WHERE column_table_1 IS NULL;
```

### Example 5: Right join with ON
```sql
SELECT 
    m.member_id, 
    m.name AS member, 
    c.committee_id, 
    c.name AS committee
FROM
    members m
RIGHT JOIN committees c on c.name = m.name;
```
**Output:**
```text
+-----------+--------+--------------+-----------+
| member_id | member | committee_id | committee |
+-----------+--------+--------------+-----------+
|         1 | John   |            1 | John      |
|         3 | Mary   |            2 | Mary      |
|         5 | Amelia |            3 | Amelia    |
|      NULL | NULL   |            4 | Joe       |
+-----------+--------+--------------+-----------+
4 rows in set (0.00 sec)
```
(Venn diagram in source: the whole right circle.)

### Example 6: Right join with USING
```sql
SELECT 
    m.member_id, 
    m.name AS member, 
    c.committee_id, 
    c.name AS committee
FROM
    members m
RIGHT JOIN committees c USING(name);
```
**Output** (exactly as shown in the source):
```text
 member_id | member | committee_id | committee
-----------+--------+--------------+-----------
         1 | John   |            1 | John
         1 | John   |            5 | John
         3 | Mary   |            2 | Mary
         3 | Mary   |            6 | Mary
         5 | Amelia |            3 | Amelia
         5 | Amelia |            7 | Amelia
         6 | John   |            1 | John
         6 | John   |            5 | John
         8 | Mary   |            2 | Mary
         8 | Mary   |            6 | Mary
        10 | Amelia |            3 | Amelia
        10 | Amelia |            7 | Amelia
      NULL | NULL   |            4 | Joe
      NULL | NULL   |            8 | Joe
(14 rows)
```
> **Added note (not from source):** as with Example 2, this output reflects duplicated sample data. With the data set
> up above, the result matches Example 5 (four rows).

### Example 7: Committee members who are not in `members`
```sql
SELECT 
    m.member_id, 
    m.name AS member, 
    c.committee_id, 
    c.name AS committee
FROM
    members m
RIGHT JOIN committees c USING(name)
WHERE m.member_id IS NULL;
```
**Output** (as shown in the source):
```text
 member_id | member | committee_id | committee
-----------+--------+--------------+-----------
 NULL      | NULL   |            4 | Joe
 NULL      | NULL   |            8 | Joe
(2 rows)
```
(Venn diagram in source: the right circle minus the overlap.)
> **Added note (not from source):** with the sample data as set up above, only the `Joe` row with `committee_id` 4
> would appear.

## MySQL CROSS JOIN clause
- Unlike the other joins, `CROSS JOIN` has **no join condition**.
- It produces the **Cartesian product**: every row of the first table combined with every row of the second.
- If the first table has `n` rows and the second `m` rows, the result has `n x m` rows.

Syntax:

```sql
SELECT select_list
FROM table_1
CROSS JOIN table_2;
```

### Example 8: Cross join members with committees
```sql
SELECT 
    m.member_id, 
    m.name AS member, 
    c.committee_id, 
    c.name AS committee
FROM
    members m
CROSS JOIN committees c;
```
**Output:**
```text
+-----------+--------+--------------+-----------+
| member_id | member | committee_id | committee |
+-----------+--------+--------------+-----------+
|         1 | John   |            4 | Joe       |
|         1 | John   |            3 | Amelia    |
|         1 | John   |            2 | Mary      |
|         1 | John   |            1 | John      |
|         2 | Jane   |            4 | Joe       |
|         2 | Jane   |            3 | Amelia    |
|         2 | Jane   |            2 | Mary      |
|         2 | Jane   |            1 | John      |
|         3 | Mary   |            4 | Joe       |
|         3 | Mary   |            3 | Amelia    |
|         3 | Mary   |            2 | Mary      |
|         3 | Mary   |            1 | John      |
|         4 | David  |            4 | Joe       |
|         4 | David  |            3 | Amelia    |
|         4 | David  |            2 | Mary      |
|         4 | David  |            1 | John      |
|         5 | Amelia |            4 | Joe       |
|         5 | Amelia |            3 | Amelia    |
|         5 | Amelia |            2 | Mary      |
|         5 | Amelia |            1 | John      |
+-----------+--------+--------------+-----------+
20 rows in set (0.00 sec)
```
5 members x 4 committees = 20 rows.

Cross joins are handy for generating planning data - for example, sales planning built from the cross join of
customers, products and years.

## Key takeaways
- MySQL supports inner, left, right and cross joins (but not `FULL OUTER JOIN`).
- Inner join: only matching rows. Left/right join: all rows of the left/right table, with `NULL`s where unmatched.
- Add `WHERE <other side> IS NULL` to a left/right join to find rows with no match.
- `USING (column)` is shorthand for an equality join on a same-named column.
- Cross join: Cartesian product, no join condition.
