# MySQL Control Flow Functions and Expressions

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-control-flow-functions/ |
| **Category** | MySQL Control Flow Functions and Expressions |
| **Sample database** | none |
| **MySQL version notes** | None stated in source |

## Overview
Control flow functions let you put if-then-else decisions directly into SQL queries, without writing
procedural code (stored procedures etc.). This hub page lists the most commonly used ones.

> **Coverage note:** the source page contains only a one-sentence introduction and a list of four linked
> functions with short descriptions.

## Tutorials in this section (in order)
1. **CASE** (`001_mysql_case_function.md`) – when a `WHEN` condition is satisfied, returns the result of its
   `THEN` branch; if none is, returns the `ELSE` result.
2. **IF** (`002_mysql_if_function.md`) – returns one value or another depending on a condition.
3. **IFNULL** (`003_mysql_ifnull.md`) – returns its first argument unless that is NULL, in which case it
   returns the second.
4. **NULLIF** (`004_mysql_nullif.md`) – returns NULL when the two arguments are equal; otherwise returns the
   first argument.

## Key takeaways
- `CASE`, `IF`, `IFNULL` and `NULLIF` add conditional logic inside ordinary SQL expressions.
