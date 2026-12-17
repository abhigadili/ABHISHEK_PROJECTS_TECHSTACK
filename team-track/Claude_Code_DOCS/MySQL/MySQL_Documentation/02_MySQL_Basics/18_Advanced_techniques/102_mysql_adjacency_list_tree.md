# MySQL Adjacency List Model

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-basics/mysql-adjacency-list-tree/ |
| **Category** | MySQL Basics › Advanced techniques |
| **Sample database** | none (own demo table `category`) |
| **MySQL version notes** | Recursive CTEs used for tree queries require MySQL 8.0+ |

## Overview
Hierarchical data shows up everywhere: blog categories, product hierarchies, organisation charts. MySQL offers
several ways to store such trees, and the adjacency list model is the simplest and most popular. In this model
every node stores a reference to its parent; the top node has no parent.

## Introduction to adjacency list model
The source illustrates the model with a tree of electronics product categories (shown as an image). Key terms:

- **Root (top) node:** `Electronics`.
- **Children / parent:** `Laptops`, `Cameras & photo` and `Phones & Accessories` are children of `Electronics`;
  conversely, `Electronics` is their parent.
- **Leaf nodes:** nodes without children, e.g. `Laptops`, `PC`, `Android`, `iOS`. **Non-leaf nodes** have at
  least one child.
- **Descendants:** a node's children, grandchildren and so on. **Ancestors:** its parent, grandparent and so on.

### Example 1: The `category` table
```sql
CREATE TABLE category (
  id int(10) unsigned NOT NULL AUTO_INCREMENT, 
  title varchar(255) NOT NULL, 
  parent_id int(10) unsigned DEFAULT NULL, 
  PRIMARY KEY (id), 
  FOREIGN KEY (parent_id) REFERENCES category (id) ON DELETE CASCADE ON UPDATE CASCADE
);
```
Each row is one node, identified by `id`. `parent_id` is a foreign key that points back to `id` in the same
table, i.e. it is the pointer to the parent.

## Inserting data
The root has no parent, so its `parent_id` is `NULL`. Every other node has exactly one parent.

### Example 2: Insert the root
```sql
INSERT INTO category(title, parent_id) 
VALUES 
  ('Electronics', NULL);
```

### Example 3: Insert non-root nodes
For a non-root node, set `parent_id` to the parent's id. For example, `Laptops & PC`, `Cameras & photo` and
`Phones & Accessories` get `parent_id` 1:

```sql
INSERT INTO category(title, parent_id) 
VALUES 
  ('Laptops & PC', 1);

INSERT INTO category(title, parent_id) 
VALUES 
  ('Laptops', 2);
INSERT INTO category(title, parent_id) 
VALUES 
  ('PC', 2);

INSERT INTO category(title, parent_id) 
VALUES 
  ('Cameras & photo', 1);
INSERT INTO category(title, parent_id) 
VALUES 
  ('Camera', 5);
INSERT INTO category(title, parent_id) 
VALUES 
  ('Phones & Accessories', 1);
INSERT INTO category(title, parent_id) 
VALUES 
  ('Smartphones', 7);
INSERT INTO category(title, parent_id) 
VALUES 
  ('Android', 8);
INSERT INTO category(title, parent_id) 
VALUES 
  ('iOS', 8);

INSERT INTO category(title, parent_id) 
VALUES 
  ('Other Smartphones', 8);
INSERT INTO category(title, parent_id) 
VALUES 
  ('Batteries', 7);
INSERT INTO category(title, parent_id) 
VALUES 
  ('Headsets', 7);
INSERT INTO category(title, parent_id) 
VALUES 
  ('Screen Protectors', 7);
```
Resulting ids: 1 Electronics, 2 Laptops & PC, 3 Laptops, 4 PC, 5 Cameras & photo, 6 Camera,
7 Phones & Accessories, 8 Smartphones, 9 Android, 10 iOS, 11 Other Smartphones, 12 Batteries, 13 Headsets,
14 Screen Protectors.

## Finding the root node
The root is the row whose `parent_id` is `NULL`.

### Example 4
```sql
SELECT
    id, title
FROM
    category
WHERE
    parent_id IS NULL;
```
Shown as a screenshot in the source: the single row `Electronics`.

## Finding the immediate children of a node

### Example 5: Children of the root
```sql
SELECT
    id, title
FROM
    category
WHERE
    parent_id = 1;
```
Shown as a screenshot in the source: the three direct children of `Electronics`.

## Finding the leaf nodes
A leaf has no children, so a `LEFT JOIN` to possible children finds no match.

