# MySQL UNIQUE Constraint

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-basics/mysql-unique-constraint/ |
| **Category** | MySQL Basics › MySQL constraints |
| **Sample database** | none (own demo tables `suppliers`, `contacts`) |
| **MySQL version notes** | None stated in source |

## Overview
A `UNIQUE` constraint is an integrity rule that prevents duplicate values in a column or in a combination of
columns — for example, user email addresses or customer phone numbers. It can be written as a column constraint or
as a table constraint.

## UNIQUE constraint syntax

Single column, as a column constraint:

```sql
CREATE TABLE table_name(
    ...,
    column1 datatype UNIQUE,
    ...
);
```

Any insert or update that would duplicate a value in `column1` is rejected with an error.

Multiple columns, as a table constraint (uniqueness is judged on the combination of values):

```sql
CREATE TABLE table_name(
   ...
   column1 datatype,
   column2 datatype,
   ...,
   UNIQUE(column1, column2)
);
```

If you don't name the constraint, MySQL generates a name. To name it yourself:

```sql
[CONSTRAINT constraint_name]
UNIQUE(column_list)
```

## UNIQUE constraint example

### Example 1: A table with two UNIQUE constraints
```sql
CREATE TABLE suppliers (
    supplier_id INT AUTO_INCREMENT,
    name VARCHAR(255) NOT NULL,
    phone VARCHAR(15) NOT NULL UNIQUE,
    address VARCHAR(255) NOT NULL,
    PRIMARY KEY (supplier_id),
    CONSTRAINT uc_name_address UNIQUE (name,address)
);
```

The first constraint is on `phone` (column level):

```sql
phone VARCHAR(12) NOT NULL UNIQUE
```

> **Added note (not from source):** the source's excerpt here says `VARCHAR(12)`, while the actual
> `CREATE TABLE` uses `VARCHAR(15)`; the table definition is what gets created.

The second covers `name` and `address` together (table level):

```sql
CONSTRAINT uc_name_address UNIQUE (name , address)
```

Insert a supplier:

```sql
INSERT INTO suppliers(name, phone, address) 
VALUES( 'ABC Inc', 
       '(408)-908-2476',
       '4000 North 1st Street');
```

Insert another supplier with the same phone number:

```sql
INSERT INTO suppliers(name, phone, address) 
VALUES( 'XYZ Corporation','(408)-908-2476','3000 North 1st Street');
```

**Output (error):**
```text
Error Code: 1062. Duplicate entry '(408)-908-2476' for key 'phone'
```

With a different phone number the insert works:

```sql
INSERT INTO suppliers(name, phone, address) 
VALUES( 'XYZ Corporation','(408)-908-3333','3000 North 1st Street');
```

Now insert a row repeating an existing name and address pair:

```sql
INSERT INTO suppliers(name, phone, address) 
VALUES( 'ABC Inc', 
       '(408)-908-1111',
       '4000 North 1st Street');
```

**Output (error):**
```text
Error Code: 1062. Duplicate entry 'ABC Inc-4000 North 1st Street' for key 'uc_name_address'
```

The `uc_name_address` constraint was violated.

## UNIQUE constraint and NULL
MySQL treats each `NULL` as distinct for unique checks, so a nullable unique column can hold many `NULL`s.

### Example 2: Multiple NULLs in a unique column
```sql
CREATE TABLE contacts(
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    phone VARCHAR(20) UNIQUE
)
```

`phone` is unique but nullable. Insert rows, two of them with `NULL` phones:

```sql
INSERT INTO contacts(name, phone)
VALUES
   ('Alice','(408)-102-2456'),
   ('John', NULL),
   ('Jane', NULL);   
```

No duplicate error occurs.

```sql
SELECT * FROM contacts;
```

**Output:**
```text
+----+-------+----------------+
| id | name  | phone          |
+----+-------+----------------+
|  1 | Alice | (408)-102-2456 |
|  2 | John  | NULL           |
|  3 | Jane  | NULL           |
+----+-------+----------------+
3 rows in set (0.00 sec)
```

## UNIQUE constraints and indexes
For each unique constraint MySQL creates a matching `UNIQUE` index and uses it to enforce the rule.

```sql
SHOW CREATE TABLE suppliers;
```

The source showed the output as a screenshot; it lists two unique indexes on `suppliers`: `phone` and
`uc_name_address`.

To list all indexes of the table:

```sql
SHOW INDEX FROM suppliers;
```

(Output shown as a screenshot in the source: the `PRIMARY` index plus the `phone` and `uc_name_address` unique
indexes.)

## Dropping a unique constraint
Use either `DROP INDEX` or `ALTER TABLE`:

```sql
DROP INDEX index_name ON table_name;
```

```sql
ALTER TABLE table_name
DROP INDEX index_name;
```

### Example 3: Dropping `uc_name_address`
```sql
DROP INDEX uc_name_address ON suppliers;
```

Verify:

```sql
SHOW INDEX FROM suppliers;
```

The source showed the result as a screenshot: the `uc_name_address` index no longer appears. (The source text
refers to it as `uc_name_unique` at this point, which is a slip for `uc_name_address`.)

## Adding a unique constraint
To add one to an existing table:

```sql
ALTER TABLE table_name
ADD CONSTRAINT constraint_name 
UNIQUE (column_list);
```

### Example 4: Adding `uc_name_address` back
```sql
ALTER TABLE suppliers
ADD CONSTRAINT uc_name_address 
UNIQUE (name,address);
```

The source showed a screenshot of the indexes with `uc_name_address` present again.

MySQL refuses to add the constraint if the data already in those columns contains duplicates.

## Key takeaways
- A `UNIQUE` constraint enforces distinct values in a column or a group of columns.
- Multiple `NULL`s are allowed in a nullable unique column.
- Each unique constraint is backed by a unique index; drop it with `DROP INDEX` / `ALTER TABLE ... DROP INDEX`, add
  it with `ALTER TABLE ... ADD CONSTRAINT ... UNIQUE`.
