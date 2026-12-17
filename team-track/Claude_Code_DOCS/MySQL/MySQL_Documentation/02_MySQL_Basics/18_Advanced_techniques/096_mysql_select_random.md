# MySQL Select Random Records

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-basics/mysql-select-random/ |
| **Category** | MySQL Basics › Advanced techniques |
| **Sample database** | classicmodels (`customers`) |
| **MySQL version notes** | None stated in source |

## Overview
Applications often need a few random rows from a table, for example:
- a handful of random blog posts for a sidebar,
- a random quote for a "quote of the day" widget,
- random gallery images to feature.

MySQL has no dedicated statement for this, so the tutorial shows three techniques built around the `RAND()`
function.

## Selecting random records using ORDER BY RAND()
To fetch one random row:

```sql
SELECT * 
FROM table_name
ORDER BY RAND()
LIMIT 1;
```
- `RAND()` produces a random number for every row.
- `ORDER BY` sorts the rows by those random numbers.
- `LIMIT` takes the first row of the shuffled result.

To fetch `N` random rows, change the limit:

```sql
SELECT * FROM table_name
ORDER BY RAND()
LIMIT N;
```

### Example 1: Five random customers
The example uses the `customers` table of the sample database (shown as a diagram in the source).

```sql
SELECT 
    customerNumber, 
    customerName
FROM
    customers
ORDER BY RAND()
LIMIT 5;
```
The source shows the output as a screenshot of five customer numbers and names. Because the selection is random,
your result will differ each time.

**Performance:** this method is fine for small tables but becomes slow on large ones, because MySQL must generate
a random number for every row and sort the whole table. The more rows, the longer it takes.

## Selecting random records using an INNER JOIN clause
This method requires an auto-increment primary key whose sequence has no gaps.

First, generate a random value within the range of the key:

```sql
SELECT 
   ROUND(RAND() * ( SELECT MAX(id) FROM  table_name)) AS id;
```

Then join the table to that one-row result and take the first row at or after the random id:

```sql
SELECT t.*
FROM table_name AS t
INNER JOIN
    (SELECT ROUND(
       RAND() * 
      (SELECT MAX(id) FROM table_NAME )) AS id
     ) AS x
WHERE
    t.id >= x.id
LIMIT 1;
```
To get several random rows you must run the query several times: raising the `LIMIT` would just return
consecutive rows starting at the randomly chosen one.

### Example 2: One random customer
```sql
SELECT 
    t.customerNumber, t.customerName
FROM
    customers AS t
        JOIN
    (SELECT 
        ROUND(RAND() * (SELECT 
                    MAX(customerNumber)
                FROM
                    customers)) AS customerNumber
    ) AS x
WHERE
    t.customerNumber >= x.customerNumber
LIMIT 1;
```
The source shows the result (a single random customer) as a screenshot.

## Selecting random records using variables
If the `id` column holds the values `1..N` with no gaps, you can:
1. generate random numbers in the range 1..N, then
2. pick the rows whose ids match those numbers.

```sql
SELECT 
    table. *
FROM
    (SELECT 
        ROUND(RAND() * (SELECT 
                    MAX(id)
                FROM
                    table)) random_num,
            @num:=@num + 1
    FROM
        (SELECT @num:=0) AS a, table
    LIMIT N) AS b,
    table AS t
WHERE
    b.random_num = t.id;
```
Caveats from the source:
- User-defined variables belong to a single connection, so this technique does not work with connection pooling.
- The primary key must be an integer and its values must be consecutive with no gaps.

## Key takeaways
- `ORDER BY RAND() LIMIT N` is the simplest method but scales poorly on large tables.
- Joining to a random key value is faster but needs a gap-free auto-increment key and returns one row per run.
- The variable-based method can return several rows but depends on gap-free integer keys and a non-pooled
  connection.

## Additional explanation (not from source)
- The variables example uses `table` as a placeholder name; `TABLE` is a reserved word, so replace it with a real
  table name. `table. *` in the select list is equivalent to `table.*`.
- The random-number methods can return duplicate rows (or no row, if `ROUND()` yields 0 or an id that is missing).
