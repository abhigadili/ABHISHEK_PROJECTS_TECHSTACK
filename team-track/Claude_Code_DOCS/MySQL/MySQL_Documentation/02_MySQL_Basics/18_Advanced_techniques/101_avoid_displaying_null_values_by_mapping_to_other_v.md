# How To Map NULL Values To Other Meaningful Values

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-basics/avoid-displaying-null-values-by-mapping-to-other-values/ |
| **Category** | MySQL Basics › Advanced techniques |
| **Sample database** | classicmodels (`customers`) |
| **MySQL version notes** | None stated in source |

## Overview
The idea of `NULL` comes from Dr. E. F. Codd, the inventor of the relational model, for whom `NULL` represents an
unknown value or missing information. MySQL uses `NULL` in the same sense: missing or not applicable data.

Tables may legitimately contain `NULL`s, but showing the word `NULL` in a report to end users is not helpful. To
make reports clearer, you can display something more meaningful instead, such as "unknown", "missing" or `N/A`.
This tutorial shows how to do that with the `IF` and `IFNULL` functions.

## The IF function
```sql
IF(exp,exp_result1,exp_result2);
```
- If `exp` is true (that is, `exp <> 0` and `exp <> NULL`), `IF` returns `exp_result1`; otherwise it returns
  `exp_result2`.
- The return value may be a string or a number, depending on the two result expressions.

### Example 1: Customers with their state and country
The examples use the `customers` table.

```sql
SELECT 
    customername, state, country
FROM
    customers
ORDER BY country;
```
The source shows the output as a screenshot: customer names with their state and country, where the `state`
column is `NULL` for many customers.

### Example 2: Display NULL states as N/A with IF
```sql
SELECT 
    customername, IF(state IS NULL, 'N/A', state) state, country
FROM
    customers
ORDER BY country;
```
The source's screenshot shows the same list with `N/A` in place of each missing state.

## The IFNULL function
MySQL also has `IFNULL`, which targets `NULL` directly:

```sql
IFNULL(exp,exp_result);
```
It returns `exp_result` when `exp` is `NULL`; otherwise it returns `exp` itself.

### Example 3: Display NULL states as N/A with IFNULL
```sql
SELECT customername, 
       IFNULL(state,"N/A") state, 
       country
FROM customers
ORDER BY country;
```
The source shows the output as a screenshot, identical in effect to Example 2: missing states appear as `N/A`.

## Key takeaways
- Use `IF(col IS NULL, 'N/A', col)` or the shorter `IFNULL(col, 'N/A')` to present `NULL` values as readable
  text in reports.

## Additional explanation (not from source)
- `COALESCE(state, 'N/A')` is the standard-SQL equivalent of `IFNULL` and also accepts more than two arguments.
- The double-quoted `"N/A"` in Example 3 is a string literal only while the `ANSI_QUOTES` SQL mode is off;
  single quotes are the portable choice.
