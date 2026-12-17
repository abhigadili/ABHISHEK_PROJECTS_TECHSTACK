# MySQL MATCH AGAINST

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-full-text-search/mysql-match-against/ |
| **Category** | MySQL Full-Text Search |
| **Sample database** | none (own demo table `posts`) |
| **MySQL version notes** | None stated in source |

## Overview
`MATCH()` and `AGAINST()` are the functions used to run full-text searches. This tutorial explains their
syntax and compares the three search modes: natural language, Boolean, and query expansion.

## Introduction to MySQL MATCH() AGAINST() function
- `MATCH()` takes a comma-separated list of the columns to search.
- `AGAINST()` takes the search string and an optional modifier that sets the search type.

```sql
SELECT 
  * 
FROM 
  table_name 
WHERE 
  MATCH(column1, column2,...) 
   AGAINST('search_term' IN NATURAL LANGUAGE MODE);
```

- `table_name` – the table to search.
- `column1, column2, ...` – the columns to search in.
- `'search_term'` – the word or phrase to look for.
- `IN NATURAL LANGUAGE MODE` – the default mode. The alternatives are `IN BOOLEAN MODE` and
  `WITH QUERY EXPANSION`.

### Comparison of the three modes (as given by the source)

| Aspect | NATURAL LANGUAGE MODE | BOOLEAN MODE | WITH QUERY EXPANSION |
|---|---|---|---|
| Natural language processing | Applies natural language processing to the query. | No natural language processing; supports boolean operators and modifiers. | Like natural language mode, but extends the query with synonyms of the words. |
| Relevance sorting | Sorted by relevance. | Typically sorted by relevance. | Sorted by relevance, like natural language mode. |
| Boolean operators and modifiers | Not supported. Stopwords are ignored unless enclosed in double quotes. | Supports boolean operators (AND, OR, NOT) and modifiers (+, -, *). | Not supported; synonyms widen the query. |
| Word significance | (Source repeats the row above: no boolean operators; stopwords ignored unless double-quoted.) | Words can be weighted with + or -. | Synonyms are included, widening the query. |
| Use cases | Simple, context-aware searches. | Complex searches needing boolean logic and fine control. | Capturing a wider range of relevant content. |

> **Added note (not from source):** in MySQL's actual Boolean syntax, AND/OR/NOT are expressed with
> operators: `+` (must contain), `-` (must not contain), and no operator (optional, i.e. OR-like). The words
> `AND`/`OR` themselves are treated as ordinary search terms. Also, "query expansion" in MySQL does not use
> a synonym dictionary; it re-runs the search using words found in the most relevant rows of the first pass
> (blind relevance feedback).

## MySQL MATCH AGAINST examples

### Setup: create and populate `posts`
```sql
CREATE TABLE posts(
    id INT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    body TEXT NOT NULL,
    FULLTEXT(title, body)
);
```

```sql
INSERT INTO posts (title, body) VALUES
('Introduction to MySQL', 'MySQL is a popular relational database management system.'),
('Advanced SQL Techniques', 'Learn advanced SQL techniques for optimizing queries.'),
('Web Development with PHP', 'Building dynamic websites using PHP and MySQL.'),
('Data Security Best Practices', 'Ensuring the security of your database and sensitive information.'),
('MySQL Performance Tuning', 'Optimizing the performance of your MySQL database.'),
('Database Design Principles', 'Designing efficient and normalized database structures.'),
('Full-Text Search in MySQL', 'Exploring the powerful full-text search capabilities of MySQL.'),
('Scaling MySQL for Large Datasets', 'Strategies for scaling MySQL to handle large datasets.'),
('Error Handling in MySQL', 'Best practices for handling errors in MySQL queries.'),
('Backup and Recovery Strategies', 'Implementing reliable backup and recovery strategies for MySQL.');
```

### Example 1: NATURAL LANGUAGE MODE
Characteristics:

- **Default** – used when no mode is given.
- **Natural language processing** – MySQL interprets the query, weighing the context and relevance of its
  words.
- **Relevance sorting** – best matches come first.
- **Word exclusion** – stopwords such as "and", "or", "the" are ignored unless placed in double quotes as
  part of a phrase.

