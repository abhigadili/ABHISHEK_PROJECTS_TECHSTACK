# MySQL LEAVE

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-stored-procedure/mysql-leave/ |
| **Category** | MySQL Stored Procedures › Loops |
| **Sample database** | classicmodels (`customers`) |
| **MySQL version notes** | None stated in source |

## Overview
`LEAVE` jumps out of a labelled flow-control construct. It can end a loop early or, when applied to the outermost `BEGIN ... END` block, end a whole stored procedure or function.

## Introduction to the MySQL LEAVE statement
Syntax:
```sql
LEAVE label;
```
Put the label of the block you want to exit right after `LEAVE`.

## Using LEAVE to exit a stored procedure
When the label belongs to the outermost block of a stored procedure or function, `LEAVE` terminates that procedure or function.

Pattern:
```sql
CREATE PROCEDURE sp_name()
sp: BEGIN
    IF condition THEN
        LEAVE sp;
    END IF;
    -- other statement
END$$
```

### Example 1: Stop `CheckCredit` when the customer does not exist
This procedure works with the `customers` table of the sample database (the source shows the table structure as a diagram image).
```sql
DELIMITER $$

CREATE PROCEDURE CheckCredit(
    inCustomerNumber int
)
sp: BEGIN
    
    DECLARE customerCount INT;

    -- check if the customer exists
    SELECT 
        COUNT(*)
    INTO customerCount 
    FROM
        customers
    WHERE
        customerNumber = inCustomerNumber;
    
    -- if the customer does not exist, terminate
    -- the stored procedure
    IF customerCount = 0 THEN
        LEAVE sp;
    END IF;
    
    -- other logic
    -- ...
END$$

DELIMITER ;
```
- The procedure counts rows with the given `customerNumber`.
- If the count is zero, `LEAVE sp` exits immediately, so the remaining logic never runs.

## Using the LEAVE statement in loops
`LEAVE` can also end a loop. The general forms for each loop type:

With `LOOP`:
```sql
[label]: LOOP
    IF condition THEN
        LEAVE [label];
    END IF;
    -- statements
END LOOP [label];
```

With `REPEAT`:
```sql
[label:] REPEAT
    IF condition THEN
        LEAVE [label];
    END IF;
    -- statements
UNTIL search_condition
END REPEAT [label];
```

With `WHILE`:
```sql
[label:] WHILE search_condition DO
    IF condition THEN
        LEAVE [label];
    END IF;
    -- statements
END WHILE [label];
```

- `LEAVE` stops the loop identified by `label`.
- With nested loops, a single `LEAVE` naming the outer loop's label exits both loops at once.

### Example 2: Using LEAVE in a loop
`LeaveDemo` builds a string of integers from 1 up to a random number between 4 and 10:
```sql
DELIMITER $$

CREATE PROCEDURE LeaveDemo(OUT result VARCHAR(100))
BEGIN
    DECLARE counter INT DEFAULT 1;
    DECLARE times INT;
    -- generate a random integer between 4 and 10
    SET times  = FLOOR(RAND()*(10-4+1)+4);
    SET result = '';
    disp: LOOP
        -- concatenate counters into the result
        SET result = concat(result,counter,',');
        
        -- exit the loop if counter equals times
        IF counter = times THEN
            LEAVE disp; 
        END IF;
        SET counter = counter + 1;
    END LOOP;
END$$

DELIMITER ;
```
- `times` gets a random integer in the range 4–10.
- Each pass appends `counter` to `result`; when `counter` equals `times`, `LEAVE disp` ends the loop.

Call it and read the `OUT` value:
```sql
CALL LeaveDemo(@result);
SELECT @result;
```
**Output (one possible run; it varies because of `RAND()`):**
```text
+------------------+
| @result          |
+------------------+
| 1,2,3,4,5,6,7,8, |
+------------------+
1 row in set (0.00 sec)
```

## Key takeaways
- Use `LEAVE` to exit a stored procedure (by labelling its outer block) or to terminate a loop.
