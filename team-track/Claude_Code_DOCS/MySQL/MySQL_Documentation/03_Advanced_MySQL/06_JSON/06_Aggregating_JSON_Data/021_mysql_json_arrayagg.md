# MySQL JSON_ARRAYAGG() Function

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-json/mysql-json_arrayagg/ |
| **Category** | MySQL JSON › Aggregating JSON Data |
| **Sample database** | classicmodels (`customers`, `employees`) |
| **MySQL version notes** | None stated in source |

## Overview
`JSON_ARRAYAGG()` is an aggregate function: it collects values from many rows into a single JSON array.

## Syntax
```sql
JSON_ARRAYAGG(value)
```
- `value`: a column or expression whose values are gathered into the array.

Behaviour:
- Returns a JSON array of the values; the order of the elements is not defined.
- Returns `NULL` if there are no rows.
- `NULL` values are included as JSON `null` elements.
- Typically combined with `GROUP BY` so that one array is produced per group.

## Example: customer numbers per sales employee
The example joins the `customers` and `employees` tables (the source shows their relationship as a diagram).
It lists every sales employee together with the customer numbers they handle:

```sql
SELECT 
  CONCAT_WS(' ', firstName, lastName) salesEmployee, 
  JSON_ARRAYAGG(customerNumber) customerNumbers 
FROM 
  customers c 
  INNER JOIN employees e ON c.salesRepEmployeeNumber = e.employeeNumber 
GROUP BY 
  salesRepEmployeeNumber 
ORDER BY 
  salesEmployee;
```
**Output:**
```text
+------------------+----------------------------------------------------+
| salesEmployee    | customerNumbers                                    |
+------------------+----------------------------------------------------+
| Andy Fixter      | [114, 276, 282, 333, 471]                          |
| Barry Jones      | [121, 128, 144, 167, 189, 259, 299, 415, 448]      |
| Foon Yue Tseng   | [151, 168, 181, 233, 424, 455, 456]                |
| George Vanauf    | [131, 175, 202, 260, 319, 328, 447, 486]           |
| Gerard Hernandez | [103, 119, 141, 171, 209, 242, 256]                |
| Julie Firrelli   | [173, 204, 320, 339, 379, 495]                     |
| Larry Bott       | [186, 187, 201, 240, 311, 324, 334, 489]           |
| Leslie Jennings  | [124, 129, 161, 321, 450, 487]                     |
| Leslie Thompson  | [112, 205, 219, 239, 347, 475]                     |
| Loui Bondur      | [146, 172, 250, 350, 353, 406]                     |
| Mami Nishi       | [148, 177, 211, 385, 398]                          |
| Martin Gerard    | [216, 298, 344, 376, 458, 484]                     |
| Pamela Castillo  | [145, 227, 249, 278, 314, 381, 382, 386, 452, 473] |
| Peter Marsh      | [166, 323, 357, 412, 496]                          |
| Steve Patterson  | [157, 198, 286, 362, 363, 462]                     |
+------------------+----------------------------------------------------+
15 rows in set (0.00 sec)
```

How the query works, clause by clause:
- `CONCAT_WS(' ', firstName, lastName) salesEmployee` - joins first and last name with a space into a full
  name column called `salesEmployee`.
- `JSON_ARRAYAGG(customerNumber) customerNumbers` - gathers each employee's `customerNumber` values from
  `customers` into one JSON array, returned as `customerNumbers`.
- `FROM customers c INNER JOIN employees e ON c.salesRepEmployeeNumber = e.employeeNumber` - inner-joins
  `customers` (alias `c`) with `employees` (alias `e`), matching each customer's sales rep number to an
  employee number.
- `GROUP BY salesRepEmployeeNumber` - forms one group per sales representative, so the aggregate runs once per
  rep.
- `ORDER BY salesEmployee` - sorts the rows alphabetically by full name.

Result: one row per sales employee with their full name and a JSON array of their customers.

> **Added note (not from source):** the source says `firstName` and `lastName` come from the `customers` table;
> in this query they are the columns of `employees` (the employee's name), since the output lists sales staff.

## Key takeaways
- `JSON_ARRAYAGG()` aggregates values into a JSON array.

## Additional explanation (not from source)
- Because element order is undefined, do not rely on the arrays being sorted unless you verify it for your
  query.
