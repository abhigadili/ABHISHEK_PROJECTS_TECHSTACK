# MySQL FROM_DAYS() Function

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-date-functions/mysql-from_days/ |
| **Category** | MySQL Date Functions › Converting Functions |
| **Sample database** | none (literal values only) |
| **MySQL version notes** | None stated in source |

## Overview
`FROM_DAYS()` turns a day count back into a calendar date. It is useful when dates have been stored as a number of days since `'0000-00-00'`.

## Introduction to the FROM_DAYS() function

```sql
FROM_DAYS(days)
```

- `days`: the number of days since `'0000-00-00'` to convert into a date.

## FROM_DAYS() example

### Example 1: Convert a day number to a date
```sql
SELECT 
  FROM_DAYS(737989) AS converted_date;
```
**Output:**
```text
+----------------+
| converted_date |
+----------------+
| 2020-07-18     |
+----------------+
1 row in set (0.00 sec)
```

## Key takeaways
- Use `FROM_DAYS()` to convert a numeric day count into a date.

## Additional explanation (not from source)
- It is the inverse of `TO_DAYS()`: `FROM_DAYS(TO_DAYS(d))` gives back `d` for ordinary modern dates.
