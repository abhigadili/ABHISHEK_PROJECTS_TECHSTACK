# MySQL DROP COLUMN

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-basics/mysql-drop-column/ |
| **Category** | MySQL Basics › Working with tables |
| **Sample database** | none - own demo tables `posts`, `categories` |
| **MySQL version notes** | None stated in source |

## Overview
How to remove one or more columns from a table with `ALTER TABLE ... DROP COLUMN`, and what to watch out for.

## Introduction to DROP COLUMN

```sql
ALTER TABLE table_name
DROP COLUMN column_name;
```

- After `ALTER TABLE`, name the table that holds the column.
- In the `DROP COLUMN` clause, name the column to remove.

The word `COLUMN` is optional, so this shorter form also works:

```sql
ALTER TABLE table_name
DROP column_name;
```

To drop several columns in one statement:

```sql
ALTER TABLE table_name
DROP COLUMN column_name_1,
DROP COLUMN column_name_2,
...;
```

Before removing a column, consider:
- Stored procedures, views, triggers and other objects that refer to the column become invalid and must be
  edited by hand.
- Application code that uses the column must also change, which costs time and effort.
- On a large table, dropping a column can hurt database performance while it runs.

## DROP COLUMN examples

Create a `posts` table:

```sql
CREATE TABLE posts (
    id INT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    excerpt VARCHAR(400),
    content TEXT,
    created_at DATETIME,
    updated_at DATETIME
);
```

Remove `excerpt`:

```sql
ALTER TABLE posts
DROP COLUMN excerpt;
```

Check the structure:

```sql
DESCRIBE posts;
```

**Output:** shown in the source only as a screenshot - `posts` without the `excerpt` column.

Drop `created_at` and `updated_at` together:

```sql
ALTER TABLE posts
DROP COLUMN created_at,
DROP COLUMN updated_at;
```

Verify:

```sql
DESCRIBE posts;
```

**Output:** shown in the source only as a screenshot - the remaining columns of `posts`.

### Dropping a column that is a foreign key

Dropping a foreign key column produces an error.

First, create `categories`:

```sql
CREATE TABLE categories (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255)
);
```

Second, add `category_id` to `posts`:

```sql
ALTER TABLE posts 
ADD COLUMN category_id INT NOT NULL;
```

Third, make `category_id` a foreign key referencing `categories.id`:

```sql
ALTER TABLE posts 
ADD CONSTRAINT fk_cat 
FOREIGN KEY (category_id) 
REFERENCES categories(id);
```

Fourth, try to drop `category_id`:

```sql
ALTER TABLE posts
DROP COLUMN category_id;
```

**Error:**
```text
Error Code: 1553. Cannot drop index 'fk_cat': needed in a foreign key constraint
```

The foreign key constraint has to be dropped first; then the column can be removed.

## Key takeaways
- `ALTER TABLE ... DROP [COLUMN]` removes one or more columns.
- Check dependent objects and code first, and remove any foreign key constraint on the column before dropping it.

## Additional explanation (not from source)
- The constraint here would be removed with `ALTER TABLE posts DROP FOREIGN KEY fk_cat;`.
