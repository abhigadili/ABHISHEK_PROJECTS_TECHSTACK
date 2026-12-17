# MySQL PERIOD_DIFF() Function

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-date-functions/mysql-period_diff/ |
| **Category** | MySQL Date Functions › Handling Period Functions |
| **Sample database** | none; own demo table `loans` |
| **MySQL version notes** | None stated in source |

## Overview
`PERIOD_DIFF()` counts the months between two periods written as `YYMM` or `YYYYMM`.

## Introduction to the PERIOD_DIFF() function

```sql
PERIOD_DIFF(P1, P2)
```

- `P1`: the first period (`YYMM` or `YYYYMM`).
- `P2`: the second period (`YYMM` or `YYYYMM`).

The function returns the number of months between the two periods (`P1` minus `P2`). If either argument is `NULL`, it returns `NULL`.

## PERIOD_DIFF() examples

### Example 1: Difference between two periods
```sql
SELECT PERIOD_DIFF(200802, 200703);
```
**Output:**
```text
+-----------------------------+
| PERIOD_DIFF(200802, 200703) |
+-----------------------------+
|                          11 |
+-----------------------------+
1 row in set (0.00 sec)
```
From March 2007 to February 2008 is 11 months.

### Example 2: NULL arguments
(The source's heading and sentence say `PERIOD_ADD()` here, but the example uses `PERIOD_DIFF()`.)
```sql
SELECT PERIOD_DIFF(NULL, '202112');
```
**Output:**
```text
+-----------------------------+
| PERIOD_DIFF(NULL, '202112') |
+-----------------------------+
|                        NULL |
+-----------------------------+
1 row in set (0.00 sec)
```

### Example 3: A real-world use – loan durations
Scenario: a loan database needs each loan's length in months, from the disbursement period to the maturity period.

First, create a `loans` table whose periods are stored as `YYYYMM` strings:
```sql
CREATE TABLE loans (
    loan_id INT AUTO_INCREMENT PRIMARY KEY,
    disbursement_period VARCHAR(6),
    maturity_period VARCHAR(6)
);
```

Second, add some loans:
```sql
INSERT INTO loans (disbursement_period, maturity_period) 
VALUES
    ('202201', '202401'),
    ('202305', '202505'),
    ('202112', '202306');
```

Third, compute each loan's duration:
```sql
SELECT 
  disbursement_period, 
  maturity_period, 
  PERIOD_DIFF(
    maturity_period, disbursement_period
  ) AS loan_duration_months 
FROM 
  loans;
```
**Output:**
```text
+---------------------+-----------------+----------------------+
| disbursement_period | maturity_period | loan_duration_months |
+---------------------+-----------------+----------------------+
| 202201              | 202401          |                   24 |
| 202305              | 202505          |                   24 |
| 202112              | 202306          |                   18 |
+---------------------+-----------------+----------------------+
3 rows in set (0.00 sec)
```

## Key takeaways
- `PERIOD_DIFF(P1, P2)` returns the number of months between two `YYMM`/`YYYYMM` periods.
- `NULL` in either argument gives `NULL`.
- Put the later period first to get a positive result.
