# MySQL Foreign Key

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-basics/mysql-foreign-key/ |
| **Category** | MySQL Basics › MySQL constraints |
| **Sample database** | classicmodels (`customers`, `orders`, `employees` for concepts); own demo database `fkdemo` |
| **MySQL version notes** | None stated in source |

## Overview
A foreign key is a column (or set of columns) in one table that points to a column (or set of columns) in another
table. It constrains the data in both tables so that MySQL can enforce referential integrity. This tutorial covers
the concept, the syntax and reference options, examples of each action, dropping a foreign key and disabling
foreign key checks.

## Introduction to foreign keys
The source illustrates this with the `customers` and `orders` tables (shown as a diagram):

- A customer has zero or more orders; each order belongs to exactly one customer — a **one-to-many** relationship.
- The relationship is implemented by the `customerNumber` column in `orders`, which refers to the
  `customerNumber` primary key in `customers`.
- `customers` is the **parent** (referenced) table; `orders` is the **child** (referencing) table.
- Foreign key columns in the child usually refer to the parent's primary key columns.
- A table may have several foreign keys, each pointing at a different parent table.
- With the constraint in place, each foreign key value in the child must either match a row in the parent or be
  `NULL` (see the `SET NULL` example).

So every `orders` row has a `customerNumber` found in `customers`, and many orders may share the same
`customerNumber`.

### Self-referencing foreign key
Parent and child can be the same table. In the sample `employees` table (shown as a diagram), the `reportTo` column
refers to `employeeNumber`, the table's own primary key. This records who reports to whom: each employee has zero
or one manager, and may have zero or many subordinates. Such a key is called recursive or self-referencing.

## FOREIGN KEY syntax
Used inside `CREATE TABLE` or `ALTER TABLE`:

```sql
[CONSTRAINT constraint_name]
FOREIGN KEY [foreign_key_name] (column_name, ...)
REFERENCES parent_table(colunm_name,...)
[ON DELETE reference_option]
[ON UPDATE reference_option]
```

- `CONSTRAINT constraint_name` names the constraint; omit it and MySQL generates a name.
- After `FOREIGN KEY` list the child columns (comma-separated). The foreign key name is optional too.
- After `REFERENCES` give the parent table and the referenced columns.
- `ON DELETE` / `ON UPDATE` choose what happens to child rows when the parent key values are deleted or updated.

### Reference options
- `CASCADE`: deleting or updating a parent row deletes or updates the matching child rows automatically.
- `SET NULL`: deleting or updating a parent row sets the child's foreign key column(s) to `NULL`.
- `RESTRICT`: a parent row that has matching child rows cannot be deleted or updated.
- `NO ACTION`: same as `RESTRICT`.
- `SET DEFAULT`: understood by the parser, but both InnoDB and NDB reject it.

MySQL fully supports `RESTRICT`, `CASCADE` and `SET NULL`. Without `ON DELETE`/`ON UPDATE`, the default is
`RESTRICT`.

## FOREIGN KEY examples
Create a demo database:

```sql
CREATE DATABASE fkdemo;

USE fkdemo;
```

### Example 1: RESTRICT and NO ACTION
Create `categories` and `products`:

```sql
CREATE TABLE categories(
  categoryId INT AUTO_INCREMENT PRIMARY KEY, 
  categoryName VARCHAR(100) NOT NULL
) ENGINE = INNODB;
CREATE TABLE products(
  productId INT AUTO_INCREMENT PRIMARY KEY, 
  productName VARCHAR(100) NOT NULL, 
  categoryId INT, 
  CONSTRAINT fk_category FOREIGN KEY (categoryId) 
                         REFERENCES categories(categoryId)
) ENGINE = INNODB;
```

`products.categoryId` references `categories.categoryId`. No `ON UPDATE`/`ON DELETE` is given, so both default to
`RESTRICT`.

1. Insert two categories:

```sql
INSERT INTO categories(categoryName)
VALUES
    ('Smartphone'),
    ('Smartwatch');
```

2. Query them:

```sql
SELECT * FROM categories;
```

The source showed the result as a screenshot: `categoryId` 1 = Smartphone, 2 = Smartwatch.

3. Insert a product in category 1 — this succeeds because category 1 exists:

```sql
INSERT INTO products(productName, categoryId)
VALUES('iPhone',1);
```

4. Insert a product with a category that doesn't exist:

```sql
INSERT INTO products(productName, categoryId)
VALUES('iPad',3);
```

**Output (error):**
```text
Error Code: 1452. Cannot add or update a child row: a foreign key constraint fails (`fkdemo`.`products`, CONSTRAINT `fk_category` FOREIGN KEY (`categoryId`) REFERENCES `categories` (`categoryId`) ON DELETE RESTRICT ON UPDATE RESTRICT)
```

5. Change category 1's id to 100:

```sql
UPDATE categories
SET categoryId = 100
WHERE categoryId = 1;
```

**Output (error):**
```text
Error Code: 1451. Cannot delete or update a parent row: a foreign key constraint fails (`fkdemo`.`products`, CONSTRAINT `fk_category` FOREIGN KEY (`categoryId`) REFERENCES `categories` (`categoryId`) ON DELETE RESTRICT ON UPDATE RESTRICT)
```

`RESTRICT` blocks changing or deleting category 1 because product 1 still refers to it.

### Example 2: CASCADE
1. Drop `products`:

```sql
DROP TABLE products;
```

2. Recreate it with cascading update and delete:

