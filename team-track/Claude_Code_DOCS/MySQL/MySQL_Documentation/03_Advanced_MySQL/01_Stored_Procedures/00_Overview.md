# MySQL Stored Procedures

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-stored-procedure/ |
| **Category** | MySQL Stored Procedures |
| **Sample database** | none on this page (tutorials use classicmodels) |
| **MySQL version notes** | None stated in source |

## Overview
This is the hub page for the stored-procedure section. It explains that the section teaches what MySQL stored
procedures are and how to define them for your database, and it lists the tutorials grouped into eight sections.
The page itself contains no syntax or examples; the list below follows the page's order.

## Section 1. Basic MySQL Stored procedures
1. **Introduction to MySQL stored Procedures** – what stored procedures are, with their pros and cons.
2. **Changing the default delimiter** – how to switch MySQL's statement delimiter.
3. **Creating new stored procedures** – using `CREATE PROCEDURE` to add a procedure to the database.
4. **Removing stored procedures** – using `DROP PROCEDURE` to delete an existing procedure.
5. **Variables** – holding intermediate results in variables inside procedures.
6. **Parameters** – the `IN`, `OUT` and `INOUT` parameter modes.
7. **Altering stored procedure** – changing a procedure step by step via `DROP PROCEDURE` + `CREATE PROCEDURE`
   in MySQL Workbench.
8. **Listing stored procedures** – commands that list the procedures in databases.

## Section 2. Conditional Statements
1. **IF statement** – using `IF THEN` in stored procedures.
2. **CASE statement** – simple and searched `CASE` statements.

## Section 3. Loops
1. **LOOP** – running a block of statements repeatedly based on a condition.
2. **WHILE Loop** – looping while a condition stays true.
3. **REPEAT Loop** – looping until a search condition becomes true.
4. **LEAVE statement** – exiting a loop immediately.

## Section 4. Error Handling
1. **Show Warnings** – showing the errors and warnings from the latest statement.
2. **Show Errors** – showing the errors from the latest statement.
3. **DECLARE … HANDLER** – declaring `EXIT` or `CONTINUE` handlers for errors inside procedures.
4. **DECLARE … CONDITION** – naming a condition defined by a MySQL error code or SQLSTATE value.
5. **SIGNAL** – raising an error or warning with `SIGNAL`.
6. **RESIGNAL** – re-raising an exception with `RESIGNAL`.

## Section 5. Cursors
1. **Cursors** – processing a result set one row at a time.
2. **Prepared Statements** – making queries safer and faster with prepared statements.

## Section 6. Stored Functions
1. **Creating a stored function** – defining stored functions.
2. **Removing a stored function** – `DROP FUNCTION`.
3. **Listing stored functions** – `SHOW FUNCTION STATUS` or querying the data dictionary.

## Section 7. Stored Program Security
1. **Stored object access control** – controlling security for stored objects.

## Section 8. Transactions
1. **Transactions** – using transactions inside stored procedures to protect data integrity.

## Key takeaways
- The section moves from basics (creating, dropping, variables, parameters) through control flow (conditions,
  loops), error handling, cursors and prepared statements, to stored functions, security and transactions.
