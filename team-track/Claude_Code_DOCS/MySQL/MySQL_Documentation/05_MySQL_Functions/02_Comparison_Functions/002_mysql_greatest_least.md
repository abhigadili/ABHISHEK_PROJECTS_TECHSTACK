# MySQL GREATEST and LEAST

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-comparison-functions/mysql-greatest-least/ |
| **Category** | MySQL Comparison Functions |
| **Sample database** | none – own demo table `revenues` |
| **MySQL version notes** | None stated in source |

## Overview
`GREATEST` and `LEAST` return the largest and smallest of two or more values (e.g. several columns of the same
row).

## Introduction to MySQL GREATEST and LEAST functions
Both functions take N arguments:
```sql
GREATEST(value1, value2, ...);
LEAST(value1,value2,...);
```
Arguments may be of mixed types. Comparison rules for both functions:
- If any argument is NULL, the result is NULL immediately, with no comparison performed.
- In an INT or REAL context, or when all arguments are integer- or REAL-valued, they are compared as INT or
  REAL respectively.
- A mix of numbers and strings is compared numerically.
- If at least one argument is a non-binary (character) string, the arguments are compared as non-binary
  strings.
- Otherwise, they are compared as binary strings.

### Example 1: Basic behaviour
```sql
SELECT GREATEST(10, 20, 30),  -- 30
       LEAST(10, 20, 30); -- 10


SELECT GREATEST(10, null, 30),  -- null
       LEAST(10, null , 30); -- null
```
The comments show the results; any NULL argument makes both functions return NULL.

## MySQL GREATEST and LEAST examples

### Setup
A table holding each company's revenue per quarter (`company_id` is the primary key, `q1`–`q4` the quarters):
```sql
CREATE TABLE IF NOT EXISTS revenues (
    company_id INT PRIMARY KEY,
    q1 DECIMAL(19 , 2 ),
    q2 DECIMAL(19 , 2 ),
    q3 DECIMAL(19 , 2 ),
    q4 DECIMAL(19 , 2 )
);
```
Insert two companies:
```sql
INSERT INTO revenues(company_id,q1,q2,q3,q4)
VALUES (1,100,120,110,130),
       (2,250,260,300,310);
```

### Example 2: Lowest and highest quarterly revenue per company
```sql
SELECT 
    company_id,
    LEAST(q1, q2, q3, q4) low,
    GREATEST(q1, q2, q3, q4) high
FROM
    revenues;
```
**Output:** shown in the source only as a screenshot (for each company, its lowest and highest quarter).

> **Added note (not from source):** the source's prose mentions "`GREATEST` and `LOWEST`"; the function is
> actually `LEAST`, as the query shows.

### Example 3: The NULL problem
Because a single NULL argument makes both functions return NULL, results can be surprising. Add a company
with no Q4 figure:
```sql
INSERT INTO revenues(company_id,q1,q2,q3,q4)
VALUES (3,100,120,110,null);
```
Run the same query:
```sql
SELECT 
    company_id,
    LEAST(q1, q2, q3, q4) low,
    GREATEST(q1, q2, q3, q4) high
FROM
    revenues;
```
**Output:** shown in the source only as a screenshot; `low` and `high` for company 3 are both NULL.

### Example 4: Treating NULL as zero with IFNULL
Wrap each argument in `IFNULL` so NULL is treated as 0 and a numeric comparison takes place:
```sql
SELECT 
    company_id,
    LEAST(IFNULL(q1, 0),
            IFNULL(q2, 0),
            IFNULL(q3, 0),
            IFNULL(q4, 0)) low,
    GREATEST(IFNULL(q1, 0),
            IFNULL(q2, 0),
            IFNULL(q3, 0),
            IFNULL(q4, 0)) high
FROM
    revenues;
```
**Output:** shown in the source only as a screenshot (company 3 now gets non-NULL low/high values).

## Key takeaways
- `GREATEST(...)` / `LEAST(...)` return the largest / smallest of their arguments, with type-dependent
  comparison rules.
- Any NULL argument yields NULL; use `IFNULL` (or `COALESCE`) to supply a default first.

## Additional explanation (not from source)
- Substituting 0 means company 3's `low` becomes 0, which may itself be misleading; choose a substitute value
  that suits your question.
