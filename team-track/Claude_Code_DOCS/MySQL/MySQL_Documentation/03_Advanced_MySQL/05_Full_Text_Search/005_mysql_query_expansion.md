# MySQL Query Expansion

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-full-text-search/mysql-query-expansion/ |
| **Category** | MySQL Full-Text Search |
| **Sample database** | none (own demo table `documents`) |
| **MySQL version notes** | None stated in source |

## Overview
Query expansion broadens full-text search results using automatic relevance feedback, which helps when users
type keywords that are too short to find much.

## Introduction to MySQL Query Expansion
- People search with keywords drawn from their own knowledge, and those keywords are often too short.
- To help, MySQL's full-text engine offers **query expansion**, which widens results based on automatic
  relevance feedback (also called **blind query expansion**).
- How it works:
  1. Search for all rows that match the query.
  2. Collect the relevant words found in those result rows.
  3. Search again using those relevant words instead of the user's original keywords.
- In an application, you might fall back to query expansion when a normal search returns too few results,
  so users see more related information.
- Enable it with the `WITH QUERY EXPANSION` modifier in `AGAINST()`:

```sql
SELECT 
  column1, 
  column2 
FROM 
  table1 
WHERE 
  MATCH(column1, column2) 
  AGAINST('keyword', WITH QUERY EXPANSION);
```
(The comma before `WITH` in the source's syntax is a typo; the correct form is
`AGAINST('keyword' WITH QUERY EXPANSION)`, as used in the example below.)

## MySQL query expansion example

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

### Example 1: Without query expansion
```sql
SELECT 
  id, 
  contents 
FROM 
  documents 
WHERE 
  MATCH (contents) AGAINST ('MySQL');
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

### Example 2: With query expansion
```sql
SELECT 
  id, 
  contents
FROM 
  documents 
WHERE 
  MATCH (contents) 
  AGAINST ('MySQL' WITH QUERY EXPANSION)
```
**Output:**
```text
+----+-----------------+
| id | contents        |
+----+-----------------+
|  5 | A fork of MySQL |
|  1 | MySQL Database  |
|  3 | Database        |
|  2 | MySQL           |
+----+-----------------+
4 rows in set (0.00 sec)
```
The expanded search returns more rows (the source says "two more"; the output actually shows one extra
row, `Database`). That row is found through the word "Database", which was picked up from the rows that
contain "MySQL".

**Caution:** blind query expansion can add a lot of noise by returning irrelevant rows. Use it only when the
search keyword is short.

## Key takeaways
- Use `WITH QUERY EXPANSION` to widen results when the search query is too short.
- It runs a second search based on words from the first search's top results.
- Expect more noise along with the extra results.