### Example 6
```sql
SELECT
    c1.id, c1.title
FROM
    category c1
        LEFT JOIN
    category c2 ON c2.parent_id = c1.id
WHERE
    c2.id IS NULL;
```
Shown as a screenshot in the source: all nodes that have no children.

## Querying the whole tree
**Version note:** recursive common table expressions (CTEs) are available from MySQL 8.0.

### Example 7: Full tree with path strings
```sql
WITH RECURSIVE category_path (id, title, path) AS
(
  SELECT id, title, title as path
    FROM category
    WHERE parent_id IS NULL
  UNION ALL
  SELECT c.id, c.title, CONCAT(cp.path, ' > ', c.title)
    FROM category_path AS cp JOIN category AS c
      ON cp.id = c.parent_id
)
SELECT * FROM category_path
ORDER BY path;
```
The anchor part starts at the root; the recursive part repeatedly joins children to the rows already found and
extends the path with `' > '`. Shown as a screenshot in the source: every node with its full path from
`Electronics`.

## Querying a sub-tree

### Example 8: Sub-tree under `Phones & Accessories` (id 7)
```sql
WITH RECURSIVE category_path (id, title, path) AS
(
  SELECT id, title, title as path
    FROM category
    WHERE parent_id = 7
  UNION ALL
  SELECT c.id, c.title, CONCAT(cp.path, ' > ', c.title)
    FROM category_path AS cp JOIN category AS c
      ON cp.id = c.parent_id
)
SELECT * FROM category_path
ORDER BY path;
```
The anchor now starts from the children of node 7. Shown as a screenshot in the source.

## Querying a single path
To walk from a node up to the root, e.g. from `iOS` to `Electronics`, the recursion follows `parent_id` upward.

### Example 9
```sql
WITH RECURSIVE category_path (id, title, parent_id) AS
(
  SELECT id, title, parent_id
    FROM category
    WHERE id = 10 -- child node
  UNION ALL
  SELECT c.id, c.title, c.parent_id
    FROM category_path AS cp JOIN category AS c
      ON cp.parent_id = c.id
)
SELECT * FROM category_path;
```
Shown as a screenshot in the source: iOS, Smartphones, Phones & Accessories, Electronics.

## Calculating the level of each node
Taking the root as level 0, each node's level is its parent's level plus 1.

### Example 10
```sql
WITH RECURSIVE category_path (id, title, lvl) AS
(
  SELECT id, title, 0 lvl
    FROM category
    WHERE parent_id IS NULL
  UNION ALL
  SELECT c.id, c.title,cp.lvl + 1
    FROM category_path AS cp JOIN category AS c
      ON cp.id = c.parent_id
)
SELECT * FROM category_path
ORDER BY lvl;
```
Shown as a screenshot in the source: each node with its level.

## Deleting a node and its descendants
Because the foreign key is defined with `ON DELETE CASCADE`, deleting a node automatically deletes all its
descendants.

### Example 11: Delete `Laptops & PC` together with `Laptops` and `PC`
```sql
DELETE FROM category 
WHERE
    id = 2;
```

## Deleting a node and promoting its descendants
To remove a non-leaf node but keep its children:
1. Re-point the node's immediate children to a new parent.
2. Delete the node.

### Example 12: Remove `Smartphones` and promote `Android`, `iOS`, `Other Smartphones`
Re-parent the children:

```sql
UPDATE category 
SET 
    parent_id = 7 -- Phones & Accessories
WHERE
    parent_id = 8; -- Smartphones
```

Delete the node:

```sql
DELETE FROM category 
WHERE
    id = 8;
```

Both statements should run inside one transaction:

```sql
BEGIN;

UPDATE category 
SET 
    parent_id = 7 
WHERE 
    parent_id = 5;

DELETE FROM category 
WHERE 
    id = 8;

COMMIT;
```
> **Added note (not from source):** the transaction version in the source uses `WHERE parent_id = 5`, which looks
> like a typo; to promote the children of `Smartphones` it should be `WHERE parent_id = 8`, as in the
> step-by-step version above. Otherwise the `DELETE` would cascade and remove Android, iOS and Other Smartphones.

## Moving a subtree
To move a subtree, change the `parent_id` of its top node.

### Example 13: Move `Cameras & photo` under `Phones & Accessories`
```sql
UPDATE category 
SET 
    parent_id = 7
WHERE
    id = 5;
```

## Key takeaways
- In the adjacency list model each row stores its parent's id; the root has `parent_id = NULL`.
- Simple queries find the root, a node's children and the leaves; recursive CTEs (MySQL 8.0+) retrieve whole
  trees, sub-trees, paths and levels.
- `ON DELETE CASCADE` deletes a node's descendants; re-parent the children first (in a transaction) to promote
  them instead; update `parent_id` to move a subtree.
