# MySQL SHOW CREATE VIEW

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-views/mysql-show-create-view/ |
| **Category** | MySQL Views |
| **Sample database** | classicmodels (`employees`, `offices`) |
| **MySQL version notes** | None stated in source |

## Overview
`SHOW CREATE VIEW` prints the statement that defines an existing view, which is handy when you want to
inspect, copy or recreate a view.

## Introduction to the MySQL SHOW CREATE VIEW statement
Syntax:

```sql
SHOW CREATE VIEW view_name;
```

Put the view's name after the keywords. If no view with that name exists, MySQL returns an error.

## Example: show the definition of `employee_countries`

### Step 1: Connect to `classicmodels` with the mysql client
Open Command Prompt (Windows) or a terminal (Unix-like) and run:

```bash
mysql -u root -p -D classicmodels;
```

### Step 2: Create the view
```sql
CREATE VIEW employee_countries
AS
SELECT employeeNumber, firstName, lastName, country
FROM employees
INNER JOIN offices USING (officeCode);
```

### Step 3: Display the view definition
The `\G` terminator prints the result vertically.

```sql
SHOW CREATE VIEW employee_countries\G
```
**Output:**
```text
*************************** 1. row ***************************
                View: employee_countries
         Create View: CREATE ALGORITHM=UNDEFINED DEFINER=`root`@`localhost` SQL SECURITY DEFINER VIEW `employee_countries` AS select `employees`.`employeeNumber` AS `employeeNumber`,`employees`.`firstName` AS `firstName`,`employees`.`lastName` AS `lastName`,`offices`.`country` AS `country` from (`employees` join `offices` on((`employees`.`officeCode` = `offices`.`officeCode`)))
character_set_client: cp850
collation_connection: cp850_general_ci
1 row in set (0.00 sec)
```

Reading the output:

- `View` – the name of the view.
- `Create View` – the full statement MySQL stores for creating `employee_countries`. Note that MySQL
  normalises it: it adds the algorithm, definer and SQL security, qualifies every column, and rewrites
  `USING` as an explicit `ON` condition.

## Key takeaways
- `SHOW CREATE VIEW view_name` displays the statement used to create a view.

## Additional explanation (not from source)
- `character_set_client` and `collation_connection` record the session settings that were in effect when
  the view was created (here a Windows console code page, `cp850`).
