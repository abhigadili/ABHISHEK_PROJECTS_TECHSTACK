# MySQL Stored Procedures That Return Multiple Values

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-stored-procedure/mysql-stored-procedures-return-multiple-values/ |
| **Category** | MySQL Stored Procedures › Additional tutorials |
| **Sample database** | classicmodels (`orders`) |
| **MySQL version notes** | None stated in source |

## Overview
A stored function can return only a single value. When a stored program has to hand back several values, write a stored procedure with `OUT` (or `INOUT`) parameters instead. (The source refers readers to the stored procedure parameters tutorial for background on `OUT`/`INOUT`.)

## Stored procedures that return multiple values example
The example uses the `orders` table of the sample database (shown as a diagram image in the source).

`get_order_by_cust` takes a customer number and returns, through four `OUT` parameters, how many of that customer's orders are shipped, canceled, resolved and disputed:
```sql
DELIMITER $$

CREATE PROCEDURE get_order_by_cust(
	IN cust_no INT,
	OUT shipped INT,
	OUT canceled INT,
	OUT resolved INT,
	OUT disputed INT)
BEGIN
		-- shipped
		SELECT
            count(*) INTO shipped
        FROM
            orders
        WHERE
            customerNumber = cust_no
                AND status = 'Shipped';

		-- canceled
		SELECT
            count(*) INTO canceled
        FROM
            orders
        WHERE
            customerNumber = cust_no
                AND status = 'Canceled';

		-- resolved
		SELECT
            count(*) INTO resolved
        FROM
            orders
        WHERE
            customerNumber = cust_no
                AND status = 'Resolved';

		-- disputed
		SELECT
            count(*) INTO disputed
        FROM
            orders
        WHERE
            customerNumber = cust_no
                AND status = 'Disputed';

END
```
- Each `SELECT ... COUNT(*) INTO` counts the orders with one status and stores the number in the matching `OUT` parameter.

> **Added note (not from source):** The listing as shown ends with `END` without the `$$` terminator and a closing `DELIMITER ;`. When running it in the mysql client, finish with `END$$` followed by `DELIMITER ;`.

### Calling the procedure
Pass the customer number plus four user-defined variables that receive the `OUT` values, then select the variables:
```sql
CALL get_order_by_cust(141,@shipped,@canceled,@resolved,@disputed);
SELECT @shipped,@canceled,@resolved,@disputed;
```
The source shows the result only as a screenshot: a single row with the four counts (shipped, canceled, resolved, disputed) for customer 141.

## Calling stored procedures that return multiple values from PHP
The PHP (PDO) snippet below calls the procedure and then reads the `OUT` values with a second query:
```php
<?php
/**
 * Call stored procedure that return multiple values
 * @param $customerNumber
 */
function call_sp($customerNumber)
{
    try {
        $pdo = new PDO("mysql:host=localhost;dbname=classicmodels", 'root', '');

        // execute the stored procedure
        $sql = 'CALL get_order_by_cust(:no,@shipped,@canceled,@resolved,@disputed)';
        $stmt = $pdo->prepare($sql);

        $stmt->bindParam(':no', $customerNumber, PDO::PARAM_INT);
        $stmt->execute();
        $stmt->closeCursor();

        // execute the second query to get values from OUT parameter
        $r = $pdo->query("SELECT @shipped,@canceled,@resolved,@disputed")
                  ->fetch(PDO::FETCH_ASSOC);
        if ($r) {
            printf('Shipped: %d, Canceled: %d, Resolved: %d, Disputed: %d',
                $r['@shipped'],
                $r['@canceled'],
                $r['@resolved'],
                $r['@disputed']);
        }
    } catch (PDOException $pe) {
        die("Error occurred:" . $pe->getMessage());
    }
}

call_sp(141);
```
- User-defined variables (names beginning with `@`) belong to the database connection, so values set by the `CALL` are still available to the following `SELECT` on the same connection.

## Key takeaways
- To return several values from a stored program, use a stored procedure with `OUT`/`INOUT` parameters.
- Read the results through session variables, from SQL or from an application such as PHP.
