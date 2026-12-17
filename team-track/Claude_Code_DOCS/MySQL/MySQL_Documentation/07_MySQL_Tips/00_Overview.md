# MySQL Tips

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-tips/ |
| **Category** | MySQL Tips |
| **Sample database** | none |
| **MySQL version notes** | None stated in source |

## Overview

This hub page gathers advanced techniques and practical tips for tackling harder problems in MySQL. Each entry
below is a separate tutorial; the page only gives a one-line description of each.

## Tutorials in this section (in page order)

1. **Managing Hierarchical Data in MySQL Using the Adjacency List Model** – storing and handling tree-shaped
   data with the adjacency list model.
2. **MySQL Row Count: How to Get Row Count in MySQL** – several ways to count rows in MySQL tables.
3. **MySQL Compare Two Tables** – comparing two tables to locate rows that do not match.
4. **How To Find Duplicate Values in MySQL** – finding duplicates in one or more columns with plain SQL.
5. **How To Delete Duplicate Rows in MySQL** – removing duplicate rows with `DELETE JOIN` or an intermediate
   table (the page says "immediate table").
6. **MySQL UUID Smackdown: UUID vs. INT for Primary Key** – what a MySQL UUID is, using it as a primary key, and
   the advantages and drawbacks compared with an integer key.
7. **MySQL Copy Table With Examples** – copying tables inside one database or between databases using
   `CREATE TABLE LIKE` and `SELECT`.
8. **MySQL Variables** – using user-defined variables in SQL statements.
9. **MySQL SELECT INTO Variable** – saving query results into one or more variables.
10. **How To Compare Successive Rows Within The Same Table in MySQL** – computing differences between
    consecutive rows with an `INNER JOIN`.
11. **How To Change MySQL Storage Engine** – finding which storage engine a table uses and switching it.
12. **MySQL ROW_NUMBER, This is How You Emulate It** – a technique for imitating the `row_number` function.
13. **MySQL Select Random Records** – ways to pick random rows from a table.
14. **How To Select The nth Highest Record In MySQL** – techniques for getting the nth highest row.
15. **MySQL Reset Auto Increment Values** – resetting `AUTO_INCREMENT` counters.
16. **MariaDB vs. MySQL** – a table of the main differences (e.g. MySQL is developed by Oracle Corporation,
    MariaDB by MariaDB Corporation AB for MariaDB Enterprise and the MariaDB Foundation for the community
    server; protocols: MySQL vs. MySQL plus more). The teaser on the hub page is truncated.
17. **MySQL Interval** – date and time arithmetic with `INTERVAL`, with many examples.
18. **MySQL NULL: The Beginner's Guide** – working with `NULL` values and functions that help handle them.
19. **How to Get MySQL Today's Date** – getting the current date with `CURDATE()` or `NOW()`, and writing a
    `today()` stored function.
20. **How To Map NULL Values To Other Meaningful Values** – replacing `NULL` with more meaningful values for
    display.
21. **MySQL Comment In Depth** – documenting SQL statements or code blocks with comments.

## Key takeaways

- The MySQL Tips section is a collection of standalone, problem-focused tutorials (duplicates, row counts,
  random rows, NULL handling, variables, storage engines and more).
