# MySQL Comparison Functions

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-comparison-functions/ |
| **Category** | MySQL Comparison Functions |
| **Sample database** | none |
| **MySQL version notes** | None stated in source |

## Overview
This hub page lists MySQL's comparison functions with a one-line description of each. It contains no
examples of its own.

> **Coverage note:** the source page contains only a short list of three links with one-sentence descriptions.

## Tutorials in this section (in order)
1. **COALESCE** (`001_mysql_coalesce.md`) – gives back the first of its arguments that is not NULL; very handy
   for replacing NULLs with a substitute value.
2. **GREATEST & LEAST** (`002_mysql_greatest_least.md`) – accept `n` arguments and return the largest and the
   smallest of them, respectively.
3. **ISNULL** (`003_mysql_isnull_function.md`) – returns 1 when its argument is NULL and 0 otherwise.

## Key takeaways
- MySQL's comparison functions here focus on picking values (`COALESCE`, `GREATEST`, `LEAST`) and testing for
  NULL (`ISNULL`).
