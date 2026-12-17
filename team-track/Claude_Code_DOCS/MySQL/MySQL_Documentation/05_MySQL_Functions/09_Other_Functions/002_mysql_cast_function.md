# MySQL CAST Function

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-functions/mysql-cast-function/ |
| **Category** | MySQL Functions (overview and other functions) |
| **Sample database** | classicmodels (`orders`, `products`) |
| **MySQL version notes** | None stated in source |

## Overview
`CAST()` converts a value from one data type to another. It is typically used to give a value a definite type
for comparisons in `WHERE`, `JOIN` and `HAVING` clauses.

## Introduction to MySQL CAST function
Syntax:
```sql
CAST(expression AS TYPE);
```
The target type can be one of: `BINARY`, `CHAR`, `DATE`, `DATETIME`, `TIME`, `DECIMAL`, `SIGNED` or `UNSIGNED`.

## MySQL CAST function examples

### Example 1: Implicit conversion
MySQL quietly converts the string `'1'` to a number before calculating:
```sql
SELECT (1 + '1')/2;
```
**Output:**
```text
+-------------+
| (1 + '1')/2 |
+-------------+
|           1 |
+-------------+
1 row in set (0.01 sec)
```

### Example 2: Explicit string-to-integer conversion
```sql
SELECT (1 + CAST('1' AS UNSIGNED))/2;
```
**Output:**
```text
+-------------------------------+
| (1 + CAST('1' AS UNSIGNED))/2 |
+-------------------------------+
|                        1.0000 |
+-------------------------------+
1 row in set (0.01 sec)
```

### Example 3: Integer-to-string conversion for concatenation
```sql
SELECT CONCAT('MySQL CAST example #',CAST(2 AS CHAR));
```
**Output:**
```text
+------------------------------------------------+
| CONCAT('MySQL CAST example #',CAST(2 AS CHAR)) |
+------------------------------------------------+
| MySQL CAST example #2                          |
+------------------------------------------------+
1 row in set (0.00 sec)
```

## Using MySQL CAST() function with table data examples
Uses the `orders` table (diagram shown as an image in the source).

### Example 4: Orders with a required date in January 2003 (implicit conversion)
```sql
SELECT 
  orderNumber, 
  requiredDate 
FROM 
  orders 
WHERE 
  requiredDate BETWEEN '2003-01-01' AND '2003-01-31';
```
`requiredDate` is a `DATE` column, so MySQL must convert the two string literals to temporal values before it
can evaluate the condition.

### Example 5: The same query with explicit CAST()
To be safe, convert the strings explicitly:
```sql
SELECT 
  orderNumber, 
  requiredDate 
FROM 
  orders 
WHERE 
  requiredDate BETWEEN CAST('2003-01-01' AS DATETIME) 
  AND CAST('2003-01-31' AS DATETIME);
```
**Output:**
```text
+-------------+--------------+
| orderNumber | requiredDate |
+-------------+--------------+
|       10100 | 2003-01-13   |
|       10101 | 2003-01-18   |
|       10102 | 2003-01-18   |
+-------------+--------------+
3 rows in set (0.03 sec)
```
(The source's prose calls the target a `TIMESTAMP` value, while the SQL casts to `DATETIME`.)

### Example 6: Converting DECIMAL values to CHAR for CONCAT
```sql
SELECT productName,
       CONCAT('Prices(',
               CAST(buyprice AS CHAR),
               ',',
                CAST(msrp AS CHAR),
      ')') prices
FROM products;
```
**Output:**
```text
+---------------------------------------------+-----------------------+
| productName                                 | prices                |
+---------------------------------------------+-----------------------+
| 1969 Harley Davidson Ultimate Chopper       | Prices(48.81,95.70)   |
| 1952 Alpine Renault 1300                    | Prices(98.58,214.30)  |
| 1996 Moto Guzzi 1100i                       | Prices(68.99,118.94)  |
| 2003 Harley-Davidson Eagle Drag Bike        | Prices(91.02,193.66)  |
| 1972 Alfa Romeo GTA                         | Prices(85.68,136.00)  |
| 1962 LanciaA Delta 16V                      | Prices(103.42,147.74) |
| 1968 Ford Mustang                           | Prices(95.34,194.57)  |
| 2001 Ferrari Enzo                           | Prices(95.59,207.80)  |
....
```

## Key takeaways
- `CAST(expression AS type)` converts a value to `BINARY`, `CHAR`, `DATE`, `DATETIME`, `TIME`, `DECIMAL`,
  `SIGNED` or `UNSIGNED`.
- MySQL often converts implicitly, but explicit casts make comparisons and concatenations predictable.

## Additional explanation (not from source)
- `CONVERT(expression, type)` is an equivalent alternative syntax in MySQL.
