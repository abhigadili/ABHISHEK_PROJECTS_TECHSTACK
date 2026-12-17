# MySQL TEXT Data Type

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-basics/mysql-text/ |
| **Category** | MySQL Basics › MySQL data types |
| **Sample database** | none (own demo tables `articles`, `whitepapers`) |
| **MySQL version notes** | None stated in source |

## Overview
Alongside `CHAR` and `VARCHAR`, MySQL offers the `TEXT` family of types for long text, from 1 byte up to 4 GB —
for example news articles or product descriptions. (The source opens with an illustrative image.)

## Introduction to TEXT
- No storage length needs to be declared, unlike `CHAR` and `VARCHAR`.
- MySQL neither pads nor strips spaces when inserting or retrieving `TEXT` values.
- `TEXT` data is not kept in the server's memory, so querying it requires reading from disk, which is much slower
  than `CHAR`/`VARCHAR`.

There are four `TEXT` types:

- `TINYTEXT`
- `TEXT`
- `MEDIUMTEXT`
- `LONGTEXT`

The sizes below assume a character set that uses one byte per character.

## TINYTEXT – 255 bytes (255 characters)
Holds at most 255 characters (2^8 = 256, with 1 byte overhead). Suitable for columns under 255 characters whose
length varies and that do not need sorting, such as a blog post excerpt.

### Example 1: TINYTEXT summary column
```sql
CREATE TABLE articles (
    id INT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(255),
    summary TINYTEXT
);
```

## TEXT – 64 KB (65,535 characters)
Holds up to 64 KB, i.e. 65,535 (2^16 − 1) characters, with 2 bytes overhead.

### Example 2: Adding a TEXT body column
```sql
ALTER TABLE articles 
ADD COLUMN body TEXT NOT NULL
AFTER summary;
```

## MEDIUMTEXT – 16 MB (16,777,215 characters)
Holds up to 16 MB (16,777,215 characters), with 3 bytes overhead. Good for large texts such as books or white papers.

### Example 3: MEDIUMTEXT for white papers
```sql
CREATE TABLE whitepapers (
    id INT AUTO_INCREMENT PRIMARY KEY,
    body MEDIUMTEXT NOT NULL,
    published_on DATE NOT NULL
); 
```

## LONGTEXT – 4 GB (4,294,967,295 characters)
Holds up to 4 GB of text — more than most applications need — with 4 bytes overhead. (No example in the source.)

## Key takeaways
- Use the `TEXT` types for long text.
- Choose among `TINYTEXT` (255), `TEXT` (64 KB), `MEDIUMTEXT` (16 MB) and `LONGTEXT` (4 GB) by maximum size.
