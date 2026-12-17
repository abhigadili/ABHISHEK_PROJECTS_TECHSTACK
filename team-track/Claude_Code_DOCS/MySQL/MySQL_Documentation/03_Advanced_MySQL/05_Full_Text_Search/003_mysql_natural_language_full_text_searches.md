# MySQL Natural Language Full-Text Searches

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-full-text-search/mysql-natural-language-full-text-searches/ |
| **Category** | MySQL Full-Text Search |
| **Sample database** | none (own demo table `documents`) |
| **MySQL version notes** | None stated in source |

## Overview
Natural language mode is the default full-text search mode. MySQL looks for rows relevant to a free-text
query written as ordinary human language and scores each row's relevance.

## Introduction to MySQL natural-language full-text searches
- Relevance is a positive floating-point number; `0` means no similarity at all.
- Factors MySQL uses to compute relevance include:
  - the number of words and unique words in the document,
  - the total number of words in the whole collection,
  - how many documents (rows) contain a given word.
- You run natural language searches with `MATCH()` and `AGAINST()`.

## MySQL natural language full-text search example

### Setup: `documents` table with a full-text index on `contents`
```sql
DROP TABLE IF EXISTS documents;

CREATE TABLE documents (
    id INT AUTO_INCREMENT PRIMARY KEY,
    contents TEXT,
    FULLTEXT ( contents )
);
```

```sql
INSERT INTO documents(contents)
VALUES
('MySQL Database'),
('MySQL'),
('Database'),
('SQL'),
('A fork of MySQL');
```

### Example 1: Search for one word and show relevance
Using `MATCH() AGAINST()` in the select list returns the relevance score; using it in `WHERE` filters out
rows with zero relevance.

```sql
SELECT 
  id, 
  contents, 
  MATCH (contents) AGAINST ('mysql') relevancy 
FROM 
  documents 
WHERE 
  MATCH (contents) AGAINST ('mysql');
```
**Output:**
```text
+----+-----------------+--------------------+
| id | contents        | relevancy          |
+----+-----------------+--------------------+
|  1 | MySQL Database  | 0.0492168664932251 |
|  2 | MySQL           | 0.0492168664932251 |
|  5 | A fork of MySQL | 0.0492168664932251 |
+----+-----------------+--------------------+
3 rows in set (0.00 sec)
```

### Example 2: Search for "mysql" and/or "database"
```sql
SELECT 
  id, 
  contents, 
  MATCH (contents) AGAINST ('mysql,database') relevancy 
FROM 
  documents 
WHERE 
  MATCH (contents) AGAINST ('mysql,database');
```
**Output:**
```text
+----+-----------------+---------------------+
| id | contents        | relevancy           |
+----+-----------------+---------------------+
|  1 | MySQL Database  | 0.20757311582565308 |
|  3 | Database        | 0.15835624933242798 |
|  2 | MySQL           |  0.0492168664932251 |
|  5 | A fork of MySQL |  0.0492168664932251 |
+----+-----------------+---------------------+
4 rows in set (0.00 sec)
```
The row that contains both "MySQL" and "Database" gets the highest relevance.

### Example 3: Exact phrase search
Put the phrase in double quotes inside the search string:

```sql
SELECT 
  id, 
  contents, 
  MATCH (contents) AGAINST ('"MySQL Database"') relevancy 
FROM 
  documents 
WHERE 
  MATCH (contents) AGAINST ('"MySQL Database"');
```
**Output:**
```text
+----+----------------+---------------------+
| id | contents       | relevancy           |
+----+----------------+---------------------+
|  1 | MySQL Database | 0.20757311582565308 |
+----+----------------+---------------------+
1 row in set (0.00 sec)
```

## Key takeaways
- Natural language full-text search returns more relevant results by considering the context and meaning of
  the search terms, and ranks them with a relevance score.
- Multiple words broaden the match (any word counts), with rows containing more of them ranked higher.
- Double-quoted phrases match the exact phrase.

## Additional explanation (not from source)
- "mysql" appears in 3 of 5 rows here, so it is a fairly common word and earns a low score; "database"
  appears in only 2 rows, so it contributes more relevance. Rarer words weigh more.
