# MySQL Window Functions

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-window-functions/ |
| **Category** | MySQL Window Functions |
| **Sample database** | own demo table `sales` |
| **MySQL version notes** | Window functions require MySQL 8.0+ |

## Overview
Window functions let you solve many analytical query problems more simply and efficiently. This page introduces the idea by contrasting window functions with ordinary aggregate functions, then explains the general syntax (`OVER` with partition, order and frame definitions) and lists all MySQL window functions.

**Version note:** MySQL supports window functions starting with version 8.0.

## Sample table
The examples use a `sales` table holding each employee's sales per fiscal year:

```sql
CREATE TABLE sales(
    sales_employee VARCHAR(50) NOT NULL,
    fiscal_year INT NOT NULL,
    sale DECIMAL(14,2) NOT NULL,
    PRIMARY KEY(sales_employee,fiscal_year)
);

INSERT INTO sales(sales_employee,fiscal_year,sale)
VALUES('Bob',2016,100),
      ('Bob',2017,150),
      ('Bob',2018,200),
      ('Alice',2016,150),
      ('Alice',2017,100),
      ('Alice',2018,200),
       ('John',2016,200),
      ('John',2017,150),
      ('John',2018,250);

SELECT * FROM sales;
```
**Output:** shown only as a screenshot in the source: the nine rows inserted above.

## Aggregate functions vs. window functions
Aggregate functions are a good starting point. They collapse many rows into one summary row. Total sales of all employees over all years:

```sql
SELECT 
    SUM(sale)
FROM
    sales;
```
**Output:** shown only as a screenshot in the source: a single row containing the grand total.

`GROUP BY` applies the aggregate to subsets of rows, e.g. total sales per fiscal year:

```sql
SELECT 
    fiscal_year, 
    SUM(sale)
FROM
    sales
GROUP BY 
    fiscal_year;
```
**Output:** shown only as a screenshot in the source: one row per fiscal year with its total.

In both cases the aggregate shrinks the number of rows returned.

A window function also works on a subset of rows, but it does **not** reduce the row count. This query shows each employee's sale next to the total sales for that fiscal year:

```sql
SELECT 
    fiscal_year, 
    sales_employee,
    sale,
    SUM(sale) OVER (PARTITION BY fiscal_year) total_sales
FROM
    sales;
```
**Output:** shown only as a screenshot in the source: all nine rows, each with a `total_sales` column holding the total for its fiscal year.

Here `SUM()` acts as a window function over the set of rows described by the `OVER` clause; that set is called a **window**. The yearly total is computed just as with `GROUP BY`, but it is repeated on every row instead of collapsing the rows.

Evaluation order: window functions run on the result set after `JOIN`, `WHERE`, `GROUP BY` and `HAVING`, and before `ORDER BY`, `LIMIT` and `SELECT DISTINCT`.

## Window function syntax

```sql
window_function_name(expression) OVER ( 
   [partition_defintion]
   [order_definition]
   [frame_definition]
)
```

- Write the function name followed by its expression.
- Then write the `OVER` clause, which can contain up to three parts: a partition definition, an order definition and a frame definition.

The parentheses after `OVER` are required even if they are empty:

```sql
window_function_name(expression) OVER()
```

### partition_clause syntax
The partition clause divides rows into groups (partitions), separated by partition boundaries. The function is computed within each partition and starts afresh when a boundary is crossed.

```sql
PARTITION BY <expression>[{,<expression>...}]
```

One or more comma-separated expressions may be given.

### order_by_clause syntax
```sql
ORDER BY <expression> [ASC|DESC], [{,<expression>...}]
```

This sets the order of rows inside each partition; several sort keys can be listed, separated by commas. Every window function accepts `ORDER BY`, like `PARTITION BY`, but it is only meaningful for functions whose result depends on order.

### frame_clause syntax
A frame is a subset of the current partition:

```sql
frame_unit {<frame_start>|<frame_between>}
```

