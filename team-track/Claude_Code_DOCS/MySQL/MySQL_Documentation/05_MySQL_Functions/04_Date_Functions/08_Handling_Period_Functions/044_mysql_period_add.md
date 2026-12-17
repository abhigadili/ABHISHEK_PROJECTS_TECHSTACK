# MySQL PERIOD_ADD() Function

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-date-functions/mysql-period_add/ |
| **Category** | MySQL Date Functions › Handling Period Functions |
| **Sample database** | none (literal values only) |
| **MySQL version notes** | None stated in source |

## Overview
A "period" is a year-and-month value written as `YYMM` or `YYYYMM` (e.g. `201310`). `PERIOD_ADD()` moves a period forward by a number of months.

## Introduction to the PERIOD_ADD() function

```sql
PERIOD_ADD(P, N)
```

- `P`: the period to add to, in `YYMM` or `YYYYMM` format.
- `N`: how many months to add.

The result uses the same `YYMM`/`YYYYMM` form as `P`. If `P` or `N` is `NULL`, the result is `NULL`.

(The source's introduction once writes the format as `YYYMMM`; this is a typo for `YYYYMM`.)

## PERIOD_ADD() examples

### Example 1: Add months to a period
Add two months to `201310`:
```sql
SELECT PERIOD_ADD(201310, 2);
```
**Output:**
```text
+-----------------------+
| PERIOD_ADD(201310, 2) |
+-----------------------+
|                201312 |
+-----------------------+
1 row in set (0.00 sec)
```

### Example 2: NULL arguments
A `NULL` period:
```sql
SELECT PERIOD_ADD(NULL, 2);
```
**Output:**
```text
+---------------------+
| PERIOD_ADD(NULL, 2) |
+---------------------+
|                NULL |
+---------------------+
1 row in set (0.00 sec)
```

A `NULL` number of months:
```sql
SELECT PERIOD_ADD(202312, NULL);
```
**Output:**
```text
+--------------------------+
| PERIOD_ADD(202312, NULL) |
+--------------------------+
|                     NULL |
+--------------------------+
1 row in set (0.00 sec)
```

## Key takeaways
- `PERIOD_ADD(P, N)` adds `N` months to a `YYMM`/`YYYYMM` period.
- `NULL` in either argument gives `NULL`.

## Additional explanation (not from source)
- The year rolls over automatically, e.g. `PERIOD_ADD(202312, 1)` returns `202401`. A negative `N` subtracts months.
