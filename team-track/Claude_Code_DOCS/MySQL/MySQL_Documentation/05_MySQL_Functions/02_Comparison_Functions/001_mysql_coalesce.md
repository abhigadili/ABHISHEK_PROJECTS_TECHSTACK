# MySQL COALESCE Function

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-comparison-functions/mysql-coalesce/ |
| **Category** | MySQL Comparison Functions |
| **Sample database** | classicmodels (`customers`); own demo table `articles` |
| **MySQL version notes** | None stated in source |

## Overview
`COALESCE` is used to replace NULL values with something more useful.

## Introduction to MySQL COALESCE function
`COALESCE` accepts any number of arguments and returns the first one that is not NULL. If every argument is
NULL, it returns NULL.

Syntax:
```sql
COALESCE(value1,value2,...);
```

### Example 1: Basic behaviour
```sql
SELECT COALESCE(NULL, 0);  -- 0
SELECT COALESCE(NULL, NULL); -- NULL;
```
The comments show the results: 0 in the first case, NULL when all arguments are NULL.

## MySQL COALESCE function examples

### Example 2: Substituting NULL states in `customers`
The `customers` table (diagram in the source) – name, city, state and country of every customer:
```sql
SELECT 
    customerName, city, state, country
FROM
    customers;
```
**Output:** shown in the source only as a screenshot. Many rows have NULL in `state`, because a state does not
apply in some customers' countries.

Replace those NULLs with `'N/A'`:
```sql
SELECT 
    customerName, city, COALESCE(state, 'N/A'), country
FROM
    customers;
```
**Output:** shown in the source only as a screenshot.

If `state` is NULL, `COALESCE` returns the string `N/A`; otherwise it returns the state itself.

### Example 3: Falling back to another column
Another common pattern: use a second column when the first is NULL. Consider an `articles` table:
```sql
CREATE TABLE articles (
    id INT PRIMARY KEY AUTO_INCREMENT,
    title VARCHAR(255) NOT NULL,
    excerpt TEXT,
    body TEXT NOT NULL,
    published_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);
```
Insert two articles, the second without an excerpt:
```sql
INSERT INTO articles(title,excerpt,body)
VALUES('MySQL COALESCE Tutorial','This tutorial is about MySQL COALESCE function', 'all about COALESCE function'),
      ('MySQL 8.0 New Features',null, 'The following is a list of new features in MySQL 8.0');
```
For an overview page showing each article's title, excerpt and publish date (plus a "read more" link), you
would first query:
```sql
SELECT 
    id, title, excerpt, published_at
FROM
    articles;   
```
**Output:** shown in the source only as a screenshot; article 2 has a NULL excerpt, which looks bad on a page.

The usual fix is to show the first part of the body instead. `COALESCE` does that neatly:
```sql
SELECT 
    id, title, COALESCE(excerpt, LEFT(body, 150)), published_at
FROM
    articles;
```
**Output:** shown in the source only as a screenshot.

When `excerpt` is NULL, the first 150 characters of `body` are returned in its place.

## MySQL COALESCE and CASE expression
A `CASE` expression can produce the same result, but it is wordier:
```sql
SELECT 
    id,
    title,
    (CASE
        WHEN excerpt IS NULL THEN LEFT(body, 150)
        ELSE excerpt
    END) AS excerpt,
    published_at
FROM
    articles;
```

## COALESCE vs. IFNULL
- `IFNULL` takes exactly two arguments: it returns the first if it is not NULL, else the second.
- `COALESCE` accepts `n` arguments.
- With two arguments, the two functions behave identically.

## Key takeaways
- `COALESCE(value1, value2, ...)` returns the first non-NULL argument, or NULL if all are NULL.
- It is a concise way to substitute defaults or fallback columns for NULLs; `CASE` works too but is longer.
- `IFNULL` is the two-argument special case.
