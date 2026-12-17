# MySQL ngram Full-Text Parser

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-full-text-search/mysql-ngram-full-text-parser/ |
| **Category** | MySQL Full-Text Search |
| **Sample database** | none (own demo database `test`, table `posts`) |
| **MySQL version notes** | ngram parser is a built-in plugin from MySQL 5.7.6 |

## Overview
The ngram full-text parser makes full-text search work for ideographic languages such as Chinese, Japanese
and Korean, which do not separate words with spaces.

## Introduction to MySQL ngram full-text parser
- MySQL's default full-text parser finds word boundaries using white space.
- Chinese, Japanese and Korean text has no word delimiters, so that approach fails for them. The ngram
  parser solves this.
- **Version note:** From MySQL 5.7.6, the ngram parser ships as a built-in server plugin and is loaded
  automatically when the server starts.
- It works with both InnoDB and MyISAM.
- An **ngram** is a contiguous run of *n* characters from a text. The parser's job is to split text into
  such n-character tokens.

Tokenisation of `mysql` for different *n*:

```ini
n = 1: 'm','y','s','q','l'
n = 2: 'my', 'ys', 'sq','ql' 
n = 3: 'mys', 'ysq', 'sql'
n = 4: 'mysq', 'ysql'
n = 5: 'mysql'
```

## Creating FULLTEXT indexes with ngram parser
Add `WITH PARSER ngram` to the full-text index definition in `CREATE TABLE`, `ALTER TABLE` or
`CREATE INDEX`.

### Example 1: Build an ngram-indexed table
Create a database:

```sql
CREATE DATABASE test;
```

Create `posts` with an ngram full-text index on `title` and `body`:

```sql
CREATE TABLE posts (
    id INT PRIMARY KEY AUTO_INCREMENT,
    title VARCHAR(255),
    body TEXT,
    FULLTEXT ( title , body ) WITH PARSER NGRAM
);
```

Switch the connection character set to `utf8mb4`:

```sql
SET NAMES utf8mb4;
```

Insert rows containing Chinese text:

```sql
INSERT INTO posts(title,body)
VALUES('MySQL全文搜索','MySQL提供了具有许多好的功能的内置全文搜索'),
      ('MySQL教程','学习MySQL快速，简单和有趣');
```

### Example 2: Inspect how the text was tokenised
```sql
SET 
  GLOBAL innodb_ft_aux_table = "test/posts";

SELECT 
  * 
FROM 
  information_schema.innodb_ft_index_cache 
ORDER BY 
  doc_id, 
  position;
```
The source shows the result as a screenshot: the cached index entries for each document, consisting of
two-character tokens with their document ids and positions.

This query helps with troubleshooting — for example, if a word never shows up in results, you can check
whether it was indexed at all (it might have been dropped as a stopword, among other reasons).

## Setting ngram token size
- As the example shows, the default token size *n* is 2.
- Change it with the `ngram_token_size` option, which accepts values from 1 to 10.
- A smaller token size produces a smaller full-text index and faster searches.
- `ngram_token_size` is read-only at runtime, so it can only be set in two ways:

At server start-up:

```bash
mysqld --ngram_token_size=1
```

In the configuration file:

```ini
[mysqld]
ngram_token_size=1
```

## ngram parser phrase search
A phrase search is converted into an ngram phrase search. For example, `"abc"` becomes `"ab bc"`, which
returns documents containing `"ab bc"` and `"abc"`.

### Example 3: Search for `搜索`
```sql
SELECT 
    id, title, body
FROM
    posts
WHERE
    MATCH (title , body) AGAINST ('搜索' );
```
The source shows the result as a screenshot: the post(s) whose text contains `搜索`.

## Processing search results with ngram

### Natural language mode
The search term is turned into a union of its ngrams. With a token size of 2 (bigrams), `mysql` becomes
`my`, `ys`, `sq` and `ql`.

#### Example 4
```sql
SELECT 
    *
FROM
    posts
WHERE
    MATCH (title , body)  
    AGAINST ('简单和有趣' IN natural language MODE);
```
The source shows the result as a screenshot.

### Boolean mode
The search term is turned into an ngram **phrase** search.

#### Example 5
```sql
SELECT 
    *
FROM
    posts
WHERE
    MATCH (title , body) 
    AGAINST ('简单和有趣' IN BOOLEAN MODE);
```
The source shows the result as a screenshot.

### ngram wildcard search
An ngram index stores only n-grams and does not know where terms begin, so wildcard searches can produce
surprising results. The rules:

- **Prefix shorter than the token size:** all documents containing an ngram token that starts with the
  prefix are returned.

#### Example 6
```sql
SELECT 
    id, 
    title, 
    body
FROM
    posts
WHERE
    MATCH (title , body) 
    AGAINST ('my*' );
```
The source shows the result as a screenshot.

- **Prefix longer than the token size:** the prefix is converted into ngram phrases and the `*` is
  ignored.

#### Example 7
```sql
SELECT 
    id, 
    title, 
    body
FROM
    posts
WHERE
    MATCH (title , body) 
    AGAINST ('mysqld*' );
```
The source shows the result as a screenshot. Here `mysqld` is split into `"my"`, `"ys"`, `"sq"`, `"ql"`,
`"ld"`, and every document containing any of those ngrams is returned.

## Handling stopwords
- The ngram parser drops any token that *contains* a stopword.
- Example: with `ngram_token_size` = 2, the text `"abc"` yields `"ab"` and `"bc"`. If `"b"` is a stopword,
  both tokens are excluded because both contain `"b"`.
- For languages other than English you must define your own stopword list.
- Stopwords longer than `ngram_token_size` are ignored.

## Key takeaways
- Use `WITH PARSER ngram` on a `FULLTEXT` index to support Chinese, Japanese, Korean and other text without
  word delimiters.
- Default token size is 2; change `ngram_token_size` (1–10) only at start-up or in the config file.
- Natural language searches use a union of ngrams; Boolean searches use ngram phrase searches.
- Wildcards and stopwords behave differently with ngram indexes.