```sql
CREATE TABLE products(
    productId INT AUTO_INCREMENT PRIMARY KEY,
    productName varchar(100) not null,
    categoryId INT NOT NULL,
    CONSTRAINT fk_category
    FOREIGN KEY (categoryId) 
    REFERENCES categories(categoryId)
        ON UPDATE CASCADE
        ON DELETE CASCADE
) ENGINE=INNODB;
```

3. Insert four products:

```sql
INSERT INTO products(productName, categoryId)
VALUES
    ('iPhone', 1), 
    ('Galaxy Note',1),
    ('Apple Watch',2),
    ('Samsung Galary Watch',2);
```

4. Query them:

```sql
SELECT * FROM products;
```

The source showed a screenshot of the four products: two in category 1 and two in category 2.

5. Change category 1 to 100:

```sql
UPDATE categories
SET categoryId = 100
WHERE categoryId = 1;
```

6. Check categories:

```sql
SELECT * FROM categories;
```

Screenshot in source: the Smartphone category now has `categoryId` 100.

7. Check products:

```sql
SELECT * FROM products;
```

Screenshot in source: the two products that had `categoryId` 1 now show 100, because of `ON UPDATE CASCADE`.

8. Delete category 2:

```sql
DELETE FROM categories
WHERE categoryId = 2;
```

9. Check categories:

```sql
SELECT * FROM categories;
```

Screenshot in source: only category 100 remains.

10. Check products:

```sql
SELECT * FROM products;
```

Screenshot in source: the two category-2 products are gone, removed automatically by `ON DELETE CASCADE`.

### Example 3: SET NULL
1. Drop both tables:

```sql
DROP TABLE IF EXISTS categories;
DROP TABLE IF EXISTS products;
```

> **Added note (not from source):** with the foreign key still present, dropping the parent (`categories`) before
> the child (`products`) normally fails with an error; dropping `products` first avoids this.

2. Recreate them, this time with `SET NULL` actions:

```sql
CREATE TABLE categories(
    categoryId INT AUTO_INCREMENT PRIMARY KEY,
    categoryName VARCHAR(100) NOT NULL
)ENGINE=INNODB;

CREATE TABLE products(
    productId INT AUTO_INCREMENT PRIMARY KEY,
    productName varchar(100) not null,
    categoryId INT,
    CONSTRAINT fk_category
    FOREIGN KEY (categoryId) 
        REFERENCES categories(categoryId)
        ON UPDATE SET NULL
        ON DELETE SET NULL 
)ENGINE=INNODB;
```

3. Insert categories:

```sql
INSERT INTO categories(categoryName)
VALUES
    ('Smartphone'),
    ('Smartwatch');
```

4. Insert products:

```sql
INSERT INTO products(productName, categoryId)
VALUES
    ('iPhone', 1), 
    ('Galaxy Note',1),
    ('Apple Watch',2),
    ('Samsung Galary Watch',2);
```

5. Change category 1 to 100:

```sql
UPDATE categories
SET categoryId = 100
WHERE categoryId = 1;
```

6. Check categories:

```sql
SELECT * FROM categories;
```

Screenshot in source: Smartphone now has `categoryId` 100.

7. Check products (the source shows only a screenshot here, no statement): the two products that were in
   category 1 now have `categoryId` `NULL`, due to `ON UPDATE SET NULL`.

8. Delete category 2:

```sql
DELETE FROM categories 
WHERE categoryId = 2;
```

9. Check products:

```sql
SELECT * FROM products;
```

Screenshot in source: the two former category-2 products now also have `categoryId` `NULL`, due to
`ON DELETE SET NULL`.

## Dropping a foreign key constraint

```sql
ALTER TABLE table_name 
DROP FOREIGN KEY constraint_name;
```

- After `ALTER TABLE`, name the table that owns the foreign key.
- After `DROP FOREIGN KEY`, give the constraint name — the one supplied or generated when the key was created.

To find a generated constraint name, use:

```sql
SHOW CREATE TABLE table_name;
```

For example:

```sql
SHOW CREATE TABLE products;
```

The source showed the output as a screenshot; it reveals one foreign key constraint on `products`, named
`fk_category`. Drop it:

```sql
ALTER TABLE products 
DROP FOREIGN KEY fk_category;
```

Confirm by viewing the table definition again:

```sql
SHOW CREATE TABLE products;
```

Screenshot in source: the `CONSTRAINT fk_category ... FOREIGN KEY` clause is no longer in the definition.

## Disabling foreign key checks
Turning off foreign key checks is handy, for example, when importing CSV data. With checks on you must load parent
tables before child tables; with checks off you can load tables in any order.

Disable:

```sql
SET foreign_key_checks = 0;
```

Re-enable:

```sql
SET foreign_key_checks = 1;
```

## Key takeaways
- A foreign key links child rows to parent rows and enforces referential integrity.
- Reference options: `CASCADE`, `SET NULL`, `RESTRICT`/`NO ACTION` (default), and `SET DEFAULT` (rejected by
  InnoDB and NDB).
- Drop a foreign key with `ALTER TABLE ... DROP FOREIGN KEY`, looking up its name with `SHOW CREATE TABLE`.
- `foreign_key_checks` can be switched off temporarily, e.g. during data loads.

## Additional explanation (not from source)
- `DROP FOREIGN KEY` removes the constraint but leaves the index MySQL created on the foreign key column; drop it
  separately with `DROP INDEX` if you no longer need it.