```sql
SELECT 
  * 
FROM 
  posts 
WHERE 
  MATCH(title, body) 
  AGAINST('database' IN NATURAL LANGUAGE MODE);
```
**Output:**
```text
+----+------------------------------+-------------------------------------------------------------------+
| id | title                        | body                                                              |
+----+------------------------------+-------------------------------------------------------------------+
|  6 | Database Design Principles   | Designing efficient and normalized database structures.           |
|  1 | Introduction to MySQL        | MySQL is a popular relational database management system.         |
|  4 | Data Security Best Practices | Ensuring the security of your database and sensitive information. |
|  5 | MySQL Performance Tuning     | Optimizing the performance of your MySQL database.                |
+----+------------------------------+-------------------------------------------------------------------+
4 rows in set (0.00 sec)
```
Row 6 ranks first because "database" appears in both its title and body.

### Example 2: BOOLEAN MODE
Characteristics:

- **Boolean logic** – the source describes boolean operators (`AND`, `OR`, `NOT`) and modifiers (`+`
  required, `-` excluded, `*` wildcard).
- **Flexibility** – complex queries with finely tuned logic.
- **Word significance** – `+` / `-` influence which rows match and how they rank.

```sql
SELECT 
  * 
FROM 
  posts 
WHERE 
  MATCH(title, body) 
  AGAINST(
    'web AND full' IN BOOLEAN MODE
  );
```
**Output:**
```text
+----+--------------------------------+-------------------------------------------------------------------+
| id | title                          | body                                                              |
+----+--------------------------------+-------------------------------------------------------------------+
|  7 | Full-Text Search in MySQL      | Exploring the powerful full-text search capabilities of MySQL.    |
|  3 | Web Development with PHP       | Building dynamic websites using PHP and MySQL.                    |
| 10 | Backup and Recovery Strategies | Implementing reliable backup and recovery strategies for MySQL.   |
|  4 | Data Security Best Practices   | Ensuring the security of your database and sensitive information. |
|  6 | Database Design Principles     | Designing efficient and normalized database structures.           |
+----+--------------------------------+-------------------------------------------------------------------+
5 rows in set (0.00 sec)
```

> **Added note (not from source):** this output shows that `AND` was *not* treated as a logical AND: rows
> containing "web" **or** "full" are returned, plus rows containing "and" (e.g. rows 10, 4 and 6 contain
> the word "and"). To require both words, write `'+web +full'`.

### Example 3: WITH QUERY EXPANSION
Characteristics:

- **Query expansion** – the source describes it as adding synonyms of the query words, broadening results
  with related terms.
- **Relevance sorting** – as in natural language mode.

```sql
SELECT 
  * 
FROM 
  posts 
WHERE 
  MATCH(title, body) 
  AGAINST('SQL' WITH QUERY EXPANSION);
```
**Output:**
```text
+----+--------------------------+-------------------------------------------------------+
| id | title                    | body                                                  |
+----+--------------------------+-------------------------------------------------------+
|  2 | Advanced SQL Techniques  | Learn advanced SQL techniques for optimizing queries. |
|  5 | MySQL Performance Tuning | Optimizing the performance of your MySQL database.    |
|  9 | Error Handling in MySQL  | Best practices for handling errors in MySQL queries.  |
+----+--------------------------+-------------------------------------------------------+
3 rows in set (0.00 sec)
```
Only row 2 contains "SQL"; rows 5 and 9 come in because they share words (e.g. "optimizing", "queries")
with that top result.

## Choosing the right search mode
Pick the mode based on what your searches look like and how much control you need:

- `NATURAL LANGUAGE MODE` – plain searches where natural language processing is enough.
- `BOOLEAN MODE` – complex searches needing boolean logic and precise control over terms.
- `WITH QUERY EXPANSION` – when you want related terms included and a broader result set.

Experiment with the modes to see which works best for your use case.

## Key takeaways
- Use `MATCH(columns) AGAINST('terms' [modifier])` to perform full-text searches.
- Modes: natural language (default), Boolean, and with query expansion.
