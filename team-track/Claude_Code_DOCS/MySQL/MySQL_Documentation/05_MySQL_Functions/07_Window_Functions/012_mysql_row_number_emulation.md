# MySQL ROW_NUMBER, This is How You Emulate It

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-window-functions/mysql-row_number-emulation/ |
| **Category** | MySQL Window Functions |
| **Sample database** | classicmodels (`employees`, `payments`) |
| **MySQL version notes** | Native `ROW_NUMBER()` exists from MySQL 8.0; this technique targets versions before 8.0 |

## Overview
This tutorial shows how to imitate the `ROW_NUMBER()` window function with session (user-defined) variables,
both for numbering every row and for numbering rows within groups.

**Version note:** MySQL has had a real `ROW_NUMBER()` since 8.0. On 8.0 or later, use the `ROW_NUMBER()`
function tutorial instead; this page is for older versions.

## Introduction to the ROW_NUMBER() function
`ROW_NUMBER()` returns a sequence number for each row, beginning with 1. Before 8.0, MySQL lacked it (unlike
SQL Server, Oracle or PostgreSQL), but session variables can produce the same effect.

## MySQL ROW_NUMBER - adding a row number for each row

### Example 1: Using a SET statement to initialise the variable
Return five employees with a row number starting at 1:
```sql
SET @row_number = 0; 

SELECT 
    (@row_number:=@row_number + 1) AS num, 
    firstName, 
    lastName
FROM
    employees
ORDER BY firstName, lastName    
LIMIT 5;
```
**Output:** shown only as a screenshot in the source: five employees sorted by first and last name, numbered
1 to 5 in the `num` column.

- `@row_number` is a session variable (the `@` prefix marks it) and is first set to 0.
- For each selected row the variable is incremented by one; `LIMIT 5` restricts the result to five rows.

### Example 2: Initialising the variable in a derived table
The variable can instead be initialised in a derived table that is cross joined with the main table:
```sql
SELECT 
    (@row_number:=@row_number + 1) AS num, 
    firstName, 
    lastName
FROM
    employees,
    (SELECT @row_number:=0) AS t
ORDER BY 
    firstName, 
    lastName    
LIMIT 5;
```
The derived table needs its own alias (`t` here), otherwise the query is not valid.

## MySQL ROW_NUMBER - adding a row number to each group
This emulates `ROW_NUMBER() OVER (PARTITION BY ...)`: a number that restarts for each new group.

The examples use the `payments` table (structure shown as a screenshot in the source):
```sql
SELECT
    customerNumber, 
    paymentDate, 
    amount
FROM
    payments
ORDER BY 
   customerNumber;
```
**Output:** shown only as a screenshot (payments listed by customer number).

### Example 3: Per-group numbering with two variables
The goal is a row number per customer that resets whenever the customer number changes. Two variables are
needed: one for the counter and one remembering the previous customer number.
```sql
SET @row_number := 0;

SELECT 
    @row_number:=CASE
        WHEN @customer_no = customerNumber 
			THEN @row_number + 1
        ELSE 1
    END AS num,
    @customer_no:=customerNumber customerNumber,
    paymentDate,
    amount
FROM
    payments
ORDER BY customerNumber;
```
**Output:** shown only as a screenshot: each customer's payments are numbered 1, 2, 3, ... and the numbering
starts again at 1 for the next customer.

The `CASE` expression increments `@row_number` while the customer number stays the same and resets it to 1 when
it changes.

### Example 4: Per-group numbering with a derived table
Same result, initialising both variables in a cross-joined derived table:
```sql
SELECT 
    @row_number:=CASE
        WHEN @customer_no = customerNumber 
          THEN 
              @row_number + 1
          ELSE 
               1
        END AS num,
    @customer_no:=customerNumber CustomerNumber,
    paymentDate,
    amount
FROM
    payments,
    (SELECT @customer_no:=0,@row_number:=0) as t
ORDER BY 
    customerNumber;
```

## Key takeaways
- Two ways to emulate `ROW_NUMBER()` in MySQL: initialise a session variable with `SET`, or initialise it in an
  aliased derived table that is cross joined.
- For per-group numbering, keep the previous group value in a second variable and reset the counter with `CASE`.

## Additional explanation (not from source)
- Assigning user variables inside expressions is deprecated in MySQL 8.0 and the evaluation order is not
  guaranteed, so prefer the real `ROW_NUMBER()` on 8.0+.
