# MySQL REPEAT Loop

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-stored-procedure/mysql-repeat-loop/ |
| **Category** | MySQL Stored Procedures › Loops |
| **Sample database** | none |
| **MySQL version notes** | None stated in source |

## Overview
`REPEAT` builds a loop that keeps running a block of statements until a condition turns true. Because the condition is tested at the end, the block always runs at least once.

## Introduction to the MySQL REPEAT statement
Basic syntax:
```sql
[begin_label:] REPEAT
    statement;
UNTIL condition
END REPEAT [end_label]
```
- The statements in the block are executed repeatedly until `condition` evaluates to true.
- The check happens **after** each execution of the block (a post-test loop), so the block runs at least one time.
- Optional labels can be placed before `REPEAT` and after `END REPEAT`.

The source shows a flowchart image: the statements execute first, then the condition is evaluated; if it is false, control goes back to the statements, otherwise the loop ends.

## MySQL REPEAT statement example
The procedure `RepeatDemo` uses `REPEAT` to build a string of the numbers 1 to 9:
```sql
DELIMITER $$

CREATE PROCEDURE RepeatDemo()
BEGIN
    DECLARE counter INT DEFAULT 1;
    DECLARE result VARCHAR(100) DEFAULT '';
    
    REPEAT
        SET result = CONCAT(result,counter,',');
        SET counter = counter + 1;
    UNTIL counter >= 10
    END REPEAT;
    
    -- display result
    SELECT result;
END$$

DELIMITER ;
```
How it works:
- `counter` starts at 1 and counts through 1–9; `result` starts as an empty string and accumulates the text.
- Each pass appends the current `counter` and a comma to `result` using `CONCAT()`, then increments `counter`.
- The loop stops once `counter` reaches 10 or more.

Call it:
```sql
CALL RepeatDemo();
```
**Output:**
```text
+--------------------+
| result             |
+--------------------+
| 1,2,3,4,5,6,7,8,9, |
+--------------------+
1 row in set (0.02 sec)

Query OK, 0 rows affected (0.02 sec)
```

## Key takeaways
- Use `REPEAT ... UNTIL ... END REPEAT` to run statements until a condition becomes true.

## Additional explanation (not from source)
- Compare with `WHILE`: `WHILE` loops while a condition is true and tests first; `REPEAT` loops until a condition is true and tests last.
