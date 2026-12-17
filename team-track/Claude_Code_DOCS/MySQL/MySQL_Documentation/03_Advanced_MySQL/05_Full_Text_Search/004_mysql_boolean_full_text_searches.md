# MySQL Boolean Full-Text Searches

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-full-text-search/mysql-boolean-full-text-searches/ |
| **Category** | MySQL Full-Text Search |
| **Sample database** | none (own demo table `documents`) |
| **MySQL version notes** | None stated in source |

## Overview
Boolean mode is the second form of full-text search. Instead of searching for a concept as natural language
mode does, it searches for words, and lets you build very complex queries with Boolean operators — which is
why it suits more experienced users.

## Introduction to MySQL Boolean full-text searches

### Setup: `documents` table
```sql
DROP TABLE IF EXISTS documents;

CREATE TABLE documents (
    id INT AUTO_INCREMENT PRIMARY KEY,
    contents TEXT,
    FULLTEXT ( contents )
);

INSERT INTO documents(contents)
VALUES
('MySQL Database'),
('MySQL'),
('Database'),
('SQL'),
('A fork of MySQL'),
('SQLite');
```

### Example 1: Rows containing "MySQL"
Boolean mode is enabled with the `IN BOOLEAN MODE` modifier in `AGAINST()`:

```sql
SELECT 
  id, 
  contents 
FROM 
  documents 
WHERE 
  MATCH (contents) AGAINST ('mysql' IN BOOLEAN MODE);
```
**Output:**
```text
+----+-----------------+
| id | contents        |
+----+-----------------+
|  1 | MySQL Database  |
|  2 | MySQL           |
|  5 | A fork of MySQL |
+----+-----------------+
3 rows in set (0.00 sec)
```

### Example 2: "MySQL" but not "database" (exclude operator `-`)
```sql
SELECT 
  id, 
  contents 
FROM 
  documents 
WHERE 
  MATCH (contents) AGAINST ('mysql -database' IN BOOLEAN MODE);
```
**Output:**
```text
+----+-----------------+
| id | contents        |
+----+-----------------+
|  2 | MySQL           |
|  5 | A fork of MySQL |
+----+-----------------+
2 rows in set (0.00 sec)
```
Rows mentioning "database" are removed from the result.

## MySQL Boolean full-text search operators

| Operator | Meaning |
|---|---|
| `+` | Include: the word must be present. |
| `-` | Exclude: the word must not be present. |
| `>` | Include and raise the row's ranking. |
| `<` | Include and lower the row's ranking. |
| `()` | Group words into a subexpression so they can be included, excluded, ranked, etc. as a unit. |
| `~` | Negate the word's contribution to the ranking. |
| `*` | Wildcard, placed at the end of a word. |
| `""` | Phrase: the whole phrase (not the individual words) is matched for inclusion or exclusion. |

### Example 3: Required word with `+`
```sql
SELECT 
  id, 
  contents 
FROM 
  documents 
WHERE 
  MATCH (contents) AGAINST ('+database' IN BOOLEAN MODE);
```
**Output:**
```text
+----+----------------+
| id | contents       |
+----+----------------+
|  1 | MySQL Database |
|  3 | Database       |
+----+----------------+
2 rows in set (0.00 sec)
```

### Example 4: Combining an optional and a required word, with relevance
The source describes this as finding rows with "mysql" and ranking rows that also contain "database"
higher:

```sql
SELECT 
  id, 
  contents, 
  MATCH (contents) AGAINST ('mysql +database' IN BOOLEAN MODE) relevancy 
FROM 
  documents 
WHERE 
  MATCH (contents) AGAINST ('mysql +database' IN BOOLEAN MODE);
```
**Output:**
```text
+----+----------------+---------------------+
| id | contents       | relevancy           |
+----+----------------+---------------------+
|  1 | MySQL Database |  0.3182637691497803 |
|  3 | Database       | 0.22764469683170319 |
+----+----------------+---------------------+
2 rows in set (0.00 sec)
```

> **Added note (not from source):** as the output shows, `+database` makes "database" mandatory, while
> "mysql" (no operator) is optional and only boosts the score. So the query returns rows that contain
> "database", ranking those that also contain "mysql" higher — the opposite of the source's description.

### Example 5: Prefix wildcard with `*`
Find words starting with "sql", such as "sql" and "sqlite":

```sql
SELECT 
  id, 
  contents
FROM 
  documents 
WHERE 
  MATCH (contents) AGAINST ('sql*' IN BOOLEAN MODE);
```
**Output:**
```text
+----+----------+
| id | contents |
+----+----------+
|  4 | SQL      |
|  6 | SQLite   |
+----+----------+
2 rows in set (0.00 sec)
```

## Key takeaways
- Add `IN BOOLEAN MODE` to `AGAINST()` to run a Boolean full-text search.
- Combine the operators (`+ - > < () ~ * ""`) to build precise searches.