- The frame is defined relative to the current row, so it slides through the partition as the current row moves.
- `frame_unit` is `ROWS` or `RANGE`. With `ROWS`, offsets between the current row and frame rows are counted in row numbers; with `RANGE`, they are based on row values.
- `frame_start` and `frame_between` set the frame's boundaries.

`frame_start` is one of:
- `UNBOUNDED PRECEDING`: the frame begins at the partition's first row.
- `N PRECEDING`: N physical rows before the current row (N may be a literal or an expression that evaluates to a number).
- `CURRENT ROW`: the row currently being computed.

`frame_between` has the form:

```sql
BETWEEN frame_boundary_1 AND frame_boundary_2   
```

Each boundary can be:
- any `frame_start` option above;
- `UNBOUNDED FOLLOWING`: the frame ends at the partition's last row;
- `N FOLLOWING`: N physical rows after the current row.

When no frame definition is given, MySQL uses this default frame:

```sql
RANGE BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW
```

The source includes a diagram illustrating these frame boundaries relative to the current row within a partition.

## MySQL Window Function list

| Name | Description |
|---|---|
| CUME_DIST | Calculates the cumulative distribution of a value in a set of values. |
| DENSE_RANK | Assigns a rank to every row within its partition based on the `ORDER BY` clause. It assigns the same rank to the rows with equal values. If two or more rows have the same rank, then there will be no gaps in the sequence of ranked values. |
| FIRST_VALUE | Returns the value of the specified expression with respect to the first row in the window frame. |
| LAG | Returns the value of the Nth row before the current row in a partition. It returns NULL if no preceding row exists. |
| LAST_VALUE | Returns the value of the specified expression with respect to the last row in the window frame. |
| LEAD | Returns the value of the Nth row after the current row in a partition. It returns NULL if no subsequent row exists. |
| NTH_VALUE | Returns value of argument from Nth row of the window frame |
| NTILE | Distributes the rows for each window partition into a specified number of ranked groups. |
| PERCENT_RANK | Calculates the percentile rank of a row in a partition or result set |
| RANK | Similar to the `DENSE_RANK()` function except that there are gaps in the sequence of ranked values when two or more rows have the same rank. |
| ROW_NUMBER | Assigns a sequential integer to every row within its partition |

## Tutorials in this section
1. MySQL CUME_DIST Function (`001_mysql_cume_dist_function.md`)
2. MySQL DENSE_RANK Function (`002_mysql_dense_rank_function.md`)
3. MySQL FIRST_VALUE Function (`003_mysql_first_value_function.md`)
4. MySQL LAG Function (`004_mysql_lag_function.md`)
5. MySQL LAST_VALUE Function (`005_mysql_last_value_function.md`)
6. MySQL LEAD Function (`006_mysql_lead_function.md`)
7. MySQL NTH_VALUE Function (`007_mysql_nth_value_function.md`)
8. MySQL NTILE Function (`008_mysql_ntile_function.md`)
9. MySQL PERCENT_RANK Function (`009_mysql_percent_rank_function.md`)
10. MySQL RANK Function (`010_mysql_rank_function.md`)
11. MySQL ROW_NUMBER Function (`011_mysql_row_number_function.md`)
12. MySQL ROW_NUMBER, This is How You Emulate It (`012_mysql_row_number_emulation.md`)

## Key takeaways
- Window functions (MySQL 8.0+) compute values over a set of rows related to the current row without collapsing rows, unlike `GROUP BY` aggregates.
- Syntax: `function(expr) OVER ([PARTITION BY ...] [ORDER BY ...] [frame])`; the `OVER` parentheses are mandatory.
- Default frame: `RANGE BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW`.
- They are evaluated after `JOIN`/`WHERE`/`GROUP BY`/`HAVING` and before `ORDER BY`/`LIMIT`/`DISTINCT`.

## Additional explanation (not from source)
- `partition_defintion` in the syntax block is spelled as in the source; it is just a placeholder for the `PARTITION BY` clause.
- Strictly, the documented default frame applies when `ORDER BY` is present; without `ORDER BY` the whole partition is the frame.
